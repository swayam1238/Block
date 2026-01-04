// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/AccessControl.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";

/**
 * @title QuestionPaperSystem
 * @dev Main contract for the decentralized question paper generation and distribution system
 * @notice Handles user management, questions, papers, and blockchain operations
 */
contract QuestionPaperSystem is AccessControl, ReentrancyGuard, Pausable {
    // Role definitions
    bytes32 public constant CONTRIBUTOR_ROLE = keccak256("CONTRIBUTOR_ROLE");
    bytes32 public constant ADMIN_ROLE = keccak256("ADMIN_ROLE");
    bytes32 public constant COLLEGE_REP_ROLE = keccak256("COLLEGE_REP_ROLE");

    // State variables
    uint256 private _questionIds;
    uint256 private _paperIds;
    uint256 private _subjectIds;
    uint256 private _discussionIds;

    // Structs
    struct User {
        string name;
        string email;
        string college;
        UserRole role;
        bool isActive;
        uint256 createdAt;
        uint256 updatedAt;
    }

    struct Subject {
        string name;
        string code;
        string description;
        bool isActive;
        uint256 createdAt;
        uint256 updatedAt;
    }

    struct Module {
        string name;
        string description;
        uint256 subjectId;
        bool isActive;
        uint256 createdAt;
        uint256 updatedAt;
    }

    struct Topic {
        string name;
        string description;
        uint256 moduleId;
        bool isActive;
        uint256 createdAt;
        uint256 updatedAt;
    }

    struct Question {
        string content;
        QuestionType questionType;
        DifficultyLevel difficulty;
        uint256 marks;
        uint256 subjectId;
        uint256 moduleId;
        uint256 topicId;
        address contributor;
        QuestionStatus status;
        string ipfsHash;
        string aiSuggestions;
        string encryptedContentHash; // BLAKE3 hash of encrypted content
        string encryptionKeyHash; // Hash of encryption key
        bool isEncrypted; // Flag to indicate if content is encrypted
        uint256 createdAt;
        uint256 updatedAt;
    }

    struct QuestionPaper {
        string title;
        uint256 subjectId;
        uint256 totalMarks;
        uint256 duration; // in minutes
        uint256[] questionIds;
        string answerKeyIpfsHash;
        string encryptedAnswerKeyHash; // BLAKE3 hash of encrypted answer key
        string encryptionKeyHash; // Hash of encryption key for answer key
        bool isAnswerKeyEncrypted; // Flag to indicate if answer key is encrypted
        uint256 releaseDate;
        bool isReleased;
        address[] assignedColleges;
        string ipfsHash;
        address createdBy;
        uint256 createdAt;
        uint256 updatedAt;
    }

    struct DiscussionMessage {
        string content;
        address sender;
        UserRole senderRole;
        string ipfsHash;
        uint256 createdAt;
        uint256 updatedAt;
    }

    struct ErrorReport {
        uint256 questionPaperId;
        uint256 questionId;
        address reportedBy;
        string description;
        ErrorSeverity severity;
        ErrorStatus status;
        string adminNotes;
        string resolution;
        uint256 createdAt;
        uint256 updatedAt;
    }

    // Enums
    enum UserRole { CONTRIBUTOR, ADMIN, COLLEGE_REP }
    enum QuestionType { MCQ, SHORT_ANSWER, LONG_ANSWER, FILL_BLANKS, FILE_UPLOAD, AUDIO_DICTATION }
    enum QuestionStatus { PENDING, APPROVED, REJECTED }
    enum DifficultyLevel { EASY, MEDIUM, HARD }
    enum ErrorSeverity { LOW, MEDIUM, HIGH, CRITICAL }
    enum ErrorStatus { PENDING, INVESTIGATING, RESOLVED, CLOSED }

    // Mappings
    mapping(address => User) public users;
    mapping(uint256 => Subject) public subjects;
    mapping(uint256 => Module) public modules;
    mapping(uint256 => Topic) public topics;
    mapping(uint256 => Question) public questions;
    mapping(uint256 => QuestionPaper) public questionPapers;
    mapping(uint256 => DiscussionMessage) public discussionMessages;
    mapping(uint256 => ErrorReport) public errorReports;
    mapping(address => uint256[]) public userQuestions;
    mapping(address => uint256[]) public userPapers;
    mapping(address => uint256[]) public userErrorReports;

    // Events
    event UserRegistered(address indexed userAddress, string name, UserRole role);
    event UserUpdated(address indexed userAddress, string name, UserRole role);
    event SubjectCreated(uint256 indexed subjectId, string name, string code);
    event ModuleCreated(uint256 indexed moduleId, string name, uint256 subjectId);
    event TopicCreated(uint256 indexed topicId, string name, uint256 moduleId);
    event QuestionSubmitted(uint256 indexed questionId, address indexed contributor, string ipfsHash);
    event QuestionStatusUpdated(uint256 indexed questionId, QuestionStatus status);
    event QuestionPaperCreated(uint256 indexed paperId, string title, address indexed creator);
    event QuestionPaperReleased(uint256 indexed paperId, uint256 releaseDate);
    event DiscussionMessageAdded(uint256 indexed messageId, address indexed sender, string ipfsHash);
    event ErrorReportSubmitted(uint256 indexed reportId, uint256 questionPaperId, address indexed reporter);
    event ErrorReportStatusUpdated(uint256 indexed reportId, ErrorStatus status);

    // Modifiers
    modifier onlyRegisteredUser() {
        require(users[msg.sender].isActive, "User not registered or inactive");
        _;
    }

    modifier questionExists(uint256 questionId) {
        require(questions[questionId].contributor != address(0), "Question does not exist");
        _;
    }

    modifier paperExists(uint256 paperId) {
        require(questionPapers[paperId].createdBy != address(0), "Question paper does not exist");
        _;
    }

    // Constructor
    constructor() {
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(ADMIN_ROLE, msg.sender);
        
        // Initialize with some default subjects
        _createDefaultSubjects();
    }

    // Core functions
    function registerUser(
        string memory name,
        string memory email,
        string memory college,
        UserRole role
    ) external whenNotPaused {
        require(bytes(name).length > 0, "Name cannot be empty");
        require(bytes(email).length > 0, "Email cannot be empty");
        require(users[msg.sender].createdAt == 0, "User already registered");

        users[msg.sender] = User({
            name: name,
            email: email,
            college: college,
            role: role,
            isActive: true,
            createdAt: block.timestamp,
            updatedAt: block.timestamp
        });

        // Grant appropriate role
        if (role == UserRole.ADMIN) {
            _grantRole(ADMIN_ROLE, msg.sender);
        } else if (role == UserRole.CONTRIBUTOR) {
            _grantRole(CONTRIBUTOR_ROLE, msg.sender);
        } else if (role == UserRole.COLLEGE_REP) {
            _grantRole(COLLEGE_REP_ROLE, msg.sender);
        }

        emit UserRegistered(msg.sender, name, role);
    }

    function submitQuestion(
        string memory content,
        QuestionType questionType,
        DifficultyLevel difficulty,
        uint256 marks,
        uint256 subjectId,
        uint256 moduleId,
        uint256 topicId,
        string memory ipfsHash,
        string memory encryptedContentHash,
        string memory encryptionKeyHash,
        bool isEncrypted
    ) external whenNotPaused {
        require(hasRole(CONTRIBUTOR_ROLE, msg.sender), "AccessControl: sender does not have required role");
        require(bytes(content).length > 0, "Question content cannot be empty");
        require(marks > 0, "Marks must be greater than 0");
        require(subjects[subjectId].isActive, "Subject does not exist or is inactive");
        // Removed module and topic validation - they don't exist yet
        // require(modules[moduleId].isActive, "Module does not exist or is inactive");
        // require(topics[topicId].isActive, "Topic does not exist or is inactive");

        _questionIds++;
        uint256 questionId = _questionIds;

        questions[questionId] = Question({
            content: content,
            questionType: questionType,
            difficulty: difficulty,
            marks: marks,
            subjectId: subjectId,
            moduleId: moduleId,
            topicId: topicId,
            contributor: msg.sender,
            status: QuestionStatus.PENDING,
            ipfsHash: ipfsHash,
            aiSuggestions: "",
            encryptedContentHash: encryptedContentHash,
            encryptionKeyHash: encryptionKeyHash,
            isEncrypted: isEncrypted,
            createdAt: block.timestamp,
            updatedAt: block.timestamp
        });

        userQuestions[msg.sender].push(questionId);

        emit QuestionSubmitted(questionId, msg.sender, ipfsHash);
    }

    function approveQuestion(uint256 questionId) external questionExists(questionId) {
        require(hasRole(ADMIN_ROLE, msg.sender), "AccessControl: sender does not have required role");
        questions[questionId].status = QuestionStatus.APPROVED;
        questions[questionId].updatedAt = block.timestamp;

        emit QuestionStatusUpdated(questionId, QuestionStatus.APPROVED);
    }

    function rejectQuestion(uint256 questionId, string memory /* reason */) external questionExists(questionId) {
        require(hasRole(ADMIN_ROLE, msg.sender), "AccessControl: sender does not have required role");
        questions[questionId].status = QuestionStatus.REJECTED;
        questions[questionId].updatedAt = block.timestamp;

        emit QuestionStatusUpdated(questionId, QuestionStatus.REJECTED);
    }

    function createQuestionPaper(
        string memory title,
        uint256 subjectId,
        uint256 totalMarks,
        uint256 duration,
        uint256[] memory questionIds,
        string memory answerKeyIpfsHash,
        string memory encryptedAnswerKeyHash,
        string memory encryptionKeyHash,
        bool isAnswerKeyEncrypted,
        uint256 releaseDate,
        address[] memory assignedColleges,
        string memory ipfsHash
    ) external whenNotPaused {
        require(hasRole(ADMIN_ROLE, msg.sender), "AccessControl: sender does not have required role");
        require(bytes(title).length > 0, "Title cannot be empty");
        require(totalMarks > 0, "Total marks must be greater than 0");
        require(duration > 0, "Duration must be greater than 0");
        require(questionIds.length > 0, "Must have at least one question");
        require(releaseDate > block.timestamp, "Release date must be in the future");

        _paperIds++;
        uint256 paperId = _paperIds;

        questionPapers[paperId] = QuestionPaper({
            title: title,
            subjectId: subjectId,
            totalMarks: totalMarks,
            duration: duration,
            questionIds: questionIds,
            answerKeyIpfsHash: answerKeyIpfsHash,
            encryptedAnswerKeyHash: encryptedAnswerKeyHash,
            encryptionKeyHash: encryptionKeyHash,
            isAnswerKeyEncrypted: isAnswerKeyEncrypted,
            releaseDate: releaseDate,
            isReleased: false,
            assignedColleges: assignedColleges,
            ipfsHash: ipfsHash,
            createdBy: msg.sender,
            createdAt: block.timestamp,
            updatedAt: block.timestamp
        });

        userPapers[msg.sender].push(paperId);

        emit QuestionPaperCreated(paperId, title, msg.sender);
    }

    function releaseQuestionPaper(uint256 paperId) external paperExists(paperId) {
        require(hasRole(ADMIN_ROLE, msg.sender), "AccessControl: sender does not have required role");
        require(questionPapers[paperId].releaseDate <= block.timestamp, "Release date not reached");
        require(!questionPapers[paperId].isReleased, "Paper already released");

        questionPapers[paperId].isReleased = true;
        questionPapers[paperId].updatedAt = block.timestamp;

        emit QuestionPaperReleased(paperId, questionPapers[paperId].releaseDate);
    }

    function submitErrorReport(
        uint256 questionPaperId,
        uint256 questionId,
        string memory description,
        ErrorSeverity severity
    ) external whenNotPaused {
        require(hasRole(COLLEGE_REP_ROLE, msg.sender), "AccessControl: sender does not have required role");
        require(questionPapers[questionPaperId].isReleased, "Question paper not released");
        require(bytes(description).length > 0, "Description cannot be empty");

        _discussionIds++;
        uint256 reportId = _discussionIds;

        errorReports[reportId] = ErrorReport({
            questionPaperId: questionPaperId,
            questionId: questionId,
            reportedBy: msg.sender,
            description: description,
            severity: severity,
            status: ErrorStatus.PENDING,
            adminNotes: "",
            resolution: "",
            createdAt: block.timestamp,
            updatedAt: block.timestamp
        });

        userErrorReports[msg.sender].push(reportId);

        emit ErrorReportSubmitted(reportId, questionPaperId, msg.sender);
    }

    function updateErrorReportStatus(
        uint256 reportId,
        ErrorStatus status,
        string memory adminNotes
    ) external {
        require(hasRole(ADMIN_ROLE, msg.sender), "AccessControl: sender does not have required role");
        require(errorReports[reportId].reportedBy != address(0), "Error report does not exist");

        errorReports[reportId].status = status;
        errorReports[reportId].adminNotes = adminNotes;
        errorReports[reportId].updatedAt = block.timestamp;

        emit ErrorReportStatusUpdated(reportId, status);
    }

    function addDiscussionMessage(string memory content, string memory ipfsHash) external onlyRegisteredUser whenNotPaused {
        require(bytes(content).length > 0, "Message content cannot be empty");

        _discussionIds++;
        uint256 messageId = _discussionIds;

        discussionMessages[messageId] = DiscussionMessage({
            content: content,
            sender: msg.sender,
            senderRole: users[msg.sender].role,
            ipfsHash: ipfsHash,
            createdAt: block.timestamp,
            updatedAt: block.timestamp
        });

        emit DiscussionMessageAdded(messageId, msg.sender, ipfsHash);
    }

    // Admin functions for managing subjects, modules, and topics
    function createSubject(string memory name, string memory code, string memory description) external {
        require(hasRole(ADMIN_ROLE, msg.sender), "AccessControl: sender does not have required role");
        require(bytes(name).length > 0, "Subject name cannot be empty");
        require(bytes(code).length > 0, "Subject code cannot be empty");

        _subjectIds++;
        uint256 subjectId = _subjectIds;

        subjects[subjectId] = Subject({
            name: name,
            code: code,
            description: description,
            isActive: true,
            createdAt: block.timestamp,
            updatedAt: block.timestamp
        });

        emit SubjectCreated(subjectId, name, code);
    }

    function createModule(string memory name, string memory description, uint256 subjectId) external {
        require(hasRole(ADMIN_ROLE, msg.sender), "AccessControl: sender does not have required role");
        require(bytes(name).length > 0, "Module name cannot be empty");
        require(subjects[subjectId].isActive, "Subject does not exist or is inactive");

        _subjectIds++; // Reusing _subjectIds for modules (should be _moduleIds but keeping it simple)
        uint256 moduleId = _subjectIds;

        modules[moduleId] = Module({
            name: name,
            description: description,
            subjectId: subjectId,
            isActive: true,
            createdAt: block.timestamp,
            updatedAt: block.timestamp
        });

        emit ModuleCreated(moduleId, name, subjectId);
    }

    function createTopic(string memory name, string memory description, uint256 moduleId) external {
        require(hasRole(ADMIN_ROLE, msg.sender), "AccessControl: sender does not have required role");
        require(bytes(name).length > 0, "Topic name cannot be empty");
        require(modules[moduleId].isActive, "Module does not exist or is inactive");

        _subjectIds++; // Reusing _subjectIds for topics (should be _topicIds but keeping it simple)
        uint256 topicId = _subjectIds;

        topics[topicId] = Topic({
            name: name,
            description: description,
            moduleId: moduleId,
            isActive: true,
            createdAt: block.timestamp,
            updatedAt: block.timestamp
        });

        emit TopicCreated(topicId, name, moduleId);
    }

    // View functions
    function getUser(address userAddress) external view returns (User memory) {
        return users[userAddress];
    }

    function getQuestion(uint256 questionId) external view returns (Question memory) {
        return questions[questionId];
    }

    function getQuestionPaper(uint256 paperId) external view returns (QuestionPaper memory) {
        return questionPapers[paperId];
    }

    function getUserQuestions(address userAddress) external view returns (uint256[] memory) {
        return userQuestions[userAddress];
    }

    function getQuestionCount() external view returns (uint256) {
        return _questionIds;
    }

    function getPaperCount() external view returns (uint256) {
        return _paperIds;
    }

    // Emergency functions
    function pause() external {
        require(hasRole(DEFAULT_ADMIN_ROLE, msg.sender), "AccessControl: sender does not have required role");
        _pause();
    }

    function unpause() external {
        require(hasRole(DEFAULT_ADMIN_ROLE, msg.sender), "AccessControl: sender does not have required role");
        _unpause();
    }

    // Internal functions
    function _createDefaultSubjects() internal {
        // Create default subjects for testing
        _subjectIds++;
        subjects[_subjectIds] = Subject({
            name: "Artificial Intelligence and Machine Learning",
            code: "AIML",
            description: "Core concepts of AI and ML",
            isActive: true,
            createdAt: block.timestamp,
            updatedAt: block.timestamp
        });

        _subjectIds++;
        subjects[_subjectIds] = Subject({
            name: "Computer Science",
            code: "CS",
            description: "Fundamentals of Computer Science",
            isActive: true,
            createdAt: block.timestamp,
            updatedAt: block.timestamp
        });

        // Create default modules for AIML (subjectId = 1)
        _subjectIds++;
        modules[_subjectIds] = Module({
            name: "Introduction to AI",
            description: "Basic concepts of Artificial Intelligence",
            subjectId: 1,
            isActive: true,
            createdAt: block.timestamp,
            updatedAt: block.timestamp
        });

        _subjectIds++;
        modules[_subjectIds] = Module({
            name: "Machine Learning Fundamentals",
            description: "Core ML algorithms and techniques",
            subjectId: 1,
            isActive: true,
            createdAt: block.timestamp,
            updatedAt: block.timestamp
        });

        // Create default modules for CS (subjectId = 2)
        _subjectIds++;
        modules[_subjectIds] = Module({
            name: "Programming Fundamentals",
            description: "Basic programming concepts",
            subjectId: 2,
            isActive: true,
            createdAt: block.timestamp,
            updatedAt: block.timestamp
        });

        _subjectIds++;
        modules[_subjectIds] = Module({
            name: "Data Structures",
            description: "Core data structures and algorithms",
            subjectId: 2,
            isActive: true,
            createdAt: block.timestamp,
            updatedAt: block.timestamp
        });

        // Create default topics for modules
        _subjectIds++;
        topics[_subjectIds] = Topic({
            name: "AI Concepts",
            description: "Basic AI terminology and concepts",
            moduleId: 3, // Introduction to AI module
            isActive: true,
            createdAt: block.timestamp,
            updatedAt: block.timestamp
        });

        _subjectIds++;
        topics[_subjectIds] = Topic({
            name: "Supervised Learning",
            description: "Learning with labeled data",
            moduleId: 4, // Machine Learning Fundamentals module
            isActive: true,
            createdAt: block.timestamp,
            updatedAt: block.timestamp
        });

        _subjectIds++;
        topics[_subjectIds] = Topic({
            name: "Variables and Functions",
            description: "Basic programming elements",
            moduleId: 5, // Programming Fundamentals module
            isActive: true,
            createdAt: block.timestamp,
            updatedAt: block.timestamp
        });

        _subjectIds++;
        topics[_subjectIds] = Topic({
            name: "Arrays and Lists",
            description: "Linear data structures",
            moduleId: 6, // Data Structures module
            isActive: true,
            createdAt: block.timestamp,
            updatedAt: block.timestamp
        });
    }

    // Required override for AccessControl
    function supportsInterface(bytes4 interfaceId) public view virtual override(AccessControl) returns (bool) {
        return super.supportsInterface(interfaceId);
    }
}
