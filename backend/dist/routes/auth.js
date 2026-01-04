"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_1 = require("../middleware/auth");
const blockchainService_1 = require("../services/blockchainService");
const errorHandler_1 = require("../middleware/errorHandler");
const router = (0, express_1.Router)();
router.post('/register', async (req, res, next) => {
    try {
        const { name, email, college, role, walletAddress, signature } = req.body;
        if (!name || !email || !college || role === undefined || !walletAddress) {
            throw (0, errorHandler_1.createError)('Missing required fields', 400);
        }
        if (![0, 1, 2].includes(role)) {
            throw (0, errorHandler_1.createError)('Invalid role. Must be 0 (Contributor), 1 (Admin), or 2 (College Rep)', 400);
        }
        const txHash = await blockchainService_1.blockchainService.registerUser(name, email, college, role, walletAddress);
        res.status(201).json({
            success: true,
            message: 'User registered successfully',
            data: {
                walletAddress,
                role,
                transactionHash: txHash
            }
        });
    }
    catch (error) {
        next(error);
    }
});
router.post('/login', async (req, res, next) => {
    try {
        const { walletAddress, signature, message } = req.body;
        if (!walletAddress || !signature || !message) {
            throw (0, errorHandler_1.createError)('Missing required fields', 400);
        }
        const user = await blockchainService_1.blockchainService.getUser(walletAddress);
        if (!user || !user.isActive) {
            throw (0, errorHandler_1.createError)('User not found or inactive', 404);
        }
        const token = 'mock-jwt-token-' + Date.now();
        res.json({
            success: true,
            message: 'Login successful',
            data: {
                user: {
                    address: walletAddress,
                    name: user.name,
                    email: user.email,
                    role: user.role,
                    college: user.college
                },
                token
            }
        });
    }
    catch (error) {
        next(error);
    }
});
router.get('/profile', auth_1.authenticateUser, async (req, res, next) => {
    try {
        const userAddress = req.user?.address;
        if (!userAddress) {
            throw (0, errorHandler_1.createError)('User not authenticated', 401);
        }
        const user = await blockchainService_1.blockchainService.getUser(userAddress);
        if (!user || !user.isActive) {
            throw (0, errorHandler_1.createError)('User not found or inactive', 404);
        }
        res.json({
            success: true,
            data: {
                address: userAddress,
                name: user.name,
                email: user.email,
                role: user.role,
                college: user.college,
                isActive: user.isActive,
                createdAt: user.createdAt,
                updatedAt: user.updatedAt
            }
        });
    }
    catch (error) {
        next(error);
    }
});
router.put('/profile', auth_1.authenticateUser, async (req, res, next) => {
    try {
        const { name, email, college } = req.body;
        const userAddress = req.user?.address;
        if (!userAddress) {
            throw (0, errorHandler_1.createError)('User not authenticated', 401);
        }
        res.json({
            success: true,
            message: 'Profile update functionality coming soon',
            data: {
                address: userAddress,
                name: name || 'Not updated',
                email: email || 'Not updated',
                college: college || 'Not updated'
            }
        });
    }
    catch (error) {
        next(error);
    }
});
router.get('/network-info', async (req, res, next) => {
    try {
        const networkInfo = await blockchainService_1.blockchainService.getNetworkInfo();
        res.json({
            success: true,
            data: networkInfo
        });
    }
    catch (error) {
        next(error);
    }
});
router.get('/blockchain-health', async (req, res, next) => {
    try {
        const networkInfo = await blockchainService_1.blockchainService.getNetworkInfo();
        res.json({
            success: true,
            message: 'Blockchain connection healthy',
            data: {
                status: 'connected',
                network: networkInfo,
                timestamp: new Date().toISOString()
            }
        });
    }
    catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        res.status(503).json({
            success: false,
            message: 'Blockchain connection failed',
            error: errorMessage
        });
    }
});
exports.default = router;
//# sourceMappingURL=auth.js.map