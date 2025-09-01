const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("UniversityIdentityVerifier", function () {
  let UniversityIdentityVerifier;
  let universityIdentityVerifier;
  let owner;
  let universityAdmin;
  let verifier;
  let student;
  let otherAccount;

  const UNIVERSITY_NAME = "University of Technology";
  const STUDENT_ID = "STU-2024-001";
  const FULL_NAME = "John Doe";
  const DATE_OF_BIRTH = "2000-01-15";
  const ENROLLMENT_YEAR = 2024;
  const GRADUATION_YEAR = 2028;

  beforeEach(async function () {
    [owner, universityAdmin, verifier, student, otherAccount] = await ethers.getSigners();
    
    UniversityIdentityVerifier = await ethers.getContractFactory("UniversityIdentityVerifier");
    universityIdentityVerifier = await UniversityIdentityVerifier.deploy(UNIVERSITY_NAME);
    await universityIdentityVerifier.waitForDeployment();
  });

  describe("Deployment", function () {
    it("Should set the correct university name", async function () {
      const info = await universityIdentityVerifier.getUniversityInfo();
      expect(info[0]).to.equal(UNIVERSITY_NAME);
    });

    it("Should set the deployer as university admin", async function () {
      const info = await universityIdentityVerifier.getUniversityInfo();
      expect(info[1]).to.equal(owner.address);
    });

    it("Should be unpaused by default", async function () {
      expect(await universityIdentityVerifier.paused()).to.be.false;
    });

    it("Should grant UNIVERSITY_ADMIN_ROLE to deployer", async function () {
      const UNIVERSITY_ADMIN_ROLE = await universityIdentityVerifier.UNIVERSITY_ADMIN_ROLE();
      expect(await universityIdentityVerifier.hasRole(UNIVERSITY_ADMIN_ROLE, owner.address)).to.be.true;
    });
  });

  describe("Student Registration", function () {
    it("Should allow university admin to register a student", async function () {
      await expect(
        universityIdentityVerifier.registerStudent(
          STUDENT_ID,
          FULL_NAME,
          DATE_OF_BIRTH,
          ENROLLMENT_YEAR,
          GRADUATION_YEAR
        )
      ).to.emit(universityIdentityVerifier, "StudentRegistered")
        .withArgs(STUDENT_ID, FULL_NAME, ENROLLMENT_YEAR);

      const studentData = await universityIdentityVerifier.getStudent(STUDENT_ID);
      expect(studentData.studentId).to.equal(STUDENT_ID);
      expect(studentData.fullName).to.equal(FULL_NAME);
      expect(studentData.isActive).to.be.true;
    });

    it("Should prevent duplicate student registration", async function () {
      await universityIdentityVerifier.registerStudent(
        STUDENT_ID,
        FULL_NAME,
        DATE_OF_BIRTH,
        ENROLLMENT_YEAR,
        GRADUATION_YEAR
      );

      await expect(
        universityIdentityVerifier.registerStudent(
          STUDENT_ID,
          "Jane Doe",
          "2001-02-20",
          2024,
          2028
        )
      ).to.be.revertedWith("Student ID already exists");
    });

    it("Should prevent empty student ID", async function () {
      await expect(
        universityIdentityVerifier.registerStudent(
          "",
          FULL_NAME,
          DATE_OF_BIRTH,
          ENROLLMENT_YEAR,
          GRADUATION_YEAR
        )
      ).to.be.revertedWith("Student ID cannot be empty");
    });

    it("Should prevent empty full name", async function () {
      await expect(
        universityIdentityVerifier.registerStudent(
          STUDENT_ID,
          "",
          DATE_OF_BIRTH,
          ENROLLMENT_YEAR,
          GRADUATION_YEAR
        )
      ).to.be.revertedWith("Full name cannot be empty");
    });

    it("Should prevent invalid enrollment year", async function () {
      await expect(
        universityIdentityVerifier.registerStudent(
          STUDENT_ID,
          FULL_NAME,
          DATE_OF_BIRTH,
          1800, // Invalid year
          GRADUATION_YEAR
        )
      ).to.be.revertedWith("Invalid enrollment year");
    });

    it("Should prevent graduation year before enrollment year", async function () {
      await expect(
        universityIdentityVerifier.registerStudent(
          STUDENT_ID,
          FULL_NAME,
          DATE_OF_BIRTH,
          ENROLLMENT_YEAR,
          2020 // Before enrollment year
        )
      ).to.be.revertedWith("Graduation year must be after enrollment year");
    });

    it("Should prevent non-admin from registering students", async function () {
      await expect(
        universityIdentityVerifier.connect(otherAccount).registerStudent(
          STUDENT_ID,
          FULL_NAME,
          DATE_OF_BIRTH,
          ENROLLMENT_YEAR,
          GRADUATION_YEAR
        )
      ).to.be.revertedWithCustomError(universityIdentityVerifier, "AccessControlUnauthorizedAccount");
    });
  });

  describe("Student Status Management", function () {
    beforeEach(async function () {
      await universityIdentityVerifier.registerStudent(
        STUDENT_ID,
        FULL_NAME,
        DATE_OF_BIRTH,
        ENROLLMENT_YEAR,
        GRADUATION_YEAR
      );
    });

    it("Should allow university admin to update student status", async function () {
      await expect(
        universityIdentityVerifier.updateStudentStatus(STUDENT_ID, false)
      ).to.emit(universityIdentityVerifier, "StudentStatusUpdated")
        .withArgs(STUDENT_ID, false);

      const studentData = await universityIdentityVerifier.getStudent(STUDENT_ID);
      expect(studentData.isActive).to.be.false;
    });

    it("Should prevent updating non-existent student", async function () {
      await expect(
        universityIdentityVerifier.updateStudentStatus("NON-EXISTENT", false)
      ).to.be.revertedWith("Student not found");
    });

    it("Should prevent non-admin from updating student status", async function () {
      await expect(
        universityIdentityVerifier.connect(otherAccount).updateStudentStatus(STUDENT_ID, false)
      ).to.be.revertedWithCustomError(universityIdentityVerifier, "AccessControlUnauthorizedAccount");
    });
  });

  describe("Student Verification", function () {
    beforeEach(async function () {
      await universityIdentityVerifier.registerStudent(
        STUDENT_ID,
        FULL_NAME,
        DATE_OF_BIRTH,
        ENROLLMENT_YEAR,
        GRADUATION_YEAR
      );
    });

    it("Should verify active student correctly", async function () {
      const [isValid, studentData] = await universityIdentityVerifier.verifyStudent(STUDENT_ID);
      
      expect(isValid).to.be.true;
      expect(studentData.studentId).to.equal(STUDENT_ID);
      expect(studentData.fullName).to.equal(FULL_NAME);
      expect(studentData.isActive).to.be.true;
    });

    it("Should return false for non-existent student", async function () {
      const [isValid, studentData] = await universityIdentityVerifier.verifyStudent("NON-EXISTENT");
      
      expect(isValid).to.be.false;
      expect(studentData.studentId).to.equal("");
    });

    it("Should return false for inactive student", async function () {
      await universityIdentityVerifier.updateStudentStatus(STUDENT_ID, false);
      
      const [isValid, studentData] = await universityIdentityVerifier.verifyStudent(STUDENT_ID);
      
      expect(isValid).to.be.false;
      expect(studentData.isActive).to.be.false;
    });

    it("Should allow anyone to verify students (public function)", async function () {
      const [isValid, studentData] = await universityIdentityVerifier.connect(otherAccount).verifyStudent(STUDENT_ID);
      
      expect(isValid).to.be.true;
      expect(studentData.studentId).to.equal(STUDENT_ID);
    });
  });

  describe("Role Management", function () {
    it("Should allow admin to grant verifier role", async function () {
      const VERIFIER_ROLE = await universityIdentityVerifier.VERIFIER_ROLE();
      
      await universityIdentityVerifier.grantVerifierRole(verifier.address);
      
      expect(await universityIdentityVerifier.hasRole(VERIFIER_ROLE, verifier.address)).to.be.true;
    });

    it("Should allow admin to revoke verifier role", async function () {
      const VERIFIER_ROLE = await universityIdentityVerifier.VERIFIER_ROLE();
      
      await universityIdentityVerifier.grantVerifierRole(verifier.address);
      await universityIdentityVerifier.revokeVerifierRole(verifier.address);
      
      expect(await universityIdentityVerifier.hasRole(VERIFIER_ROLE, verifier.address)).to.be.false;
    });

    it("Should prevent non-admin from granting roles", async function () {
      await expect(
        universityIdentityVerifier.connect(otherAccount).grantVerifierRole(verifier.address)
      ).to.be.revertedWithCustomError(universityIdentityVerifier, "AccessControlUnauthorizedAccount");
    });
  });

  describe("Contract Pausing", function () {
    it("Should allow admin to pause the contract", async function () {
      await universityIdentityVerifier.pause();
      expect(await universityIdentityVerifier.paused()).to.be.true;
    });

    it("Should allow admin to unpause the contract", async function () {
      await universityIdentityVerifier.pause();
      await universityIdentityVerifier.unpause();
      expect(await universityIdentityVerifier.paused()).to.be.false;
    });

    it("Should prevent operations when paused", async function () {
      await universityIdentityVerifier.pause();
      
      await expect(
        universityIdentityVerifier.registerStudent(
          STUDENT_ID,
          FULL_NAME,
          DATE_OF_BIRTH,
          ENROLLMENT_YEAR,
          GRADUATION_YEAR
        )
      ).to.be.revertedWithCustomError(universityIdentityVerifier, "EnforcedPause");
    });

    it("Should prevent non-admin from pausing", async function () {
      await expect(
        universityIdentityVerifier.connect(otherAccount).pause()
      ).to.be.revertedWithCustomError(universityIdentityVerifier, "AccessControlUnauthorizedAccount");
    });
  });

  describe("Statistics and Information", function () {
    it("Should return correct total student count", async function () {
      expect(await universityIdentityVerifier.getTotalStudents()).to.equal(0);
      
      await universityIdentityVerifier.registerStudent(
        STUDENT_ID,
        FULL_NAME,
        DATE_OF_BIRTH,
        ENROLLMENT_YEAR,
        GRADUATION_YEAR
      );
      
      expect(await universityIdentityVerifier.getTotalStudents()).to.equal(1);
    });

    it("Should return correct university information", async function () {
      const info = await universityIdentityVerifier.getUniversityInfo();
      
      expect(info[0]).to.equal(UNIVERSITY_NAME);
      expect(info[1]).to.equal(owner.address);
      expect(info[2]).to.equal(0);
    });

    it("Should check if student exists", async function () {
      expect(await universityIdentityVerifier.studentExists(STUDENT_ID)).to.be.false;
      
      await universityIdentityVerifier.registerStudent(
        STUDENT_ID,
        FULL_NAME,
        DATE_OF_BIRTH,
        ENROLLMENT_YEAR,
        GRADUATION_YEAR
      );
      
      expect(await universityIdentityVerifier.studentExists(STUDENT_ID)).to.be.true;
    });
  });

  describe("Use Case Scenarios", function () {
    it("Should handle student program verification scenario", async function () {
      // Register a student
      await universityIdentityVerifier.registerStudent(
        STUDENT_ID,
        FULL_NAME,
        DATE_OF_BIRTH,
        ENROLLMENT_YEAR,
        GRADUATION_YEAR
      );

      // Program organizer verifies student
      const [isValid, studentData] = await universityIdentityVerifier.connect(otherAccount).verifyStudent(STUDENT_ID);
      
      expect(isValid).to.be.true;
      expect(studentData.fullName).to.equal(FULL_NAME);
      expect(studentData.isActive).to.be.true;
    });

    it("Should handle graduated student scenario", async function () {
      // Register a student
      await universityIdentityVerifier.registerStudent(
        STUDENT_ID,
        FULL_NAME,
        DATE_OF_BIRTH,
        ENROLLMENT_YEAR,
        GRADUATION_YEAR
      );

      // Simulate graduation by deactivating student
      await universityIdentityVerifier.updateStudentStatus(STUDENT_ID, false);
      
      // Verification should fail for graduated student
      const [isValid, studentData] = await universityIdentityVerifier.verifyStudent(STUDENT_ID);
      expect(isValid).to.be.false;
    });

    it("Should handle multiple students scenario", async function () {
      const studentIds = ["STU-001", "STU-002", "STU-003"];
      
      for (let i = 0; i < studentIds.length; i++) {
        await universityIdentityVerifier.registerStudent(
          studentIds[i],
          `Student ${i + 1}`,
          "2000-01-01",
          2024,
          2028
        );
      }
      
      expect(await universityIdentityVerifier.getTotalStudents()).to.equal(3);
      
      // Verify all students
      for (let i = 0; i < studentIds.length; i++) {
        const [isValid, studentData] = await universityIdentityVerifier.verifyStudent(studentIds[i]);
        expect(isValid).to.be.true;
        expect(studentData.studentId).to.equal(studentIds[i]);
      }
    });
  });
}); 