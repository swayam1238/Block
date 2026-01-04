// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/AccessControl.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "./UserManagement.sol";

/**
 * @title Discussion
 * @dev Manages discussions, error reports, and communication between users
 */
contract Discussion is AccessControl, Pausable, ReentrancyGuard {
    bytes32 public constant CONTRIBUTOR_ROLE = keccak256("CONTRIBUTOR_ROLE");
    bytes32 public constant ADMIN_ROLE = keccak256("ADMIN_ROLE");
    bytes32 public constant COLLEGE_REP_ROLE = keccak256("COLLEGE_REP_ROLE");
    
    UserManagement public userManagement;
    
    struct Message {
        uint256 id;
        address sender;
        string content;
        string ipfsHash;
        MessageType messageType;
        uint256 timestamp;
        bool isActive;
        uint256[] replyTo; // Array of message IDs this message replies to
        uint256 replyCount;
        uint256[] replies; // Array of message IDs that reply to this message
    }
    
    struct ErrorReport {
        uint256 id;
        address reporter;
        string title;
        string description;
        string paperId; // Can be question paper ID or question ID
        ErrorType errorType;
        ErrorSeverity severity;
        ErrorStatus status;
        uint256 reportDate;
        uint256 resolutionDate;
        address resolvedBy;
        string resolution;
        string ipfsHash;
        bool isActive;
    }
    
    enum MessageType { 
        General, 
        Question, 
        Answer, 
        Feedback, 
        Announcement 
    }
    
    enum ErrorType { 
        Question, 
        Answer, 
        Paper, 
        System, 
        Other 
    }
    
    enum ErrorSeverity { 
        Low, 
        Medium, 
        High, 
        Critical 
    }
    
    enum ErrorStatus { 
        Reported, 
        UnderReview, 
        InProgress, 
        Resolved, 
        Closed 
    }
    
    mapping(uint256 => Message) public messages;
    mapping(uint256 => ErrorReport) public errorReports;
    mapping(MessageType => uint256[]) public messagesByType;
    mapping(ErrorType => uint256[]) public errorsByType;
    mapping(ErrorStatus => uint256[]) public errorsByStatus;
    mapping(address => uint256[]) public userMessages;
    mapping(address => uint256[]) public userErrorReports;
    
    uint256 public messageCounter;
    uint256 public errorReportCounter;
    uint256 public totalMessages;
    uint256 public totalErrorReports;
    
    event MessagePosted(uint256 indexed messageId, address indexed sender, MessageType messageType, string content);
    event MessageReplied(uint256 indexed messageId, uint256 indexed replyId, address indexed sender);
    event ErrorReported(uint256 indexed errorId, address indexed reporter, ErrorType errorType, ErrorSeverity severity);
    event ErrorStatusChanged(uint256 indexed errorId, ErrorStatus oldStatus, ErrorStatus newStatus, address indexed admin);
    event ErrorResolved(uint256 indexed errorId, address indexed resolver, string resolution);
    
    modifier onlyRegisteredUser() {
        require(userManagement.isUserRegistered(msg.sender), "User not registered");
        _;
    }
    
    modifier onlyActiveUser() {
        require(userManagement.getUser(msg.sender).isActive, "User not active");
        _;
    }
    
    modifier messageExists(uint256 messageId) {
        require(messageId > 0 && messageId <= messageCounter, "Message does not exist");
        _;
    }
    
    modifier errorReportExists(uint256 errorId) {
        require(errorId > 0 && errorId <= errorReportCounter, "Error report does not exist");
        _;
    }
    
    modifier onlyMessageOwner(uint256 messageId) {
        require(messages[messageId].sender == msg.sender, "Only message owner can perform this action");
        _;
    }
    
    modifier onlyErrorReporter(uint256 errorId) {
        require(errorReports[errorId].reporter == msg.sender, "Only error reporter can perform this action");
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
     * @dev Post a new message
     * @param content Message content
     * @param messageType Type of message
     * @param ipfsHash IPFS hash of the message content
     * @param replyTo Array of message IDs this message replies to
     */
    function postMessage(
        string memory content,
        MessageType messageType,
        string memory ipfsHash,
        uint256[] memory replyTo
    ) external onlyRegisteredUser onlyActiveUser whenNotPaused nonReentrant {
        require(bytes(content).length > 0, "Message content cannot be empty");
        require(bytes(ipfsHash).length > 0, "IPFS hash cannot be empty");
        
        messageCounter++;
        
        Message memory newMessage = Message({
            id: messageCounter,
            sender: msg.sender,
            content: content,
            ipfsHash: ipfsHash,
            messageType: messageType,
            timestamp: block.timestamp,
            isActive: true,
            replyTo: replyTo,
            replyCount: 0,
            replies: new uint256[](0)
        });
        
        messages[messageCounter] = newMessage;
        messagesByType[messageType].push(messageCounter);
        userMessages[msg.sender].push(messageCounter);
        
        // Update reply counts for messages being replied to
        for (uint256 i = 0; i < replyTo.length; i++) {
            if (replyTo[i] > 0 && replyTo[i] <= messageCounter) {
                messages[replyTo[i]].replies.push(messageCounter);
                messages[replyTo[i]].replyCount++;
            }
        }
        
        totalMessages++;
        
        emit MessagePosted(messageCounter, msg.sender, messageType, content);
        
        if (replyTo.length > 0) {
            emit MessageReplied(replyTo[0], messageCounter, msg.sender);
        }
    }
    
    /**
     * @dev Report an error
     * @param title Error title
     * @param description Error description
     * @param paperId ID of the paper or question with the error
     * @param errorType Type of error
     * @param severity Error severity
     * @param ipfsHash IPFS hash of the error report
     */
    function reportError(
        string memory title,
        string memory description,
        string memory paperId,
        ErrorType errorType,
        ErrorSeverity severity,
        string memory ipfsHash
    ) external onlyRegisteredUser onlyActiveUser whenNotPaused nonReentrant {
        require(bytes(title).length > 0, "Error title cannot be empty");
        require(bytes(description).length > 0, "Error description cannot be empty");
        require(bytes(ipfsHash).length > 0, "IPFS hash cannot be empty");
        
        errorReportCounter++;
        
        ErrorReport memory newError = ErrorReport({
            id: errorReportCounter,
            reporter: msg.sender,
            title: title,
            description: description,
            paperId: paperId,
            errorType: errorType,
            severity: severity,
            status: ErrorStatus.Reported,
            reportDate: block.timestamp,
            resolutionDate: 0,
            resolvedBy: address(0),
            resolution: "",
            ipfsHash: ipfsHash,
            isActive: true
        });
        
        errorReports[errorReportCounter] = newError;
        errorsByType[errorType].push(errorReportCounter);
        errorsByStatus[ErrorStatus.Reported].push(errorReportCounter);
        userErrorReports[msg.sender].push(errorReportCounter);
        
        totalErrorReports++;
        
        emit ErrorReported(errorReportCounter, msg.sender, errorType, severity);
    }
    
    /**
     * @dev Update error report status (only by admin)
     * @param errorId ID of the error report
     * @param newStatus New status
     */
    function updateErrorStatus(
        uint256 errorId,
        ErrorStatus newStatus
    ) external onlyRole(ADMIN_ROLE) errorReportExists(errorId) whenNotPaused {
        ErrorReport storage error = errorReports[errorId];
        require(error.status != newStatus, "Status already set");
        
        ErrorStatus oldStatus = error.status;
        
        // Remove from old status array
        _removeFromErrorStatusArray(oldStatus, errorId);
        
        // Update error status
        error.status = newStatus;
        
        // Add to new status array
        errorsByStatus[newStatus].push(errorId);
        
        emit ErrorStatusChanged(errorId, oldStatus, newStatus, msg.sender);
    }
    
    /**
     * @dev Resolve an error report (only by admin)
     * @param errorId ID of the error report
     * @param resolution Resolution description
     */
    function resolveError(
        uint256 errorId,
        string memory resolution
    ) external onlyRole(ADMIN_ROLE) errorReportExists(errorId) whenNotPaused {
        ErrorReport storage error = errorReports[errorId];
        require(error.status != ErrorStatus.Resolved, "Error already resolved");
        require(bytes(resolution).length > 0, "Resolution cannot be empty");
        
        // Remove from current status array
        _removeFromErrorStatusArray(error.status, errorId);
        
        // Update error report
        error.status = ErrorStatus.Resolved;
        error.resolution = resolution;
        error.resolutionDate = block.timestamp;
        error.resolvedBy = msg.sender;
        
        // Add to resolved status array
        errorsByStatus[ErrorStatus.Resolved].push(errorId);
        
        emit ErrorResolved(errorId, msg.sender, resolution);
    }
    
    /**
     * @dev Get message by ID
     * @param messageId ID of the message
     * @return Message struct
     */
    function getMessage(uint256 messageId) external view messageExists(messageId) returns (Message memory) {
        return messages[messageId];
    }
    
    /**
     * @dev Get error report by ID
     * @param errorId ID of the error report
     * @return ErrorReport struct
     */
    function getErrorReport(uint256 errorId) external view errorReportExists(errorId) returns (ErrorReport memory) {
        return errorReports[errorId];
    }
    
    /**
     * @dev Get messages by type
     * @param messageType Type of message
     * @return Array of message IDs
     */
    function getMessagesByType(MessageType messageType) external view returns (uint256[] memory) {
        return messagesByType[messageType];
    }
    
    /**
     * @dev Get error reports by type
     * @param errorType Type of error
     * @return Array of error report IDs
     */
    function getErrorReportsByType(ErrorType errorType) external view returns (uint256[] memory) {
        return errorsByType[errorType];
    }
    
    /**
     * @dev Get error reports by status
     * @param status Error status
     * @return Array of error report IDs
     */
    function getErrorReportsByStatus(ErrorStatus status) external view returns (uint256[] memory) {
        return errorsByStatus[status];
    }
    
    /**
     * @dev Get user messages
     * @param userAddress Address of the user
     * @return Array of message IDs
     */
    function getUserMessages(address userAddress) external view returns (uint256[] memory) {
        return userMessages[userAddress];
    }
    
    /**
     * @dev Get user error reports
     * @param userAddress Address of the user
     * @return Array of error report IDs
     */
    function getUserErrorReports(address userAddress) external view returns (uint256[] memory) {
        return userErrorReports[userAddress];
    }
    
    /**
     * @dev Get discussion statistics
     * @return total Total messages
     * @return totalErrors Total error reports
     * @return pendingErrors Pending error reports
     * @return resolvedErrors Resolved error reports
     */
    function getDiscussionStats() external view returns (
        uint256 total,
        uint256 totalErrors,
        uint256 pendingErrors,
        uint256 resolvedErrors
    ) {
        uint256 pendingCount = errorsByStatus[ErrorStatus.Reported].length + 
                              errorsByStatus[ErrorStatus.UnderReview].length +
                              errorsByStatus[ErrorStatus.InProgress].length;
        
        uint256 resolvedCount = errorsByStatus[ErrorStatus.Resolved].length + 
                               errorsByStatus[ErrorStatus.Closed].length;
        
        return (totalMessages, totalErrorReports, pendingCount, resolvedCount);
    }
    
    /**
     * @dev Remove error from status array (internal function)
     * @param status Status to remove from
     * @param errorId ID of the error to remove
     */
    function _removeFromErrorStatusArray(ErrorStatus status, uint256 errorId) internal {
        uint256[] storage statusArray = errorsByStatus[status];
        for (uint256 i = 0; i < statusArray.length; i++) {
            if (statusArray[i] == errorId) {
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
