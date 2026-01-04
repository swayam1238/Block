# Frontend Setup Guide

## 🚀 Quick Start

### 1. Environment Configuration

1. **Copy the environment file:**
   ```bash
   cp env.example .env
   ```

2. **Update the contract addresses** in `.env` with your deployed contract addresses:
   ```bash
   # Update these with your actual deployed contract addresses
   REACT_APP_USER_MANAGEMENT_CONTRACT=0x5FbDB2315678afecb367f032d93F642f64180aa3
   REACT_APP_QUESTION_MANAGEMENT_CONTRACT=0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512
   REACT_APP_PAPER_MANAGEMENT_CONTRACT=0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0
   REACT_APP_DISCUSSION_CONTRACT=0xCf7Ed3AccA5a467e9e704C703E8D87F634fB0Fc9
   REACT_APP_QUESTION_PAPER_SYSTEM_CONTRACT=0xDc64a140Aa3E981100a9becA4E685f962f0cF6C9
   ```

3. **Set your network configuration:**
   ```bash
   # For localhost development
   REACT_APP_NETWORK_CHAIN_ID=1337
   REACT_APP_NETWORK_NAME=localhost
   REACT_APP_RPC_URL=http://127.0.0.1:8545
   ```

### 2. Install Dependencies

```bash
npm install
```

### 3. Start Development Server

```bash
npm run dev
```

## 🔧 Environment Variables Explained

### Essential Variables (Required)

| Variable | Description | Example |
|----------|-------------|---------|
| `REACT_APP_USER_MANAGEMENT_CONTRACT` | User management smart contract address | `0x5FbDB2315678afecb367f032d93F642f64180aa3` |
| `REACT_APP_NETWORK_CHAIN_ID` | Blockchain network chain ID | `1337` (localhost) |
| `REACT_APP_RPC_URL` | Blockchain RPC endpoint | `http://127.0.0.1:8545` |

### Feature Flags (Optional)

| Variable | Description | Default |
|----------|-------------|---------|
| `REACT_APP_ENABLE_BLOCKCHAIN` | Enable blockchain features | `true` |
| `REACT_APP_ENABLE_AI_FEATURES` | Enable AI features | `true` |
| `REACT_APP_MOCK_MODE` | Use mock data instead of real services | `false` |

### Development Settings (Optional)

| Variable | Description | Default |
|----------|-------------|---------|
| `REACT_APP_DEBUG_MODE` | Enable debug logging | `false` |
| `REACT_APP_DEV_TOOLS` | Enable development tools | `true` |
| `REACT_APP_TEST_MODE` | Enable test mode | `false` |

## 🌐 Network Configuration

### Localhost Development (Chain ID: 1337)
```bash
REACT_APP_NETWORK_CHAIN_ID=1337
REACT_APP_NETWORK_NAME=localhost
REACT_APP_RPC_URL=http://127.0.0.1:8545
```

### Sepolia Testnet (Chain ID: 11155111)
```bash
REACT_APP_NETWORK_CHAIN_ID=11155111
REACT_APP_NETWORK_NAME=sepolia
REACT_APP_RPC_URL=https://sepolia.infura.io/v3/YOUR_PROJECT_ID
```

### Polygon Mainnet (Chain ID: 137)
```bash
REACT_APP_NETWORK_CHAIN_ID=137
REACT_APP_NETWORK_NAME=polygon
REACT_APP_RPC_URL=https://polygon-rpc.com
```

## 🔐 MetaMask Setup

### 1. Install MetaMask
- Download from [metamask.io](https://metamask.io/)
- Create or import a wallet

### 2. Add Localhost Network
1. Open MetaMask
2. Click on network dropdown
3. Select "Add Network"
4. Add these details:
   - **Network Name:** Localhost 8545
   - **New RPC URL:** http://127.0.0.1:8545
   - **Chain ID:** 1337
   - **Currency Symbol:** ETH
   - **Block Explorer URL:** (leave blank)

### 3. Import Test Account
Use one of the test accounts from your Hardhat node:
```bash
# Private key from Hardhat
0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80
```

## 🚀 Starting the System

### 1. Start Hardhat Node
```bash
cd ../smart-contracts
npx hardhat node
```

### 2. Deploy Contracts (if not already deployed)
```bash
npx hardhat run scripts/deploy.ts --network localhost
```

### 3. Start Backend
```bash
cd ../backend
npm run dev
```

### 4. Start AI Services
```bash
cd ../ai-services
npm run dev
```

### 5. Start Frontend
```bash
cd ../frontend
npm run dev
```

## 🧪 Testing Authentication

### 1. Registration Flow
1. Go to `/register`
2. Connect MetaMask wallet
3. Fill in registration form
4. Submit - this will call the smart contract
5. MetaMask will pop up for transaction approval

### 2. Login Flow
1. Go to `/login`
2. Connect MetaMask wallet
3. Select your registered role
4. Submit - this will authenticate against the blockchain
5. Redirect to appropriate dashboard

## 🔍 Troubleshooting

### Common Issues

#### 1. "MetaMask not installed"
- Install MetaMask browser extension
- Make sure it's enabled

#### 2. "Wrong network"
- Switch to localhost network (Chain ID: 1337)
- Or update `REACT_APP_NETWORK_CHAIN_ID` in `.env`

#### 3. "Contract not found"
- Check contract addresses in `.env`
- Ensure contracts are deployed to the correct network
- Verify Hardhat node is running

#### 4. "Transaction failed"
- Check if you have enough ETH in your test account
- Ensure you're on the correct network
- Check browser console for detailed error messages

#### 5. "User not registered"
- Register first using the `/register` page
- Check if the registration transaction was successful

### Debug Mode

Enable debug mode to see detailed logs:
```bash
REACT_APP_DEBUG_MODE=true
```

### Mock Mode

For testing without blockchain:
```bash
REACT_APP_MOCK_MODE=true
REACT_APP_ENABLE_BLOCKCHAIN=false
```

## 📝 Notes

- **Never commit `.env` files** to version control
- **Always use `env.example`** as a template
- **Restart the dev server** after changing environment variables
- **Check browser console** for detailed error messages
- **Verify MetaMask connection** before testing blockchain features

## 🆘 Need Help?

1. Check the browser console for error messages
2. Verify all services are running (Hardhat, Backend, AI Services)
3. Ensure MetaMask is connected to the correct network
4. Check that contract addresses match your deployment
5. Restart all services if issues persist

