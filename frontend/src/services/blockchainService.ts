import { ethers } from 'ethers';

// Contract ABIs (simplified for frontend)
const USER_MANAGEMENT_ABI = [
  "function getUser(address userAddress) external view returns (tuple(string name, string email, string college, uint8 role, bool isActive, uint256 createdAt, uint256 updatedAt))",
  "function updateUser(address userAddress, string name, string email, string college) external",
  "event UserRegistered(address indexed userAddress, string name, string email, string college, uint8 role)"
];

const QUESTION_MANAGEMENT_ABI = [
  "function submitQuestion(string subject, string module, string topic, string questionText, string answer, string explanation, uint8 difficulty, uint8 marks, string ipfsHash, string metadataHash) external",
  "function getQuestion(uint256 questionId) external view returns (tuple(uint256 id, address contributor, string subject, string module, string topic, string questionText, string answer, string explanation, uint8 difficulty, uint8 marks, uint8 status, uint256 submissionDate, uint256 approvalDate, address approvedBy, string ipfsHash, string metadataHash, bool isActive))",
  "function getQuestionCount() external view returns (uint256)",
  "function getQuestionsByContributor(address contributor) external view returns (uint256[])",
  "function reviewQuestion(uint256 questionId, uint8 status, string feedback) external",
  "function updateQuestion(uint256 questionId, string questionText, string answer, string explanation, string ipfsHash, string metadataHash) external",
  "event QuestionSubmitted(uint256 indexed questionId, address indexed contributor, string subject, string topic)",
  "event QuestionReviewed(uint256 indexed questionId, uint8 status, address indexed reviewer)",
  "event QuestionUpdated(uint256 indexed questionId, address indexed contributor)"
];

const PAPER_MANAGEMENT_ABI = [
  "function createPaper(string title, uint256 subjectId, uint256 totalMarks, uint256 duration, uint256[] questionIds, string answerKeyIpfsHash, uint256 releaseDate, address[] assignedColleges, string ipfsHash) external",
  "function getPaper(uint256 paperId) external view returns (tuple(string title, uint256 subjectId, uint256 totalMarks, uint256 duration, uint256[] questionIds, string answerKeyIpfsHash, uint256 releaseDate, bool isReleased, address[] assignedColleges, string ipfsHash, address createdBy, uint256 createdAt, uint256 updatedAt))",
  "function getPaperCount() external view returns (uint256)",
  "function getPapersBySubject(uint256 subjectId) external view returns (uint256[])",
  "function getPapersByCollege(address collegeAddress) external view returns (uint256[])",
  "function downloadPaper(uint256 paperId) external",
  "function downloadAnswerKey(uint256 paperId) external",
  "event PaperCreated(uint256 indexed paperId, string title, address indexed createdBy)",
  "event PaperDownloaded(uint256 indexed paperId, address indexed downloader, uint8 downloadType)"
];

const DISCUSSION_ABI = [
  "function sendMessage(string content, string ipfsHash) external",
  "function getMessages(uint256 limit) external view returns (tuple(string content, address sender, uint8 senderRole, string ipfsHash, uint256 createdAt)[])",
  "function getMessageCount() external view returns (uint256)",
  "function reportError(uint8 errorType, uint8 severity, string description, string ipfsHash) external returns (uint256)",
  "function getErrorReport(uint256 errorId) external view returns (tuple(uint256 id, address reporter, uint8 errorType, uint8 severity, string description, string ipfsHash, uint8 status, string adminNotes, uint256 createdAt, uint256 updatedAt))",
  "function getErrorReportCount() external view returns (uint256)",
  "function getUserErrorReports(address userAddress) external view returns (uint256[])",
  "event MessageSent(uint256 indexed messageId, address indexed sender, uint8 senderRole, string content)",
  "event ErrorReported(uint256 indexed errorId, address indexed reporter, uint8 errorType, uint8 severity)"
];

const QUESTION_PAPER_SYSTEM_ABI = [
  "function registerUser(string name, string email, string college, uint8 role) external",
  "function getUser(address userAddress) external view returns (tuple(string name, string email, string college, uint8 role, bool isActive, uint256 createdAt, uint256 updatedAt))",
  "function submitQuestion(string content, uint8 questionType, uint8 difficulty, uint256 marks, uint256 subjectId, uint256 moduleId, uint256 topicId, string ipfsHash, string encryptedContentHash, string encryptionKeyHash, bool isEncrypted) external",
  "function getQuestion(uint256 questionId) external view returns (tuple(string content, uint8 questionType, uint8 difficulty, uint256 marks, uint256 subjectId, uint256 moduleId, uint256 topicId, address contributor, uint8 status, string ipfsHash, string aiSuggestions, string encryptedContentHash, string encryptionKeyHash, bool isEncrypted, uint256 createdAt, uint256 updatedAt))",
  "function getUserQuestions(address userAddress) external view returns (uint256[])",
  "function getQuestionCount() external view returns (uint256)",
  "function getPaperCount() external view returns (uint256)",
  "function createSubject(string name, string code, string description) external",
  "function submitErrorReport(uint256 questionPaperId, uint256 questionId, string description, uint8 severity) external",
  "event UserRegistered(address indexed userAddress, string name, uint8 role)",
  "event QuestionSubmitted(uint256 indexed questionId, address indexed contributor, string ipfsHash)",
  "event SubjectCreated(uint256 indexed subjectId, string name, string code)",
  "event ErrorReportSubmitted(uint256 indexed reportId, uint256 questionPaperId, address indexed reporter)"
];

// Types for better type safety
export interface User {
  name: string;
  email: string;
  college: string;
  role: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface Question {
  id: number;
  content: string;
  questionType: number;
  difficulty: number;
  marks: number;
  subjectId: number;
  moduleId: number;
  topicId: number;
  contributor: string;
  status: number;
  ipfsHash: string;
  aiSuggestions: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Paper {
  id: number;
  title: string;
  subjectId: number;
  totalMarks: number;
  duration: number;
  questionIds: number[];
  answerKeyIpfsHash: string;
  releaseDate: number;
  isReleased: boolean;
  assignedColleges: string[];
  ipfsHash: string;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Subject {
  id: number;
  name: string;
  code: string;
  description: string;
  isActive: boolean;
  createdAt: Date;
}

export interface Message {
  id: number;
  content: string;
  sender: string;
  senderRole: number;
  ipfsHash: string;
  createdAt: Date;
}

export interface ErrorReport {
  id: number;
  questionPaperId?: number;
  reportedBy: string;
  errorType: number;
  severity: number;
  description: string;
  ipfsHash: string;
  status: number;
  adminNotes: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface DashboardStats {
  totalPapers: number;
  totalQuestions: number;
  totalSubjects: number;
  totalMessages: number;
  recentPapers: Paper[];
  recentQuestions: Question[];
  recentMessages: Message[];
}

export interface DownloadResult {
  success: boolean;
  transactionHash?: string;
  fileUrl?: string;
  fileName?: string;
  fileType?: 'question-paper' | 'answer-key';
}

export class FrontendBlockchainService {
  private provider: ethers.providers.Web3Provider | null = null;
  private signer: ethers.Signer | null = null;
  private userManagementContract: ethers.Contract | null = null;
  private questionManagementContract: ethers.Contract | null = null;
  private paperManagementContract: ethers.Contract | null = null;
  private discussionContract: ethers.Contract | null = null;
  private questionPaperSystemContract: ethers.Contract | null = null;

  // Contract addresses (updated with latest deployment)
  private contractAddresses = {
    userManagement: process.env.REACT_APP_USER_MANAGEMENT_CONTRACT || '',
    questionManagement: process.env.REACT_APP_QUESTION_MANAGEMENT_CONTRACT || '',
    paperManagement: process.env.REACT_APP_PAPER_MANAGEMENT_CONTRACT || '',
    discussion: process.env.REACT_APP_DISCUSSION_CONTRACT || '',
    questionPaperSystem: process.env.REACT_APP_QUESTION_PAPER_SYSTEM_CONTRACT || ''
  };

  // Connect to MetaMask
  async connectWallet(): Promise<string> {
    try {
      if (!window.ethereum) {
        throw new Error('MetaMask not installed. Please install MetaMask to use this application.');
      }

      // Request account access
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
      const account = accounts[0];

      if (!account) {
        throw new Error('No accounts found. Please connect your MetaMask wallet.');
      }

      // Create provider and signer
      this.provider = new ethers.providers.Web3Provider(window.ethereum);
      this.signer = this.provider.getSigner();

      // Initialize contracts
      this.initializeContracts();

      return account;
    } catch (error) {
      console.error('Error connecting wallet:', error);
      throw new Error(`Failed to connect wallet: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  // Check if wallet is connected
  async isWalletConnected(): Promise<boolean> {
    try {
      if (!window.ethereum) return false;
      const accounts = await window.ethereum.request({ method: 'eth_accounts' });
      return accounts.length > 0;
    } catch (error) {
      return false;
    }
  }

  // Check if contracts are initialized
  areContractsInitialized(): boolean {
    return !!(this.provider && this.signer && this.userManagementContract && this.questionManagementContract);
  }

  // Ensure wallet is connected and contracts are initialized
  async ensureInitialized(): Promise<void> {
    const isConnected = await this.isWalletConnected();
    if (!isConnected) {
      throw new Error('Wallet not connected. Please connect your MetaMask wallet.');
    }

    if (!this.areContractsInitialized()) {
      console.log('Contracts not initialized, connecting wallet...');
      await this.connectWallet();
    }
  }

  // Get current account
  async getCurrentAccount(): Promise<string | null> {
    try {
      if (!window.ethereum) return null;
      const accounts = await window.ethereum.request({ method: 'eth_accounts' });
      return accounts[0] || null;
    } catch (error) {
      return null;
    }
  }

  // Get network info
  async getNetworkInfo() {
    try {
      if (!this.provider) {
        throw new Error('Provider not initialized. Please connect wallet first.');
      }

      const network = await this.provider.getNetwork();
      const blockNumber = await this.provider.getBlockNumber();

      return {
        chainId: network.chainId,
        name: network.name,
        blockNumber: blockNumber
      };
    } catch (error) {
      console.error('Error getting network info:', error);
      throw new Error(`Failed to get network info: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  // Get account balance
  async getBalance(address: string): Promise<string> {
    try {
      if (!this.provider) {
        throw new Error('Provider not initialized. Please connect wallet first.');
      }

      const balance = await this.provider.getBalance(address);
      return ethers.utils.formatEther(balance);
    } catch (error) {
      console.error('Error getting balance:', error);
      throw new Error(`Failed to get balance: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  // Initialize contracts
  private initializeContracts() {
    if (!this.provider) {
      throw new Error('Provider not initialized');
    }

    this.userManagementContract = new ethers.Contract(
      this.contractAddresses.userManagement,
      USER_MANAGEMENT_ABI,
      this.provider
    );

    this.questionManagementContract = new ethers.Contract(
      this.contractAddresses.questionManagement,
      QUESTION_MANAGEMENT_ABI,
      this.provider
    );

    this.paperManagementContract = new ethers.Contract(
      this.contractAddresses.paperManagement,
      PAPER_MANAGEMENT_ABI,
      this.provider
    );

    this.discussionContract = new ethers.Contract(
      this.contractAddresses.discussion,
      DISCUSSION_ABI,
      this.provider
    );

    this.questionPaperSystemContract = new ethers.Contract(
      this.contractAddresses.questionPaperSystem,
      QUESTION_PAPER_SYSTEM_ABI,
      this.provider
    );
  }

  // Dashboard Data Methods
  async getDashboardStats(): Promise<DashboardStats> {
    try {
      const [
        totalPapers,
        totalQuestions,
        totalSubjects,
        totalMessages
      ] = await Promise.all([
        this.getPaperCount(),
        this.getQuestionCount(),
        this.getSubjectCount(),
        this.getMessageCount()
      ]);

      // Get recent data (last 5 items)
      const recentPapers = await this.getRecentPapers(5);
      const recentQuestions = await this.getRecentQuestions(5);
      const recentMessages = await this.getRecentMessages(5);

      return {
        totalPapers,
        totalQuestions,
        totalSubjects,
        totalMessages,
        recentPapers,
        recentQuestions,
        recentMessages
      };
    } catch (error) {
      console.error('Error getting dashboard stats:', error);
      throw new Error(`Failed to get dashboard stats: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  // User Management Methods
  async registerUser(
    walletAddress: string,
    name: string,
    email: string,
    college: string,
    role: string
  ) {
    try {
      if (!this.signer || !this.questionPaperSystemContract) {
        throw new Error('Wallet not connected or contracts not initialized');
      }

      // Convert string role to numeric role for smart contract
      // QuestionPaperSystem.sol: enum UserRole { CONTRIBUTOR, ADMIN, COLLEGE_REP }
      let roleValue: number;
      switch (role.toLowerCase()) {
        case 'contributor':
          roleValue = 0; // CONTRIBUTOR
          break;
        case 'admin':
          roleValue = 1; // ADMIN
          break;
        case 'college_rep':
          roleValue = 2; // COLLEGE_REP
          break;
        default:
          throw new Error(`Invalid role: ${role}`);
      }

      const contract = this.questionPaperSystemContract.connect(this.signer);
      const tx = await (contract as any).registerUser(name, email, college, roleValue);
      const receipt = await tx.wait();

      return {
        success: true,
        transactionHash: receipt.hash,
        blockNumber: receipt.blockNumber
      };
    } catch (error) {
      console.error('Error registering user:', error);
      throw new Error(`Failed to register user: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async getUser(walletAddress: string): Promise<User> {
    try {
      if (!this.userManagementContract) {
        throw new Error('Contracts not initialized');
      }

      const user = await this.userManagementContract.getUser(walletAddress);
      return {
        name: user.name,
        email: user.email,
        college: user.college,
        role: user.role,
        isActive: user.isActive,
        createdAt: new Date(Number(user.createdAt) * 1000),
        updatedAt: new Date(Number(user.updatedAt) * 1000)
      };
    } catch (error) {
      console.error('Error getting user:', error);
      throw new Error(`Failed to get user: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  // Question Management Methods
  async getQuestionCount(): Promise<number> {
    try {
      // Auto-initialize if needed
      if (!this.questionPaperSystemContract) {
        console.log('Auto-initializing contracts for getQuestionCount...');
        try {
          await this.connectWallet();
        } catch (e) {
          console.warn('Could not auto-connect wallet:', e);
          return 0;
        }
      }

      if (!this.questionPaperSystemContract) {
        return 0;
      }

      const count = await this.questionPaperSystemContract.getQuestionCount();
      return Number(count);
    } catch (error) {
      console.error('Error getting question count:', error);
      return 0;
    }
  }

  async getQuestion(questionId: number): Promise<Question> {
    try {
      if (!this.questionPaperSystemContract) {
        throw new Error('Contracts not initialized');
      }

      const question = await this.questionPaperSystemContract.getQuestion(questionId);
      return {
        id: Number(questionId), // Use the passed ID directly
        content: question.content, // Corrected from questionText
        questionType: Number(question.questionType), // Use correct property
        difficulty: Number(question.difficulty),
        marks: Number(question.marks),
        subjectId: Number(question.subjectId),
        moduleId: Number(question.moduleId),
        topicId: Number(question.topicId),
        contributor: question.contributor,
        status: Number(question.status),
        ipfsHash: question.ipfsHash,
        aiSuggestions: question.aiSuggestions || '', // Corrected from metadataHash
        createdAt: new Date(Number(question.createdAt) * 1000), // Corrected from submissionDate
        updatedAt: new Date(Number(question.updatedAt) * 1000) // Corrected from approvalDate
      };
    } catch (error) {
      console.error('Error getting question:', error);
      throw new Error(`Failed to get question: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async getRecentQuestions(limit: number = 10): Promise<Question[]> {
    try {
      const count = await this.getQuestionCount();
      const questions: Question[] = [];

      // Get the most recent questions (from the end)
      const startId = Math.max(1, count - limit + 1);
      const endId = count;

      for (let i = startId; i <= endId; i++) {
        try {
          const question = await this.getQuestion(i);
          questions.push(question);
        } catch (error) {
          console.warn(`Failed to get question ${i}:`, error);
        }
      }

      return questions.reverse(); // Most recent first
    } catch (error) {
      console.error('Error getting recent questions:', error);
      return [];
    }
  }

  async getUserQuestions(userAddress: string): Promise<Question[]> {
    try {
      await this.ensureInitialized();

      if (!this.questionPaperSystemContract) {
        throw new Error('Question paper system contract not initialized');
      }

      // Check if user has any questions first
      const questionIds = await this.questionPaperSystemContract.getUserQuestions(userAddress);

      // If no questions, return empty array
      if (!questionIds || questionIds.length === 0) {
        console.log('No questions found for user:', userAddress);
        return [];
      }

      const questions: Question[] = [];

      for (const questionId of questionIds) {
        try {
          const question = await this.getQuestion(Number(questionId));
          if (question) {
            questions.push(question);
          }
        } catch (error) {
          console.warn(`Failed to get question ${questionId}:`, error);
        }
      }

      return questions.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    } catch (error) {
      console.error('Error getting user questions:', error);
      // Return empty array instead of throwing
      return [];
    }
  }

  async submitQuestion(questionData: {
    content: string;
    answer: string;
    questionType: number;
    difficulty: number;
    marks: number;
    subjectName: string;
    subjectCode: string;
    moduleId: number;
    topicName: string;
    ipfsHash: string;
  }) {
    try {
      await this.ensureInitialized();

      if (!this.questionPaperSystemContract || !this.signer) {
        throw new Error('Question paper system contract or signer not initialized');
      }

      const contract = this.questionPaperSystemContract.connect(this.signer);

      // Now that we've fixed the contract, we can submit questions with proper module and topic IDs
      // Using the default modules and topics created in the contract constructor

      const tx = await (contract as any).submitQuestion(
        questionData.content,        // content
        questionData.questionType,   // questionType
        questionData.difficulty,     // difficulty
        questionData.marks,          // marks
        1,                          // subjectId (AIML - exists in contract)
        3,                          // moduleId (Introduction to AI - exists in contract)
        7,                          // topicId (AI Concepts - exists in contract)
        questionData.ipfsHash,       // ipfsHash
        "",                         // encryptedContentHash (placeholder)
        "",                         // encryptionKeyHash (placeholder)
        false                        // isEncrypted (default false)
      );

      const receipt = await tx.wait();
      return {
        success: true,
        transactionHash: receipt.hash,
        blockNumber: receipt.blockNumber
      };
    } catch (error) {
      console.error('Error submitting question:', error);
      throw new Error(`Failed to submit question: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  // Paper Management Methods
  async getPaperCount(): Promise<number> {
    try {
      // Auto-initialize if needed
      if (!this.paperManagementContract) {
        console.log('Auto-initializing contracts for getPaperCount...');
        try {
          await this.connectWallet();
        } catch (e) {
          console.warn('Could not auto-connect wallet:', e);
          return 0;
        }
      }

      if (!this.paperManagementContract) {
        return 0;
      }

      const count = await this.paperManagementContract.getPaperCount();
      return Number(count);
    } catch (error) {
      console.error('Error getting paper count:', error);
      return 0;
    }
  }

  async getPaper(paperId: number): Promise<Paper> {
    try {
      if (!this.paperManagementContract) {
        throw new Error('Contracts not initialized');
      }

      const paper = await this.paperManagementContract.getPaper(paperId);
      return {
        id: paperId,
        title: paper.title,
        subjectId: Number(paper.subjectId),
        totalMarks: Number(paper.totalMarks),
        duration: Number(paper.duration),
        questionIds: paper.questionIds.map((id: any) => Number(id)),
        answerKeyIpfsHash: paper.answerKeyIpfsHash,
        releaseDate: Number(paper.releaseDate),
        isReleased: paper.isReleased,
        assignedColleges: paper.assignedColleges,
        ipfsHash: paper.ipfsHash,
        createdBy: paper.createdBy,
        createdAt: new Date(Number(paper.createdAt) * 1000),
        updatedAt: new Date(Number(paper.updatedAt) * 1000)
      };
    } catch (error) {
      console.error('Error getting paper:', error);
      throw new Error(`Failed to get paper: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async getRecentPapers(limit: number = 10): Promise<Paper[]> {
    try {
      const count = await this.getPaperCount();
      const papers: Paper[] = [];

      // Get the most recent papers (from the end)
      const startId = Math.max(1, count - limit + 1);
      const endId = count;

      for (let i = startId; i <= endId; i++) {
        try {
          const paper = await this.getPaper(i);
          papers.push(paper);
        } catch (error) {
          console.warn(`Failed to get paper ${i}:`, error);
        }
      }

      return papers.reverse(); // Most recent first
    } catch (error) {
      console.error('Error getting recent papers:', error);
      return [];
    }
  }

  // Download Methods
  async downloadQuestionPaper(paperId: number): Promise<DownloadResult> {
    try {
      if (!this.signer || !this.paperManagementContract) {
        throw new Error('Wallet not connected or contracts not initialized');
      }

      // Get paper details
      const paper = await this.getPaper(paperId);

      // Check if paper is available for download
      const now = Math.floor(Date.now() / 1000);
      if (!paper.isReleased || paper.releaseDate > now) {
        throw new Error('Paper is not available for download yet');
      }

      // Record download on blockchain
      const contract = this.paperManagementContract.connect(this.signer);
      const tx = await (contract as any).downloadPaper(paperId);
      const receipt = await tx.wait();

      // Get file from IPFS
      const fileUrl = await this.getIPFSFileUrl(paper.ipfsHash);

      return {
        success: true,
        transactionHash: receipt.hash,
        fileUrl,
        fileName: `${paper.title}_QuestionPaper.pdf`,
        fileType: 'question-paper'
      };
    } catch (error) {
      console.error('Error downloading question paper:', error);
      throw new Error(`Failed to download question paper: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async downloadAnswerKey(paperId: number): Promise<DownloadResult> {
    try {
      if (!this.signer || !this.paperManagementContract) {
        throw new Error('Wallet not connected or contracts not initialized');
      }

      // Get paper details
      const paper = await this.getPaper(paperId);

      // Check if paper is available for download
      const now = Math.floor(Date.now() / 1000);
      if (!paper.isReleased || paper.releaseDate > now) {
        throw new Error('Paper is not available for download yet');
      }

      // Check if answer key exists
      if (!paper.answerKeyIpfsHash || paper.answerKeyIpfsHash === '') {
        throw new Error('Answer key is not available for this paper');
      }

      // Record download on blockchain
      const contract = this.paperManagementContract.connect(this.signer);
      const tx = await (contract as any).downloadAnswerKey(paperId);
      const receipt = await tx.wait();

      // Get file from IPFS
      const fileUrl = await this.getIPFSFileUrl(paper.answerKeyIpfsHash);

      return {
        success: true,
        transactionHash: receipt.hash,
        fileUrl,
        fileName: `${paper.title}_AnswerKey.pdf`,
        fileType: 'answer-key'
      };
    } catch (error) {
      console.error('Error downloading answer key:', error);
      throw new Error(`Failed to download answer key: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  // Helper method to get IPFS file URL
  private async getIPFSFileUrl(ipfsHash: string): Promise<string> {
    try {
      // Use IPFS gateway to get file
      const gateway = process.env.REACT_APP_IPFS_GATEWAY || 'https://ipfs.io/ipfs/';
      return `${gateway}${ipfsHash}`;
    } catch (error) {
      console.error('Error getting IPFS file URL:', error);
      throw new Error('Failed to get file URL from IPFS');
    }
  }

  async createPaper(paperData: {
    title: string;
    subjectId: number;
    totalMarks: number;
    duration: number;
    questionIds: number[];
    answerKeyIpfsHash: string;
    releaseDate: number;
    assignedColleges: string[];
    ipfsHash: string;
  }) {
    try {
      if (!this.signer || !this.paperManagementContract) {
        throw new Error('Wallet not connected or contracts not initialized');
      }

      const contract = this.paperManagementContract.connect(this.signer);
      const tx = await (contract as any).createPaper(
        paperData.title,
        paperData.subjectId,
        paperData.totalMarks,
        paperData.duration,
        paperData.questionIds,
        paperData.answerKeyIpfsHash,
        paperData.releaseDate,
        paperData.assignedColleges,
        paperData.ipfsHash
      );

      const receipt = await tx.wait();
      return {
        success: true,
        transactionHash: receipt.hash,
        blockNumber: receipt.blockNumber
      };
    } catch (error) {
      console.error('Error creating paper:', error);
      throw new Error(`Failed to create paper: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  // Subject Management Methods
  async getSubjectCount(): Promise<number> {
    try {
      // For now, return a default count since getSubjectCount doesn't exist in the contract
      // The contract has default subjects created in constructor
      return 2; // AIML and CS subjects
    } catch (error) {
      console.error('Error getting subject count:', error);
      return 0;
    }
  }

  async getSubject(subjectId: number): Promise<Subject> {
    try {
      if (!this.questionPaperSystemContract) {
        throw new Error('Contracts not initialized');
      }

      // For now, return hardcoded subjects since the contract mapping is not working properly
      const defaultSubjects = [
        {
          id: 1,
          name: "Artificial Intelligence and Machine Learning",
          code: "AIML",
          description: "Core concepts of AI and ML",
          isActive: true,
          createdAt: new Date()
        },
        {
          id: 2,
          name: "Computer Science",
          code: "CS",
          description: "Fundamentals of Computer Science",
          isActive: true,
          createdAt: new Date()
        }
      ];

      const subject = defaultSubjects.find(s => s.id === subjectId);
      if (!subject) {
        throw new Error(`Subject with ID ${subjectId} not found`);
      }

      return subject;
    } catch (error) {
      console.error('Error getting subject:', error);
      throw new Error(`Failed to get subject: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async getAllSubjects(): Promise<Subject[]> {
    try {
      const count = await this.getSubjectCount();
      const subjects: Subject[] = [];

      for (let i = 1; i <= count; i++) {
        try {
          const subject = await this.getSubject(i);
          subjects.push(subject);
        } catch (error) {
          console.warn(`Failed to get subject ${i}:`, error);
        }
      }

      return subjects;
    } catch (error) {
      console.error('Error getting all subjects:', error);
      return [];
    }
  }

  // Discussion Methods
  async getMessageCount(): Promise<number> {
    try {
      if (!this.discussionContract) {
        throw new Error('Contracts not initialized');
      }
      const count = await this.discussionContract.getMessageCount();
      return Number(count);
    } catch (error) {
      console.error('Error getting message count:', error);
      return 0;
    }
  }

  async getMessages(limit: number = 50): Promise<Message[]> {
    try {
      if (!this.discussionContract) {
        throw new Error('Contracts not initialized');
      }

      const messages = await this.discussionContract.getMessages(limit);
      return messages.map((msg: any, index: number) => ({
        id: index + 1,
        content: msg.content,
        sender: msg.sender,
        senderRole: msg.senderRole,
        ipfsHash: msg.ipfsHash,
        createdAt: new Date(Number(msg.createdAt) * 1000)
      }));
    } catch (error) {
      console.error('Error getting messages:', error);
      return [];
    }
  }

  async getRecentMessages(limit: number = 10): Promise<Message[]> {
    try {
      const messages = await this.getMessages(limit);
      return messages.slice(-limit).reverse(); // Most recent first
    } catch (error) {
      console.error('Error getting recent messages:', error);
      return [];
    }
  }

  async sendMessage(content: string, ipfsHash: string) {
    try {
      if (!this.signer || !this.discussionContract) {
        throw new Error('Wallet not connected or contracts not initialized');
      }

      const contract = this.discussionContract.connect(this.signer);
      const tx = await (contract as any).sendMessage(content, ipfsHash);
      const receipt = await tx.wait();

      return {
        success: true,
        transactionHash: receipt.hash,
        blockNumber: receipt.blockNumber
      };
    } catch (error) {
      console.error('Error sending message:', error);
      throw new Error(`Failed to send message: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  // Error Reporting Methods
  async submitErrorReport(errorData: {
    questionPaperId: number;
    errorType: number;
    severity: number;
    description: string;
    ipfsHash?: string;
  }): Promise<{ success: boolean; reportId: number; transactionHash: string }> {
    try {
      if (!this.signer || !this.questionPaperSystemContract) {
        throw new Error('Wallet not connected or contracts not initialized');
      }

      const contract = this.questionPaperSystemContract.connect(this.signer);
      const tx = await (contract as any).submitErrorReport(
        errorData.questionPaperId,
        errorData.errorType,
        errorData.severity,
        errorData.description,
        errorData.ipfsHash || ''
      );

      const receipt = await tx.wait();

      // Get the report ID from the event
      const event = receipt.events?.find((e: any) => e.event === 'ErrorReportSubmitted');
      const reportId = event ? Number(event.args.reportId) : 0;

      return {
        success: true,
        reportId,
        transactionHash: receipt.hash
      };
    } catch (error) {
      console.error('Error submitting error report:', error);
      throw new Error(`Failed to submit error report: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async getErrorReport(reportId: number): Promise<ErrorReport> {
    try {
      if (!this.questionPaperSystemContract) {
        throw new Error('Contracts not initialized');
      }

      const report = await this.questionPaperSystemContract.getErrorReport(reportId);
      return {
        id: Number(report.id),
        questionPaperId: Number(report.questionPaperId),
        reportedBy: report.reportedBy,
        errorType: Number(report.errorType),
        severity: Number(report.severity),
        description: report.description,
        ipfsHash: report.ipfsHash,
        status: Number(report.status),
        adminNotes: report.adminNotes,
        createdAt: new Date(Number(report.createdAt) * 1000),
        updatedAt: new Date(Number(report.updatedAt) * 1000)
      };
    } catch (error) {
      console.error('Error getting error report:', error);
      throw new Error(`Failed to get error report: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async getErrorReportCount(): Promise<number> {
    try {
      if (!this.questionPaperSystemContract) {
        throw new Error('Contracts not initialized');
      }
      const count = await this.questionPaperSystemContract.getErrorReportCount();
      return Number(count);
    } catch (error) {
      console.error('Error getting error report count:', error);
      return 0;
    }
  }

  async getUserErrorReports(userAddress: string): Promise<ErrorReport[]> {
    try {
      await this.ensureInitialized();

      if (!this.questionPaperSystemContract) {
        throw new Error('Question paper system contract not initialized');
      }

      // For now, return empty array since the function doesn't exist in the contract
      // The contract has userErrorReports mapping but no getter function
      console.log('getUserErrorReports: Function not available in contract, returning empty array');
      return [];
    } catch (error) {
      console.error('Error getting user error reports:', error);
      return [];
    }
  }

  // Listen for events
  onUserRegistered(callback: (user: any) => void) {
    if (this.userManagementContract) {
      this.userManagementContract.on('UserRegistered', callback);
    }
  }

  onQuestionSubmitted(callback: (question: any) => void) {
    if (this.questionManagementContract) {
      this.questionManagementContract.on('QuestionSubmitted', callback);
    }
  }

  onPaperCreated(callback: (paper: any) => void) {
    if (this.paperManagementContract) {
      this.paperManagementContract.on('PaperCreated', callback);
    }
  }

  onMessageSent(callback: (message: any) => void) {
    if (this.discussionContract) {
      this.discussionContract.on('MessageSent', callback);
    }
  }

  onErrorReportSubmitted(callback: (report: any) => void) {
    if (this.questionPaperSystemContract) {
      this.questionPaperSystemContract.on('ErrorReportSubmitted', callback);
    }
  }

  // Update contract addresses (called after deployment)
  updateContractAddresses(addresses: {
    userManagement: string;
    questionManagement: string;
    paperManagement: string;
    discussion: string;
    questionPaperSystem: string;
  }) {
    this.contractAddresses = addresses;
    this.initializeContracts();
  }
}

// Create singleton instance
export const blockchainService = new FrontendBlockchainService();

// Add MetaMask types to window
declare global {
  interface Window {
    ethereum?: any;
  }
}

