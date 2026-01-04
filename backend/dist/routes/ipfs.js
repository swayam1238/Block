"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_1 = require("../middleware/auth");
const ipfsService_1 = require("../services/ipfsService");
const errorHandler_1 = require("../middleware/errorHandler");
const multer_1 = __importDefault(require("multer"));
const router = (0, express_1.Router)();
const upload = (0, multer_1.default)({
    storage: multer_1.default.memoryStorage(),
    limits: {
        fileSize: 10 * 1024 * 1024,
    },
});
router.get('/status', async (req, res, next) => {
    try {
        const isAvailable = !ipfsService_1.ipfsService.mockMode;
        const health = await ipfsService_1.ipfsService.healthCheck();
        res.json({
            success: true,
            data: {
                available: isAvailable,
                healthy: health,
                service: ipfsService_1.ipfsService.mockMode ? 'Mock IPFS' : 'IPFS Desktop',
                timestamp: new Date().toISOString()
            }
        });
    }
    catch (error) {
        next(error);
    }
});
router.post('/upload', auth_1.authenticateUser, upload.single('file'), async (req, res, next) => {
    try {
        if (!req.file) {
            throw (0, errorHandler_1.createError)('No file provided', 400);
        }
        const { originalname, buffer, mimetype, size } = req.file;
        console.log(`📁 Uploading file: ${originalname} (${size} bytes)`);
        const cid = await ipfsService_1.ipfsService.uploadFile(buffer, originalname);
        res.json({
            success: true,
            data: {
                cid,
                fileName: originalname,
                fileSize: size,
                mimeType: mimetype,
                gatewayUrl: `https://ipfs.io/ipfs/${cid}`,
                uploadedAt: new Date().toISOString()
            }
        });
    }
    catch (error) {
        next(error);
    }
});
router.post('/upload-json', auth_1.authenticateUser, async (req, res, next) => {
    try {
        const { data, fileName = 'data.json' } = req.body;
        if (!data) {
            throw (0, errorHandler_1.createError)('Data is required', 400);
        }
        console.log(`📄 Uploading JSON data: ${fileName}`);
        const cid = await ipfsService_1.ipfsService.uploadJSON(data);
        res.json({
            success: true,
            data: {
                cid,
                fileName,
                dataSize: JSON.stringify(data).length,
                gatewayUrl: `https://ipfs.io/ipfs/${cid}`,
                uploadedAt: new Date().toISOString()
            }
        });
    }
    catch (error) {
        next(error);
    }
});
router.get('/download/:cid', auth_1.authenticateUser, async (req, res, next) => {
    try {
        const { cid } = req.params;
        if (!cid) {
            throw (0, errorHandler_1.createError)('CID is required', 400);
        }
        console.log(`📥 Downloading file: ${cid}`);
        const buffer = await ipfsService_1.ipfsService.getFile(cid);
        res.setHeader('Content-Type', 'application/octet-stream');
        res.setHeader('Content-Disposition', `attachment; filename="${cid}"`);
        res.send(buffer);
    }
    catch (error) {
        next(error);
    }
});
router.get('/json/:cid', auth_1.authenticateUser, async (req, res, next) => {
    try {
        const { cid } = req.params;
        if (!cid) {
            throw (0, errorHandler_1.createError)('CID is required', 400);
        }
        console.log(`📥 Downloading JSON: ${cid}`);
        const data = await ipfsService_1.ipfsService.getJSON(cid);
        res.json({
            success: true,
            data: {
                cid,
                content: data,
                gatewayUrl: `https://ipfs.io/ipfs/${cid}`,
                retrievedAt: new Date().toISOString()
            }
        });
    }
    catch (error) {
        next(error);
    }
});
router.post('/pin/:cid', auth_1.authenticateUser, async (req, res, next) => {
    try {
        const { cid } = req.params;
        if (!cid) {
            throw (0, errorHandler_1.createError)('CID is required', 400);
        }
        console.log(`📌 Pinning file: ${cid}`);
        await ipfsService_1.ipfsService.pinFile(cid);
        res.json({
            success: true,
            data: {
                cid,
                pinned: true,
                pinnedAt: new Date().toISOString()
            }
        });
    }
    catch (error) {
        next(error);
    }
});
router.delete('/pin/:cid', auth_1.authenticateUser, async (req, res, next) => {
    try {
        const { cid } = req.params;
        if (!cid) {
            throw (0, errorHandler_1.createError)('CID is required', 400);
        }
        console.log(`📌 Unpinning file: ${cid}`);
        await ipfsService_1.ipfsService.unpinFile(cid);
        res.json({
            success: true,
            data: {
                cid,
                pinned: false,
                unpinnedAt: new Date().toISOString()
            }
        });
    }
    catch (error) {
        next(error);
    }
});
router.get('/info/:cid', auth_1.authenticateUser, async (req, res, next) => {
    try {
        const { cid } = req.params;
        if (!cid) {
            throw (0, errorHandler_1.createError)('CID is required', 400);
        }
        console.log(`ℹ️ Getting file info: ${cid}`);
        const info = await ipfsService_1.ipfsService.getFileInfo(cid);
        res.json({
            success: true,
            data: {
                cid,
                info,
                gatewayUrl: `https://ipfs.io/ipfs/${cid}`,
                retrievedAt: new Date().toISOString()
            }
        });
    }
    catch (error) {
        next(error);
    }
});
router.get('/stats', auth_1.authenticateUser, async (req, res, next) => {
    try {
        console.log('📊 Getting IPFS statistics');
        const stats = await ipfsService_1.ipfsService.getStats();
        res.json({
            success: true,
            data: stats
        });
    }
    catch (error) {
        next(error);
    }
});
router.post('/upload-question', async (req, res, next) => {
    try {
        const questionData = req.body;
        if (!questionData.content) {
            throw (0, errorHandler_1.createError)('Question content is required', 400);
        }
        console.log(`📝 Uploading question to IPFS`);
        const cid = await ipfsService_1.ipfsService.uploadQuestion(questionData);
        res.json({
            success: true,
            data: {
                cid,
                questionData,
                gatewayUrl: `https://ipfs.io/ipfs/${cid}`,
                uploadedAt: new Date().toISOString()
            }
        });
    }
    catch (error) {
        next(error);
    }
});
router.post('/upload-paper', async (req, res, next) => {
    try {
        const { paper, metadata } = req.body;
        if (!paper || !paper.title || !paper.questions) {
            throw (0, errorHandler_1.createError)('Paper title and questions are required', 400);
        }
        console.log(`📄 Uploading question paper to IPFS`);
        console.log(`📄 Paper data:`, { title: paper.title, questionsCount: paper.questions.length });
        const paperData = {
            ...paper,
            metadata: {
                ...metadata,
                uploadedAt: new Date().toISOString()
            }
        };
        const hash = await ipfsService_1.ipfsService.uploadQuestionPaper(paperData);
        res.json({
            success: true,
            data: {
                hash,
                cid: hash,
                paperData,
                gatewayUrl: `https://ipfs.io/ipfs/${hash}`,
                uploadedAt: new Date().toISOString()
            }
        });
    }
    catch (error) {
        next(error);
    }
});
router.post('/upload-answer-key', auth_1.authenticateUser, async (req, res, next) => {
    try {
        const answerKeyData = req.body;
        if (!answerKeyData.answers) {
            throw (0, errorHandler_1.createError)('Answer key data is required', 400);
        }
        console.log(`🔑 Uploading answer key to IPFS`);
        const cid = await ipfsService_1.ipfsService.uploadAnswerKey(answerKeyData);
        res.json({
            success: true,
            data: {
                cid,
                answerKeyData,
                gatewayUrl: `https://ipfs.io/ipfs/${cid}`,
                uploadedAt: new Date().toISOString()
            }
        });
    }
    catch (error) {
        next(error);
    }
});
router.post('/upload-message', auth_1.authenticateUser, async (req, res, next) => {
    try {
        const messageData = req.body;
        if (!messageData.content) {
            throw (0, errorHandler_1.createError)('Message content is required', 400);
        }
        console.log(`💬 Uploading discussion message to IPFS`);
        const cid = await ipfsService_1.ipfsService.uploadDiscussionMessage(messageData);
        res.json({
            success: true,
            data: {
                cid,
                messageData,
                gatewayUrl: `https://ipfs.io/ipfs/${cid}`,
                uploadedAt: new Date().toISOString()
            }
        });
    }
    catch (error) {
        next(error);
    }
});
router.get('/health', async (req, res, next) => {
    try {
        const health = await ipfsService_1.ipfsService.healthCheck();
        if (health) {
            res.json({
                success: true,
                message: 'IPFS service is healthy',
                data: {
                    status: 'healthy',
                    service: ipfsService_1.ipfsService.mockMode ? 'Mock IPFS' : 'IPFS Desktop',
                    available: true,
                    timestamp: new Date().toISOString()
                }
            });
        }
        else {
            res.status(503).json({
                success: false,
                message: 'IPFS service is unavailable',
                data: {
                    status: 'unhealthy',
                    service: ipfsService_1.ipfsService.mockMode ? 'Mock IPFS' : 'IPFS Desktop',
                    available: false,
                    timestamp: new Date().toISOString()
                }
            });
        }
    }
    catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        res.status(500).json({
            success: false,
            message: 'IPFS service health check failed',
            error: errorMessage
        });
    }
});
exports.default = router;
//# sourceMappingURL=ipfs.js.map