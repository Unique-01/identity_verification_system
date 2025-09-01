# 🚀 Quick Reference Guide

## 📋 Essential Commands

### Setup & Installation
```bash
# Install dependencies
npm install
cd frontend && npm install

# Start frontend
cd frontend && npm run dev
```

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

## 🔗 Important Files

| File | Purpose |
|------|---------|
| `contracts/UniversityIdentityVerifier.sol` | Main smart contract |
| `frontend/src/App.jsx` | React frontend |
| `frontend/src/contractABI.json` | Contract ABI (copy after deployment) |
| `deployment-info.json` | Deployment details |
| `hardhat.config.js` | Network configuration |

## 🌐 Network Configuration

### Local Network
- **Chain ID**: 31337
- **RPC URL**: http://localhost:8545
- **Status**: ✅ Ready for testing

### Sepolia Testnet
- **Chain ID**: 11155111
- **RPC URL**: https://eth-sepolia.g.alchemy.com/v2/
- **Status**: ⚠️ Needs deployment

### Polygon Amoy Testnet
- **Chain ID**: 80002
- **RPC URL**: https://polygon-amoy.g.alchemy.com/v2/
- **Status**: ⚠️ Needs deployment

## 👥 User Roles

### University Admin
- Register students
- Update student status
- Grant verifier roles
- Pause/unpause system

### Verifier
- Verify student identities
- Check student status
- View student information

### Student
- View personal info
- Generate QR codes
- Access verification data

## 🔧 After Deployment

1. **Copy Contract ABI**
   ```bash
   cat artifacts/contracts/UniversityIdentityVerifier.sol/UniversityIdentityVerifier.json | jq '.abi' > frontend/src/contractABI.json
   ```

2. **Update Contract Address**
   - Open `frontend/src/App.jsx`
   - Update `CONTRACT_ADDRESSES` object
   - Replace `0x0000000000000000000000000000000000000000` with your deployed address

3. **Test the System**
   - Connect MetaMask
   - Switch to correct network
   - Try registering a student

## 🆘 Common Issues

| Issue | Solution |
|-------|----------|
| "Contract not deployed" | Deploy contract first |
| "Wrong network" | Switch MetaMask to correct network |
| "Wallet not connected" | Install MetaMask and connect |
| "Transaction failed" | Check gas fees and network |

## 📞 Quick Help

- **Frontend URL**: http://localhost:5173
- **Local Network**: http://localhost:8545
- **Browser Console**: F12 for debugging
- **MetaMask**: Ensure connected to correct network

---

**Keep this guide handy for quick reference! 🎯** 