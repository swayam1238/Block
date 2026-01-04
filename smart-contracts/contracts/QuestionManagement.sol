// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/AccessControl.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "./UserManagement.sol";

/**
 * @title QuestionManagement
 * @dev Manages questions, their lifecycle, and approval process
 */
contract QuestionManagement is AccessControl, Pausable, ReentrancyGuard {
    bytes32 public constant CONTRIBUTOR_ROLE = keccak256("CONTRIBUTOR_ROLE");
    bytes32 public constant ADMIN_ROLE = keccak256("ADMIN_ROLE");
    bytes32 public constant COLLEGE_REP_ROLE = keccak256("COLLEGE_REP_ROLE");
    
    UserManagement public userManagement;
    
    struct Question {
        uint256 id;
        address contributor;
        string subject;
        string module;
        string topic;
        string questionText;
        string answer;
        string explanation;
        uint8 difficulty; // 1-5 scale
        uint8 marks;
        QuestionStatus status;
        uint256 submissionDate;
        uint256 approvalDate;
        address approvedBy;
        string ipfsHash;
        string metadataHash;
        bool isActive;
    }
    
    enum QuestionStatus { 
        Submitted, 
        UnderReview, 
        Approved, 
        Rejected, 
        Archived 
    }
    
    struct QuestionMetadata {
        string aiAnalysis;
        string qualityScore;
        string suggestions;
        string tags;
        uint256 version;
    }
    
    mapping(uint256 => Question) public questions;
    mapping(address => uint256[]) public contributorQuestions;
    mapping(string => uint256[]) public subjectQuestions;
    mapping(string => uint256[]) public topicQuestions;
    mapping(QuestionStatus => uint256[]) public questionsByStatus;
    
    uint256 public questionCounter;
    uint256 public totalQuestions;
    uint256 public approvedQuestions;
    uint256 public rejectedQuestions;
    
    event QuestionSubmitted(uint256 indexed questionId, address indexed contributor, string subject, string topic);
    event QuestionReviewed(uint256 indexed questionId, QuestionStatus status, address indexed reviewer);
    event QuestionUpdated(uint256 indexed questionId, address indexed contributor);
    event QuestionArchived(uint256 indexed questionId, address indexed admin);
    
    modifier onlyContributor() {
        require(hasRole(CONTRIBUTOR_ROLE, msg.sender), "Only contributors can perform this action");
        _;
    }
    
    modifier onlyAdmin() {
        require(hasRole(ADMIN_ROLE, msg.sender), "Only admins can perform this action");
        _;
    }
    
    modifier questionExists(uint256 questionId) {
        require(questionId > 0 && questionId <= questionCounter, "Question does not exist");
        _;
    }
    
    modifier onlyQuestionOwner(uint256 questionId) {
        require(questions[questionId].contributor == msg.sender, "Only question owner can perform this action");
        _;
    }
    
    constructor(address _userManagement) {
        userManagement = UserManagement(_userManagement);
        
        // Import roles from UserManagement
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(ADMIN_ROLE, msg.sender);
        _grantRole(CONTRIBUTOR_ROLE, msg.sender);
        _grantRole(COLLEGE_REP_ROLE, msg.sender);
    }
    
    /**
     * @dev Submit a new question
     * @param subject Subject of the question
     * @param module Module within the subject
     * @param topic Topic within the module
     * @param questionText The question text
     * @param answer The answer to the question
     * @param explanation Explanation of the answer
     * @param difficulty Difficulty level (1-5)
     * @param marks Marks allocated to the question
     * @param ipfsHash IPFS hash of the question content
     * @param metadataHash IPFS hash of the metadata
     */
    function submitQuestion(
        string memory subject,
        string memory module,
        string memory topic,
        string memory questionText,
        string memory answer,
        string memory explanation,
        uint8 difficulty,
        uint8 marks,
        string memory ipfsHash,
        string memory metadataHash
    ) external onlyContributor whenNotPaused nonReentrant {
        require(bytes(subject).length > 0, "Subject cannot be empty");
        require(bytes(topic).length > 0, "Topic cannot be empty");
        require(bytes(questionText).length > 0, "Question text cannot be empty");
        require(bytes(answer).length > 0, "Answer cannot be empty");
        require(difficulty >= 1 && difficulty <= 5, "Difficulty must be between 1 and 5");
        require(marks > 0, "Marks must be greater than 0");
        require(bytes(ipfsHash).length > 0, "IPFS hash cannot be empty");
        
        questionCounter++;
        
        Question memory newQuestion = Question({
            id: questionCounter,
            contributor: msg.sender,
            subject: subject,
            module: module,
            topic: topic,
            questionText: questionText,
            answer: answer,
            explanation: explanation,
            difficulty: difficulty,
            marks: marks,
            status: QuestionStatus.Submitted,
            submissionDate: block.timestamp,
            approvalDate: 0,
            approvedBy: address(0),
            ipfsHash: ipfsHash,
            metadataHash: metadataHash,
            isActive: true
        });
        
        questions[questionCounter] = newQuestion;
        contributorQuestions[msg.sender].push(questionCounter);
        subjectQuestions[subject].push(questionCounter);
        topicQuestions[topic].push(questionCounter);
        questionsByStatus[QuestionStatus.Submitted].push(questionCounter);
        
        totalQuestions++;
        
        emit QuestionSubmitted(questionCounter, msg.sender, subject, topic);
    }
    
    /**
     * @dev Review and approve/reject a question (only by admin)
     * @param questionId ID of the question to review
     * @param status New status (Approved or Rejected)
     * @param feedback Optional feedback for rejected questions
     */
    function reviewQuestion(
        uint256 questionId,
        QuestionStatus status,
        string memory feedback
    ) external onlyAdmin questionExists(questionId) whenNotPaused {
        Question storage question = questions[questionId];
        require(question.status == QuestionStatus.Submitted || question.status == QuestionStatus.UnderReview, "Question already reviewed");
        require(status == QuestionStatus.Approved || status == QuestionStatus.Rejected, "Invalid status for review");
        
        QuestionStatus oldStatus = question.status;
        
        // Remove from old status array
        _removeFromStatusArray(oldStatus, questionId);
        
        // Update question status
        question.status = status;
        question.approvalDate = block.timestamp;
        question.approvedBy = msg.sender;
        
        // Add to new status array
        questionsByStatus[status].push(questionId);
        
        // Update counters
        if (status == QuestionStatus.Approved) {
            approvedQuestions++;
        } else if (status == QuestionStatus.Rejected) {
            rejectedQuestions++;
        }
        
        emit QuestionReviewed(questionId, status, msg.sender);
    }
    
    /**
     * @dev Update question content (only by question owner)
     * @param questionId ID of the question to update
     * @param questionText New question text
     * @param answer New answer
     * @param explanation New explanation
     * @param ipfsHash New IPFS hash
     * @param metadataHash New metadata hash
     */
    function updateQuestion(
        uint256 questionId,
        string memory questionText,
        string memory answer,
        string memory explanation,
        string memory ipfsHash,
        string memory metadataHash
    ) external onlyQuestionOwner(questionId) whenNotPaused {
        Question storage question = questions[questionId];
        require(question.status == QuestionStatus.Submitted || question.status == QuestionStatus.Rejected, "Question cannot be updated");
        require(bytes(questionText).length > 0, "Question text cannot be empty");
        require(bytes(answer).length > 0, "Answer cannot be empty");
        require(bytes(ipfsHash).length > 0, "IPFS hash cannot be empty");
        
        question.questionText = questionText;
        question.answer = answer;
        question.explanation = explanation;
        question.ipfsHash = ipfsHash;
        question.metadataHash = metadataHash;
        question.submissionDate = block.timestamp;
        
        // Reset status if it was rejected
        if (question.status == QuestionStatus.Rejected) {
            _removeFromStatusArray(QuestionStatus.Rejected, questionId);
            question.status = QuestionStatus.Submitted;
            questionsByStatus[QuestionStatus.Submitted].push(questionId);
            rejectedQuestions--;
        }
        
        emit QuestionUpdated(questionId, msg.sender);
    }
    
    /**
     * @dev Archive a question (only by admin)
     * @param questionId ID of the question to archive
     */
    function archiveQuestion(uint256 questionId) 
        external 
        onlyAdmin 
        questionExists(questionId) 
        whenNotPaused 
    {
        Question storage question = questions[questionId];
        require(question.isActive, "Question already archived");
        
        question.isActive = false;
        
        emit QuestionArchived(questionId, msg.sender);
    }
    
    /**
     * @dev Get question by ID
     * @param questionId ID of the question
     * @return Question struct
     */
    function getQuestion(uint256 questionId) external view questionExists(questionId) returns (Question memory) {
        return questions[questionId];
    }
    
    /**
     * @dev Get questions by contributor
     * @param contributor Address of the contributor
     * @return Array of question IDs
     */
    function getQuestionsByContributor(address contributor) external view returns (uint256[] memory) {
        return contributorQuestions[contributor];
    }
    
    /**
     * @dev Get questions by subject
     * @param subject Subject name
     * @return Array of question IDs
     */
    function getQuestionsBySubject(string memory subject) external view returns (uint256[] memory) {
        return subjectQuestions[subject];
    }
    
    /**
     * @dev Get questions by topic
     * @param topic Topic name
     * @return Array of question IDs
     */
    function getQuestionsByTopic(string memory topic) external view returns (uint256[] memory) {
        return topicQuestions[topic];
    }
    
    /**
     * @dev Get questions by status
     * @param status Question status
     * @return Array of question IDs
     */
    function getQuestionsByStatus(QuestionStatus status) external view returns (uint256[] memory) {
        return questionsByStatus[status];
    }
    
    /**
     * @dev Get question statistics
     * @return total Total questions
     * @return approved Approved questions
     * @return rejected Rejected questions
     * @return pending Pending questions
     */
    function getQuestionStats() external view returns (
        uint256 total,
        uint256 approved,
        uint256 rejected,
        uint256 pending
    ) {
        uint256 pendingCount = questionsByStatus[QuestionStatus.Submitted].length + 
                              questionsByStatus[QuestionStatus.UnderReview].length;
        
        return (totalQuestions, approvedQuestions, rejectedQuestions, pendingCount);
    }
    
    /**
     * @dev Remove question from status array (internal function)
     * @param status Status to remove from
     * @param questionId ID of the question to remove
     */
    function _removeFromStatusArray(QuestionStatus status, uint256 questionId) internal {
        uint256[] storage statusArray = questionsByStatus[status];
        for (uint256 i = 0; i < statusArray.length; i++) {
            if (statusArray[i] == questionId) {
                statusArray[i] = statusArray[statusArray.length - 1];
                statusArray.pop();
                break;
            }
        }
    }
    
    /**
     * @dev Pause the contract (only by admin)
     */
    function pause() external onlyRole(ADMIN_ROLE) {
        _pause();
    }
    
    /**
     * @dev Unpause the contract (only by admin)
     */
    function unpause() external onlyRole(ADMIN_ROLE) {
        _unpause();
    }
    
    /**
     * @dev Override supportsInterface to include custom roles
     */
    function supportsInterface(bytes4 interfaceId)
        public
        view
        virtual
        override(AccessControl)
        returns (bool)
    {
        return super.supportsInterface(interfaceId);
    }
}
