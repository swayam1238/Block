"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const ethers_1 = require("ethers");
const errorHandler_1 = require("../middleware/errorHandler");
const router = (0, express_1.Router)();
router.post('/nonce', async (req, res, next) => {
    try {
        const { address } = req.body;
        if (!address) {
            throw (0, errorHandler_1.createError)('Wallet address is required', 400);
        }
        const nonce = `Login nonce for ${address} at ${Date.now()}`;
        res.json({
            success: true,
            data: {
                nonce,
                message: `Please sign this message to authenticate: ${nonce}`
            }
        });
    }
    catch (error) {
        next(error);
    }
});
router.post('/verify', async (req, res, next) => {
    try {
        const { address, signature, nonce } = req.body;
        if (!address || !signature || !nonce) {
            throw (0, errorHandler_1.createError)('Address, signature, and nonce are required', 400);
        }
        const isValid = await verifyWalletSignature(nonce, signature, address);
        if (!isValid) {
            throw (0, errorHandler_1.createError)('Invalid signature', 401);
        }
        let role = 'contributor';
        try {
            const adminWallet = new ethers_1.ethers.Wallet(process.env.ADMIN_PRIVATE_KEY);
            if (adminWallet.address.toLowerCase() === address.toLowerCase()) {
                role = 'admin';
            }
        }
        catch (e) {
        }
        const token = Buffer.from(`${address}:${Date.now()}`).toString('base64');
        res.json({
            success: true,
            data: {
                token,
                user: {
                    address,
                    role,
                    name: 'Blockchain User',
                    email: `${address}@blockchain.local`
                }
            }
        });
    }
    catch (error) {
        next(error);
    }
});
async function verifyWalletSignature(message, signature, address) {
    try {
        const recoveredAddress = ethers_1.ethers.utils.verifyMessage(message, signature);
        return recoveredAddress.toLowerCase() === address.toLowerCase();
    }
    catch (error) {
        console.error('Signature verification failed:', error);
        return false;
    }
}
exports.default = router;
//# sourceMappingURL=blockchain-auth.js.map