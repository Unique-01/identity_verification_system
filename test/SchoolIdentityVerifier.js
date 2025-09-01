const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("SchoolIdentityVerifier", function () {
  let contract, superAdmin, schoolAdmin, student, verifier, user;

  before(async function () {
    [superAdmin, schoolAdmin, student, verifier, user] = await ethers.getSigners();
    const Contract = await ethers.getContractFactory("SchoolIdentityVerifier");
    contract = await Contract.deploy();
  });

  describe("Deployment", function () {
    it("Should set the correct super admin", async function () {
      expect(await contract.hasRole(await contract.SUPER_ADMIN_ROLE(), superAdmin.address)).to.be.true;
    });

    it("Should be unpaused by default", async function () {
      expect(await contract.paused()).to.be.false;
    });
  });

  describe("School Registration", function () {
    it("Should allow a user to register a school", async function () {
      const schoolName = "Test University";
      const location = "Test City, Test State";
      const accreditationNumber = "ACC123456";

      await contract.connect(schoolAdmin).registerSchool(schoolName, location, accreditationNumber);
      
      const schoolId = await contract.addressToSchoolId(schoolAdmin.address);
      const school = await contract.getSchool(schoolId);
      
      expect(school.name).to.equal(schoolName);
      expect(school.location).to.equal(location);
      expect(school.accreditationNumber).to.equal(accreditationNumber);
      expect(school.isVerified).to.be.false;
      expect(await contract.hasRole(await contract.SCHOOL_ADMIN_ROLE(), schoolAdmin.address)).to.be.true;
    });

    it("Should prevent duplicate school registration", async function () {
      await expect(
        contract.connect(schoolAdmin).registerSchool("Another School", "Another City", "ACC789")
      ).to.be.revertedWith("Address already associated with a school");
    });

    it("Should prevent empty school name", async function () {
      await expect(
        contract.connect(user).registerSchool("", "City", "ACC123")
      ).to.be.revertedWith("School name cannot be empty");
    });

    it("Should prevent empty accreditation number", async function () {
      await expect(
        contract.connect(user).registerSchool("School", "City", "")
      ).to.be.revertedWith("Accreditation number cannot be empty");
    });
  });

  describe("School Verification", function () {
    it("Should allow super admin to verify a school", async function () {
      const schoolId = await contract.addressToSchoolId(schoolAdmin.address);
      await contract.connect(superAdmin).verifySchool(schoolId);
      
      const school = await contract.getSchool(schoolId);
      expect(school.isVerified).to.be.true;
    });

    it("Should prevent non-super admin from verifying schools", async function () {
      const schoolId = await contract.addressToSchoolId(schoolAdmin.address);
      await expect(
        contract.connect(user).verifySchool(schoolId)
      ).to.be.revertedWithCustomError(contract, "AccessControlUnauthorizedAccount");
    });
  });

  describe("Student Registration", function () {
    it("Should allow school admin to register a student", async function () {
      const studentIdString = "S123452023";
      const fullName = "John Doe";
      const dateOfBirth = "1990-01-01";
      const schoolId = await contract.addressToSchoolId(schoolAdmin.address);
      const enrollmentYear = 2023;
      const graduationYear = 2027;

      await contract.connect(schoolAdmin).registerStudent(
        studentIdString,
        fullName,
        dateOfBirth,
        schoolId,
        enrollmentYear,
        graduationYear
      );

      const studentId = await contract.addressToStudentId(schoolAdmin.address);
      const student = await contract.getStudent(studentId);
      
      expect(student.studentId).to.equal(studentIdString);
      expect(student.fullName).to.equal(fullName);
      expect(student.dateOfBirth).to.equal(dateOfBirth);
      expect(student.schoolName).to.equal("Test University");
      expect(student.enrollmentYear).to.equal(enrollmentYear);
      expect(student.graduationYear).to.equal(graduationYear);
      expect(student.isActive).to.be.true;
      expect(await contract.hasRole(await contract.STUDENT_ROLE(), schoolAdmin.address)).to.be.true;
    });

    it("Should prevent invalid enrollment year", async function () {
      const schoolId = await contract.addressToSchoolId(schoolAdmin.address);
      await expect(
        contract.connect(schoolAdmin).registerStudent(
          "S123452024",
          "Jane Doe",
          "1992-01-01",
          schoolId,
          0,
          2028
        )
      ).to.be.revertedWithCustomError(contract, "InvalidEnrollmentYear");
    });

    it("Should prevent graduation year before enrollment year", async function () {
      const schoolId = await contract.addressToSchoolId(schoolAdmin.address);
      await expect(
        contract.connect(schoolAdmin).registerStudent(
          "S123452024",
          "Jane Doe",
          "1992-01-01",
          schoolId,
          2028,
          2027
        )
      ).to.be.revertedWithCustomError(contract, "InvalidGraduationYear");
    });

    it("Should prevent duplicate student registration", async function () {
      const schoolId = await contract.addressToSchoolId(schoolAdmin.address);
      await expect(
        contract.connect(schoolAdmin).registerStudent(
          "S123452025",
          "Another Student",
          "1993-01-01",
          schoolId,
          2024,
          2028
        )
      ).to.be.revertedWith("Address already associated with a student");
    });
  });

  describe("Credential Management", function () {
    let studentId;

    before(async function () {
      studentId = await contract.addressToStudentId(schoolAdmin.address);
    });

    it("Should allow school admin to issue credentials", async function () {
      const credentialType = "diploma";
      const credentialHash = ethers.keccak256(ethers.toUtf8Bytes("diploma_data"));
      const expiresAt = Math.floor(Date.now() / 1000) + 365 * 24 * 60 * 60; // 1 year from now
      const metadata = "Bachelor of Science in Computer Science";

      await contract.connect(schoolAdmin).issueCredential(
        studentId,
        credentialType,
        credentialHash,
        expiresAt,
        metadata
      );

      const [isValid, credential] = await contract.verifyCredential(studentId, credentialType);
      expect(isValid).to.be.true;
      expect(credential.credentialType).to.equal(credentialType);
      expect(credential.credentialHash).to.equal(credentialHash);
      expect(credential.issuer).to.equal(schoolAdmin.address);
      expect(credential.isRevoked).to.be.false;
      expect(credential.metadata).to.equal(metadata);
    });

    it("Should prevent issuing expired credentials", async function () {
      const credentialType = "expired_cert";
      const credentialHash = ethers.keccak256(ethers.toUtf8Bytes("expired_data"));
      const expiresAt = Math.floor(Date.now() / 1000) - 24 * 60 * 60; // 1 day ago

      await expect(
        contract.connect(schoolAdmin).issueCredential(
          studentId,
          credentialType,
          credentialHash,
          expiresAt,
          "Expired Certificate"
        )
      ).to.be.revertedWith("Expiration must be in the future");
    });

    it("Should allow credential revocation", async function () {
      await contract.connect(schoolAdmin).revokeCredential(studentId, "diploma");
      
      const [isValid, credential] = await contract.verifyCredential(studentId, "diploma");
      expect(isValid).to.be.false;
      expect(credential.isRevoked).to.be.true;
    });

    it("Should return credential types for a student", async function () {
      const credentialTypes = await contract.getStudentCredentialTypes(studentId);
      expect(credentialTypes).to.include("diploma");
      // Note: expired_cert was never successfully added due to validation
      expect(credentialTypes.length).to.be.greaterThan(0);
    });
  });

  describe("Student Status Management", function () {
    it("Should allow school admin to update student status", async function () {
      const studentId = await contract.addressToStudentId(schoolAdmin.address);
      await contract.connect(schoolAdmin).updateStudentStatus(studentId, false);
      
      const student = await contract.getStudent(studentId);
      expect(student.isActive).to.be.false;
    });
  });

  describe("Role Management", function () {
    it("Should allow super admin to grant verifier role", async function () {
      await contract.connect(superAdmin).grantVerifierRole(verifier.address);
      expect(await contract.hasRole(await contract.VERIFIER_ROLE(), verifier.address)).to.be.true;
    });

    it("Should allow super admin to revoke verifier role", async function () {
      await contract.connect(superAdmin).revokeVerifierRole(verifier.address);
      expect(await contract.hasRole(await contract.VERIFIER_ROLE(), verifier.address)).to.be.false;
    });
  });

  describe("Contract Pausing", function () {
    it("Should allow super admin to pause the contract", async function () {
      await contract.connect(superAdmin).pause();
      expect(await contract.paused()).to.be.true;
    });

    it("Should prevent operations when paused", async function () {
      const schoolId = await contract.addressToSchoolId(schoolAdmin.address);
      await expect(
        contract.connect(schoolAdmin).updateStudentStatus(1, true)
      ).to.be.revertedWithCustomError(contract, "EnforcedPause");
    });

    it("Should allow super admin to unpause the contract", async function () {
      await contract.connect(superAdmin).unpause();
      expect(await contract.paused()).to.be.false;
    });
  });

  describe("Statistics", function () {
    it("Should return correct total counts", async function () {
      expect(await contract.getTotalSchools()).to.equal(1);
      expect(await contract.getTotalStudents()).to.equal(1);
    });
  });

  describe("Access Control", function () {
    it("Should prevent unauthorized access to student functions", async function () {
      const studentId = await contract.addressToStudentId(schoolAdmin.address);
      await expect(
        contract.connect(user).updateStudentStatus(studentId, true)
      ).to.be.revertedWithCustomError(contract, "AccessControlUnauthorizedAccount");
    });

    it("Should prevent unauthorized access to school functions", async function () {
      await expect(
        contract.connect(user).registerStudent(
          "S123452026",
          "Unauthorized Student",
          "1994-01-01",
          1,
          2025,
          2029
        )
      ).to.be.revertedWithCustomError(contract, "AccessControlUnauthorizedAccount");
    });
  });
}); 