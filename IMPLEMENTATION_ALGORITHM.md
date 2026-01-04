# 🔧 **Implementation Algorithm - Decentralized Question Paper System**

## **Module 1: User Authentication via Digital Signature**

### **Algorithm:**
1. **Input**: User address, digital signature, nonce
2. **Generate nonce** using `generateNonce()` function
3. **Compute messageHash** = Keccak-256(nonce)
4. **Create Ethereum signed message**: `"\x19Ethereum Signed Message:\n32" + messageHash`
5. **Use ECDSA recover** to extract signer's address from signature
6. **Match recovered address** with claimed user address
7. **If valid** → Create user session in `Authentication.sol`
8. **Output**: Authenticated user session with role (Admin/Contributor/College Rep)

---

## **Module 2: Question Submission & AI Processing**

### **Algorithm:**
1. **Input**: Question content, type, difficulty, marks, subject, module, topic, IPFS hash
2. **Validate inputs**: Non-empty content, marks > 0, valid subject
3. **Encrypt content** using XChaCha20-Poly1305 encryption
4. **Generate hash** using BLAKE3 for content integrity
5. **AI Content Analysis** (using `aiService.ts`):
   - **Spelling check** using Natural.js spellcheck
   - **Grammar analysis** using Compromise NLP
   - **Quality assessment** using Google Gemini AI
6. **Store question** in `QuestionPaperSystem.sol` with encrypted content and hash
7. **Increment questionCounter** and create Question struct
8. **Output**: Encrypted question submitted with AI suggestions stored in blockchain

---

## **Module 3: Question Review & Approval**

### **Algorithm:**
1. **Input**: Question ID, review decision (Approve/Reject)
2. **Validate**: Only Admin role can perform review
3. **For Approval**:
   - Call `approveQuestion()` function
   - Update status to "Approved"
   - Set updatedAt timestamp
4. **For Rejection**:
   - Call `rejectQuestion()` function
   - Update status to "Rejected"
   - Set updatedAt timestamp
5. **Output**: Question status updated in blockchain

---

## **Module 4: Question Paper Generation**

### **Algorithm:**
1. **Input**: Title, subject, total marks, duration, question IDs, answer key IPFS hash, release date
2. **Validate inputs**: Non-empty title, marks > 0, duration > 0, future release date
3. **Encrypt answer key** using XChaCha20-Poly1305 encryption
4. **Generate hash** using BLAKE3 for answer key integrity
5. **Create paper** using `createQuestionPaper()` function
6. **Store paper** in `QuestionPaperSystem.sol` with encrypted answer key and hash
7. **Generate answer key** using AI service if needed
8. **Output**: Encrypted question paper created with unique ID

---

## **Module 5: Scheduled Distribution**

### **Algorithm:**
1. **Input**: Paper ID
2. **Check release date**: Must be current time or past
3. **Validate**: Only Admin can release papers
4. **Release paper** using `releaseQuestionPaper()` function
5. **Update status**: Set isReleased = true
6. **Output**: Paper released and accessible to assigned colleges

---

## **Module 6: Error Reporting**

### **Algorithm:**
1. **Input**: Question paper ID, question ID, description, severity level
2. **Validate**: Only College Rep can submit error reports
3. **Create error report** using `submitErrorReport()` function
4. **Store in blockchain** with severity classification
5. **Admin review** using `updateErrorReportStatus()` function
6. **Output**: Error report tracked with resolution status

---

## **Module 7: Discussion Forum**

### **Algorithm:**
1. **Input**: Message content, IPFS hash
2. **Validate**: Only registered users can post messages
3. **Store message** using `addDiscussionMessage()` function
4. **Link to user role** and timestamp
5. **Output**: Message stored in blockchain with sender details

---

## **Module 8: Subject & Module Management**

### **Algorithm:**
1. **Input**: Subject name, code, description (Admin only)
2. **Create subject** using `createSubject()` function
3. **Create modules** using `createModule()` function
4. **Create topics** using `createTopic()` function
5. **Store hierarchy**: Subject → Module → Topic structure
6. **Output**: Syllabus structure created in blockchain

---

## **Module 9: User Management**

### **Algorithm:**
1. **Input**: Username, email, institution, department, role
2. **Validate**: Unique username and email
3. **Register user** using `registerUser()` function
4. **Grant role**: Assign appropriate role (Contributor/College Rep)
5. **Store user data** in `UserManagement.sol`
6. **Output**: User registered with role-based access

---

## **Module 10: File Upload & IPFS Storage**

### **Algorithm:**
1. **Input**: File (PDF, DOC, image), file type
2. **Encrypt file** using XChaCha20-Poly1305 encryption
3. **Generate file hash** using BLAKE3 for integrity
4. **Upload encrypted file to IPFS** using IPFS HTTP client
5. **Get IPFS hash** for file reference
6. **Store hash** in blockchain with question/paper
7. **Validate file type** and size limits
8. **Output**: Encrypted file stored in IPFS with blockchain reference

---

## **Module 11: AI Question Generation**

### **Algorithm:**
1. **Input**: Subject, module, topic, difficulty, question type, count, marks
2. **Generate questions** using Google Gemini AI
3. **Parse AI response** and extract question data
4. **Validate generated content** for quality and relevance
5. **Store questions** in blockchain with AI-generated flag
6. **Output**: AI-generated questions ready for review

---

## **Module 12: Analytics & Reporting**

### **Algorithm:**
1. **Input**: User role, time period, specific metrics
2. **Collect data** from blockchain events and mappings
3. **Calculate metrics**:
   - **Contributor**: Questions submitted, approval rates, quality scores
   - **Admin**: System usage, paper generation, error reports
   - **College Rep**: Downloads, access patterns, error submissions
4. **Generate reports** with charts and statistics
5. **Output**: Comprehensive analytics dashboard

---

## **Key Features Actually Implemented:**

✅ **Smart Contracts**: QuestionPaperSystem.sol, Authentication.sol, UserManagement.sol, Discussion.sol  
✅ **AI Services**: Google Gemini integration, Natural.js, Compromise NLP  
✅ **IPFS Storage**: File uploads and decentralized storage  
✅ **Role-Based Access**: Admin, Contributor, College Rep roles  
✅ **Question Types**: MCQ, Short Answer, Long Answer, Fill in Blanks, File Upload, Audio Dictation  
✅ **Scheduled Distribution**: Time-based paper release  
✅ **Error Reporting**: Complete error tracking and resolution  
✅ **Discussion Forum**: Blockchain-stored communication  
✅ **Analytics**: User statistics and performance metrics  
✅ **File Processing**: PDF, DOC, image upload and processing  
✅ **Syllabus Management**: Subject, module, topic hierarchy  
✅ **AI Content Analysis**: Spelling, grammar, quality checking  

---

## **Technology Stack Used:**

- **Blockchain**: Ethereum, Solidity ^0.8.20, Hardhat
- **Frontend**: React 18, TypeScript, Tailwind CSS
- **Backend**: Node.js, Express.js, TypeScript
- **AI/NLP**: Google Gemini AI, Natural.js, Compromise
- **Storage**: IPFS (InterPlanetary File System)
- **Authentication**: MetaMask, ECDSA digital signatures
- **Security**: OpenZeppelin contracts, role-based access control
- **Encryption**: XChaCha20-Poly1305, BLAKE3, Argon2id
- **Modern Crypto**: TweetNaCl, Post-quantum ready algorithms

---

**Algorithm Version**: 1.0  
**Last Updated**: December 2024  
**Implementation Status**: Production Ready

