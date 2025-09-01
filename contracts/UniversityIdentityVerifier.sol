// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "@openzeppelin/contracts/access/AccessControl.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

/**
 * @title UniversityIdentityVerifier
 * @dev A smart contract for university student identity verification
 * @dev Designed for a single university to manage student identities
 */
contract UniversityIdentityVerifier is AccessControl, Pausable, ReentrancyGuard {
    // Custom errors for gas efficiency
    error StudentAlreadyExists();
    error StudentNotFound();
    error InvalidEnrollmentYear();
    error InvalidGraduationYear();
    error UnauthorizedAccess();
    error StudentNotActive();
    error WalletAlreadyRegistered();

    // Role definitions
    bytes32 public constant UNIVERSITY_ADMIN_ROLE = keccak256("UNIVERSITY_ADMIN_ROLE");
    bytes32 public constant VERIFIER_ROLE = keccak256("VERIFIER_ROLE");
    bytes32 public constant STUDENT_ROLE = keccak256("STUDENT_ROLE");

    // Student structure
    struct Student {
        string studentId;
        string fullName;
        string dateOfBirth;
        uint256 enrollmentYear;
        uint256 graduationYear;
        address walletAddress;
        bool isActive;
        uint256 createdAt;
        uint256 updatedAt;
    }

    // State variables
    mapping(string => Student) public students;
    mapping(string => bool) public studentIdExists;
    mapping(address => string) public addressToStudentId;
    
    uint256 private _studentCount;
    string[] private studentIdsArray;
    string public universityName;
    address public universityAdmin;

    // Events
    event StudentRegistered(string indexed studentId, string fullName, uint256 enrollmentYear, address walletAddress);
    event StudentStatusUpdated(string indexed studentId, bool isActive);
    event StudentVerified(string indexed studentId, bool isValid);

    /**
     * @dev Constructor sets up the university admin
     * @param _universityName Name of the university
     */
    constructor(string memory _universityName) {
        universityName = _universityName;
        universityAdmin = msg.sender;
        
        // Grant roles
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(UNIVERSITY_ADMIN_ROLE, msg.sender);
        
        _studentCount = 0;
    }

    /**
     * @dev Register a new student
     * @param studentId Unique student ID
     * @param fullName Full name of the student
     * @param dateOfBirth Date of birth (YYYY-MM-DD format)
     * @param enrollmentYear Year of enrollment
     * @param graduationYear Expected graduation year
     * @param walletAddress Student's wallet address
     */
    function registerStudent(
        string memory studentId,
        string memory fullName,
        string memory dateOfBirth,
        uint256 enrollmentYear,
        uint256 graduationYear,
        address walletAddress
    ) external onlyRole(UNIVERSITY_ADMIN_ROLE) whenNotPaused nonReentrant {
        // Validation
        require(bytes(studentId).length > 0, "Student ID cannot be empty");
        require(bytes(fullName).length > 0, "Full name cannot be empty");
        require(!studentIdExists[studentId], "Student ID already exists");
        require(enrollmentYear >= 1900 && enrollmentYear <= 2100, "Invalid enrollment year");
        require(graduationYear > enrollmentYear, "Graduation year must be after enrollment year");
        require(walletAddress != address(0), "Invalid wallet address");
        require(bytes(addressToStudentId[walletAddress]).length == 0, "Wallet address already registered");

        // Create student record
        _studentCount++;
        students[studentId] = Student({
            studentId: studentId,
            fullName: fullName,
            dateOfBirth: dateOfBirth,
            enrollmentYear: enrollmentYear,
            graduationYear: graduationYear,
            walletAddress: walletAddress,
            isActive: true,
            createdAt: block.timestamp,
            updatedAt: block.timestamp
        });

        studentIdExists[studentId] = true;
        studentIdsArray.push(studentId);
        addressToStudentId[walletAddress] = studentId;

        // Grant student role to the wallet address
        _grantRole(STUDENT_ROLE, walletAddress);

        emit StudentRegistered(studentId, fullName, enrollmentYear, walletAddress);
    }

    /**
     * @dev Update student status (active/inactive)
     * @param studentId Student ID to update
     * @param isActive New status
     */
    function updateStudentStatus(
        string memory studentId,
        bool isActive
    ) external onlyRole(UNIVERSITY_ADMIN_ROLE) whenNotPaused {
        require(studentIdExists[studentId], "Student not found");
        
        students[studentId].isActive = isActive;
        students[studentId].updatedAt = block.timestamp;

        // Revoke student role if student is deactivated
        if (!isActive) {
            _revokeRole(STUDENT_ROLE, students[studentId].walletAddress);
        } else {
            _grantRole(STUDENT_ROLE, students[studentId].walletAddress);
        }

        emit StudentStatusUpdated(studentId, isActive);
    }

    /**
     * @dev Verify if a student exists and is active
     * @param studentId Student ID to verify
     * @return isValid Whether the student is valid and active
     * @return studentData Student information if valid
     */
    function verifyStudent(
        string memory studentId
    ) external view returns (bool isValid, Student memory studentData) {
        if (!studentIdExists[studentId]) {
            return (false, Student("", "", "", 0, 0, address(0), false, 0, 0));
        }

        Student memory student = students[studentId];
        
        if (!student.isActive) {
            return (false, student);
        }

        return (true, student);
    }

    /**
     * @dev Get student information by wallet address
     * @param walletAddress Wallet address to look up
     * @return Student information
     */
    function getStudentByAddress(
        address walletAddress
    ) external view returns (Student memory) {
        string memory studentId = addressToStudentId[walletAddress];
        require(bytes(studentId).length > 0, "No student found for this wallet address");
        return students[studentId];
    }

    /**
     * @dev Get student information
     * @param studentId Student ID
     * @return Student information
     */
    function getStudent(
        string memory studentId
    ) external view returns (Student memory) {
        require(studentIdExists[studentId], "Student not found");
        return students[studentId];
    }

    /**
     * @dev Get total number of students
     * @return Total student count
     */
    function getTotalStudents() external view returns (uint256) {
        return _studentCount;
    }

    /**
     * @dev Grant verifier role to an address
     * @param verifier Address to grant verifier role
     */
    function grantVerifierRole(
        address verifier
    ) external onlyRole(DEFAULT_ADMIN_ROLE) {
        _grantRole(VERIFIER_ROLE, verifier);
    }

    /**
     * @dev Revoke verifier role from an address
     * @param verifier Address to revoke verifier role
     */
    function revokeVerifierRole(
        address verifier
    ) external onlyRole(DEFAULT_ADMIN_ROLE) {
        _revokeRole(VERIFIER_ROLE, verifier);
    }

    /**
     * @dev Pause the contract (emergency stop)
     */
    function pause() external onlyRole(DEFAULT_ADMIN_ROLE) {
        _pause();
    }

    /**
     * @dev Unpause the contract
     */
    function unpause() external onlyRole(DEFAULT_ADMIN_ROLE) {
        _unpause();
    }

    /**
     * @dev Get university information
     * @return name University name
     * @return admin University admin address
     * @return totalStudents Total number of students
     */
    function getUniversityInfo() external view returns (
        string memory name,
        address admin,
        uint256 totalStudents
    ) {
        return (universityName, universityAdmin, _studentCount);
    }

    /**
     * @dev Check if a student ID exists
     * @param studentId Student ID to check
     * @return Whether the student ID exists
     */
    function studentExists(string memory studentId) external view returns (bool) {
        return studentIdExists[studentId];
    }

    /**
     * @dev Get all student IDs (for admin use)
     * @return Array of all student IDs
     */
    function getAllStudentIds() external view onlyRole(UNIVERSITY_ADMIN_ROLE) returns (string[] memory) {
        return studentIdsArray;
    }

    /**
     * @dev Check if a wallet address is registered as a student
     * @param walletAddress Wallet address to check
     * @return Whether the wallet address is registered
     */
    function isWalletRegistered(address walletAddress) external view returns (bool) {
        return bytes(addressToStudentId[walletAddress]).length > 0;
    }

    /**
     * @dev Get student ID for a wallet address
     * @param walletAddress Wallet address to look up
     * @return Student ID associated with the wallet address
     */
    function getStudentIdByAddress(address walletAddress) external view returns (string memory) {
        require(bytes(addressToStudentId[walletAddress]).length > 0, "No student found for this wallet address");
        return addressToStudentId[walletAddress];
    }
}