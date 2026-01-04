"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const multer_1 = __importDefault(require("multer"));
const auth_1 = require("../middleware/auth");
const aiIntegrationService_1 = require("../services/aiIntegrationService");
const errorHandler_1 = require("../middleware/errorHandler");
const router = express_1.default.Router();
const upload = (0, multer_1.default)({
    storage: multer_1.default.memoryStorage(),
    limits: {
        fileSize: 10 * 1024 * 1024,
    },
    fileFilter: (req, file, cb) => {
        const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf', 'text/plain'];
        if (allowedTypes.includes(file.mimetype)) {
            cb(null, true);
        }
        else {
            cb(new Error('Invalid file type. Only JPEG, PNG, PDF, and TXT files are allowed.'));
        }
    }
});
router.get('/health', async (req, res, next) => {
    try {
        const isHealthy = await aiIntegrationService_1.aiIntegrationService.healthCheck();
        res.json({
            success: true,
            data: {
                aiServiceAvailable: isHealthy,
                timestamp: new Date().toISOString()
            }
        });
    }
    catch (error) {
        next(error);
    }
});
router.post('/analyze-question', auth_1.authenticateUser, async (req, res, next) => {
    try {
        const { question, answer, subject, topic } = req.body;
        if (!question) {
            throw (0, errorHandler_1.createError)('Question content is required', 400);
        }
        const analysis = await aiIntegrationService_1.aiIntegrationService.analyzeQuestionQuality(question, answer, subject, topic);
        res.json({
            success: true,
            data: {
                analysis,
                timestamp: new Date().toISOString()
            }
        });
    }
    catch (error) {
        next(error);
    }
});
router.post('/suggestions', auth_1.authenticateUser, async (req, res, next) => {
    try {
        const { question, answer } = req.body;
        if (!question) {
            throw (0, errorHandler_1.createError)('Question content is required', 400);
        }
        const suggestions = await aiIntegrationService_1.aiIntegrationService.generateQuestionSuggestions(question, answer);
        res.json({
            success: true,
            data: {
                suggestions,
                timestamp: new Date().toISOString()
            }
        });
    }
    catch (error) {
        next(error);
    }
});
router.post('/parse-file', auth_1.authenticateUser, upload.single('file'), async (req, res, next) => {
    try {
        if (!req.file) {
            throw (0, errorHandler_1.createError)('No file provided', 400);
        }
        const file = req.file;
        const parsedData = await aiIntegrationService_1.aiIntegrationService.parseFileContent(file);
        res.json({
            success: true,
            data: {
                parsedData,
                fileName: file.originalname,
                fileSize: file.size,
                timestamp: new Date().toISOString()
            }
        });
    }
    catch (error) {
        next(error);
    }
});
router.post('/generate-questions', auth_1.authenticateUser, async (req, res, next) => {
    try {
        const { subject, module, topic, difficulty, questionType, count, marks } = req.body;
        if (!subject || !topic || !count) {
            throw (0, errorHandler_1.createError)('Subject, topic, and count are required', 400);
        }
        const questions = await aiIntegrationService_1.aiIntegrationService.generateQuestions({
            subject,
            module: module || 'General',
            topic,
            difficulty: difficulty || 'medium',
            questionType: questionType || 'problem_solving',
            count: parseInt(count),
            marks: parseInt(marks) || 5
        });
        res.json({
            success: true,
            data: {
                questions,
                count: questions.length,
                timestamp: new Date().toISOString()
            }
        });
    }
    catch (error) {
        next(error);
    }
});
router.post('/generate-answer-key', auth_1.authenticateUser, async (req, res, next) => {
    try {
        const { questionPaper } = req.body;
        if (!questionPaper) {
            throw (0, errorHandler_1.createError)('Question paper data is required', 400);
        }
        const answerKey = await aiIntegrationService_1.aiIntegrationService.generateAnswerKey(questionPaper);
        res.json({
            success: true,
            data: {
                answerKey,
                timestamp: new Date().toISOString()
            }
        });
    }
    catch (error) {
        next(error);
    }
});
router.get('/status', auth_1.authenticateUser, async (req, res, next) => {
    try {
        const isAvailable = await aiIntegrationService_1.aiIntegrationService.healthCheck();
        res.json({
            success: true,
            data: {
                aiServiceAvailable: isAvailable,
                features: {
                    questionAnalysis: isAvailable,
                    fileParsing: isAvailable,
                    questionGeneration: isAvailable,
                    answerKeyGeneration: isAvailable
                },
                timestamp: new Date().toISOString()
            }
        });
    }
    catch (error) {
        next(error);
    }
});
exports.default = router;
//# sourceMappingURL=ai.js.map