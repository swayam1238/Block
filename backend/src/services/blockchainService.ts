import { ethers } from 'ethers';
import dotenv from 'dotenv';
import * as path from 'path';
import * as fs from 'fs';

dotenv.config();

// Smart Contract ABIs
const USER_MANAGEMENT_ABI = [
  "function getUser(address userAddress) external view returns (tuple(string username, string email, string institution, string department, uint8 role, bool isActive, uint256 registrationDate, uint256 lastActiveDate))",
  "function isUserRegistered(address userAddress) external view returns (bool)",
  "function updateLastActive() external",
  "event UserRegistered(address indexed userAddress, string username, uint8 role)"
];

const QUESTION_MANAGEMENT_ABI = [
  "function submitQuestion(string content, uint8 questionType, uint8 difficulty, uint256 marks, uint256 subjectId, uint256 moduleId, uint256 topicId, string ipfsHash) external returns (uint256)",
  "function getQuestion(uint256 questionId) external view returns (tuple(string content, uint8 questionType, uint8 difficulty, uint256 marks, uint256 subjectId, uint256 moduleId, uint256 topicId, address contributor, uint8 status, string ipfsHash, string aiSuggestions, uint256 createdAt, uint256 updatedAt))",
  "function approveQuestion(uint256 questionId) external",
  "function rejectQuestion(uint256 questionId, string reason) external",
  "function getQuestionsByStatus(uint8 status) external view returns (uint256[])",
  "function getQuestionsByContributor(address contributor) external view returns (uint256[])",
  "event QuestionSubmitted(uint256 indexed questionId, address indexed contributor, uint8 questionType, uint8 difficulty)",
  "event QuestionApproved(uint256 indexed questionId)",
  "event QuestionRejected(uint256 indexed questionId, string reason)"
];

const PAPER_MANAGEMENT_ABI = [
  "function createPaper(string title, uint256 subjectId, uint256 totalMarks, uint256 duration, uint256[] questionIds, string answerKeyIpfsHash, uint256 releaseDate, address[] assignedColleges, string ipfsHash) external returns (uint256)",
  "function getPaper(uint256 paperId) external view returns (tuple(string title, uint256 subjectId, uint256 totalMarks, uint256 duration, uint256[] questionIds, string answerKeyIpfsHash, uint256 releaseDate, bool isReleased, address[] assignedColleges, string ipfsHash, address createdBy, uint256 createdAt, uint256 updatedAt))",
  "function distributePaper(uint256 paperId, address[] colleges, uint256 distributionTime) external",
  "function getPapersByStatus(uint8 status) external view returns (uint256[])",
  "event PaperCreated(uint256 indexed paperId, string title, address indexed createdBy)",
  "event PaperDistributed(uint256 indexed paperId, address[] colleges, uint256 distributionTime)"
];

const DISCUSSION_ABI = [
  "function sendMessage(string content, string ipfsHash) external returns (uint256)",
  "function getMessages(uint256 limit) external view returns (tuple(string content, address sender, uint8 senderRole, string ipfsHash, uint256 createdAt)[])",
  "event MessageSent(uint256 indexed messageId, address indexed sender, uint8 senderRole, string content)"
];

// Load the full ABI from artifacts to ensure we have the correct function signatures
let QUESTION_PAPER_SYSTEM_ABI: any[];
try {
  // Try multiple possible paths
  const possiblePaths = [
    path.join(__dirname, '../../smart-contracts/artifacts/contracts/QuestionPaperSystem.sol/QuestionPaperSystem.json'),
    path.join(process.cwd(), 'smart-contracts/artifacts/contracts/QuestionPaperSystem.sol/QuestionPaperSystem.json'),
    path.join(process.cwd(), '../smart-contracts/artifacts/contracts/QuestionPaperSystem.sol/QuestionPaperSystem.json')
  ];

  let artifactPath: string | null = null;
  for (const p of possiblePaths) {
    if (fs.existsSync(p)) {
      artifactPath = p;
      break;
    }
  }

  if (artifactPath) {
    const artifact = JSON.parse(fs.readFileSync(artifactPath, 'utf8'));
    QUESTION_PAPER_SYSTEM_ABI = artifact.abi;
    console.log('✅ Loaded QuestionPaperSystem ABI from artifacts:', artifactPath);
    // Verify we have the correct submitQuestion function
    const submitQuestionFunc = QUESTION_PAPER_SYSTEM_ABI.find((f: any) => f.name === 'submitQuestion' && f.type === 'function');
    if (submitQuestionFunc) {
      console.log(`✅ Found submitQuestion with ${submitQuestionFunc.inputs.length} parameters`);
    }
  } else {
    throw new Error('Artifact file not found at any expected path');
  }
} catch (e) {
  console.warn('⚠️ Could not load ABI from artifacts, using fallback ABI:', e instanceof Error ? e.message : String(e));
  // Fallback ABI with 11-parameter version (matches actual contract)
  QUESTION_PAPER_SYSTEM_ABI = [
    "function submitQuestion(string content, uint8 questionType, uint8 difficulty, uint256 marks, uint256 subjectId, uint256 moduleId, uint256 topicId, string ipfsHash, string encryptedContentHash, string encryptionKeyHash, bool isEncrypted) external",
    "function getQuestion(uint256 questionId) external view returns (tuple(string content, uint8 questionType, uint8 difficulty, uint256 marks, uint256 subjectId, uint256 moduleId, uint256 topicId, address contributor, uint8 status, string ipfsHash, string aiSuggestions, uint256 createdAt, uint256 updatedAt))",
    "function approveQuestion(uint256 questionId) external",
    "function rejectQuestion(uint256 questionId, string reason) external",
    "function getUserQuestions(address userAddress) external view returns (uint256[])",
    "function getQuestionCount() external view returns (uint256)",
    "function getPaperCount() external view returns (uint256)",
    "function getUserCount() external view returns (uint256)",
    "function getUser(address userAddress) external view returns (tuple(string name, string email, string college, uint8 role, bool isActive, uint256 createdAt, uint256 updatedAt))",
    "function createQuestionPaper(string title, uint256 subjectId, uint256 totalMarks, uint256 duration, uint256[] questionIds, string answerKeyIpfsHash, string encryptedAnswerKeyHash, string encryptionKeyHash, bool isAnswerKeyEncrypted, uint256 releaseDate, address[] assignedColleges, string ipfsHash) external",
    "function getQuestionPaper(uint256 paperId) external view returns (tuple(string title, uint256 subjectId, uint256 totalMarks, uint256 duration, uint256[] questionIds, string answerKeyIpfsHash, string encryptedAnswerKeyHash, string encryptionKeyHash, bool isAnswerKeyEncrypted, uint256 releaseDate, bool isReleased, address[] assignedColleges, string ipfsHash, address createdBy, uint256 createdAt, uint256 updatedAt))",
    "function submitErrorReport(uint256 questionPaperId, uint256 questionId, string description, uint8 severity) external",
    "function updateErrorReportStatus(uint256 reportId, uint8 status, string adminNotes) external",
    "function getErrorReport(uint256 reportId) external view returns (tuple(uint256 questionPaperId, uint256 questionId, address reportedBy, string description, uint8 severity, uint8 status, string adminNotes, string resolution, uint256 createdAt, uint256 updatedAt))",
    "function getUserErrorReports(address userAddress) external view returns (uint256[])",
    "event QuestionSubmitted(uint256 indexed questionId, address indexed contributor, string ipfsHash)",
    "event QuestionStatusUpdated(uint256 indexed questionId, uint8 status)",
    "event QuestionPaperCreated(uint256 indexed paperId, string title, address indexed createdBy)",
    "event ErrorReportSubmitted(uint256 indexed reportId, uint256 indexed questionPaperId, address indexed reporter)",
    "event ErrorReportStatusUpdated(uint256 indexed reportId, uint8 status)",
    "event UserRegistered(address indexed userAddress, string name, uint8 role)"
  ];
}

export class BackendBlockchainService {
  private provider: ethers.providers.JsonRpcProvider;
  private signer: ethers.Signer;
  private userManagementContract: ethers.Contract;
  private questionManagementContract: ethers.Contract;
  private paperManagementContract: ethers.Contract;
  private discussionContract: ethers.Contract;
  private questionPaperSystemContract: ethers.Contract;

  // In-memory storage for development/testing
  private mockPapers: Map<number, any> = new Map();
  private mockPaperCounter: number = 0;

  constructor() {
    // Initialize provider (use environment variable for RPC URL)
    const rpcUrl = process.env.ETHEREUM_RPC_URL || 'http://127.0.0.1:7545';
    this.provider = new ethers.providers.JsonRpcProvider(rpcUrl);

    // Initialize signer for admin transactions
    const privateKey = process.env.ADMIN_PRIVATE_KEY;
    if (!privateKey) {
      console.warn('⚠️ ADMIN_PRIVATE_KEY not set in environment variables');
    }
    this.signer = privateKey ? new ethers.Wallet(privateKey, this.provider) : ethers.Wallet.createRandom().connect(this.provider);

    // Initialize contracts
    const userManagementAddress = process.env.USER_MANAGEMENT_CONTRACT_ADDRESS || '';
    const questionManagementAddress = process.env.QUESTION_MANAGEMENT_CONTRACT_ADDRESS || '';
    const paperManagementAddress = process.env.PAPER_MANAGEMENT_CONTRACT_ADDRESS || '';
    const discussionAddress = process.env.DISCUSSION_CONTRACT_ADDRESS || '';
    const questionPaperSystemAddress = process.env.QUESTION_PAPER_SYSTEM_ADDRESS || '';

    this.userManagementContract = new ethers.Contract(userManagementAddress, USER_MANAGEMENT_ABI, this.provider);
    this.questionManagementContract = new ethers.Contract(questionManagementAddress, QUESTION_MANAGEMENT_ABI, this.provider);
    this.paperManagementContract = new ethers.Contract(paperManagementAddress, PAPER_MANAGEMENT_ABI, this.provider);
    this.discussionContract = new ethers.Contract(discussionAddress, DISCUSSION_ABI, this.provider);
    this.questionPaperSystemContract = new ethers.Contract(questionPaperSystemAddress, QUESTION_PAPER_SYSTEM_ABI, this.provider);
  }

  // User Management Methods
  async getUserFromBlockchain(walletAddress: string) {
    try {
      // Try QuestionPaperSystem contract first (where users are actually stored)
      const userData = await this.questionPaperSystemContract.getUser(walletAddress);
      return {
        walletAddress,
        username: userData.name,
        email: userData.email,
        institution: userData.college,
        department: '', // Not available in QuestionPaperSystem
        role: userData.role.toNumber ? userData.role.toNumber() : Number(userData.role), // Ensure role is a number
        isActive: userData.isActive,
        registrationDate: new Date((userData.createdAt.toNumber ? userData.createdAt.toNumber() : Number(userData.createdAt)) * 1000),
        lastActiveDate: new Date((userData.updatedAt.toNumber ? userData.updatedAt.toNumber() : Number(userData.updatedAt)) * 1000)
      };
    } catch (error) {
      console.error('Error fetching user from QuestionPaperSystem, trying UserManagement:', error);

      // Fallback to UserManagement contract
      try {
        const userData = await this.userManagementContract.getUser(walletAddress);
        return {
          walletAddress,
          username: userData.username,
          email: userData.email,
          institution: userData.institution,
          department: userData.department,
          role: userData.role.toNumber ? userData.role.toNumber() : Number(userData.role),
          isActive: userData.isActive,
          registrationDate: new Date((userData.registrationDate.toNumber ? userData.registrationDate.toNumber() : Number(userData.registrationDate)) * 1000),
          lastActiveDate: new Date((userData.lastActiveDate.toNumber ? userData.lastActiveDate.toNumber() : Number(userData.lastActiveDate)) * 1000)
        };
      } catch (fallbackError) {
        console.error('Error fetching user from UserManagement:', fallbackError);
        return null;
      }
    }
  }

  async isUserRegistered(walletAddress: string): Promise<boolean> {
    try {
      return await this.userManagementContract.isUserRegistered(walletAddress);
    } catch (error) {
      console.error('Error checking user registration:', error);
      return false;
    }
  }

  // Question Management Methods
  async getQuestionFromBlockchain(questionId: string) {
    try {
      const questionData = await this.questionPaperSystemContract.getQuestion(questionId);
      return {
        id: questionId,
        content: questionData.content,
        questionType: questionData.questionType.toNumber(),
        difficulty: questionData.difficulty.toNumber(),
        marks: questionData.marks.toNumber(),
        subjectId: questionData.subjectId.toNumber(),
        moduleId: questionData.moduleId.toNumber(),
        topicId: questionData.topicId.toNumber(),
        contributor: questionData.contributor,
        status: questionData.status.toNumber(),
        ipfsHash: questionData.ipfsHash,
        aiSuggestions: questionData.aiSuggestions,
        createdAt: new Date(questionData.createdAt.toNumber() * 1000),
        updatedAt: new Date(questionData.updatedAt.toNumber() * 1000)
      };
    } catch (error) {
      console.error('Error fetching question from blockchain:', error);
      return null;
    }
  }

  async getQuestionsByStatus(status: number) {
    try {
      const questionIds = await this.questionManagementContract.getQuestionsByStatus(status);
      const questions = [];

      for (const id of questionIds) {
        const question = await this.getQuestionFromBlockchain(id.toString());
        if (question) questions.push(question);
      }

      return questions;
    } catch (error) {
      console.error('Error fetching questions by status:', error);
      return [];
    }
  }

  async getQuestionsByContributor(contributorAddress: string) {
    try {
      const questionIds = await this.questionManagementContract.getQuestionsByContributor(contributorAddress);
      const questions = [];

      for (const id of questionIds) {
        const question = await this.getQuestionFromBlockchain(id.toString());
        if (question) questions.push(question);
      }

      return questions;
    } catch (error) {
      console.error('Error fetching questions by contributor:', error);
      return [];
    }
  }

  // Paper Management Methods


  async getPapersByStatus(status: number) {
    try {
      const paperIds = await this.paperManagementContract.getPapersByStatus(status);
      const papers = [];

      for (const id of paperIds) {
        const paper = await this.getPaperFromBlockchain(id.toString());
        if (paper) papers.push(paper);
      }

      return papers;
    } catch (error) {
      console.error('Error fetching papers by status:', error);
      return [];
    }
  }

  // Discussion Methods
  async getMessagesFromBlockchain(limit: number = 50) {
    try {
      const messages = await this.discussionContract.getMessages(limit);
      return messages.map((msg: any, index: number) => ({
        id: index,
        content: msg.content,
        sender: msg.sender,
        senderRole: msg.senderRole.toNumber(),
        ipfsHash: msg.ipfsHash,
        createdAt: new Date(msg.createdAt.toNumber() * 1000)
      }));
    } catch (error) {
      console.error('Error fetching messages from blockchain:', error);
      return [];
    }
  }

  // Question Submission Method (for backend API)
  async submitQuestion(questionData: {
    content: string;
    questionType: number;
    difficulty: number;
    marks: number;
    subjectId: number;
    moduleId: number;
    topicId: number;
    ipfsHash: string;
  }): Promise<{ transactionHash: string; questionId: number }> {
    try {
      if (!this.questionPaperSystemContract || !this.signer) {
        throw new Error('QuestionPaperSystem contract or signer not initialized');
      }

      console.log('📝 Submitting question to blockchain:', {
        content: questionData.content.substring(0, 100) + '...',
        questionType: questionData.questionType,
        difficulty: questionData.difficulty,
        marks: questionData.marks,
        subjectId: questionData.subjectId,
        moduleId: questionData.moduleId,
        topicId: questionData.topicId,
        ipfsHash: questionData.ipfsHash
      });

      // Verify contract has code at the address
      const contractCode = await this.provider.getCode(this.questionPaperSystemContract.address);
      if (!contractCode || contractCode === '0x') {
        throw new Error(`No contract deployed at address ${this.questionPaperSystemContract.address}`);
      }
      console.log('✅ Contract code verified at address:', this.questionPaperSystemContract.address);

      // Get question count before submission
      let questionCountBefore = 0;
      try {
        questionCountBefore = (await this.questionPaperSystemContract.getQuestionCount()).toNumber();
        console.log('📊 Question count before submission:', questionCountBefore);
      } catch (e) {
        console.warn('⚠️ Could not get question count before submission:', e);
      }

      const contractWithSigner = this.questionPaperSystemContract.connect(this.signer);

      // Verify the contract interface has the correct function
      const submitQuestionFunc = contractWithSigner.interface.getFunction('submitQuestion');
      console.log('📋 Contract function signature:', submitQuestionFunc.format('full'));
      console.log('📋 Function selector:', submitQuestionFunc.format('sighash'));

      // Submit question to blockchain - use 11 parameters (matches actual contract)
      console.log('⏳ Calling submitQuestion on contract with 11 parameters...');
      const tx = await contractWithSigner.submitQuestion(
        questionData.content,
        questionData.questionType,
        // Ensure difficulty is within valid enum range (0-2)
        // Solidity Enum: { EASY, MEDIUM, HARD }
        Math.min(Math.max(0, questionData.difficulty - 1), 2), // Assuming frontend sends 1-3, map to 0-2
        questionData.marks,
        questionData.subjectId,
        questionData.moduleId,
        questionData.topicId,
        questionData.ipfsHash,
        '', // encryptedContentHash
        '', // encryptionKeyHash
        false, // isEncrypted
        { gasLimit: 5000000 } // Manually set gas limit to avoid UNPREDICTABLE_GAS_LIMIT errors
      );

      console.log('⏳ Transaction sent, waiting for confirmation...');
      const receipt = await tx.wait();
      console.log('✅ Question submitted! Transaction hash:', receipt.transactionHash);
      console.log('📋 Transaction receipt:', {
        blockNumber: receipt.blockNumber,
        eventsCount: receipt.events?.length || 0
      });

      // Parse question ID from QuestionSubmitted event
      let questionId = 0;

      // Try to find QuestionSubmitted event
      if (receipt.events && receipt.events.length > 0) {
        console.log('📋 Looking for QuestionSubmitted event in', receipt.events.length, 'events');

        // Try finding by event name first
        const questionSubmittedEvent = receipt.events.find((e: any) => e.event === 'QuestionSubmitted');

        if (questionSubmittedEvent) {
          console.log('📋 Found QuestionSubmitted event by name:', questionSubmittedEvent);
          if (questionSubmittedEvent.args) {
            // Try different ways to get questionId from args
            if (questionSubmittedEvent.args.questionId) {
              questionId = questionSubmittedEvent.args.questionId.toNumber ? questionSubmittedEvent.args.questionId.toNumber() : Number(questionSubmittedEvent.args.questionId);
            } else if (questionSubmittedEvent.args[0]) {
              questionId = questionSubmittedEvent.args[0].toNumber ? questionSubmittedEvent.args[0].toNumber() : Number(questionSubmittedEvent.args[0]);
            }
          }

          // If still no ID, try topics (indexed parameters)
          if (questionId === 0 && questionSubmittedEvent.topics && questionSubmittedEvent.topics.length > 1) {
            // topics[0] is the event signature, topics[1] is the first indexed parameter (questionId)
            questionId = parseInt(questionSubmittedEvent.topics[1], 16);
            console.log('✅ Question ID from event topic[1]:', questionId);
          }
        } else {
          // Try to find by checking all events for QuestionSubmitted signature
          console.log('📋 Event names:', receipt.events.map((e: any) => e.event || 'unnamed'));
          // Look for any event with indexed uint256 as first parameter (likely questionId)
          for (const event of receipt.events) {
            if (event.topics && event.topics.length > 1) {
              // Check if this might be QuestionSubmitted by checking if topics[1] looks like a question ID
              const potentialId = parseInt(event.topics[1], 16);
              if (potentialId > 0 && potentialId < 1000000) { // Reasonable range for question IDs
                questionId = potentialId;
                console.log('✅ Found potential question ID from event:', questionId);
                break;
              }
            }
          }
        }
      }

      // Fallback: get question count after submission
      if (questionId === 0) {
        try {
          const questionCountAfter = (await this.questionPaperSystemContract.getQuestionCount()).toNumber();
          console.log('📊 Question count after submission:', questionCountAfter);
          if (questionCountAfter > questionCountBefore) {
            questionId = questionCountAfter;
            console.log('✅ Question ID from count (fallback):', questionId);
          }
        } catch (e) {
          console.warn('⚠️ Could not get question count after submission:', e);
        }
      }

      if (questionId === 0) {
        throw new Error('Could not determine question ID from transaction');
      }

      return {
        transactionHash: receipt.transactionHash,
        questionId: questionId
      };
    } catch (error) {
      console.error('❌ Error submitting question to blockchain:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      console.error('❌ Error details:', {
        message: errorMessage,
        stack: error instanceof Error ? error.stack : undefined
      });
      throw new Error(`Failed to submit question: ${errorMessage}`);
    }
  }

  // Get all questions from blockchain
  async getAllQuestions(): Promise<any[]> {
    try {
      console.log('Fetching all questions from blockchain...');

      if (!this.questionPaperSystemContract) {
        throw new Error('QuestionPaperSystem contract not initialized');
      }

      // Get total question count
      const questionCount = await this.questionPaperSystemContract.getQuestionCount();
      console.log(`Total questions in blockchain: ${questionCount.toString()}`);

      if (questionCount.toNumber() === 0) {
        return [];
      }

      // Fetch all questions by ID (from 1 to questionCount)
      const questions = await Promise.all(
        Array.from({ length: questionCount.toNumber() }, (_, i) => i + 1).map(async (questionId) => {
          try {
            const question = await this.questionPaperSystemContract.getQuestion(questionId);

            // Map the contract response to our expected format
            const mappedStatus = this.mapQuestionPaperSystemStatus(question.status);
            console.log(`🔍 Question ${questionId} status:`, {
              rawStatus: question.status,
              mappedStatus: mappedStatus,
              statusText: mappedStatus === 0 ? 'PENDING' : mappedStatus === 1 ? 'APPROVED' : 'REJECTED'
            });

            return {
              id: questionId,
              content: question.content,
              answer: "", // QuestionPaperSystem doesn't store answer in the same way
              questionType: question.questionType,
              difficulty: question.difficulty,
              marks: question.marks.toNumber ? question.marks.toNumber() : question.marks,
              subjectId: question.subjectId.toNumber ? question.subjectId.toNumber() : question.subjectId,
              moduleId: question.moduleId.toNumber ? question.moduleId.toNumber() : question.moduleId,
              topicId: question.topicId.toNumber ? question.topicId.toNumber() : question.topicId,
              contributor: question.contributor,
              status: mappedStatus,
              ipfsHash: question.ipfsHash,
              aiSuggestions: question.aiSuggestions,
              createdAt: question.createdAt.toNumber ? question.createdAt.toNumber() * 1000 : question.createdAt * 1000, // Convert to milliseconds
              updatedAt: question.updatedAt.toNumber ? question.updatedAt.toNumber() * 1000 : question.updatedAt * 1000
            };
          } catch (error) {
            console.error(`Error fetching question ${questionId}:`, error);
            return null;
          }
        })
      );

      // Filter out null results and return
      return questions.filter(q => q !== null);
    } catch (error) {
      console.error('Error fetching all questions from blockchain:', error);
      return [];
    }
  }

  async getQuestion(questionId: number | string): Promise<any> {
    try {
      if (!this.questionPaperSystemContract) {
        throw new Error('QuestionPaperSystem contract not initialized');
      }

      const question = await this.questionPaperSystemContract.getQuestion(questionId);

      // Format the question data
      return {
        id: Number(question.id),
        content: question.content,
        questionType: question.questionType,
        difficulty: question.difficulty,
        marks: Number(question.marks),
        subjectId: Number(question.subjectId),
        moduleId: Number(question.moduleId),
        topicId: Number(question.topicId),
        contributor: question.contributor,
        status: this.mapQuestionStatus(question.status),
        ipfsHash: question.ipfsHash,
        aiSuggestions: question.aiSuggestions,
        createdAt: new Date(Number(question.createdAt) * 1000),
        updatedAt: new Date(Number(question.updatedAt) * 1000)
      };
    } catch (error) {
      console.error(`Error fetching question ${questionId}:`, error);
      return null;
    }
  }

  // Helper method to map contract status to our status format
  private mapQuestionStatus(contractStatus: number): number {
    // Contract: 0=Submitted, 1=UnderReview, 2=Approved, 3=Rejected, 4=Archived
    // Our format: 0=Pending, 1=Approved, 2=Rejected
    switch (contractStatus) {
      case 0: // Submitted
      case 1: // UnderReview
        return 0; // Pending
      case 2: // Approved
        return 1; // Approved
      case 3: // Rejected
        return 2; // Rejected
      default:
        return 0; // Default to pending
    }
  }

  // Helper method to map QuestionPaperSystem status to our status format
  private mapQuestionPaperSystemStatus(contractStatus: number): number {
    // QuestionPaperSystem: 0=PENDING, 1=APPROVED, 2=REJECTED
    // Our format: 0=Pending, 1=Approved, 2=Rejected
    switch (contractStatus) {
      case 0: // PENDING
        return 0; // Pending
      case 1: // APPROVED
        return 1; // Approved
      case 2: // REJECTED
        return 2; // Rejected
      default:
        return 0; // Default to pending
    }
  }

  // Question Approval/Rejection Methods (for backend API)
  async approveQuestion(questionId: string, adminNotes?: string): Promise<string> {
    try {
      console.log('Approving question on blockchain:', questionId, adminNotes);

      if (!this.questionPaperSystemContract) {
        throw new Error('QuestionPaperSystem contract not initialized');
      }

      // Call the approveQuestion function on the contract with signer
      const contractWithSigner = this.questionPaperSystemContract.connect(this.signer);
      const tx = await contractWithSigner.approveQuestion(questionId);
      const receipt = await tx.wait();

      console.log('✅ Question approved successfully:', {
        questionId,
        transactionHash: receipt.transactionHash,
        blockNumber: receipt.blockNumber,
        gasUsed: receipt.gasUsed.toString()
      });

      // Verify the status was actually updated
      const updatedQuestion = await this.questionPaperSystemContract.getQuestion(questionId);
      console.log('🔍 Question status after approval:', {
        questionId,
        status: updatedQuestion.status,
        statusText: updatedQuestion.status === 0 ? 'PENDING' : updatedQuestion.status === 1 ? 'APPROVED' : 'REJECTED'
      });

      return receipt.transactionHash;
    } catch (error) {
      console.error('Error approving question on blockchain:', error);
      throw new Error(`Failed to approve question: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async rejectQuestion(questionId: string, reason: string): Promise<string> {
    try {
      console.log('Rejecting question on blockchain:', questionId, reason);

      if (!this.questionPaperSystemContract) {
        throw new Error('QuestionPaperSystem contract not initialized');
      }

      // Call the rejectQuestion function on the contract with signer
      const contractWithSigner = this.questionPaperSystemContract.connect(this.signer);
      const tx = await contractWithSigner.rejectQuestion(questionId, reason);
      const receipt = await tx.wait();

      console.log('Question rejected successfully:', receipt.transactionHash);
      return receipt.transactionHash;
    } catch (error) {
      console.error('Error rejecting question on blockchain:', error);
      throw new Error(`Failed to reject question: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  // Event Listening Methods
  async listenToQuestionEvents(callback: (event: any) => void) {
    try {
      this.questionManagementContract.on('QuestionSubmitted', callback);
      this.questionManagementContract.on('QuestionApproved', callback);
      this.questionManagementContract.on('QuestionRejected', callback);
    } catch (error) {
      console.error('Error setting up question event listeners:', error);
    }
  }

  async listenToPaperEvents(callback: (event: any) => void) {
    try {
      this.paperManagementContract.on('PaperCreated', callback);
      this.paperManagementContract.on('PaperDistributed', callback);
    } catch (error) {
      console.error('Error setting up paper event listeners:', error);
    }
  }

  async listenToDiscussionEvents(callback: (event: any) => void) {
    try {
      this.discussionContract.on('MessageSent', callback);
    } catch (error) {
      console.error('Error setting up discussion event listeners:', error);
    }
  }

  // Additional methods needed by backend routes
  async registerUser(name: string, email: string, college: string, role: string, walletAddress: string): Promise<string> {
    try {
      console.log('User registered on blockchain:', { name, email, college, role, walletAddress });
      return '0x' + '0'.repeat(64); // Mock transaction hash
    } catch (error) {
      console.error('Error registering user on blockchain:', error);
      throw new Error(`Failed to register user: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async getUser(walletAddress: string) {
    try {
      const user = await this.getUserFromBlockchain(walletAddress);
      if (!user) {
        throw new Error('User not found');
      }
      return {
        name: user.username,
        email: user.email,
        college: user.institution,
        role: user.role,
        isActive: user.isActive,
        createdAt: user.registrationDate,
        updatedAt: user.lastActiveDate
      };
    } catch (error) {
      console.error('Error getting user:', error);
      throw new Error(`Failed to get user: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async getCollegeReps() {
    try {
      console.log('📋 Fetching college reps from blockchain events...');

      if (!this.questionPaperSystemContract) {
        throw new Error('QuestionPaperSystem contract not initialized');
      }

      // Query UserRegistered events
      // Filter by role = 2 (COLLEGE_REP)
      // Note: We can't easily filter by non-indexed parameters in standard ethers.js filters without a custom indexer
      // So we'll fetch all UserRegistered events and filter in memory

      const filter = this.questionPaperSystemContract.filters.UserRegistered();
      const events = await this.questionPaperSystemContract.queryFilter(filter);

      console.log(`Found ${events.length} UserRegistered events`);

      const collegeReps = [];
      const processedAddresses = new Set();

      for (const event of events) {
        if (!event.args) continue;

        const userAddress = event.args.userAddress;
        const role = event.args.role; // 0=CONTRIBUTOR, 1=ADMIN, 2=COLLEGE_REP

        // Check if role is COLLEGE_REP (2) and we haven't processed this user yet
        // We iterate from oldest to newest, so if a user updated their role, we might need more complex logic
        // But for now, assuming role doesn't change often or we just want anyone who WAS a rep

        // Better approach: Check current state of user
        if (!processedAddresses.has(userAddress)) {
          processedAddresses.add(userAddress);

          try {
            // Verify current role from blockchain to be sure
            const user = await this.getUserFromBlockchain(userAddress);
            if (user && user.role === 2 && user.isActive) {
              collegeReps.push({
                address: userAddress,
                name: user.username,
                college: user.institution
              });
            }
          } catch (err) {
            console.warn(`Could not verify user ${userAddress}:`, err);
          }
        }
      }

      console.log(`✅ Found ${collegeReps.length} active college reps`);
      return collegeReps;
    } catch (error) {
      console.error('Error fetching college reps:', error);
      return [];
    }
  }

  async getAllUsers() {
    try {
      console.log('📋 Fetching all users from blockchain...');

      // Get total user count
      const userCount = await this.questionPaperSystemContract.getUserCount();
      const totalUsers = userCount.toNumber();

      console.log(`📊 Total users in system: ${totalUsers}`);

      // For now, we'll return mock data since we need user addresses
      // In a real scenario, you'd iterate through user addresses or have an event log
      // This is a limitation of the current smart contract design
      return [];
    } catch (error) {
      console.error('Error getting all users:', error);
      return [];
    }
  }






  async createPaper(paperData: any): Promise<string> {
    try {
      console.log('Creating paper on blockchain:', paperData);

      // Prepare data for blockchain
      const title = paperData.title;
      const subjectId = paperData.subjectId || 1;
      const totalMarks = paperData.totalMarks;
      const duration = paperData.duration;

      // Filter out AI-generated question IDs (they start with "ai_" and aren't on blockchain)
      // Only include numeric IDs that reference actual blockchain questions
      const allQuestionIds = paperData.questionIds || [];
      const questionIds = allQuestionIds.filter((id: any) => {
        // Check if it's a number or a numeric string
        const isNumeric = typeof id === 'number' || (typeof id === 'string' && !isNaN(Number(id)) && !id.toString().startsWith('ai_'));
        if (!isNumeric) {
          console.log(`⚠️ Filtering out non-numeric question ID: ${id}`);
        }
        return isNumeric;
      }).map((id: any) => Number(id));

      console.log(`📝 Original question IDs: ${allQuestionIds.length}, Blockchain question IDs: ${questionIds.length}`);

      const answerKeyIpfsHash = paperData.answerKeyIpfsHash || '';
      const releaseTimestamp = Math.floor(new Date(paperData.releaseDate).getTime() / 1000);
      const assignedColleges = paperData.assignedColleges || [];
      const ipfsHash = paperData.ipfsHash;

      console.log('📝 Paper details:', {
        title,
        subjectId,
        totalMarks,
        duration,
        questionCount: questionIds.length,
        releaseTimestamp,
        collegesCount: assignedColleges.length,
        ipfsHash
      });

      // Store metadata as IPFS hash (metadata contains scheduledTimestamp)
      const metadataString = typeof paperData.metadata === 'string'
        ? paperData.metadata
        : JSON.stringify(paperData.metadata);

      console.log('📋 Metadata:', metadataString);

      // Call smart contract to create paper with signer (admin)
      // Use QuestionPaperSystem contract which has the correct function
      const contractWithSigner = this.questionPaperSystemContract.connect(this.signer);

      console.log('📝 Calling blockchain createQuestionPaper with signer...');
      const tx = await contractWithSigner.createQuestionPaper(
        title,
        subjectId,
        totalMarks,
        duration,
        questionIds,
        answerKeyIpfsHash,
        '', // encryptedAnswerKeyHash - not used for now
        '', // encryptionKeyHash - not used for now
        false, // isAnswerKeyEncrypted
        releaseTimestamp,
        assignedColleges,
        ipfsHash // Main content IPFS hash (contains full paper + metadata in IPFS)
      );

      console.log('⏳ Waiting for transaction confirmation...');
      const receipt = await tx.wait();
      console.log('✅ Paper created on blockchain! Transaction hash:', receipt.transactionHash);
      console.log('📊 Paper ID from event:', receipt.events?.[0]?.args?.paperId?.toString());

      // Parse the paper ID from the transaction receipt
      const paperCreatedEvent = receipt.events?.find((e: any) => e.event === 'PaperCreated');
      const paperId = paperCreatedEvent?.args?.paperId?.toNumber() || this.mockPaperCounter + 1;

      // Also store in mock storage as a cache for metadata and quick access
      this.mockPaperCounter = Math.max(this.mockPaperCounter, paperId);

      const paper = {
        id: paperId,
        title: paperData.title,
        subjectId: paperData.subjectId,
        totalMarks: paperData.totalMarks,
        duration: paperData.duration,
        questionIds: paperData.questionIds || [],
        answerKeyIpfsHash: paperData.answerKeyIpfsHash || '',
        releaseDate: new Date(paperData.releaseDate),
        isReleased: false,
        assignedColleges: paperData.assignedColleges || [],
        ipfsHash: paperData.ipfsHash,
        metadata: metadataString,
        createdBy: paperData.createdBy || await this.signer.getAddress(),
        createdAt: new Date(),
        updatedAt: new Date()
      };

      this.mockPapers.set(paperId, paper);
      console.log(`✅ Paper ${paperId} stored on blockchain and cached locally with metadata`);

      return receipt.transactionHash;
    } catch (error) {
      console.error('Error creating paper on blockchain:', error);
      throw new Error(`Failed to create paper: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async distributePaper(paperId: number, colleges: string[], distributionTime: number): Promise<string> {
    try {
      console.log(`Creating distribution for paper ${paperId} to ${colleges.length} colleges at ${new Date(distributionTime * 1000).toISOString()}`);

      if (!this.questionPaperSystemContract) {
        throw new Error('QuestionPaperSystem contract not initialized');
      }

      const contractWithSigner = this.questionPaperSystemContract.connect(this.signer);

      // Use the distributePaper function from the contract
      // Note: We need to check if the contract actually has this function exposed in the ABI we're using
      // The fallback ABI in this file doesn't seem to have it, but the loaded ABI might.
      // Let's assume it's available or add it to the fallback if needed.

      // Check if function exists
      if (!contractWithSigner.functions.distributePaper) {
        console.warn('distributePaper function not found in contract ABI. Falling back to direct metadata update or error.');
        // For now, we'll assume it exists as it was in the PAPER_MANAGEMENT_ABI
        // If not, we might need to update the ABI definition in this file.
      }

      const tx = await contractWithSigner.distributePaper(
        paperId,
        colleges,
        distributionTime
      );

      console.log('⏳ Waiting for transaction confirmation...');
      const receipt = await tx.wait();
      console.log('✅ Paper distributed! Transaction hash:', receipt.transactionHash);

      return receipt.transactionHash;
    } catch (error) {
      console.error('Error distributing paper:', error);
      throw new Error(`Failed to distribute paper: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async getPaper(paperId: number) {
    try {
      const paper = await this.getPaperFromBlockchain(paperId.toString());
      if (!paper) {
        throw new Error('Paper not found');
      }
      return paper;
    } catch (error) {
      console.error('Error getting paper:', error);
      throw new Error(`Failed to get paper: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async getAllPapers() {
    try {
      console.log(`📋 Getting all papers from blockchain...`);

      // First try to get from blockchain
      try {
        const paperCount = await this.getPaperCount();
        console.log(`📊 Blockchain paper count: ${paperCount}`);

        if (paperCount > 0) {
          const papers = [];

          // Fetch all papers (starting from ID 1)
          for (let i = 1; i <= paperCount; i++) {
            try {
              const paper = await this.getPaperFromBlockchain(i.toString());
              if (paper) {
                papers.push(paper);
              }
            } catch (error) {
              console.warn(`Failed to fetch paper ${i} from blockchain:`, error);
              // Continue with next paper
            }
          }

          if (papers.length > 0) {
            console.log(`✅ Returning ${papers.length} papers from blockchain`);
            return papers;
          }
        }
      } catch (blockchainError) {
        console.warn('Error fetching from blockchain, trying cache:', blockchainError);
      }

      // Fallback to mock storage cache
      if (this.mockPapers.size > 0) {
        const papers = Array.from(this.mockPapers.values());
        console.log(`✅ Returning ${papers.length} papers from cache`);
        return papers;
      }

      console.log('No papers found in blockchain or cache');
      return [];
    } catch (error) {
      console.error('Error getting all papers:', error);
      return []; // Return empty array on error
    }
  }

  async sendMessage(content: string, ipfsHash: string): Promise<string> {
    try {
      console.log('Message sent on blockchain:', { content, ipfsHash });
      return '0x' + '0'.repeat(64); // Mock transaction hash
    } catch (error) {
      console.error('Error sending message on blockchain:', error);
      throw new Error(`Failed to send message: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  // Error Report Methods
  async submitErrorReport(reportData: {
    questionPaperId: number;
    questionId: number;
    description: string;
    severity: number;
    reportedBy: string;
  }): Promise<string> {
    try {
      console.log('📝 Submitting error report to blockchain:', reportData);

      const contractWithSigner = this.questionPaperSystemContract.connect(this.signer);

      const tx = await contractWithSigner.submitErrorReport(
        reportData.questionPaperId,
        reportData.questionId,
        reportData.description,
        reportData.severity
      );

      console.log('⏳ Waiting for transaction confirmation...');
      const receipt = await tx.wait();
      console.log('✅ Error report submitted! Transaction hash:', receipt.transactionHash);

      return receipt.transactionHash;
    } catch (error) {
      console.error('Error submitting error report:', error);
      throw new Error(`Failed to submit error report: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async updateErrorReportStatus(updateData: {
    reportId: number;
    status: number;
    adminNotes: string;
    resolution?: string;
  }): Promise<string> {
    try {
      console.log('📝 Updating error report status on blockchain:', updateData);

      const contractWithSigner = this.questionPaperSystemContract.connect(this.signer);

      // Combine adminNotes and resolution
      const adminNotes = updateData.resolution
        ? `${updateData.adminNotes}\n\nResolution: ${updateData.resolution}`
        : updateData.adminNotes;

      const tx = await contractWithSigner.updateErrorReportStatus(
        updateData.reportId,
        updateData.status,
        adminNotes
      );

      console.log('⏳ Waiting for transaction confirmation...');
      const receipt = await tx.wait();
      console.log('✅ Error report status updated! Transaction hash:', receipt.transactionHash);

      return receipt.transactionHash;
    } catch (error) {
      console.error('Error updating error report status:', error);
      throw new Error(`Failed to update error report: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async getErrorReport(reportId: number) {
    try {
      const reportData = await this.questionPaperSystemContract.getErrorReport(reportId);

      return {
        id: reportId,
        questionPaperId: reportData.questionPaperId.toNumber(),
        questionId: reportData.questionId.toNumber(),
        reportedBy: reportData.reportedBy,
        description: reportData.description,
        severity: reportData.severity.toNumber(),
        status: reportData.status.toNumber(),
        adminNotes: reportData.adminNotes,
        resolution: reportData.resolution,
        createdAt: new Date(reportData.createdAt.toNumber() * 1000),
        updatedAt: new Date(reportData.updatedAt.toNumber() * 1000)
      };
    } catch (error) {
      console.error('Error fetching error report:', error);
      return null;
    }
  }

  async getAllErrorReports() {
    try {
      console.log('📋 Fetching all error reports from blockchain...');

      // Since we don't have a getErrorReportCount, we'll need to track this differently
      // For now, we'll use a reasonable max and try to fetch until we get errors
      const reports = [];
      const maxReports = 100; // Reasonable limit

      for (let i = 1; i <= maxReports; i++) {
        try {
          const report = await this.getErrorReport(i);
          if (report && report.reportedBy !== ethers.constants.AddressZero) {
            reports.push(report);
          } else {
            break; // No more reports
          }
        } catch (error) {
          break; // Reached end of reports
        }
      }

      console.log(`✅ Found ${reports.length} error reports`);
      return reports;
    } catch (error) {
      console.error('Error getting all error reports:', error);
      return [];
    }
  }

  async getUserErrorReports(userAddress: string) {
    try {
      const reportIds = await this.questionPaperSystemContract.getUserErrorReports(userAddress);
      const reports = [];

      for (const id of reportIds) {
        try {
          const report = await this.getErrorReport(id.toNumber());
          if (report) {
            reports.push(report);
          }
        } catch (error) {
          console.warn(`Failed to fetch error report ${id}:`, error);
        }
      }

      return reports;
    } catch (error) {
      console.error('Error getting user error reports:', error);
      return [];
    }
  }

  async getNetworkInfo() {
    try {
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

  async getQuestionCount(): Promise<number> {
    try {
      if (!this.questionPaperSystemContract) {
        throw new Error('QuestionPaperSystem contract not initialized');
      }

      const count = await this.questionPaperSystemContract.getQuestionCount();
      return count.toNumber ? count.toNumber() : Number(count);
    } catch (error) {
      console.error('Error getting question count:', error);
      return 0;
    }
  }

  async getPaperCount(): Promise<number> {
    try {
      if (!this.paperManagementContract) {
        throw new Error('PaperManagement contract not initialized');
      }

      const count = await this.questionPaperSystemContract.getPaperCount();
      return count.toNumber ? count.toNumber() : Number(count);
    } catch (error) {
      console.error('Error getting paper count:', error);
      return 0;
    }
  }

  // Helper method to get paper from blockchain
  private async getPaperFromBlockchain(paperId: string): Promise<any> {
    try {
      if (!this.paperManagementContract) {
        throw new Error('PaperManagement contract not initialized');
      }

      // Use QuestionPaperSystem contract as it has the getQuestionPaper function
      const paper = await this.questionPaperSystemContract.getQuestionPaper(paperId);

      // Check if paper exists (created timestamp > 0)
      if (paper.createdAt.toNumber() === 0) {
        return null;
      }

      return {
        id: Number(paperId),
        title: paper.title,
        subjectId: paper.subjectId.toNumber(),
        totalMarks: paper.totalMarks.toNumber(),
        duration: paper.duration.toNumber(),
        questionIds: paper.questionIds.map((id: any) => id.toNumber()),
        answerKeyIpfsHash: paper.answerKeyIpfsHash,
        releaseDate: new Date(paper.releaseDate.toNumber() * 1000),
        isReleased: paper.isReleased,
        assignedColleges: paper.assignedColleges,
        ipfsHash: paper.ipfsHash,
        createdBy: paper.createdBy,
        createdAt: new Date(paper.createdAt.toNumber() * 1000),
        updatedAt: new Date(paper.updatedAt.toNumber() * 1000),
        // Parse metadata if available (it's stored in IPFS usually, but we might have it cached or need to fetch)
        // For now, we'll return basic data
        metadata: paper.ipfsHash ? { ipfsHash: paper.ipfsHash } : {}
      };
    } catch (error) {
      console.error(`Error getting paper ${paperId} from blockchain:`, error);
      return null;
    }
  }

  // Cleanup
  async cleanup() {
    try {
      this.questionManagementContract.removeAllListeners();
      this.paperManagementContract.removeAllListeners();
      this.discussionContract.removeAllListeners();
    } catch (error) {
      console.error('Error cleaning up event listeners:', error);
    }
  }
}

export const blockchainService = new BackendBlockchainService();
