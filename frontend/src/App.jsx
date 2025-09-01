import React, { useState, useEffect } from "react";
import { ethers } from "ethers";
import Web3Modal from "web3modal";
import { QRCodeCanvas } from "qrcode.react";
import { saveAs } from "file-saver";
import jsQR from "jsqr";

import contractABI from "./contractABI.json";

const localhost_contract_address = import.meta.env
    .VITE_LOCALHOST_CONTRACT_ADDRESS;
const sepolia_contract_address = import.meta.env.VITE_SEPOLIA_CONTRACT_ADDRESS;
const amoy_contract_address = import.meta.env.VITE_AMOY_CONTRACT_ADDRESS;
const alchemy_api_key = import.meta.env.VITE_ALCHEMY_API_KEY

// Network configurations
const NETWORKS = {
    localhost: {
        name: "Local Network",
        chainId: "0x7A69",
        rpcUrl: "http://localhost:8545",
        explorer: "http://localhost:8545",
        color: "#10b981",
        token: "ETH",
    },
    sepolia: {
        name: "Sepolia",
        chainId: "0xAA36A7",
        rpcUrl: `https://eth-sepolia.g.alchemy.com/v2/${alchemy_api_key}`,
        explorer: "https://sepolia.etherscan.io",
        color: "#6366f1",
        token: "ETH",
    },
    amoy: {
        name: "Polygon Amoy",
        chainId: "0x13881",
        rpcUrl: `https://polygon-amoy.g.alchemy.com/v2/${alchemy_api_key}`,
        explorer: "https://amoy.polygonscan.com",
        color: "#8b5cf6",
        token: "MATIC",
    },
};

// Contract addresses (will be updated after deployment)
const CONTRACT_ADDRESSES = {
    localhost: localhost_contract_address, // Local deployment
    sepolia: sepolia_contract_address, // Will be updated
    amoy: amoy_contract_address, // Will be updated
};

const getNetworkNameFromChainId = (chainId) => {
    chainId = BigInt(chainId);
    if (chainId === 31337n) return "localhost";
    if (chainId === 11155111n) return "sepolia";
    if (chainId === 80002n) return "amoy";
    return "unknown";
};

const NetworkDropdown = ({
    currentNetwork,
    switchNetwork,
    NETWORKS,
    isLoading,
}) => {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <div className="relative">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="flex items-center space-x-2 px-3 py-1 rounded-full text-xs font-semibold text-white"
                style={{
                    backgroundColor: currentNetwork
                        ? NETWORKS[currentNetwork].color
                        : "#6b7280",
                }}
                disabled={isLoading}>
                <span>
                    {currentNetwork
                        ? NETWORKS[currentNetwork].name
                        : "Select Network"}
                </span>
                <span>▼</span>
            </button>

            {isOpen && (
                <div className="absolute top-full left-0 mt-2 w-48 bg-white dark:bg-gray-800 rounded-lg shadow-lg z-50 border border-gray-200 dark:border-gray-700">
                    {Object.entries(NETWORKS).map(([key, network]) => (
                        <button
                            key={key}
                            onClick={() => {
                                switchNetwork(key);
                                setIsOpen(false);
                            }}
                            className="w-full text-left px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors flex items-center space-x-2"
                            disabled={isLoading}>
                            <span
                                className="w-3 h-3 rounded-full"
                                style={{
                                    backgroundColor: network.color,
                                }}></span>
                            <span>{network.name}</span>
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
};

const AdminDashboard = ({
    isLoading,
    studentForm,
    setStudentForm,
    students,
    registerStudent,
    updateStudentStatus,

    exportStudentData,
    generateQRCode,
    qrData,
}) => {
    const downloadQRCode = (studentInfo) => {
        if (qrData) {
            const canvas = document.getElementById("qrcode-canvas");
            if (canvas) {
                canvas.toBlob((blob) => {
                    saveAs(
                        blob,
                        `student-verification-${studentInfo?.studentId}.png`
                    );
                });
            }
        }
    };
    return (
        <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center">
                University Admin Dashboard
            </h2>

            {/* Student Registration */}
            <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
                    Register New Student
                </h3>
                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        registerStudent();
                    }}>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Student ID
                            </label>
                            <input
                                type="text"
                                value={studentForm.studentId}
                                onChange={(e) =>
                                    setStudentForm({
                                        ...studentForm,
                                        studentId: e.target.value,
                                    })
                                }
                                placeholder="STU-2024-001"
                                required
                                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-gray-600 dark:text-white"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Full Name
                            </label>
                            <input
                                type="text"
                                value={studentForm.fullName}
                                onChange={(e) =>
                                    setStudentForm({
                                        ...studentForm,
                                        fullName: e.target.value,
                                    })
                                }
                                placeholder="John Doe"
                                required
                                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-gray-600 dark:text-white"
                            />
                        </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Date of Birth
                            </label>
                            <input
                                type="date"
                                value={studentForm.dateOfBirth}
                                onChange={(e) =>
                                    setStudentForm({
                                        ...studentForm,
                                        dateOfBirth: e.target.value,
                                    })
                                }
                                required
                                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-gray-600 dark:text-white"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Enrollment Year
                            </label>
                            <input
                                type="number"
                                value={studentForm.enrollmentYear}
                                onChange={(e) =>
                                    setStudentForm({
                                        ...studentForm,
                                        enrollmentYear: e.target.value,
                                    })
                                }
                                placeholder="2024"
                                min="1900"
                                max="2100"
                                required
                                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-gray-600 dark:text-white"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Graduation Year
                            </label>
                            <input
                                type="number"
                                value={studentForm.graduationYear}
                                onChange={(e) =>
                                    setStudentForm({
                                        ...studentForm,
                                        graduationYear: e.target.value,
                                    })
                                }
                                placeholder="2028"
                                min="1900"
                                max="2100"
                                required
                                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-gray-600 dark:text-white"
                            />
                        </div>
                    </div>
                    <div className="mb-4">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Wallet Address
                        </label>
                        <input
                            type="text"
                            value={studentForm.walletAddress}
                            onChange={(e) =>
                                setStudentForm({
                                    ...studentForm,
                                    walletAddress: e.target.value,
                                })
                            }
                            placeholder="0x..."
                            required
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-gray-600 dark:text-white"
                        />
                    </div>
                    <button
                        type="submit"
                        disabled={isLoading}
                        className="btn-gradient text-white px-6 py-2 rounded-lg font-semibold hover:shadow-lg transition-all duration-200 disabled:opacity-50">
                        {isLoading ? "Registering..." : "Register Student"}
                    </button>
                </form>
            </div>

            {/* Student Management */}
            <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
                    Student Management
                </h3>
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="border-b border-gray-200 dark:border-gray-600">
                                <th className="text-left py-2 px-2 text-sm font-semibold text-gray-700 dark:text-gray-300">
                                    Student ID
                                </th>
                                <th className="text-left py-2 px-2 text-sm font-semibold text-gray-700 dark:text-gray-300">
                                    Name
                                </th>
                                <th className="text-left py-2 px-2 text-sm font-semibold text-gray-700 dark:text-gray-300">
                                    Wallet Address
                                </th>
                                <th className="text-left py-2 px-2 text-sm font-semibold text-gray-700 dark:text-gray-300">
                                    Enrollment
                                </th>
                                <th className="text-left py-2 px-2 text-sm font-semibold text-gray-700 dark:text-gray-300">
                                    Status
                                </th>
                                <th className="text-left py-2 px-2 text-sm font-semibold text-gray-700 dark:text-gray-300">
                                    Actions
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {students.map((student, index) => (
                                <tr
                                    key={index}
                                    className="border-b border-gray-100 dark:border-gray-600">
                                    <td className="py-2 px-2 text-sm">
                                        {student.studentId}
                                    </td>
                                    <td className="py-2 px-2 text-sm">
                                        {student.fullName}
                                    </td>
                                    <td className="py-2 px-2 text-sm font-mono">
                                        {student.walletAddress
                                            ? `${student.walletAddress.slice(
                                                  0,
                                                  8
                                              )}...${student.walletAddress.slice(
                                                  -6
                                              )}`
                                            : "N/A"}
                                    </td>
                                    <td className="py-2 px-2 text-sm">
                                        {student.enrollmentYear}
                                    </td>
                                    <td className="py-2 px-2">
                                        <span
                                            className={`px-2 py-1 rounded-full text-xs font-semibold ${
                                                student.isActive
                                                    ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
                                                    : "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200"
                                            }`}>
                                            {student.isActive
                                                ? "Active"
                                                : "Inactive"}
                                        </span>
                                    </td>
                                    <td className="py-2 px-2 space-x-2">
                                        <button
                                            onClick={() =>
                                                updateStudentStatus(
                                                    student.studentId,
                                                    !student.isActive
                                                )
                                            }
                                            className="px-3 py-1 bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-300 rounded text-xs hover:bg-gray-300 dark:hover:bg-gray-500 transition-colors">
                                            {student.isActive
                                                ? "Deactivate"
                                                : "Activate"}
                                        </button>
                                        <button
                                            onClick={() =>
                                                exportStudentData(
                                                    student.studentId
                                                )
                                            }
                                            className="px-3 py-1 bg-blue-200 dark:bg-blue-600 text-blue-700 dark:text-blue-300 rounded text-xs hover:bg-blue-300 dark:hover:bg-blue-500 transition-colors">
                                            Export
                                        </button>
                                        <button
                                            onClick={() =>
                                                generateQRCode(
                                                    student.studentId
                                                )
                                            }
                                            className="px-3 py-1 bg-green-200 dark:bg-green-600 text-green-700 dark:text-green-300 rounded text-xs hover:bg-green-300 dark:hover:bg-green-500 transition-colors">
                                            Generate QR Code
                                        </button>
                                        <button
                                            onClick={() =>
                                                downloadQRCode(student)
                                            }
                                            className="px-3 py-1 bg-green-200 dark:bg-green-600 text-green-700 dark:text-green-300 rounded text-xs hover:bg-green-300 dark:hover:bg-green-500 transition-colors">
                                            Download QR Code
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
            {qrData && (
                <div className="flex flex-col items-center p-6 bg-white rounded-lg border border-gray-200 dark:border-gray-600 mt-4">
                    <QRCodeCanvas
                        id="qrcode-canvas"
                        value={qrData}
                        size={100}
                        level="H" // High error correction
                        includeMargin={true}
                    />
                    <p className="mt-4 text-sm text-gray-600 dark:text-gray-300 text-center">
                        Scan this QR code to verify student identity
                    </p>
                </div>
            )}

            {/* System Controls */}
            {/* <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
          <span className="mr-2">⚙️</span>
          System Controls
        </h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Grant Verifier Role
            </label>
            <div className="flex space-x-2">
              <input
                type="text"
                value={verifierAddress}
                onChange={(e) => setVerifierAddress(e.target.value)}
                placeholder="0x..."
                className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-gray-600 dark:text-white"
              />
              <button
                onClick={() => {
                  if (verifierAddress) {
                    grantVerifierRole(verifierAddress);
                    setVerifierAddress('');
                  }
                }}
                className="px-4 py-2 bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-500 transition-colors"
              >
                Grant Role
              </button>
            </div>
          </div>
          <button 
            onClick={togglePause}
            className="px-4 py-2 bg-yellow-500 hover:bg-yellow-600 text-white rounded-lg font-semibold transition-colors"
          >
            Pause/Unpause System
          </button>
        </div>
      </div> */}
        </div>
    );
};

const VerifierDashboard = ({
    verificationResult,
    handleFileUpload,
    scanResult,
    verifyQRCode,
    qrVerificationResult,
}) => {
    return (
        <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center">
                Student Verification Dashboard
            </h2>

            {/* <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
                    Verify Student Identity
                </h3>
                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        verifyStudent();
                    }}>
                    <div className="mb-4">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Student ID
                        </label>
                        <input
                            type="text"
                            value={verificationForm.studentId}
                            onChange={(e) =>
                                setVerificationForm({
                                    ...verificationForm,
                                    studentId: e.target.value,
                                })
                            }
                            placeholder="STU-2024-001"
                            required
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-gray-600 dark:text-white"
                        />
                    </div>
                    <button
                        type="submit"
                        disabled={isLoading}
                        className="btn-gradient text-white px-6 py-2 rounded-lg font-semibold hover:shadow-lg transition-all duration-200 disabled:opacity-50">
                        {isLoading ? "Verifying..." : "Verify Student"}
                    </button>
                </form>
            </div> */}

            <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
                    QR Code Verification
                </h3>

                <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Upload QR Code Image to Verify
                    </label>
                    <input
                        type="file"
                        accept="image/*"
                        onChange={handleFileUpload}
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-gray-600 dark:text-white"
                    />
                </div>

                {scanResult && (
                    <div
                        className={`p-4 rounded-lg mt-4 ${
                            scanResult.error
                                ? "bg-red-100 dark:bg-red-900 border border-red-200 dark:border-red-700"
                                : "bg-green-100 dark:bg-green-900 border border-green-200 dark:border-green-700"
                        }`}>
                        <h4 className="font-semibold mb-2">Scan Result</h4>
                        {scanResult.error ? (
                            <p className="text-red-800 dark:text-red-200">
                                {scanResult.error}
                            </p>
                        ) : (
                            <div>
                                <p>
                                    <strong>Student ID:</strong>{" "}
                                    {scanResult.studentId}
                                </p>
                                <p>
                                    <strong>University:</strong>{" "}
                                    {scanResult.university}
                                </p>
                                <p>
                                    <strong>Timestamp:</strong>{" "}
                                    {new Date(
                                        scanResult.timestamp
                                    ).toLocaleString()}
                                </p>
                                <button
                                    onClick={() =>
                                        verifyQRCode(JSON.stringify(scanResult))
                                    }
                                    className="mt-2 btn-gradient text-white px-4 py-1 rounded-lg text-sm font-semibold">
                                    Verify This Student
                                </button>
                            </div>
                        )}
                    </div>
                )}
            </div>

            {(verificationResult || qrVerificationResult) && (
                <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-6">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
                        Verification Result
                    </h3>
                    <div
                        className={`p-4 rounded-lg ${
                            verificationResult?.isValid ||
                            qrVerificationResult?.isValid
                                ? "bg-green-100 dark:bg-green-900 border border-green-200 dark:border-green-700"
                                : "bg-red-100 dark:bg-red-900 border border-red-200 dark:border-red-700"
                        }`}>
                        <h4 className="font-semibold mb-2">
                            Student ID:{" "}
                            {verificationResult?.studentId ||
                                qrVerificationResult?.studentId}
                        </h4>
                        <p className="mb-3">
                            Status:{" "}
                            <strong>
                                {verificationResult?.isValid ||
                                qrVerificationResult?.isValid
                                    ? "✅ Valid Student"
                                    : "❌ Invalid or Inactive"}
                            </strong>
                        </p>
                        {verificationResult?.isValid &&
                            verificationResult?.studentData && (
                                <div className="bg-white/50 dark:bg-gray-800/50 p-3 rounded">
                                    <p>
                                        <strong>Name:</strong>{" "}
                                        {
                                            verificationResult.studentData
                                                .fullName
                                        }
                                    </p>
                                    <p>
                                        <strong>Enrollment Year:</strong>{" "}
                                        {verificationResult.studentData.enrollmentYear.toString()}
                                    </p>
                                    <p>
                                        <strong>Graduation Year:</strong>{" "}
                                        {verificationResult.studentData.graduationYear.toString()}
                                    </p>
                                    <p>
                                        <strong>Status:</strong> Active
                                    </p>
                                </div>
                            )}
                        {qrVerificationResult?.isValid &&
                            qrVerificationResult?.studentData && (
                                <div className="bg-white/50 dark:bg-gray-800/50 p-3 rounded">
                                    <p>
                                        <strong>Name:</strong>{" "}
                                        {
                                            qrVerificationResult.studentData
                                                .fullName
                                        }
                                    </p>
                                    <p>
                                        <strong>Enrollment Year:</strong>{" "}
                                        {qrVerificationResult.studentData.enrollmentYear.toString()}
                                    </p>
                                    <p>
                                        <strong>Graduation Year:</strong>{" "}
                                        {qrVerificationResult.studentData.graduationYear.toString()}
                                    </p>
                                    <p>
                                        <strong>Status:</strong> Active
                                    </p>
                                    <p>
                                        <strong>QR Generated:</strong>{" "}
                                        {new Date(
                                            qrVerificationResult.timestamp
                                        ).toLocaleString()}
                                    </p>
                                </div>
                            )}
                    </div>
                </div>
            )}
        </div>
    );
};

const StudentDashboard = ({
    universityInfo,
    currentNetwork,
    NETWORKS,
    qrData,
    generateQRCode,
    account,
    studentInfo,
}) => {
    const [scanResult, setScanResult] = useState(null);

    const downloadQRCode = () => {
        if (qrData) {
            const canvas = document.getElementById("qrcode-canvas");
            if (canvas) {
                canvas.toBlob((blob) => {
                    saveAs(
                        blob,
                        `student-verification-${studentInfo?.studentId}.png`
                    );
                });
            }
        }
    };

    const handleFileUpload = (event) => {
        const file = event.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                decodeQRCode(e.target.result);
            };
            reader.readAsDataURL(file);
        }
    };

    const decodeQRCode = (imageData) => {
        const img = new Image();
        img.onload = () => {
            const canvas = document.createElement("canvas");
            const context = canvas.getContext("2d");
            canvas.width = img.width;
            canvas.height = img.height;
            context.drawImage(img, 0, 0, img.width, img.height);

            const imageData = context.getImageData(0, 0, img.width, img.height);
            const code = jsQR(
                imageData.data,
                imageData.width,
                imageData.height
            );

            if (code) {
                try {
                    const qrData = JSON.parse(code.data);
                    setScanResult(qrData);
                } catch (error) {
                    setScanResult({ error: "Invalid QR code format" });
                    console.log(error);
                }
            } else {
                setScanResult({ error: "No QR code found in image" });
            }
        };
        img.src = imageData;
    };

    return (
        <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center">
                Student Dashboard
            </h2>

            <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
                    My Student Information
                </h3>
                {studentInfo ? (
                    <div className="space-y-2 text-sm">
                        <p>
                            <strong>Student ID:</strong> {studentInfo.studentId}
                        </p>
                        <p>
                            <strong>Name:</strong> {studentInfo.fullName}
                        </p>
                        <p>
                            <strong>University:</strong>{" "}
                            {universityInfo?.name || "Loading..."}
                        </p>
                        <p>
                            <strong>Enrollment Year:</strong>{" "}
                            {studentInfo.enrollmentYear}
                        </p>
                        <p>
                            <strong>Graduation Year:</strong>{" "}
                            {studentInfo.graduationYear}
                        </p>
                        <p>
                            <strong>Status:</strong>{" "}
                            <span
                                className={
                                    studentInfo.isActive
                                        ? "text-green-600"
                                        : "text-red-600"
                                }>
                                {studentInfo.isActive ? "Active" : "Inactive"}
                            </span>
                        </p>
                        <p>
                            <strong>Network:</strong>{" "}
                            {currentNetwork
                                ? NETWORKS[currentNetwork].name
                                : "Unknown"}
                        </p>
                        <p>
                            <strong>Wallet Address:</strong>{" "}
                            {account
                                ? `${account.slice(0, 8)}...${account.slice(
                                      -6
                                  )}`
                                : "Not connected"}
                        </p>
                    </div>
                ) : (
                    <p className="text-gray-600 dark:text-gray-300">
                        No student information found for your wallet address.
                    </p>
                )}
            </div>

            {studentInfo && studentInfo.isActive && (
                <>
                    <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-6">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
                            Student Verification QR Code
                        </h3>
                        <p className="text-gray-600 dark:text-gray-300 mb-4">
                            Generate a QR code to verify your student identity.
                        </p>

                        <button
                            onClick={() =>
                                generateQRCode(studentInfo.studentId)
                            }
                            className="btn-gradient text-white px-4 py-2 rounded-lg font-semibold hover:shadow-lg transition-all duration-200">
                            Generate My QR Code
                        </button>

                        {qrData && (
                            <div className="flex flex-col items-center p-6 bg-white rounded-lg border border-gray-200 dark:border-gray-600 mt-4">
                                <QRCodeCanvas
                                    id="qrcode-canvas"
                                    value={qrData}
                                    size={100}
                                    level="H" // High error correction
                                    includeMargin={true}
                                />
                                <p className="mt-4 text-sm text-gray-600 dark:text-gray-300 text-center">
                                    Scan this QR code to verify student identity
                                </p>
                                <div className="mt-4 flex space-x-2">
                                    <button
                                        onClick={downloadQRCode}
                                        className="px-4 py-2  text-gray-700 rounded-lg text-sm transition-colors">
                                        Download QR Code
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </>
            )}
        </div>
    );
};

function App() {
    // State management
    const [account, setAccount] = useState(null);
    const [contract, setContract] = useState(null);
    const [role, setRole] = useState("student");
    const [isLoading, setIsLoading] = useState(false);
    const [status, setStatus] = useState(null);
    const [theme, setTheme] = useState("light");
    const [currentNetwork, setCurrentNetwork] = useState(null);
    const [provider, setProvider] = useState(null);
    const [instance, setInstance] = useState(null);
    const [verifierAddress, setVerifierAddress] = useState("");

    // Student registration state
    const [studentForm, setStudentForm] = useState({
        studentId: "",
        fullName: "",
        dateOfBirth: "",
        enrollmentYear: "",
        graduationYear: "",
        walletAddress: "",
    });

    // Verification state
    const [verificationForm, setVerificationForm] = useState({
        studentId: "",
    });

    // Data state
    const [students, setStudents] = useState([]);
    const [qrData, setQrData] = useState(null);
    const [verificationResult, setVerificationResult] = useState(null);
    const [universityInfo, setUniversityInfo] = useState(null);
    const [qrVerificationResult, setQrVerificationResult] = useState(null);
    const [scanResult, setScanResult] = useState(null);
    const [studentInfo, setStudentInfo] = useState(null);
    const [userRole, setUserRole] = useState("unknown");

    // Initialize theme
    useEffect(() => {
        if (theme === "dark") {
            document.documentElement.classList.add("dark");
        } else {
            document.documentElement.classList.remove("dark");
        }
    }, [theme]);

    // Auto connect if cached
    useEffect(() => {
        const web3Modal = new Web3Modal({
            cacheProvider: true,
            providerOptions: {},
            theme: theme,
        });
        if (web3Modal.cachedProvider) {
            connectWallet();
        }
    }, []);

    // Connect wallet
    const connectWallet = async () => {
        try {
            setIsLoading(true);
            setStatus({ type: "info", message: "Connecting to wallet..." });

            const web3Modal = new Web3Modal({
                cacheProvider: true,
                providerOptions: {},
                theme: theme,
            });

            const connInstance = await web3Modal.connect();
            setInstance(connInstance);

            const providerInstance = new ethers.BrowserProvider(connInstance);

            // Get network information
            const network = await providerInstance.getNetwork();

            let networkName = getNetworkNameFromChainId(network.chainId);

            if (networkName === "unknown") {
                setStatus({
                    type: "error",
                    message:
                        "Please connect to Local Network, Sepolia, or Polygon Amoy testnet",
                });
                return;
            }

            setCurrentNetwork(networkName);
            setProvider(providerInstance);

            const signer = await providerInstance.getSigner();
            const address = await signer.getAddress();

            // Initialize contract with correct address
            const contractAddress = CONTRACT_ADDRESSES[networkName];

            // Check if contract address is set
            if (
                !contractAddress ||
                contractAddress === "0x0000000000000000000000000000000000000000"
            ) {
                setStatus({
                    type: "error",
                    message: `Contract not deployed on ${NETWORKS[networkName].name}. Please deploy first or switch to a network with a deployed contract.`,
                });

                // Still set account but not contract
                setAccount(address);
                return;
            }

            const contractInstance = new ethers.Contract(
                contractAddress,
                contractABI,
                signer
            );

            setAccount(address);
            setContract(contractInstance);
            setStatus({
                type: "success",
                message: `Connected to ${NETWORKS[networkName].name} successfully!`,
            });

            // Load university info and check user role
            await loadUniversityInfo();
            await checkUserRole(address, contractInstance);
        } catch (error) {
            setStatus({
                type: "error",
                message: `Connection failed: ${error.message}`,
            });
        } finally {
            setIsLoading(false);
        }
    };

    // Check user role
    const checkUserRole = async (address, contractInstance) => {
        try {
            // Check if user is admin
            const isAdmin = await contractInstance.hasRole(
                ethers.id("UNIVERSITY_ADMIN_ROLE"),
                address
            );
            if (isAdmin) {
                setUserRole("admin");
                setRole("admin");
                await loadStudents();
                return;
            }

            // Check if user is verifier
            const isVerifier = await contractInstance.hasRole(
                ethers.id("VERIFIER_ROLE"),
                address
            );
            if (isVerifier) {
                setUserRole("verifier");
                setRole("verifier");
                return;
            }

            // Check if user is a student
            // const studentIds = await contractInstance.getAllStudentIds();
            // for (const studentId of studentIds) {
            //   const [isValid, studentData] = await contractInstance.verifyStudent(studentId);
            //   if (isValid && studentData.walletAddress === address) {
            //     setUserRole('student');
            //     setRole('student');
            //     setStudentInfo({
            //       studentId,
            //       fullName: studentData.fullName,
            //       dateOfBirth: studentData.dateOfBirth,
            //       enrollmentYear: studentData.enrollmentYear.toString(),
            //       graduationYear: studentData.graduationYear.toString(),
            //       isActive: isValid,
            //       walletAddress: studentData.walletAddress
            //     });
            //     return;
            //   }
            // }
            // Check if user is a student (using the new getStudentByAddress function)
            try {
                const studentData = await contractInstance.getStudentByAddress(
                    address
                );
                if (studentData.walletAddress === address) {
                    setUserRole("student");
                    setRole("student");
                    setStudentInfo({
                        studentId: studentData.studentId,
                        fullName: studentData.fullName,
                        dateOfBirth: studentData.dateOfBirth,
                        enrollmentYear: studentData.enrollmentYear.toString(),
                        graduationYear: studentData.graduationYear.toString(),
                        isActive: studentData.isActive,
                        walletAddress: studentData.walletAddress,
                    });
                    return;
                }
            } catch (error) {
                console.log("No student found for this wallet address", error);
            }

            // If none of the above, user is a verifier (can only verify)
            setUserRole("verifier");
            setRole("verifier");
        } catch (error) {
            console.error("Error checking user role:", error);
            setUserRole("verifier");
            setRole("verifier");
        }
    };

    // Disconnect wallet
    const disconnectWallet = async () => {
        try {
            if (instance && instance.close) {
                await instance.close();
            }

            const web3Modal = new Web3Modal({
                cacheProvider: true,
                providerOptions: {},
                theme: theme,
            });

            web3Modal.clearCachedProvider();

            setAccount(null);
            setContract(null);
            setCurrentNetwork(null);
            setProvider(null);
            setInstance(null);
            setUserRole("unknown");
            setStudentInfo(null);
            setStatus({ type: "info", message: "Wallet disconnected" });
        } catch (error) {
            console.error("Error disconnecting wallet:", error);
        }
    };

    // Add wallet listeners
    useEffect(() => {
        if (!instance) return;

        const handleAccountsChanged = (accounts) => {
            if (accounts.length > 0) {
                setAccount(accounts[0]);
                checkUserRole(accounts[0], contract);
            } else {
                disconnectWallet();
            }
        };

        const handleChainChanged = async (chainIdHex) => {
            const chainId = parseInt(chainIdHex, 16);
            const networkName = getNetworkNameFromChainId(chainId);
            if (networkName === "unknown") {
                setStatus({
                    type: "error",
                    message: "Switched to unsupported network",
                });
                return;
            }
            setCurrentNetwork(networkName);

            const providerInstance = new ethers.BrowserProvider(instance);
            setProvider(providerInstance);

            const signer = await providerInstance.getSigner();
            const contractAddress = CONTRACT_ADDRESSES[networkName];

            if (
                contractAddress &&
                contractAddress !== "0x0000000000000000000000000000000000000000"
            ) {
                const contractInstance = new ethers.Contract(
                    contractAddress,
                    contractABI,
                    signer
                );
                setContract(contractInstance);
                checkUserRole(await signer.getAddress(), contractInstance);
            } else {
                setContract(null);
                setStatus({
                    type: "warning",
                    message: `Contract not deployed on ${NETWORKS[networkName].name}`,
                });
            }

            await loadUniversityInfo();
            await loadStudents();
        };

        const handleDisconnect = () => {
            disconnectWallet();
        };

        instance.on("accountsChanged", handleAccountsChanged);
        instance.on("chainChanged", handleChainChanged);
        instance.on("disconnect", handleDisconnect);

        return () => {
            if (instance.removeListener) {
                instance.removeListener(
                    "accountsChanged",
                    handleAccountsChanged
                );
                instance.removeListener("chainChanged", handleChainChanged);
                instance.removeListener("disconnect", handleDisconnect);
            }
        };
    }, [instance]);

    // Switch network
    const switchNetwork = async (targetNetwork) => {
        try {
            setIsLoading(true);

            if (!instance) {
                setStatus({
                    type: "error",
                    message: "Please connect wallet first",
                });
                return;
            }

            const targetChainId = NETWORKS[targetNetwork].chainId;
            const hexChainId = `0x${parseInt(targetChainId).toString(16)}`;

            try {
                await instance.request({
                    method: "wallet_switchEthereumChain",
                    params: [{ chainId: hexChainId }],
                });
                setStatus({
                    type: "success",
                    message: `Switched to ${NETWORKS[targetNetwork].name}`,
                });
            } catch (switchError) {
                // This error code indicates that the chain has not been added to MetaMask
                if (switchError.code === 4902) {
                    try {
                        await instance.request({
                            method: "wallet_addEhereumChain",
                            params: [
                                {
                                    chainId: hexChainId,
                                    chainName: NETWORKS[targetNetwork].name,
                                    rpcUrls: [NETWORKS[targetNetwork].rpcUrl],
                                    nativeCurrency: {
                                        name: NETWORKS[targetNetwork].token,
                                        symbol: NETWORKS[targetNetwork].token,
                                        decimals: 18,
                                    },
                                    blockExplorerUrls: [
                                        NETWORKS[targetNetwork].explorer,
                                    ],
                                },
                            ],
                        });
                        setStatus({
                            type: "success",
                            message: `Added and switched to ${NETWORKS[targetNetwork].name}`,
                        });
                    } catch (addError) {
                        setStatus({
                            type: "error",
                            message: `Failed to add network: ${addError.message}`,
                        });
                    }
                } else {
                    setStatus({
                        type: "error",
                        message: `Network switch failed: ${switchError.message}`,
                    });
                }
            }
        } catch (error) {
            setStatus({
                type: "error",
                message: `Network operation failed: ${error.message}`,
            });
        } finally {
            setIsLoading(false);
        }
    };

    // Load university information
    const loadUniversityInfo = async () => {
        try {
            if (contract) {
                const info = await contract.getUniversityInfo();
                setUniversityInfo({
                    name: info[0],
                    admin: info[1],
                    totalStudents: info[2].toString(),
                });
            }
        } catch (error) {
            console.error("Error loading university info:", error);
        }
    };

    // Register student
    const registerStudent = async () => {
        try {
            setIsLoading(true);
            const tx = await contract.registerStudent(
                studentForm.studentId,
                studentForm.fullName,
                studentForm.dateOfBirth,
                parseInt(studentForm.enrollmentYear),
                parseInt(studentForm.graduationYear),
                studentForm.walletAddress
            );

            await tx.wait();
            setStatus({
                type: "success",
                message: "Student registered successfully!",
            });

            // Reset form
            setStudentForm({
                studentId: "",
                fullName: "",
                dateOfBirth: "",
                enrollmentYear: "",
                graduationYear: "",
                walletAddress: "",
            });

            // Reload data
            await loadStudents();
            await loadUniversityInfo();
        } catch (error) {
            setStatus({
                type: "error",
                message: `Registration failed: ${error.message}`,
            });
        } finally {
            setIsLoading(false);
        }
    };

    // Update student status
    const updateStudentStatus = async (studentId, newActiveStatus) => {
        try {
            setIsLoading(true);
            const tx = await contract.updateStudentStatus(
                studentId,
                newActiveStatus
            );
            await tx.wait();
            setStatus({
                type: "success",
                message: "Student status updated successfully!",
            });
            await loadStudents();
        } catch (error) {
            setStatus({
                type: "error",
                message: `Status update failed: ${error.message}`,
            });
        } finally {
            setIsLoading(false);
        }
    };

    // Verify student
    const verifyStudent = async () => {
        try {
            setIsLoading(true);
            const [isValid, studentData] = await contract.verifyStudent(
                verificationForm.studentId
            );

            setVerificationResult({
                isValid,
                studentData: isValid ? studentData : null,
                studentId: verificationForm.studentId,
            });

            setStatus({
                type: isValid ? "success" : "error",
                message: isValid
                    ? "Student verified successfully!"
                    : "Student not found or inactive.",
            });
        } catch (error) {
            setStatus({
                type: "error",
                message: `Verification failed: ${error.message}`,
            });
        } finally {
            setIsLoading(false);
        }
    };

    // Load students with actual contract calls
    const loadStudents = async () => {
        try {
            if (!contract) {
                setStatus({
                    type: "warning",
                    message:
                        "Contract not available. Please deploy contract first.",
                });
                return;
            }

            const studentIds = await contract.getAllStudentIds();
            const studentsList = [];

            for (const studentId of studentIds) {
                const [isValid, studentData] = await contract.verifyStudent(
                    studentId
                );
                studentsList.push({
                    studentId,
                    fullName: studentData.fullName,
                    walletAddress: studentData.walletAddress,
                    dateOfBirth: studentData.dateOfBirth,
                    enrollmentYear: studentData.enrollmentYear.toString(),
                    graduationYear: studentData.graduationYear.toString(),
                    isActive: isValid,
                });
            }

            setStudents(studentsList);
        } catch (error) {
            console.error("Error loading students:", error);
            setStatus({
                type: "error",
                message: `Failed to load students: ${error.message}`,
            });
        }
    };

    // Generate QR code for student verification
    const generateQRCode = async (studentId) => {
        try {
            // First verify the student exists
            const [isValid, studentData] = await contract.verifyStudent(
                studentId
            );

            if (!isValid) {
                setStatus({
                    type: "error",
                    message: "Student not found or inactive",
                });
                return;
            }

            // Check if user is allowed to generate QR code for this student
            if (
                userRole === "student" &&
                studentData.walletAddress !== account
            ) {
                setStatus({
                    type: "error",
                    message:
                        "You can only generate QR code for your own student ID",
                });
                return;
            }

            const qrDataObj = {
                studentId: studentId,
                university: universityInfo?.name || "University",
                timestamp: Date.now(),
            };

            setQrData(JSON.stringify(qrDataObj));
            setStatus({
                type: "success",
                message: "QR code generated successfully!",
            });
        } catch (error) {
            setStatus({
                type: "error",
                message: `Failed to generate QR code: ${error.message}`,
            });
        }
    };

    // Add function to verify QR code data
    const verifyQRCode = async (qrDataString) => {
        try {
            setIsLoading(true);

            let qrData;
            try {
                qrData = JSON.parse(qrDataString);
            } catch (error) {
                setQrVerificationResult({
                    isValid: false,
                    error: "Invalid QR code data format",
                });
                console.log(error);
                return;
            }

            // Verify the student using the contract
            const [isValid, studentData] = await contract.verifyStudent(
                qrData.studentId
            );

            setQrVerificationResult({
                isValid,
                studentId: qrData.studentId,
                studentData: isValid ? studentData : null,
                timestamp: qrData.timestamp,
                university: qrData.university,
            });

            setStatus({
                type: isValid ? "success" : "error",
                message: isValid
                    ? "Student verified successfully!"
                    : "Student not found or inactive.",
            });
        } catch (error) {
            setQrVerificationResult({
                isValid: false,
                error: `Verification failed: ${error.message}`,
            });
            setStatus({
                type: "error",
                message: `Verification failed: ${error.message}`,
            });
        } finally {
            setIsLoading(false);
        }
    };

    // Handle file upload for QR code scanning
    const handleFileUpload = (event) => {
        const file = event.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                decodeQRCode(e.target.result);
            };
            reader.readAsDataURL(file);
        }
    };

    const decodeQRCode = (imageSrc) => {
        const img = new Image();
        img.crossOrigin = "anonymous"; // important for some files

        img.onload = () => {
            const canvas = document.createElement("canvas");
            const context = canvas.getContext("2d");

            canvas.width = img.width;
            canvas.height = img.height;
            context.drawImage(img, 0, 0, img.width, img.height);

            const imgData = context.getImageData(0, 0, img.width, img.height);
            const code = jsQR(imgData.data, imgData.width, imgData.height);

            if (code) {
                try {
                    const qrData = JSON.parse(code.data);
                    setScanResult(qrData);
                } catch {
                    setScanResult({ error: "Invalid QR code format" });
                }
            } else {
                setScanResult({ error: "No QR code found in image" });
            }
        };

        img.src = imageSrc;
    };

    // Export student data
    const exportStudentData = (studentId) => {
        const student = students.find((s) => s.studentId === studentId);
        if (student) {
            const exportData = {
                student: student,
                university: universityInfo?.name,
                verificationUrl: `${window.location.origin}/verify`,
                network: currentNetwork
                    ? NETWORKS[currentNetwork].name
                    : "Unknown",
                exportedAt: new Date().toISOString(),
            };

            saveAs(
                new Blob([JSON.stringify(exportData, null, 2)]),
                `student-${studentId}.json`
            );
        }
    };

    // Grant verifier role
    const grantVerifierRole = async (address) => {
        try {
            setIsLoading(true);
            const tx = await contract.grantVerifierRole(address);
            await tx.wait();
            setStatus({
                type: "success",
                message: "Verifier role granted successfully!",
            });
        } catch (error) {
            setStatus({
                type: "error",
                message: `Failed to grant verifier role: ${error.message}`,
            });
        } finally {
            setIsLoading(false);
        }
    };

    // Pause/Unpause contract
    const togglePause = async () => {
        let isPaused;
        try {
            setIsLoading(true);
            isPaused = await contract.paused();
            const tx = isPaused
                ? await contract.unpause()
                : await contract.pause();
            await tx.wait();
            setStatus({
                type: "success",
                message: `Contract ${
                    isPaused ? "unpaused" : "paused"
                } successfully!`,
            });
        } catch (error) {
            setStatus({
                type: "error",
                message: `Failed to toggle contract pause: ${error.message}`,
            });
        } finally {
            setIsLoading(false);
        }
    };

    // Load data on contract change
    useEffect(() => {
        if (contract) {
            loadUniversityInfo();
            if (userRole === "admin") {
                loadStudents();
            }
        }
    }, [contract, userRole]);

    // Role options based on user role
    const getRoleOptions = () => {
        const options = [];

        if (userRole === "admin") {
            options.push({
                id: "admin",
                label: "University Admin",
                color: "btn-primary",
            });
        }

        if (userRole === "verifier" || userRole === "admin") {
            options.push({
                id: "verifier",
                label: "Verifier",
                color: "from-green-500 to-green-600",
            });
        }

        if (userRole === "student") {
            options.push({
                id: "student",
                label: "Student",
                color: "from-purple-500 to-purple-600",
            });
        }

        return options;
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
            {/* Header */}
            <header className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg border-b border-gray-200 dark:border-gray-700 sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center wrap h-16">
                        <div className="flex items-center space-x-3">
                            <h1 className="text-2xl font-bold gradient-text">
                                University Identity Verifier System
                            </h1>
                        </div>

                        <div className="flex items-center space-x-4">
                            <NetworkDropdown
                                currentNetwork={currentNetwork}
                                switchNetwork={switchNetwork}
                                NETWORKS={NETWORKS}
                                isLoading={isLoading}
                            />

                            {universityInfo && (
                                <span className="px-3 py-1 bg-gradient-to-r  text-gray-700 dark:text-white rounded-full text-xs font-semibold">
                                    {universityInfo.name}
                                </span>
                            )}

                            <button
                                onClick={() =>
                                    setTheme(
                                        theme === "light" ? "dark" : "light"
                                    )
                                }
                                className="p-2 rounded-lg bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors">
                                {theme === "light" ? "🌙" : "☀️"}
                            </button>

                            {account ? (
                                <div className="flex items-center space-x-2">
                                    <span className="px-3 py-1 bg-gray-100 dark:bg-gray-800 rounded-lg text-sm font-mono">
                                        {account.slice(0, 6)}...
                                        {account.slice(-4)}
                                    </span>
                                    <span className="px-2 py-1 bg-blue-100 dark:bg-blue-800 text-blue-700 dark:text-blue-300 rounded-lg text-xs">
                                        {userRole}
                                    </span>
                                    <button
                                        onClick={disconnectWallet}
                                        className=" btn-disconnect px-3 py-1 bg-red-100 dark:bg-red-800 dark:text-gray-600 rounded-lg text-sm hover:bg-red-200 dark:hover:bg-red-700 transition-colors">
                                        Disconnect
                                    </button>
                                </div>
                            ) : (
                                <button
                                    onClick={connectWallet}
                                    disabled={isLoading}
                                    className="btn-gradient text-white px-6 py-2 rounded-lg font-semibold hover:shadow-lg transition-all duration-200 disabled:opacity-50">
                                    {isLoading
                                        ? "Connecting..."
                                        : "Connect Wallet"}
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {!account ? (
                    <div className="text-center py-20">
                        <h2 className="text-4xl font-bold gradient-text mb-6">
                            Welcome to University Identity Verification System
                        </h2>
                        <p className="text-xl text-gray-600 dark:text-gray-300 mb-12 max-w-2xl mx-auto">
                            Connect your wallet to get started with student
                            identity verification on blockchain.
                        </p>

                        {/* Network Selection */}
                        <div className="max-w-md mx-auto mb-8">
                            <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-4">
                                Choose Your Network
                            </h3>
                            <div className="space-y-3">
                                <button
                                    onClick={() => switchNetwork("localhost")}
                                    disabled={isLoading}
                                    className="w-full btn-gradient-secondary text-white px-6 py-3 rounded-lg font-semibold hover:shadow-lg transition-all duration-200 disabled:opacity-50">
                                    🟢 Local Network (Recommended for Testing)
                                </button>
                                <button
                                    onClick={() => switchNetwork("sepolia")}
                                    disabled={isLoading}
                                    className="w-full btn-gradient-secondary text-white px-6 py-3 rounded-lg font-semibold hover:shadow-lg transition-all duration-200 disabled:opacity-50">
                                    🟣 Sepolia Testnet
                                </button>
                                <button
                                    onClick={() => switchNetwork("amoy")}
                                    disabled={isLoading}
                                    className="w-full btn-gradient-secondary text-white px-6 py-3 rounded-lg font-semibold hover:shadow-lg transition-all duration-200 disabled:opacity-50">
                                    🟢 Polygon Amoy
                                </button>
                            </div>
                        </div>

                        <button
                            onClick={connectWallet}
                            className="btn-gradient text-white px-8 py-3 rounded-lg text-lg font-semibold hover:shadow-lg transition-all duration-200">
                            Connect Wallet
                        </button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                        {/* Sidebar */}
                        <div className="lg:col-span-1">
                            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 sticky top-24">
                                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
                                    User Role
                                </h3>

                                <div className="space-y-2">
                                    {getRoleOptions().map((roleOption) => (
                                        <button
                                            key={roleOption.id}
                                            onClick={() =>
                                                setRole(roleOption.id)
                                            }
                                            className={`w-full text-left p-3 rounded-lg transition-all duration-200  ${
                                                role === roleOption.id
                                                    ? `bg-gradient-to-br ${roleOption.color} text-gray-700`
                                                    : "bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-800 hover:bg-gray-200 dark:hover:bg-gray-600"
                                            }`}>
                                            {roleOption.label}
                                        </button>
                                    ))}
                                </div>

                                {/* Network Info */}
                                {currentNetwork && (
                                    <div className="mt-6 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                                        <h4 className="font-semibold text-gray-900 dark:text-white mb-3">
                                            Network Info
                                        </h4>
                                        <div className="space-y-2 text-sm">
                                            <p>
                                                <span className="font-medium">
                                                    Network:
                                                </span>{" "}
                                                {NETWORKS[currentNetwork].name}
                                            </p>
                                            <p>
                                                <span className="font-medium">
                                                    Token:
                                                </span>{" "}
                                                {NETWORKS[currentNetwork].token}
                                            </p>
                                            <a
                                                href={
                                                    NETWORKS[currentNetwork]
                                                        .explorer
                                                }
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="text-primary-600 hover:text-primary-700 dark:text-primary-400">
                                                View on Explorer →
                                            </a>
                                        </div>
                                    </div>
                                )}

                                {status && (
                                    <div
                                        className={`mt-4 p-3 rounded-lg text-sm ${
                                            status.type === "success"
                                                ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
                                                : status.type === "error"
                                                ? "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200"
                                                : "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200"
                                        }`}>
                                        {status.message}
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Dashboard */}
                        <div className="lg:col-span-3">
                            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
                                {role === "admin" && (
                                    <AdminDashboard
                                        contract={contract}
                                        isLoading={isLoading}
                                        setIsLoading={setIsLoading}
                                        status={status}
                                        setStatus={setStatus}
                                        studentForm={studentForm}
                                        setStudentForm={setStudentForm}
                                        students={students}
                                        registerStudent={registerStudent}
                                        updateStudentStatus={
                                            updateStudentStatus
                                        }
                                        grantVerifierRole={grantVerifierRole}
                                        togglePause={togglePause}
                                        universityInfo={universityInfo}
                                        verifierAddress={verifierAddress}
                                        setVerifierAddress={setVerifierAddress}
                                        loadStudents={loadStudents}
                                        exportStudentData={exportStudentData}
                                        generateQRCode={generateQRCode}
                                        qrData={qrData}
                                    />
                                )}

                                {role === "verifier" && (
                                    <VerifierDashboard
                                        isLoading={isLoading}
                                        setIsLoading={setIsLoading}
                                        status={status}
                                        setStatus={setStatus}
                                        verificationForm={verificationForm}
                                        setVerificationForm={
                                            setVerificationForm
                                        }
                                        verificationResult={verificationResult}
                                        verifyStudent={verifyStudent}
                                        handleFileUpload={handleFileUpload}
                                        scanResult={scanResult}
                                        verifyQRCode={verifyQRCode}
                                        qrData={qrData}
                                        setQrData={setQrData}
                                        qrVerificationResult={
                                            qrVerificationResult
                                        }
                                    />
                                )}

                                {role === "student" && (
                                    <StudentDashboard
                                        universityInfo={universityInfo}
                                        currentNetwork={currentNetwork}
                                        NETWORKS={NETWORKS}
                                        qrData={qrData}
                                        setQrData={setQrData}
                                        generateQRCode={generateQRCode}
                                        account={account}
                                        contract={contract}
                                        studentInfo={studentInfo}
                                    />
                                )}
                            </div>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}

export default App;
