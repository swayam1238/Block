# 🎓 **Decentralized Question Paper Generation & Distribution System**

A comprehensive blockchain-based platform for secure question paper generation, distribution, and management using AI/NLP technologies. This system enables educational institutions to create, distribute, and manage question papers with complete transparency, security, and automation.

## 🌟 **Project Overview**

This is a full-stack decentralized application that revolutionizes the traditional question paper system by leveraging blockchain technology, IPFS storage, and AI-powered content generation. The platform serves three distinct user types: **Contributors**, **Administrators**, and **College Representatives**, each with specialized dashboards and functionalities.

### 🎯 **Core Features**

- **🔐 Blockchain-Based Authentication**: Secure user registration and role management
- **🤖 AI-Powered Question Generation**: Automated question creation using Google Gemini AI
- **📝 NLP Content Analysis**: Real-time spelling, grammar, and quality checking
- **📁 IPFS File Storage**: Decentralized storage for questions, papers, and documents
- **⏰ Scheduled Distribution**: Automated question paper delivery at specified times
- **📊 Analytics Dashboard**: Comprehensive statistics and reporting
- **🛡️ End-to-End Encryption**: Secure data transmission and storage
- **📱 Modern Dark UI**: Responsive, mobile-first design with Tailwind CSS

---

## 🏗️ **System Architecture**

### **Technology Stack**

#### **Frontend**
- **React 18** with TypeScript
- **Tailwind CSS** for styling
- **React Router** for navigation
- **Lucide React** for icons
- **MetaMask** integration for blockchain connectivity

#### **Backend**
- **Node.js** with Express.js
- **TypeScript** for type safety
- **Ethers.js** for blockchain interaction
- **IPFS HTTP Client** for decentralized storage
- **Multer** for file uploads
- **Helmet** for security

#### **Smart Contracts**
- **Solidity ^0.8.20**
- **Hardhat** development framework
- **OpenZeppelin** security contracts
- **Ethereum** blockchain networks

#### **AI Services**
- **Google Gemini AI** for content generation
- **Natural Language Processing** (Natural.js)
- **Compromise** for text analysis
- **Spell checking** and grammar correction

#### **Storage & Infrastructure**
- **IPFS** (InterPlanetary File System) for decentralized storage
- **Ethereum** blockchain for data integrity


---

## 👥 **User Roles & Functionalities**

### **1. Contributor Dashboard**
**Purpose**: Submit and manage questions for review

#### **Key Features**:
- **📝 Question Submission**: Multiple question types (MCQ, Short Answer, Long Answer, Fill in Blanks, File Upload, Audio Dictation)
- **🤖 AI Content Analysis**: Real-time spelling, grammar, and quality checking
- **📁 File Upload Support**: PDF, DOC, and image file processing with OCR
- **📚 Syllabus Integration**: Subject, module, and topic selection from AIML syllabus
- **📊 Question Management**: Track submitted questions (Pending, Approved, Rejected)
- **📈 Analytics**: Personal statistics and performance metrics
- **💬 Discussion Forum**: Communicate with admins and other contributors
- **🔔 Notifications**: Real-time updates on question status


### **2. Admin Dashboard**
**Purpose**: Manage the entire question paper ecosystem

#### **Key Features**:
- **✅ Question Review**: Approve, reject, or edit contributor questions
- **🤖 AI Question Generation**: Create questions using AI based on syllabus parameters
- **📋 Paper Generation**: Create question papers with custom parameters
- **⏰ Scheduled Distribution**: Set delivery times for question papers
- **📊 System Analytics**: Comprehensive statistics and reporting
- **📚 Syllabus Management**: Upload and manage subject syllabus

#### **Question Paper Generation Parameters**:
- **Subject Selection**: Choose from available subjects
- **Module Distribution**: Select modules and allocate marks
- **Difficulty Levels**: Easy, Medium, Hard question distribution
- **Total Marks**: Configure paper total marks
- **Duration**: Set examination time limits
- **Question Count**: Specify number of questions per module

#### **Distribution System**:
- **Scheduled Delivery**: Set exact date and time for paper release
- **Automatic Distribution**: System automatically sends papers at scheduled time


### **3. College Representative Dashboard**
**Purpose**: Download and manage question papers for examinations

#### **Key Features**:
- **📥 Paper Downloads**: Download question papers and answer keys
- **⏰ Scheduled Access**: Access papers only at designated times
- **💬 Discussion Forum**: Communicate with admins and contributors
- **🚨 Error Reporting**: Report issues with question papers
- **📊 Download History**: Track downloaded papers and access logs
- **🔔 Notifications**: Receive updates on new papers and system announcements

#### **Error Reporting System**:
- **Issue Identification**: Report specific question or paper errors
- **Severity Classification**: Low, Medium, High, Critical priority levels
- **Admin Response**: Receive feedback and corrections from admins
- **Resolution Tracking**: Monitor error resolution progress

---

## 🔄 **Workflow Process**

### **Question Submission Workflow**
1. **Contributor** creates question using various input methods
2. **AI Analysis** checks spelling, grammar, and content quality
3. **Contributor** reviews AI suggestions and accepts/rejects changes
4. **Question** submitted for admin review
5. **Admin** reviews, approves, rejects, or requests modifications
6. **Approved questions** added to question pool

### **Question Paper Generation Workflow**
1. **Admin** selects subject and configures paper parameters
2. **System** analyzes syllabus and available questions
3. **AI Generation** creates additional questions if needed
4. **Admin** reviews generated paper and answer key
5. **AI Quality Check** validates paper for errors
6. **Admin** approves final paper and sets distribution schedule
7. **System** automatically distributes at scheduled time

### **Error Reporting Workflow**
1. **College Representative** identifies error in question paper
2. **Error Report** submitted with details and severity level
3. **Admin** receives notification and investigates
4. **System** identifies original question contributor
5. **Correction Process**:
   - If AI-generated: Admin or AI corrects and resends
   - If contributor-created: Contributor corrects and resubmits
6. **Corrected Paper** sent to college representative
7. **Issue** marked as resolved

---

## 🛠️ **Installation & Setup**

### **Prerequisites**
- Node.js 18+
- npm 
- MetaMask browser extension
- Git
- Ethereum wallet


## 📁 **Project Structure**

```
Block/
├── 📁 smart-contracts/          # Ethereum smart contracts
│   ├── contracts/               # Solidity contract files
│   │   ├── QuestionPaperSystem.sol
│   │   ├── Authentication.sol
│   │   ├── UserManagement.sol
│   │   ├── QuestionManagement.sol
│   │   ├── PaperManagement.sol
│   │   └── Discussion.sol
│   ├── scripts/                 # Deployment scripts
│   ├── test/                    # Contract tests
│   └── hardhat.config.ts        # Hardhat configuration
│
├── 📁 backend/                  # Node.js backend server
│   ├── src/
│   │   ├── config/              # Configuration files
│   │   ├── middleware/          # Express middleware
│   │   ├── routes/              # API routes
│   │   ├── services/            # Business logic
│   │   └── server.ts            # Main server file
│   └── package.json
│
├── 📁 frontend/                 # React frontend application
│   ├── src/
│   │   ├── components/          # React components
│   │   │   ├── admin/           # Admin-specific components
│   │   │   ├── auth/            # Authentication components
│   │   │   ├── college-rep/     # College rep components
│   │   │   ├── dashboards/      # Dashboard layouts
│   │   │   ├── questions/       # Question management
│   │   │   └── common/          # Shared components
│   │   ├── contexts/            # React contexts
│   │   ├── services/            # API services
│   │   └── types/               # TypeScript types
│   └── package.json
│
├── 📁 ai-services/              # AI/NLP microservice
│   ├── src/
│   │   ├── services/            # AI service implementations
│   │   ├── routes/              # AI API routes
│   │   └── middleware/          # Service middleware
│   └── package.json
│
├── 📄 AIML_syll_6th.pdf         # Sample syllabus file
├── 📄 quick-start.bat           # Windows quick start script
├── 📄 quick-start.sh            # Linux/Mac quick start script
└── 📄 README.md                 # This file
```


## 🔒 **Security Features**

### **Blockchain Security**
- **Smart Contract Auditing**: OpenZeppelin security patterns
- **Access Control**: Role-based permissions
- **Reentrancy Protection**: Secure transaction handling
- **Pausable Contracts**: Emergency stop functionality

### **Data Security**
- **End-to-End Encryption**: All sensitive data encrypted
- **IPFS Storage**: Decentralized, tamper-proof storage
- **Digital Signatures**: Cryptographic verification
- **Secure File Uploads**: Virus scanning and validation

### **Authentication Security**
- **MetaMask Integration**: Wallet-based authentication
- **Role-Based Access**: Granular permission system
- **Session Management**: Automatic timeout and renewal

---


## 🤖 **AI/NLP Features**

### **Content Analysis**
- **Spelling Check**: Real-time spell correction
- **Grammar Analysis**: Sentence structure validation
- **Quality Assessment**: Educational value evaluation
- **Topic Validation**: Subject relevance checking

### **Question Generation**
- **AI-Powered Creation**: Automated question generation
- **Syllabus Integration**: Context-aware question creation
- **Difficulty Scaling**: Automatic difficulty adjustment


### **Content Processing**
- **File Parsing**: PDF, DOC, image processing
- **OCR Integration**: Text extraction from images
- **Audio Processing**: Voice-to-text conversion


## 📈 **Performance Optimization**

### **Frontend Optimization**
- **Code Splitting**: Lazy loading of components
- **Image Optimization**: Compressed and responsive images
- **Caching**: Browser and service worker caching
- **Bundle Analysis**: Optimized JavaScript bundles

### **Backend Optimization**
- **Database Indexing**: Optimized query performance
- **API Caching**: Redis-based response caching
- **Load Balancing**: Horizontal scaling support
- **Connection Pooling**: Efficient database connections

### **Blockchain Optimization**
- **Gas Optimization**: Efficient smart contract functions
- **Batch Operations**: Multiple operations in single transaction
- **Event Filtering**: Optimized event listening
- **State Management**: Efficient data storage patterns

### **Code Standards**
- **TypeScript**: Strict type checking enabled
- **ESLint**: Airbnb configuration
- **Prettier**: Code formatting
- **Conventional Commits**: Standardized commit messages



