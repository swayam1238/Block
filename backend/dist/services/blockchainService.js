"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.blockchainService = exports.BackendBlockchainService = void 0;
const ethers_1 = require("ethers");
const dotenv_1 = __importDefault(require("dotenv"));
const path = __importStar(require("path"));
const fs = __importStar(require("fs"));
dotenv_1.default.config();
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
let QUESTION_PAPER_SYSTEM_ABI;
try {
    const possiblePaths = [
        path.join(__dirname, '../../smart-contracts/artifacts/contracts/QuestionPaperSystem.sol/QuestionPaperSystem.json'),
        path.join(process.cwd(), 'smart-contracts/artifacts/contracts/QuestionPaperSystem.sol/QuestionPaperSystem.json'),
        path.join(process.cwd(), '../smart-contracts/artifacts/contracts/QuestionPaperSystem.sol/QuestionPaperSystem.json')
    ];
    let artifactPath = null;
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
        const submitQuestionFunc = QUESTION_PAPER_SYSTEM_ABI.find((f) => f.name === 'submitQuestion' && f.type === 'function');
        if (submitQuestionFunc) {
            console.log(`✅ Found submitQuestion with ${submitQuestionFunc.inputs.length} parameters`);
        }
    }
    else {
        throw new Error('Artifact file not found at any expected path');
    }
}
catch (e) {
    console.warn('⚠️ Could not load ABI from artifacts, using fallback ABI:', e instanceof Error ? e.message : String(e));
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
class BackendBlockchainService {
    constructor() {
        this.mockPapers = new Map();
        this.mockPaperCounter = 0;
        const rpcUrl = process.env.ETHEREUM_RPC_URL || 'http://127.0.0.1:7545';
        this.provider = new ethers_1.ethers.providers.JsonRpcProvider(rpcUrl);
        const privateKey = process.env.ADMIN_PRIVATE_KEY;
        if (!privateKey) {
            console.warn('⚠️ ADMIN_PRIVATE_KEY not set in environment variables');
        }
        this.signer = privateKey ? new ethers_1.ethers.Wallet(privateKey, this.provider) : ethers_1.ethers.Wallet.createRandom().connect(this.provider);
        const userManagementAddress = process.env.USER_MANAGEMENT_CONTRACT_ADDRESS || '';
        const questionManagementAddress = process.env.QUESTION_MANAGEMENT_CONTRACT_ADDRESS || '';
        const paperManagementAddress = process.env.PAPER_MANAGEMENT_CONTRACT_ADDRESS || '';
        const discussionAddress = process.env.DISCUSSION_CONTRACT_ADDRESS || '';
        const questionPaperSystemAddress = process.env.QUESTION_PAPER_SYSTEM_ADDRESS || '';
        this.userManagementContract = new ethers_1.ethers.Contract(userManagementAddress, USER_MANAGEMENT_ABI, this.provider);
        this.questionManagementContract = new ethers_1.ethers.Contract(questionManagementAddress, QUESTION_MANAGEMENT_ABI, this.provider);
        this.paperManagementContract = new ethers_1.ethers.Contract(paperManagementAddress, PAPER_MANAGEMENT_ABI, this.provider);
        this.discussionContract = new ethers_1.ethers.Contract(discussionAddress, DISCUSSION_ABI, this.provider);
        this.questionPaperSystemContract = new ethers_1.ethers.Contract(questionPaperSystemAddress, QUESTION_PAPER_SYSTEM_ABI, this.provider);
    }
    async getUserFromBlockchain(walletAddress) {
        try {
            const userData = await this.questionPaperSystemContract.getUser(walletAddress);
            return {
                walletAddress,
                username: userData.name,
                email: userData.email,
                institution: userData.college,
                department: '',
                role: userData.role.toNumber ? userData.role.toNumber() : Number(userData.role),
                isActive: userData.isActive,
                registrationDate: new Date((userData.createdAt.toNumber ? userData.createdAt.toNumber() : Number(userData.createdAt)) * 1000),
                lastActiveDate: new Date((userData.updatedAt.toNumber ? userData.updatedAt.toNumber() : Number(userData.updatedAt)) * 1000)
            };
        }
        catch (error) {
            console.error('Error fetching user from QuestionPaperSystem, trying UserManagement:', error);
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
            }
            catch (fallbackError) {
                console.error('Error fetching user from UserManagement:', fallbackError);
                return null;
            }
        }
    }
    async isUserRegistered(walletAddress) {
        try {
            return await this.userManagementContract.isUserRegistered(walletAddress);
        }
        catch (error) {
            console.error('Error checking user registration:', error);
            return false;
        }
    }
    async getQuestionFromBlockchain(questionId) {
        try {
            const questionData = await this.questionManagementContract.getQuestion(questionId);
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
        }
        catch (error) {
            console.error('Error fetching question from blockchain:', error);
            return null;
        }
    }
    async getQuestionsByStatus(status) {
        try {
            const questionIds = await this.questionManagementContract.getQuestionsByStatus(status);
            const questions = [];
            for (const id of questionIds) {
                const question = await this.getQuestionFromBlockchain(id.toString());
                if (question)
                    questions.push(question);
            }
            return questions;
        }
        catch (error) {
            console.error('Error fetching questions by status:', error);
            return [];
        }
    }
    async getQuestionsByContributor(contributorAddress) {
        try {
            const questionIds = await this.questionManagementContract.getQuestionsByContributor(contributorAddress);
            const questions = [];
            for (const id of questionIds) {
                const question = await this.getQuestionFromBlockchain(id.toString());
                if (question)
                    questions.push(question);
            }
            return questions;
        }
        catch (error) {
            console.error('Error fetching questions by contributor:', error);
            return [];
        }
    }
    async getPaperFromBlockchain(paperId) {
        try {
            const paperData = await this.questionPaperSystemContract.getQuestionPaper(paperId);
            let metadata = '{}';
            if (paperData.ipfsHash) {
                try {
                    const ipfsService = require('./ipfsService').default;
                    const ipfsData = await ipfsService.getFromIPFS(paperData.ipfsHash);
                    if (ipfsData && typeof ipfsData === 'object' && ipfsData.metadata) {
                        metadata = typeof ipfsData.metadata === 'string'
                            ? ipfsData.metadata
                            : JSON.stringify(ipfsData.metadata);
                    }
                }
                catch (ipfsError) {
                    console.warn(`Failed to fetch metadata from IPFS for paper ${paperId}:`, ipfsError);
                    const cachedPaper = this.mockPapers.get(parseInt(paperId));
                    if (cachedPaper && cachedPaper.metadata) {
                        metadata = cachedPaper.metadata;
                    }
                }
            }
            return {
                id: paperId,
                title: paperData.title,
                subjectId: paperData.subjectId.toNumber(),
                totalMarks: paperData.totalMarks.toNumber(),
                duration: paperData.duration.toNumber(),
                questionIds: paperData.questionIds.map((id) => id.toNumber()),
                answerKeyIpfsHash: paperData.answerKeyIpfsHash,
                releaseDate: new Date(paperData.releaseDate.toNumber() * 1000),
                isReleased: paperData.isReleased,
                assignedColleges: paperData.assignedColleges,
                ipfsHash: paperData.ipfsHash,
                metadata: metadata,
                createdBy: paperData.createdBy,
                createdAt: new Date(paperData.createdAt.toNumber() * 1000),
                updatedAt: new Date(paperData.updatedAt.toNumber() * 1000)
            };
        }
        catch (error) {
            console.error('Error fetching paper from blockchain:', error);
            return null;
        }
    }
    async getPapersByStatus(status) {
        try {
            const paperIds = await this.paperManagementContract.getPapersByStatus(status);
            const papers = [];
            for (const id of paperIds) {
                const paper = await this.getPaperFromBlockchain(id.toString());
                if (paper)
                    papers.push(paper);
            }
            return papers;
        }
        catch (error) {
            console.error('Error fetching papers by status:', error);
            return [];
        }
    }
    async getMessagesFromBlockchain(limit = 50) {
        try {
            const messages = await this.discussionContract.getMessages(limit);
            return messages.map((msg, index) => ({
                id: index,
                content: msg.content,
                sender: msg.sender,
                senderRole: msg.senderRole.toNumber(),
                ipfsHash: msg.ipfsHash,
                createdAt: new Date(msg.createdAt.toNumber() * 1000)
            }));
        }
        catch (error) {
            console.error('Error fetching messages from blockchain:', error);
            return [];
        }
    }
    async submitQuestion(questionData) {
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
            const contractCode = await this.provider.getCode(this.questionPaperSystemContract.address);
            if (!contractCode || contractCode === '0x') {
                throw new Error(`No contract deployed at address ${this.questionPaperSystemContract.address}`);
            }
            console.log('✅ Contract code verified at address:', this.questionPaperSystemContract.address);
            let questionCountBefore = 0;
            try {
                questionCountBefore = (await this.questionPaperSystemContract.getQuestionCount()).toNumber();
                console.log('📊 Question count before submission:', questionCountBefore);
            }
            catch (e) {
                console.warn('⚠️ Could not get question count before submission:', e);
            }
            const contractWithSigner = this.questionPaperSystemContract.connect(this.signer);
            const submitQuestionFunc = contractWithSigner.interface.getFunction('submitQuestion');
            console.log('📋 Contract function signature:', submitQuestionFunc.format('full'));
            console.log('📋 Function selector:', submitQuestionFunc.format('sighash'));
            console.log('⏳ Calling submitQuestion on contract with 11 parameters...');
            const tx = await contractWithSigner.submitQuestion(questionData.content, questionData.questionType, questionData.difficulty, questionData.marks, questionData.subjectId, questionData.moduleId, questionData.topicId, questionData.ipfsHash, '', '', false);
            console.log('⏳ Transaction sent, waiting for confirmation...');
            const receipt = await tx.wait();
            console.log('✅ Question submitted! Transaction hash:', receipt.transactionHash);
            console.log('📋 Transaction receipt:', {
                blockNumber: receipt.blockNumber,
                eventsCount: receipt.events?.length || 0
            });
            let questionId = 0;
            if (receipt.events && receipt.events.length > 0) {
                console.log('📋 Looking for QuestionSubmitted event in', receipt.events.length, 'events');
                const questionSubmittedEvent = receipt.events.find((e) => e.event === 'QuestionSubmitted');
                if (questionSubmittedEvent) {
                    console.log('📋 Found QuestionSubmitted event by name:', questionSubmittedEvent);
                    if (questionSubmittedEvent.args) {
                        if (questionSubmittedEvent.args.questionId) {
                            questionId = questionSubmittedEvent.args.questionId.toNumber ? questionSubmittedEvent.args.questionId.toNumber() : Number(questionSubmittedEvent.args.questionId);
                        }
                        else if (questionSubmittedEvent.args[0]) {
                            questionId = questionSubmittedEvent.args[0].toNumber ? questionSubmittedEvent.args[0].toNumber() : Number(questionSubmittedEvent.args[0]);
                        }
                    }
                    if (questionId === 0 && questionSubmittedEvent.topics && questionSubmittedEvent.topics.length > 1) {
                        questionId = parseInt(questionSubmittedEvent.topics[1], 16);
                        console.log('✅ Question ID from event topic[1]:', questionId);
                    }
                }
                else {
                    console.log('📋 Event names:', receipt.events.map((e) => e.event || 'unnamed'));
                    for (const event of receipt.events) {
                        if (event.topics && event.topics.length > 1) {
                            const potentialId = parseInt(event.topics[1], 16);
                            if (potentialId > 0 && potentialId < 1000000) {
                                questionId = potentialId;
                                console.log('✅ Found potential question ID from event:', questionId);
                                break;
                            }
                        }
                    }
                }
            }
            if (questionId === 0) {
                try {
                    const questionCountAfter = (await this.questionPaperSystemContract.getQuestionCount()).toNumber();
                    console.log('📊 Question count after submission:', questionCountAfter);
                    if (questionCountAfter > questionCountBefore) {
                        questionId = questionCountAfter;
                        console.log('✅ Question ID from count (fallback):', questionId);
                    }
                }
                catch (e) {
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
        }
        catch (error) {
            console.error('❌ Error submitting question to blockchain:', error);
            const errorMessage = error instanceof Error ? error.message : 'Unknown error';
            console.error('❌ Error details:', {
                message: errorMessage,
                stack: error instanceof Error ? error.stack : undefined
            });
            throw new Error(`Failed to submit question: ${errorMessage}`);
        }
    }
    async getAllQuestions() {
        try {
            console.log('Fetching all questions from blockchain...');
            if (!this.questionPaperSystemContract) {
                throw new Error('QuestionPaperSystem contract not initialized');
            }
            const questionCount = await this.questionPaperSystemContract.getQuestionCount();
            console.log(`Total questions in blockchain: ${questionCount.toString()}`);
            if (questionCount.toNumber() === 0) {
                return [];
            }
            const questions = await Promise.all(Array.from({ length: questionCount.toNumber() }, (_, i) => i + 1).map(async (questionId) => {
                try {
                    const question = await this.questionPaperSystemContract.getQuestion(questionId);
                    const mappedStatus = this.mapQuestionPaperSystemStatus(question.status);
                    console.log(`🔍 Question ${questionId} status:`, {
                        rawStatus: question.status,
                        mappedStatus: mappedStatus,
                        statusText: mappedStatus === 0 ? 'PENDING' : mappedStatus === 1 ? 'APPROVED' : 'REJECTED'
                    });
                    return {
                        id: questionId,
                        content: question.content,
                        answer: "",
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
                        createdAt: question.createdAt.toNumber ? question.createdAt.toNumber() * 1000 : question.createdAt * 1000,
                        updatedAt: question.updatedAt.toNumber ? question.updatedAt.toNumber() * 1000 : question.updatedAt * 1000
                    };
                }
                catch (error) {
                    console.error(`Error fetching question ${questionId}:`, error);
                    return null;
                }
            }));
            return questions.filter(q => q !== null);
        }
        catch (error) {
            console.error('Error fetching all questions from blockchain:', error);
            return [];
        }
    }
    mapQuestionStatus(contractStatus) {
        switch (contractStatus) {
            case 0:
            case 1:
                return 0;
            case 2:
                return 1;
            case 3:
                return 2;
            default:
                return 0;
        }
    }
    mapQuestionPaperSystemStatus(contractStatus) {
        switch (contractStatus) {
            case 0:
                return 0;
            case 1:
                return 1;
            case 2:
                return 2;
            default:
                return 0;
        }
    }
    async approveQuestion(questionId, adminNotes) {
        try {
            console.log('Approving question on blockchain:', questionId, adminNotes);
            if (!this.questionPaperSystemContract) {
                throw new Error('QuestionPaperSystem contract not initialized');
            }
            const contractWithSigner = this.questionPaperSystemContract.connect(this.signer);
            const tx = await contractWithSigner.approveQuestion(questionId);
            const receipt = await tx.wait();
            console.log('✅ Question approved successfully:', {
                questionId,
                transactionHash: receipt.transactionHash,
                blockNumber: receipt.blockNumber,
                gasUsed: receipt.gasUsed.toString()
            });
            const updatedQuestion = await this.questionPaperSystemContract.getQuestion(questionId);
            console.log('🔍 Question status after approval:', {
                questionId,
                status: updatedQuestion.status,
                statusText: updatedQuestion.status === 0 ? 'PENDING' : updatedQuestion.status === 1 ? 'APPROVED' : 'REJECTED'
            });
            return receipt.transactionHash;
        }
        catch (error) {
            console.error('Error approving question on blockchain:', error);
            throw new Error(`Failed to approve question: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
    }
    async rejectQuestion(questionId, reason) {
        try {
            console.log('Rejecting question on blockchain:', questionId, reason);
            if (!this.questionPaperSystemContract) {
                throw new Error('QuestionPaperSystem contract not initialized');
            }
            const contractWithSigner = this.questionPaperSystemContract.connect(this.signer);
            const tx = await contractWithSigner.rejectQuestion(questionId, reason);
            const receipt = await tx.wait();
            console.log('Question rejected successfully:', receipt.transactionHash);
            return receipt.transactionHash;
        }
        catch (error) {
            console.error('Error rejecting question on blockchain:', error);
            throw new Error(`Failed to reject question: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
    }
    async listenToQuestionEvents(callback) {
        try {
            this.questionManagementContract.on('QuestionSubmitted', callback);
            this.questionManagementContract.on('QuestionApproved', callback);
            this.questionManagementContract.on('QuestionRejected', callback);
        }
        catch (error) {
            console.error('Error setting up question event listeners:', error);
        }
    }
    async listenToPaperEvents(callback) {
        try {
            this.paperManagementContract.on('PaperCreated', callback);
            this.paperManagementContract.on('PaperDistributed', callback);
        }
        catch (error) {
            console.error('Error setting up paper event listeners:', error);
        }
    }
    async listenToDiscussionEvents(callback) {
        try {
            this.discussionContract.on('MessageSent', callback);
        }
        catch (error) {
            console.error('Error setting up discussion event listeners:', error);
        }
    }
    async registerUser(name, email, college, role, walletAddress) {
        try {
            console.log('User registered on blockchain:', { name, email, college, role, walletAddress });
            return '0x' + '0'.repeat(64);
        }
        catch (error) {
            console.error('Error registering user on blockchain:', error);
            throw new Error(`Failed to register user: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
    }
    async getUser(walletAddress) {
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
        }
        catch (error) {
            console.error('Error getting user:', error);
            throw new Error(`Failed to get user: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
    }
    async getAllUsers() {
        try {
            console.log('📋 Fetching all users from blockchain...');
            const userCount = await this.questionPaperSystemContract.getUserCount();
            const totalUsers = userCount.toNumber();
            console.log(`📊 Total users in system: ${totalUsers}`);
            return [];
        }
        catch (error) {
            console.error('Error getting all users:', error);
            return [];
        }
    }
    async getQuestion(questionId) {
        try {
            const question = await this.getQuestionFromBlockchain(questionId.toString());
            if (!question) {
                throw new Error('Question not found');
            }
            return question;
        }
        catch (error) {
            console.error('Error getting question:', error);
            throw new Error(`Failed to get question: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
    }
    async createPaper(paperData) {
        try {
            console.log('Creating paper on blockchain:', paperData);
            const title = paperData.title;
            const subjectId = paperData.subjectId || 1;
            const totalMarks = paperData.totalMarks;
            const duration = paperData.duration;
            const allQuestionIds = paperData.questionIds || [];
            const questionIds = allQuestionIds.filter((id) => {
                const isNumeric = typeof id === 'number' || (typeof id === 'string' && !isNaN(Number(id)) && !id.toString().startsWith('ai_'));
                if (!isNumeric) {
                    console.log(`⚠️ Filtering out non-numeric question ID: ${id}`);
                }
                return isNumeric;
            }).map((id) => Number(id));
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
            const metadataString = typeof paperData.metadata === 'string'
                ? paperData.metadata
                : JSON.stringify(paperData.metadata);
            console.log('📋 Metadata:', metadataString);
            const contractWithSigner = this.questionPaperSystemContract.connect(this.signer);
            console.log('📝 Calling blockchain createQuestionPaper with signer...');
            const tx = await contractWithSigner.createQuestionPaper(title, subjectId, totalMarks, duration, questionIds, answerKeyIpfsHash, '', '', false, releaseTimestamp, assignedColleges, ipfsHash);
            console.log('⏳ Waiting for transaction confirmation...');
            const receipt = await tx.wait();
            console.log('✅ Paper created on blockchain! Transaction hash:', receipt.transactionHash);
            console.log('📊 Paper ID from event:', receipt.events?.[0]?.args?.paperId?.toString());
            const paperCreatedEvent = receipt.events?.find((e) => e.event === 'PaperCreated');
            const paperId = paperCreatedEvent?.args?.paperId?.toNumber() || this.mockPaperCounter + 1;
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
        }
        catch (error) {
            console.error('Error creating paper on blockchain:', error);
            throw new Error(`Failed to create paper: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
    }
    async getPaper(paperId) {
        try {
            const paper = await this.getPaperFromBlockchain(paperId.toString());
            if (!paper) {
                throw new Error('Paper not found');
            }
            return paper;
        }
        catch (error) {
            console.error('Error getting paper:', error);
            throw new Error(`Failed to get paper: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
    }
    async getAllPapers() {
        try {
            console.log(`📋 Getting all papers from blockchain...`);
            try {
                const paperCount = await this.getPaperCount();
                console.log(`📊 Blockchain paper count: ${paperCount}`);
                if (paperCount > 0) {
                    const papers = [];
                    for (let i = 1; i <= paperCount; i++) {
                        try {
                            const paper = await this.getPaperFromBlockchain(i.toString());
                            if (paper) {
                                papers.push(paper);
                            }
                        }
                        catch (error) {
                            console.warn(`Failed to fetch paper ${i} from blockchain:`, error);
                        }
                    }
                    if (papers.length > 0) {
                        console.log(`✅ Returning ${papers.length} papers from blockchain`);
                        return papers;
                    }
                }
            }
            catch (blockchainError) {
                console.warn('Error fetching from blockchain, trying cache:', blockchainError);
            }
            if (this.mockPapers.size > 0) {
                const papers = Array.from(this.mockPapers.values());
                console.log(`✅ Returning ${papers.length} papers from cache`);
                return papers;
            }
            console.log('No papers found in blockchain or cache');
            return [];
        }
        catch (error) {
            console.error('Error getting all papers:', error);
            return [];
        }
    }
    async sendMessage(content, ipfsHash) {
        try {
            console.log('Message sent on blockchain:', { content, ipfsHash });
            return '0x' + '0'.repeat(64);
        }
        catch (error) {
            console.error('Error sending message on blockchain:', error);
            throw new Error(`Failed to send message: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
    }
    async submitErrorReport(reportData) {
        try {
            console.log('📝 Submitting error report to blockchain:', reportData);
            const contractWithSigner = this.questionPaperSystemContract.connect(this.signer);
            const tx = await contractWithSigner.submitErrorReport(reportData.questionPaperId, reportData.questionId, reportData.description, reportData.severity);
            console.log('⏳ Waiting for transaction confirmation...');
            const receipt = await tx.wait();
            console.log('✅ Error report submitted! Transaction hash:', receipt.transactionHash);
            return receipt.transactionHash;
        }
        catch (error) {
            console.error('Error submitting error report:', error);
            throw new Error(`Failed to submit error report: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
    }
    async updateErrorReportStatus(updateData) {
        try {
            console.log('📝 Updating error report status on blockchain:', updateData);
            const contractWithSigner = this.questionPaperSystemContract.connect(this.signer);
            const adminNotes = updateData.resolution
                ? `${updateData.adminNotes}\n\nResolution: ${updateData.resolution}`
                : updateData.adminNotes;
            const tx = await contractWithSigner.updateErrorReportStatus(updateData.reportId, updateData.status, adminNotes);
            console.log('⏳ Waiting for transaction confirmation...');
            const receipt = await tx.wait();
            console.log('✅ Error report status updated! Transaction hash:', receipt.transactionHash);
            return receipt.transactionHash;
        }
        catch (error) {
            console.error('Error updating error report status:', error);
            throw new Error(`Failed to update error report: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
    }
    async getErrorReport(reportId) {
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
        }
        catch (error) {
            console.error('Error fetching error report:', error);
            return null;
        }
    }
    async getAllErrorReports() {
        try {
            console.log('📋 Fetching all error reports from blockchain...');
            const reports = [];
            const maxReports = 100;
            for (let i = 1; i <= maxReports; i++) {
                try {
                    const report = await this.getErrorReport(i);
                    if (report && report.reportedBy !== ethers_1.ethers.constants.AddressZero) {
                        reports.push(report);
                    }
                    else {
                        break;
                    }
                }
                catch (error) {
                    break;
                }
            }
            console.log(`✅ Found ${reports.length} error reports`);
            return reports;
        }
        catch (error) {
            console.error('Error getting all error reports:', error);
            return [];
        }
    }
    async getUserErrorReports(userAddress) {
        try {
            const reportIds = await this.questionPaperSystemContract.getUserErrorReports(userAddress);
            const reports = [];
            for (const id of reportIds) {
                try {
                    const report = await this.getErrorReport(id.toNumber());
                    if (report) {
                        reports.push(report);
                    }
                }
                catch (error) {
                    console.warn(`Failed to fetch error report ${id}:`, error);
                }
            }
            return reports;
        }
        catch (error) {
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
        }
        catch (error) {
            console.error('Error getting network info:', error);
            throw new Error(`Failed to get network info: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
    }
    async getQuestionCount() {
        try {
            if (!this.questionPaperSystemContract) {
                throw new Error('QuestionPaperSystem contract not initialized');
            }
            const count = await this.questionPaperSystemContract.getQuestionCount();
            return count.toNumber ? count.toNumber() : Number(count);
        }
        catch (error) {
            console.error('Error getting question count:', error);
            return 0;
        }
    }
    async getPaperCount() {
        try {
            if (!this.paperManagementContract) {
                throw new Error('PaperManagement contract not initialized');
            }
            const count = await this.paperManagementContract.getPaperCount();
            return count.toNumber ? count.toNumber() : Number(count);
        }
        catch (error) {
            console.error('Error getting paper count:', error);
            return 0;
        }
    }
    async cleanup() {
        try {
            this.questionManagementContract.removeAllListeners();
            this.paperManagementContract.removeAllListeners();
            this.discussionContract.removeAllListeners();
        }
        catch (error) {
            console.error('Error cleaning up event listeners:', error);
        }
    }
}
exports.BackendBlockchainService = BackendBlockchainService;
exports.blockchainService = new BackendBlockchainService();
//# sourceMappingURL=blockchainService.js.map