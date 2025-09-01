# 🏫 University Identity Verification System

A blockchain-based system for verifying student identities using smart contracts. Built with React, Solidity, and Hardhat.

## 🎯 Project Overview

This system allows universities to:
- **Register students** on the blockchain
- **Verify student identities** securely
- **Manage student status** (active/inactive)
- **Generate QR codes** for easy verification

## 🚀 How to Run and Use the System (Complete Guide)

### Step 1: Setup and Installation

1. **Clone and install dependencies**
   ```bash
   git clone https://github.com/Unique-01/identity_verification_system.git
   cd identity_verification_system 
   npm install
   cd frontend && npm install
   ```

2. **Setup environmental variables**
- Create a .env file in the root folder with the following variables
   - ALCHEMY_API_KEY=your_alchemy_api_key_here
   - PRIVATE_KEY=your_private_key_here 

- Also create another .env file in the frontend folder with the following variables
   - VITE_ALCHEMY_API_KEY= your_alchemy_api_key_here
   - VITE_SEPOLIA_CONTRACT_ADDRESS=your_sepolia_deployed_contract_address_here
   - VITE_AMOY_CONTRACT_ADDRESS=your_polygon_deployed_contract_address_here
   - VITE_LOCALHOST_CONTRACT_ADDRESS =your_local_deployed_contract_address_here

2. **Start local blockchain network**
   ```bash
   # Terminal 1: Start Hardhat node
   npx hardhat node
   ```

3. **Deploy smart contract**
   ```bash
   # Terminal 2: Deploy to local network
   npm run deploy:local
   ```

4. **Start frontend application**
   ```bash
   # Terminal 3: Start React app
   cd frontend && npm run dev
   ```

### Step 2: Connect and Test

1. **Open your browser**
   - Go to `http://localhost:5173` (or the port shown in terminal)
   - You should see the University Identity Verification System

2. **Connect MetaMask**
   - Install MetaMask if you haven't already
   - Add local network to MetaMask:
     - Network Name: `Localhost 8545`
     - RPC URL: `http://localhost:8545`
     - Chain ID: `31337`
     - Currency: `ETH`

3. **Import test account**
   - Copy one of the private keys from the Hardhat terminal, the first private key is the admin wallet
   - In MetaMask: Account → Import Account → Paste private key

### Step 3: Using the System

#### As University Admin (Register Students)

1. **Connect wallet** and click "Connect Wallet"
2. **Switch to "University Admin"** role in the sidebar
3. **Register a student**:
   - Fill in student details:
     - Student ID: `STU-2024-001`
     - Full Name: `John Doe`
     - Date of Birth: `2000-01-15`
     - Enrollment Year: `2024`
     - Graduation Year: `2028`
   - Click "Register Student"
   - Confirm transaction in MetaMask

4. **Manage students**:
   - View registered students in the table
   - Activate/deactivate students as needed

#### As Verifier (Verify Students)

1. **Switch to "Verifier"** role in the sidebar
2. **Verify a student**:
   - Upload Student QR code
   - Click "Verify Student"
   - View verification results

#### As Student (View Information)

1. **Switch to "Student"** role in the sidebar
2. **View university information**:
   - University name
   - Total students
   - Network information

3. **Generate QR code**:
   - Enter your student ID
   - Click "Generate QR Code"
   - QR code appears for verification

### Step 4: Advanced Features

#### Network Switching
- Click network buttons to switch between Local, Sepolia, and Amoy
- Each network requires separate contract deployment

#### Theme Toggle
- Click the moon/sun icon to switch between light and dark themes

## 🏗️ System Architecture

### Smart Contract
- **File**: `contracts/UniversityIdentityVerifier.sol`
- **Features**: Student registration, verification, role management
- **Networks**: Local, Sepolia, Polygon Amoy

### Frontend
- **Framework**: React with Vite
- **Styling**: Custom CSS 
- **Web3**: Ethers.js + Web3Modal

## 📋 User Roles and Permissions

### University Admin
- ✅ Register new students
- ✅ Update student status (active/inactive)
- ✅ Generate QR codes
- ❌ Cannot verify students

### Verifier
- ✅ Verify student identities
- ✅ Check student status
- ✅ View student information
- ❌ Cannot register students

### Student
- ✅ View personal information
- ✅ Generate QR codes
- ❌ Cannot modify data

## 🌐 Network Support

| Network | Purpose | Status | Chain ID |
|---------|---------|--------|----------|
| Local | Development & Testing | ✅ Ready | 31337 |
| Sepolia | Ethereum Testnet | ⚠️ Needs deployment | 11155111 |
| Polygon Amoy | Polygon Testnet | ⚠️ Needs deployment | 80002 |

## 🔧 Development Commands

### Smart Contract Operations
```bash
# Compile contracts
npm run compile

# Run tests
npm test

# Deploy to local network
npm run deploy:local

# Deploy to Sepolia
npm run deploy

# Deploy to Polygon Amoy
npm run deploy:polygon
```

### Frontend Operations
```bash
cd frontend

# Start development server
npm run dev

# Build for production
npm run build
```

## 🔐 Security Features

- **Role-based access control** (Admin, Verifier, Student)
- **Input validation** for all student data


## 📝 Important Notes

1. **Local Testing**: Use the local network for development
2. **Testnet Deployment**: Deploy to Sepolia or Amoy for testing
3. **Contract Address**: Update `.env` after deployment

## 🆘 Troubleshooting

### Common Issues
1. **"Contract not deployed"** - Deploy contract first
2. **"Wrong network"** - Switch to supported network
3. **"Wallet not connected"** - Install MetaMask and connect
4. **"Transaction failed"** - Check gas fees and network

### Getting Help
- Check browser console for errors (F12)
- Verify network connection
- Ensure MetaMask is connected to correct network
- Check terminal logs for deployment issues

## 📄 License

This project is for educational purposes.

---