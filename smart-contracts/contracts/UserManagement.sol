// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/AccessControl.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "./Authentication.sol";

/**
 * @title UserManagement
 * @dev Manages user roles, authentication, and access control for the question paper system
 */
contract UserManagement is AccessControl, Pausable, ReentrancyGuard {
    bytes32 public constant CONTRIBUTOR_ROLE = keccak256("CONTRIBUTOR_ROLE");
    bytes32 public constant ADMIN_ROLE = keccak256("ADMIN_ROLE");
    bytes32 public constant COLLEGE_REP_ROLE = keccak256("COLLEGE_REP_ROLE");
    
    struct User {
        string username;
        string email;
        string institution;
        string department;
        UserRole role;
        bool isActive;
        uint256 registrationDate;
        uint256 lastActiveDate;
    }
    
    enum UserRole { None, Contributor, Admin, CollegeRep }
    
    mapping(address => User) public users;
    mapping(address => bool) public registeredAddresses;
    mapping(string => bool) public usedUsernames;
    mapping(string => bool) public usedEmails;
    
    // Reference to Authentication contract
    Authentication public authenticationContract;
    
    event UserRegistered(address indexed userAddress, string username, UserRole role);
    event UserUpdated(address indexed userAddress, string username, UserRole role);
    event UserDeactivated(address indexed userAddress);
    event UserActivated(address indexed userAddress);
    event RoleChanged(address indexed userAddress, UserRole oldRole, UserRole newRole);
    
    modifier onlyRegisteredUser() {
        require(registeredAddresses[msg.sender], "User not registered");
        _;
    }
    
    modifier onlyActiveUser() {
        require(users[msg.sender].isActive, "User not active");
        _;
    }
    
    constructor() {
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(ADMIN_ROLE, msg.sender);
        
        // Register the deployer as the first admin
        User memory adminUser = User({
            username: "SystemAdmin",
            email: "admin@system.com",
            institution: "System",
            department: "Administration",
            role: UserRole.Admin,
            isActive: true,
            registrationDate: block.timestamp,
            lastActiveDate: block.timestamp
        });
        
        users[msg.sender] = adminUser;
        registeredAddresses[msg.sender] = true;
        usedUsernames["SystemAdmin"] = true;
        usedEmails["admin@system.com"] = true;
        
        emit UserRegistered(msg.sender, "SystemAdmin", UserRole.Admin);
    }
    
    /**
     * @dev Set the Authentication contract address
     * @param authContract The address of the Authentication contract
     */
    function setAuthenticationContract(address authContract) external onlyRole(DEFAULT_ADMIN_ROLE) {
        require(authContract != address(0), "Invalid authentication contract address");
        authenticationContract = Authentication(authContract);
    }
    
    /**
     * @dev Register a new user
     * @param username User's username
     * @param email User's email
     * @param institution User's institution (optional for admins)
     * @param department User's department (optional for admins)
     * @param role User's role
     */
    function registerUser(
        string memory username,
        string memory email,
        string memory institution,
        string memory department,
        UserRole role
    ) external whenNotPaused nonReentrant {
        require(!registeredAddresses[msg.sender], "User already registered");
        require(bytes(username).length > 0, "Username cannot be empty");
        require(bytes(email).length > 0, "Email cannot be empty");
        require(!usedUsernames[username], "Username already taken");
        require(!usedEmails[email], "Email already registered");
        require(role != UserRole.None, "Invalid role");
        
        // Only admins can register other admins
        if (role == UserRole.Admin) {
            require(hasRole(ADMIN_ROLE, msg.sender), "Only admins can register admins");
        }
        
        User memory newUser = User({
            username: username,
            email: email,
            institution: institution,
            department: department,
            role: role,
            isActive: true,
            registrationDate: block.timestamp,
            lastActiveDate: block.timestamp
        });
        
        users[msg.sender] = newUser;
        registeredAddresses[msg.sender] = true;
        usedUsernames[username] = true;
        usedEmails[email] = true;
        
        // Grant appropriate role
        if (role == UserRole.Contributor) {
            _grantRole(CONTRIBUTOR_ROLE, msg.sender);
        } else if (role == UserRole.CollegeRep) {
            _grantRole(COLLEGE_REP_ROLE, msg.sender);
        }
        
        // Register user in Authentication contract if it's set
        if (address(authenticationContract) != address(0)) {
            try authenticationContract.registerUser(msg.sender) {
                // Successfully registered in Authentication contract
            } catch {
                // If Authentication contract fails, continue (don't fail registration)
            }
        }
        
        emit UserRegistered(msg.sender, username, role);
    }
    
    /**
     * @dev Update user information (only by the user themselves or admin)
     * @param userAddress Address of the user to update
     * @param username New username
     * @param email New email
     * @param institution New institution
     * @param department New department
     */
    function updateUser(
        address userAddress,
        string memory username,
        string memory email,
        string memory institution,
        string memory department
    ) external whenNotPaused {
        require(
            msg.sender == userAddress || hasRole(ADMIN_ROLE, msg.sender),
            "Only user or admin can update user info"
        );
        require(registeredAddresses[userAddress], "User not registered");
        
        User storage user = users[userAddress];
        
        // Check if new username is available (if changed)
        if (keccak256(bytes(user.username)) != keccak256(bytes(username))) {
            require(!usedUsernames[username], "Username already taken");
            usedUsernames[user.username] = false;
            usedUsernames[username] = true;
            user.username = username;
        }
        
        // Check if new email is available (if changed)
        if (keccak256(bytes(user.email)) != keccak256(bytes(email))) {
            require(!usedEmails[email], "Email already registered");
            usedEmails[user.email] = false;
            usedEmails[email] = true;
            user.email = email;
        }
        
        user.institution = institution;
        user.department = department;
        user.lastActiveDate = block.timestamp;
        
        emit UserUpdated(userAddress, username, user.role);
    }
    
    /**
     * @dev Change user role (only by admin)
     * @param userAddress Address of the user
     * @param newRole New role
     */
    function changeUserRole(address userAddress, UserRole newRole) 
        external 
        onlyRole(ADMIN_ROLE) 
        whenNotPaused 
    {
        require(registeredAddresses[userAddress], "User not registered");
        require(newRole != UserRole.None, "Invalid role");
        
        User storage user = users[userAddress];
        UserRole oldRole = user.role;
        
        // Remove old role
        if (oldRole == UserRole.Contributor) {
            _revokeRole(CONTRIBUTOR_ROLE, userAddress);
        } else if (oldRole == UserRole.CollegeRep) {
            _revokeRole(COLLEGE_REP_ROLE, userAddress);
        }
        
        // Grant new role
        if (newRole == UserRole.Contributor) {
            _grantRole(CONTRIBUTOR_ROLE, userAddress);
        } else if (newRole == UserRole.CollegeRep) {
            _grantRole(COLLEGE_REP_ROLE, userAddress);
        }
        
        user.role = newRole;
        user.lastActiveDate = block.timestamp;
        
        emit RoleChanged(userAddress, oldRole, newRole);
    }
    
    /**
     * @dev Deactivate a user (only by admin)
     * @param userAddress Address of the user
     */
    function deactivateUser(address userAddress) 
        external 
        onlyRole(ADMIN_ROLE) 
        whenNotPaused 
    {
        require(registeredAddresses[userAddress], "User not registered");
        require(users[userAddress].isActive, "User already deactivated");
        
        users[userAddress].isActive = false;
        users[userAddress].lastActiveDate = block.timestamp;
        
        emit UserDeactivated(userAddress);
    }
    
    /**
     * @dev Activate a user (only by admin)
     * @param userAddress Address of the user
     */
    function activateUser(address userAddress) 
        external 
        onlyRole(ADMIN_ROLE) 
        whenNotPaused 
    {
        require(registeredAddresses[userAddress], "User not registered");
        require(!users[userAddress].isActive, "User already active");
        
        users[userAddress].isActive = true;
        users[userAddress].lastActiveDate = block.timestamp;
        
        emit UserActivated(userAddress);
    }
    
    /**
     * @dev Update user's last active timestamp
     */
    function updateLastActive() external onlyRegisteredUser onlyActiveUser {
        users[msg.sender].lastActiveDate = block.timestamp;
    }
    
    /**
     * @dev Get user information
     * @param userAddress Address of the user
     * @return User struct
     */
    function getUser(address userAddress) external view returns (User memory) {
        return users[userAddress];
    }
    
    /**
     * @dev Check if user is registered
     * @param userAddress Address of the user
     * @return True if registered
     */
    function isUserRegistered(address userAddress) external view returns (bool) {
        return registeredAddresses[userAddress];
    }
    
    /**
     * @dev Check if username is available
     * @param username Username to check
     * @return True if available
     */
    function isUsernameAvailable(string memory username) external view returns (bool) {
        return !usedUsernames[username];
    }
    
    /**
     * @dev Check if email is available
     * @param email Email to check
     * @return True if available
     */
    function isEmailAvailable(string memory email) external view returns (bool) {
        return !usedEmails[email];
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
