// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/cryptography/ECDSA.sol";

contract Authentication is Ownable {
    using ECDSA for bytes32;
    
    constructor() Ownable(msg.sender) {}

    struct UserSession {
        address userAddress;
        uint256 loginTimestamp;
        uint256 lastActiveTimestamp;
        bool isActive;
        string nonce;
    }

    mapping(address => UserSession) public userSessions;
    mapping(string => address) public nonceToUser;
    
    event UserLoggedIn(address indexed userAddress, uint256 timestamp, string nonce);
    event UserLoggedOut(address indexed userAddress, uint256 timestamp);
    event SessionUpdated(address indexed userAddress, uint256 timestamp);
    event NonceGenerated(address indexed userAddress, string nonce);

    modifier onlyRegisteredUser(address userAddress) {
        require(userSessions[userAddress].isActive, "User not registered or session expired");
        _;
    }

    function generateNonce(address userAddress) external returns (string memory nonce) {
        // Generate a simple nonce using user address and timestamp
        uint256 timestamp = block.timestamp;
        bytes32 hash = keccak256(abi.encodePacked(userAddress, timestamp, block.number));
        
        // Create a simple string nonce
        nonce = string(abi.encodePacked("Auth-", hash));
        
        nonceToUser[nonce] = userAddress;
        emit NonceGenerated(userAddress, nonce);
        return nonce;
    }

    function authenticateUser(
        address userAddress,
        bytes memory signature,
        string memory nonce
    ) external {
        require(nonceToUser[nonce] == userAddress, "Invalid nonce for user");
        
        // Auto-register user if not already registered
        if (!userSessions[userAddress].isActive && userSessions[userAddress].userAddress == address(0)) {
            userSessions[userAddress] = UserSession({
                userAddress: userAddress,
                loginTimestamp: 0,
                lastActiveTimestamp: 0,
                isActive: true,
                nonce: ""
            });
        }
        
        bytes32 messageHash = keccak256(abi.encodePacked(nonce));
        bytes32 ethSignedMessageHash = keccak256(abi.encodePacked("\x19Ethereum Signed Message:\n32", messageHash));
        address recoveredAddress = ethSignedMessageHash.recover(signature);
        
        require(recoveredAddress == userAddress, "Invalid signature");
        
        userSessions[userAddress] = UserSession({
            userAddress: userAddress,
            loginTimestamp: block.timestamp,
            lastActiveTimestamp: block.timestamp,
            isActive: true,
            nonce: nonce
        });
        
        delete nonceToUser[nonce];
        emit UserLoggedIn(userAddress, block.timestamp, nonce);
    }

    function updateLastActive(address userAddress) external {
        require(userSessions[userAddress].isActive, "User session not active");
        userSessions[userAddress].lastActiveTimestamp = block.timestamp;
        emit SessionUpdated(userAddress, block.timestamp);
    }

    function logout(address userAddress) external onlyRegisteredUser(userAddress) {
        userSessions[userAddress].isActive = false;
        emit UserLoggedOut(userAddress, block.timestamp);
    }

    function isUserAuthenticated(address userAddress) external view returns (bool isAuthenticated) {
        return userSessions[userAddress].isActive;
    }

    function getUserSession(address userAddress) external view returns (UserSession memory session) {
        return userSessions[userAddress];
    }

    function registerUser(address userAddress) external onlyOwner {
        userSessions[userAddress] = UserSession({
            userAddress: userAddress,
            loginTimestamp: 0,
            lastActiveTimestamp: 0,
            isActive: true,
            nonce: ""
        });
    }

    function deregisterUser(address userAddress) external onlyOwner {
        delete userSessions[userAddress];
    }


}
