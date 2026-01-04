"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.verifyWalletSignature = exports.requireRole = exports.authenticateUser = void 0;
const ethers_1 = require("ethers");
const errorHandler_1 = require("./errorHandler");
const authenticateUser = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            throw (0, errorHandler_1.createError)('Access token required', 401);
        }
        const token = authHeader.substring(7);
        const userInfo = await verifyToken(token);
        if (!userInfo) {
            throw (0, errorHandler_1.createError)('Invalid or expired token', 401);
        }
        req.user = userInfo;
        next();
    }
    catch (error) {
        next(error);
    }
};
exports.authenticateUser = authenticateUser;
const requireRole = (allowedRoles) => {
    return (req, res, next) => {
        if (!req.user) {
            throw (0, errorHandler_1.createError)('Authentication required', 401);
        }
        if (!allowedRoles.includes(req.user.role)) {
            throw (0, errorHandler_1.createError)('Insufficient permissions', 403);
        }
        next();
    };
};
exports.requireRole = requireRole;
const verifyWalletSignature = async (message, signature, address) => {
    try {
        const recoveredAddress = ethers_1.ethers.utils.verifyMessage(message, signature);
        return recoveredAddress.toLowerCase() === address.toLowerCase();
    }
    catch (error) {
        return false;
    }
};
exports.verifyWalletSignature = verifyWalletSignature;
const verifyToken = async (token) => {
    try {
        const decoded = Buffer.from(token, 'base64').toString('utf-8');
        const [address, timestamp] = decoded.split(':');
        if (!address || !timestamp) {
            return null;
        }
        const tokenAge = Date.now() - parseInt(timestamp);
        const maxAge = 24 * 60 * 60 * 1000;
        if (tokenAge > maxAge) {
            return null;
        }
        return {
            address: address.toLowerCase(),
            role: 'contributor',
            name: 'Blockchain User',
            email: `${address}@blockchain.local`
        };
    }
    catch (error) {
        console.error('Token verification failed:', error);
        return null;
    }
};
//# sourceMappingURL=auth.js.map