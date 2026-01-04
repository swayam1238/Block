// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/AccessControl.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "./UserManagement.sol";
import "./QuestionManagement.sol";

/**
 * @title PaperManagement
 * @dev Manages question papers, their generation, and distribution
 */
contract PaperManagement is AccessControl, Pausable, ReentrancyGuard {
    bytes32 public constant CONTRIBUTOR_ROLE = keccak256("CONTRIBUTOR_ROLE");
    bytes32 public constant ADMIN_ROLE = keccak256("ADMIN_ROLE");
    bytes32 public constant COLLEGE_REP_ROLE = keccak256("COLLEGE_REP_ROLE");
    
    UserManagement public userManagement;
    QuestionManagement public questionManagement;
    
    struct QuestionPaper {
        uint256 id;
        string title;
        string subject;
        string module;
        string description;
        uint256 totalMarks;
        uint256 duration; // in minutes
        uint8 difficulty;
        PaperStatus status;
        address createdBy;
        uint256 creationDate;
        uint256 releaseDate;
        uint256 expiryDate;
        string ipfsHash;
        string answerKeyHash;
        bool isActive;
        uint256[] questionIds;
        mapping(uint256 => uint8) questionMarks; // questionId => marks
    }
    
    struct PaperDistribution {
        uint256 paperId;
        address collegeRep;
        uint256 distributionDate;
        uint256 accessExpiry;
        bool hasAccess;
        bool hasDownloaded;
        uint256 downloadCount;
    }
    
    enum PaperStatus { 
        Draft, 
        UnderReview, 
        Approved, 
        Rejected,
        Released, 
        Expired, 
        Archived 
    }
    
    mapping(uint256 => QuestionPaper) public questionPapers;
    mapping(uint256 => PaperDistribution[]) public paperDistributions;
    mapping(address => uint256[]) public adminCreatedPapers;
    mapping(string => uint256[]) public subjectPapers;
    mapping(PaperStatus => uint256[]) public papersByStatus;
    
    uint256 public paperCounter;
    uint256 public totalPapers;
    uint256 public approvedPapers;
    uint256 public releasedPapers;
    
    event QuestionPaperCreated(uint256 indexed paperId, address indexed creator, string title, string subject);
    event QuestionPaperReviewed(uint256 indexed paperId, PaperStatus status, address indexed reviewer);
    event QuestionPaperReleased(uint256 indexed paperId, address indexed admin);
    event PaperDistributed(uint256 indexed paperId, address indexed collegeRep, uint256 expiryDate);
    event PaperDownloaded(uint256 indexed paperId, address indexed collegeRep);
    
    modifier onlyAdmin() {
        require(hasRole(ADMIN_ROLE, msg.sender), "Only admins can perform this action");
        _;
    }
    
    modifier onlyCollegeRep() {
        require(hasRole(COLLEGE_REP_ROLE, msg.sender), "Only college representatives can perform this action");
        _;
    }
    
    modifier paperExists(uint256 paperId) {
        require(paperId > 0 && paperId <= paperCounter, "Paper does not exist");
        _;
    }
    
    modifier onlyPaperCreator(uint256 paperId) {
        require(questionPapers[paperId].createdBy == msg.sender, "Only paper creator can perform this action");
        _;
    }
    
    constructor(address _userManagement, address _questionManagement) {
        userManagement = UserManagement(_userManagement);
        questionManagement = QuestionManagement(_questionManagement);
        
        // Import roles from UserManagement
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(ADMIN_ROLE, msg.sender);
        _grantRole(CONTRIBUTOR_ROLE, msg.sender);
        _grantRole(COLLEGE_REP_ROLE, msg.sender);
    }
    
    /**
     * @dev Create a new question paper
     * @param title Title of the paper
     * @param subject Subject of the paper
     * @param module Module within the subject
     * @param description Description of the paper
     * @param totalMarks Total marks for the paper
     * @param duration Duration in minutes
     * @param difficulty Difficulty level (1-5)
     * @param questionIds Array of question IDs
     * @param questionMarks Array of marks for each question
     * @param ipfsHash IPFS hash of the paper content
     * @param answerKeyHash IPFS hash of the answer key
     */
    function createQuestionPaper(
        string memory title,
        string memory subject,
        string memory module,
        string memory description,
        uint256 totalMarks,
        uint256 duration,
        uint8 difficulty,
        uint256[] memory questionIds,
        uint8[] memory questionMarks,
        string memory ipfsHash,
        string memory answerKeyHash
    ) external onlyAdmin whenNotPaused nonReentrant {
        require(bytes(title).length > 0, "Title cannot be empty");
        require(bytes(subject).length > 0, "Subject cannot be empty");
        require(totalMarks > 0, "Total marks must be greater than 0");
        require(duration > 0, "Duration must be greater than 0");
        require(difficulty >= 1 && difficulty <= 5, "Difficulty must be between 1 and 5");
        require(questionIds.length > 0, "Must have at least one question");
        require(questionIds.length == questionMarks.length, "Question IDs and marks arrays must have same length");
        require(bytes(ipfsHash).length > 0, "IPFS hash cannot be empty");
        
        // Validate questions and calculate total marks
        uint256 calculatedMarks = 0;
        for (uint256 i = 0; i < questionIds.length; i++) {
            require(questionIds[i] > 0, "Invalid question ID");
            calculatedMarks += questionMarks[i];
        }
        require(calculatedMarks == totalMarks, "Question marks must equal total marks");
        
        paperCounter++;
        
        QuestionPaper storage newPaper = questionPapers[paperCounter];
        newPaper.id = paperCounter;
        newPaper.title = title;
        newPaper.subject = subject;
        newPaper.module = module;
        newPaper.description = description;
        newPaper.totalMarks = totalMarks;
        newPaper.duration = duration;
        newPaper.difficulty = difficulty;
        newPaper.status = PaperStatus.Draft;
        newPaper.createdBy = msg.sender;
        newPaper.creationDate = block.timestamp;
        newPaper.releaseDate = 0;
        newPaper.expiryDate = 0;
        newPaper.ipfsHash = ipfsHash;
        newPaper.answerKeyHash = answerKeyHash;
        newPaper.isActive = true;
        
        // Add questions and their marks
        for (uint256 i = 0; i < questionIds.length; i++) {
            newPaper.questionIds.push(questionIds[i]);
            newPaper.questionMarks[questionIds[i]] = questionMarks[i];
        }
        
        adminCreatedPapers[msg.sender].push(paperCounter);
        subjectPapers[subject].push(paperCounter);
        papersByStatus[PaperStatus.Draft].push(paperCounter);
        
        totalPapers++;
        
        emit QuestionPaperCreated(paperCounter, msg.sender, title, subject);
    }
    
    /**
     * @dev Review and approve/reject a question paper (only by admin)
     * @param paperId ID of the paper to review
     * @param status New status (Approved or Rejected)
     * @param feedback Optional feedback for rejected papers
     */
    function reviewQuestionPaper(
        uint256 paperId,
        PaperStatus status,
        string memory feedback
    ) external onlyAdmin paperExists(paperId) whenNotPaused {
        QuestionPaper storage paper = questionPapers[paperId];
        require(paper.status == PaperStatus.Draft || paper.status == PaperStatus.UnderReview, "Paper already reviewed");
        require(status == PaperStatus.Approved || status == PaperStatus.Rejected, "Invalid status for review");
        
        PaperStatus oldStatus = paper.status;
        
        // Remove from old status array
        _removeFromStatusArray(oldStatus, paperId);
        
        // Update paper status
        paper.status = status;
        
        // Add to new status array
        papersByStatus[status].push(paperId);
        
        // Update counters
        if (status == PaperStatus.Approved) {
            approvedPapers++;
        }
        
        emit QuestionPaperReviewed(paperId, status, msg.sender);
    }
    
    /**
     * @dev Release a question paper (only by admin)
     * @param paperId ID of the paper to release
     * @param releaseDate Release date (timestamp)
     * @param expiryDate Expiry date (timestamp)
     */
    function releaseQuestionPaper(
        uint256 paperId,
        uint256 releaseDate,
        uint256 expiryDate
    ) external onlyAdmin paperExists(paperId) whenNotPaused {
        QuestionPaper storage paper = questionPapers[paperId];
        require(paper.status == PaperStatus.Approved, "Paper must be approved before release");
        require(releaseDate > block.timestamp, "Release date must be in the future");
        require(expiryDate > releaseDate, "Expiry date must be after release date");
        
        // Remove from approved status array
        _removeFromStatusArray(PaperStatus.Approved, paperId);
        
        // Update paper status and dates
        paper.status = PaperStatus.Released;
        paper.releaseDate = releaseDate;
        paper.expiryDate = expiryDate;
        
        // Add to released status array
        papersByStatus[PaperStatus.Released].push(paperId);
        
        releasedPapers++;
        
        emit QuestionPaperReleased(paperId, msg.sender);
    }
    
    /**
     * @dev Distribute a question paper to a college representative
     * @param paperId ID of the paper to distribute
     * @param collegeRep Address of the college representative
     * @param accessExpiry Access expiry date (timestamp)
     */
    function distributePaper(
        uint256 paperId,
        address collegeRep,
        uint256 accessExpiry
    ) external onlyAdmin paperExists(paperId) whenNotPaused {
        QuestionPaper storage paper = questionPapers[paperId];
        require(paper.status == PaperStatus.Released, "Paper must be released before distribution");
        require(accessExpiry > block.timestamp, "Access expiry must be in the future");
        require(accessExpiry <= paper.expiryDate, "Access expiry cannot exceed paper expiry");
        
        // Check if already distributed
        PaperDistribution[] storage distributions = paperDistributions[paperId];
        for (uint256 i = 0; i < distributions.length; i++) {
            require(distributions[i].collegeRep != collegeRep, "Paper already distributed to this college rep");
        }
        
        PaperDistribution memory newDistribution = PaperDistribution({
            paperId: paperId,
            collegeRep: collegeRep,
            distributionDate: block.timestamp,
            accessExpiry: accessExpiry,
            hasAccess: true,
            hasDownloaded: false,
            downloadCount: 0
        });
        
        distributions.push(newDistribution);
        
        emit PaperDistributed(paperId, collegeRep, accessExpiry);
    }
    
    /**
     * @dev Download a question paper (only by authorized college rep)
     * @param paperId ID of the paper to download
     */
    function downloadPaper(uint256 paperId) external onlyCollegeRep paperExists(paperId) whenNotPaused {
        QuestionPaper storage paper = questionPapers[paperId];
        require(paper.status == PaperStatus.Released, "Paper not released");
        require(block.timestamp <= paper.expiryDate, "Paper expired");
        
        // Check if college rep has access
        PaperDistribution[] storage distributions = paperDistributions[paperId];
        bool hasAccess = false;
        uint256 distributionIndex = 0;
        
        for (uint256 i = 0; i < distributions.length; i++) {
            if (distributions[i].collegeRep == msg.sender) {
                hasAccess = distributions[i].hasAccess;
                distributionIndex = i;
                break;
            }
        }
        
        require(hasAccess, "No access to this paper");
        require(block.timestamp <= distributions[distributionIndex].accessExpiry, "Access expired");
        
        // Update download information
        distributions[distributionIndex].hasDownloaded = true;
        distributions[distributionIndex].downloadCount++;
        
        emit PaperDownloaded(paperId, msg.sender);
    }
    
    /**
     * @dev Get basic question paper details
     * @param paperId ID of the paper
     * @return id Paper ID
     * @return title Paper title
     * @return subject Paper subject
     * @return module Paper module
     * @return description Paper description
     * @return totalMarks Total marks
     * @return duration Duration in minutes
     * @return difficulty Difficulty level
     */
    function getQuestionPaper(uint256 paperId) external view paperExists(paperId) returns (
        uint256 id,
        string memory title,
        string memory subject,
        string memory module,
        string memory description,
        uint256 totalMarks,
        uint256 duration,
        uint8 difficulty
    ) {
        QuestionPaper storage paper = questionPapers[paperId];
        return (
            paper.id,
            paper.title,
            paper.subject,
            paper.module,
            paper.description,
            paper.totalMarks,
            paper.duration,
            paper.difficulty
        );
    }

    /**
     * @dev Get question paper metadata
     * @param paperId ID of the paper
     * @return status Paper status
     * @return createdBy Creator address
     * @return creationDate Creation timestamp
     * @return releaseDate Release timestamp
     * @return expiryDate Expiry timestamp
     * @return ipfsHash IPFS hash
     * @return answerKeyHash Answer key IPFS hash
     * @return isActive Active status
     */
    function getQuestionPaperMetadata(uint256 paperId) external view paperExists(paperId) returns (
        PaperStatus status,
        address createdBy,
        uint256 creationDate,
        uint256 releaseDate,
        uint256 expiryDate,
        string memory ipfsHash,
        string memory answerKeyHash,
        bool isActive
    ) {
        QuestionPaper storage paper = questionPapers[paperId];
        return (
            paper.status,
            paper.createdBy,
            paper.creationDate,
            paper.releaseDate,
            paper.expiryDate,
            paper.ipfsHash,
            paper.answerKeyHash,
            paper.isActive
        );
    }
    
    /**
     * @dev Get question IDs for a paper
     * @param paperId ID of the paper
     * @return Array of question IDs
     */
    function getPaperQuestions(uint256 paperId) external view paperExists(paperId) returns (uint256[] memory) {
        return questionPapers[paperId].questionIds;
    }
    
    /**
     * @dev Get marks for a specific question in a paper
     * @param paperId ID of the paper
     * @param questionId ID of the question
     * @return Marks allocated to the question
     */
    function getQuestionMarks(uint256 paperId, uint256 questionId) external view paperExists(paperId) returns (uint8) {
        return questionPapers[paperId].questionMarks[questionId];
    }
    
    /**
     * @dev Get paper distributions
     * @param paperId ID of the paper
     * @return Array of distribution structs
     */
    function getPaperDistributions(uint256 paperId) external view paperExists(paperId) returns (PaperDistribution[] memory) {
        return paperDistributions[paperId];
    }
    
    /**
     * @dev Get papers by subject
     * @param subject Subject name
     * @return Array of paper IDs
     */
    function getPapersBySubject(string memory subject) external view returns (uint256[] memory) {
        return subjectPapers[subject];
    }
    
    /**
     * @dev Get papers by status
     * @param status Paper status
     * @return Array of paper IDs
     */
    function getPapersByStatus(PaperStatus status) external view returns (uint256[] memory) {
        return papersByStatus[status];
    }
    
    /**
     * @dev Get paper statistics
     * @return total Total papers
     * @return approved Approved papers
     * @return released Released papers
     * @return draft Draft papers
     */
    function getPaperStats() external view returns (
        uint256 total,
        uint256 approved,
        uint256 released,
        uint256 draft
    ) {
        uint256 draftCount = papersByStatus[PaperStatus.Draft].length + 
                             papersByStatus[PaperStatus.UnderReview].length;
        
        return (totalPapers, approvedPapers, releasedPapers, draftCount);
    }
    
    /**
     * @dev Remove paper from status array (internal function)
     * @param status Status to remove from
     * @param paperId ID of the paper to remove
     */
    function _removeFromStatusArray(PaperStatus status, uint256 paperId) internal {
        uint256[] storage statusArray = papersByStatus[status];
        for (uint256 i = 0; i < statusArray.length; i++) {
            if (statusArray[i] == paperId) {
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
