# Decentralized Question Paper System - Smart Contracts

Solidity smart contracts for the Decentralized Question Paper Generation & Distribution System.

## 🏗️ Architecture

The system consists of a single main contract `QuestionPaperSystem` that handles all blockchain operations:

- **User Management**: Registration, role assignment, and access control
- **Question Management**: Submission, approval, and rejection workflow
- **Paper Generation**: Creation, scheduling, and distribution
- **Error Reporting**: Feedback loop for question paper corrections
- **Discussion Forum**: Blockchain-stored messages and discussions

## 🛠️ Tech Stack

- **Solidity**: ^0.8.24 (latest stable)
- **Hardhat**: Development framework
- **OpenZeppelin**: Security and access control contracts
- **TypeScript**: Type-safe testing and deployment
- **Ethers.js**: Blockchain interaction

## 📦 Installation

1. Install dependencies:
```bash
npm install
```

2. Create environment file:
```bash
cp .env.example .env
```

3. Configure your environment variables in `.env`:
```env
# Network URLs
SEPOLIA_URL=https://sepolia.infura.io/v3/YOUR_INFURA_KEY
POLYGON_URL=https://polygon-rpc.com

# Private Keys (for deployment)
PRIVATE_KEY=your_private_key_here

# API Keys (for contract verification)
ETHERSCAN_API_KEY=your_etherscan_key
POLYGONSCAN_API_KEY=your_polygonscan_key

# Gas Reporting
REPORT_GAS=true
```

## 🚀 Development

### Compile Contracts
```bash
npx hardhat compile
```

### Run Tests
```bash
npx hardhat test
```

### Run Tests with Coverage
```bash
npx hardhat coverage
```

### Local Development Network
```bash
npx hardhat node
```

### Deploy to Local Network
```bash
npx hardhat run scripts/deploy.ts --network localhost
```

## 🌐 Deployment

### Deploy to Testnet (Sepolia)
```bash
npx hardhat run scripts/deploy.ts --network sepolia
```

### Deploy to Polygon
```bash
npx hardhat run scripts/deploy.ts --network polygon
```

### Verify Contract on Etherscan
```bash
npx hardhat verify --network sepolia DEPLOYED_CONTRACT_ADDRESS
```

## 📋 Contract Functions

### User Management
- `registerUser(name, email, college, role)`: Register new user
- `getUser(address)`: Get user information
- `getUserQuestions(address)`: Get user's submitted questions

### Question Management
- `submitQuestion(content, type, difficulty, marks, subjectId, moduleId, topicId, ipfsHash)`: Submit new question
- `approveQuestion(questionId)`: Approve question (Admin only)
- `rejectQuestion(questionId, reason)`: Reject question (Admin only)
- `getQuestion(questionId)`: Get question details

### Paper Management
- `createQuestionPaper(title, subjectId, totalMarks, duration, questionIds, answerKeyHash, releaseDate, colleges, ipfsHash)`: Create question paper
- `releaseQuestionPaper(paperId)`: Release paper at scheduled time
- `getQuestionPaper(paperId)`: Get paper details

### Error Reporting
- `submitErrorReport(paperId, questionId, description, severity)`: Submit error report
- `updateErrorReportStatus(reportId, status, notes)`: Update report status (Admin only)

### Discussion
- `addDiscussionMessage(content, ipfsHash)`: Add discussion message
- `getDiscussionMessage(messageId)`: Get message details

### Admin Functions
- `createSubject(name, code, description)`: Create new subject
- `pause() / unpause()`: Emergency pause/unpause
- `getSubjectCount() / getQuestionCount() / getPaperCount()`: Get system statistics

## 🔐 Access Control

The contract uses OpenZeppelin's `AccessControl` for role-based permissions:

- **DEFAULT_ADMIN_ROLE**: Contract owner with full access
- **ADMIN_ROLE**: System administrators
- **CONTRIBUTOR_ROLE**: Question contributors
- **COLLEGE_REP_ROLE**: College representatives

## 🧪 Testing

The test suite covers:

- ✅ Contract deployment and initialization
- ✅ User registration and role management
- ✅ Question submission and approval workflow
- ✅ Paper creation and release mechanisms
- ✅ Error reporting and management
- ✅ Discussion forum functionality
- ✅ Access control and security
- ✅ Pausable functionality
- ✅ View functions and data retrieval

### Running Specific Tests
```bash
# Run specific test file
npx hardhat test test/QuestionPaperSystem.test.ts

# Run specific test suite
npx hardhat test --grep "User Registration"

# Run with verbose output
npx hardhat test --verbose
```

## 🔒 Security Features

- **Reentrancy Protection**: Prevents reentrancy attacks
- **Access Control**: Role-based permissions for all functions
- **Input Validation**: Comprehensive parameter validation
- **Pausable**: Emergency pause functionality
- **OpenZeppelin**: Battle-tested security contracts

## 📊 Gas Optimization

- **Solidity Optimizer**: Enabled with 200 runs
- **viaIR**: Intermediate representation for better optimization
- **Efficient Storage**: Optimized data structures
- **Batch Operations**: Support for multiple operations

## 🌍 Network Support

- **Hardhat Network**: Local development
- **Sepolia**: Ethereum testnet
- **Polygon**: Layer 2 scaling solution
- **Custom Networks**: Configurable via hardhat.config.ts

## 📝 Contract Verification

### Etherscan
```bash
npx hardhat verify --network sepolia DEPLOYED_ADDRESS
```

### Polygonscan
```bash
npx hardhat verify --network polygon DEPLOYED_ADDRESS
```

## 🚨 Emergency Procedures

### Pause Contract
```bash
npx hardhat console --network mainnet
> const contract = await ethers.getContractAt("QuestionPaperSystem", "CONTRACT_ADDRESS")
> await contract.pause()
```

### Unpause Contract
```bash
> await contract.unpause()
```

## 🔧 Configuration

### Hardhat Config
The `hardhat.config.ts` file includes:

- Solidity compiler settings
- Network configurations
- Plugin integrations
- Gas reporting
- Contract verification

### Environment Variables
Required environment variables:

- `SEPOLIA_URL`: Sepolia testnet RPC URL
- `POLYGON_URL`: Polygon network RPC URL
- `PRIVATE_KEY`: Deployment wallet private key
- `ETHERSCAN_API_KEY`: Etherscan API key
- `POLYGONSCAN_API_KEY`: Polygonscan API key

## 📈 Monitoring

### Gas Usage
```bash
REPORT_GAS=true npx hardhat test
```

### Contract Events
Monitor these events for system activity:

- `UserRegistered`: New user registration
- `QuestionSubmitted`: Question submission
- `QuestionStatusUpdated`: Question approval/rejection
- `QuestionPaperCreated`: Paper creation
- `QuestionPaperReleased`: Paper release
- `ErrorReportSubmitted`: Error report submission
- `DiscussionMessageAdded`: New discussion message

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Write tests for new functionality
4. Ensure all tests pass
5. Submit a pull request

## 📄 License

This project is part of the Decentralized Question Paper Generation & Distribution System.

## 🆘 Support

For technical support and questions:

1. Check the test files for usage examples
2. Review the contract code and comments
3. Open an issue for bugs or feature requests
4. Refer to OpenZeppelin documentation for security patterns

## 🔮 Future Enhancements

- **IPFS Integration**: Enhanced file storage
- **AI Integration**: Automated question validation
- **Multi-chain Support**: Cross-chain interoperability
- **Governance**: DAO-based decision making
- **Staking**: Incentive mechanisms for contributors


