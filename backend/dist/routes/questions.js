"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const blockchainService_1 = require("../services/blockchainService");
const ipfsService_1 = require("../services/ipfsService");
const aiService_1 = require("../services/aiService");
const errorHandler_1 = require("../middleware/errorHandler");
const router = (0, express_1.Router)();
router.post('/', async (req, res, next) => {
    try {
        const { content, questionType, difficulty, marks, subjectId, moduleId, topicId, metadata } = req.body;
        const ZERO_ADDRESS = '0x0000000000000000000000000000000000000000';
        const contributor = req.user?.address || req.body?.contributor || ZERO_ADDRESS;
        if (!content || questionType === undefined || difficulty === undefined || !marks ||
            subjectId === undefined || moduleId === undefined || topicId === undefined) {
            throw (0, errorHandler_1.createError)('Missing required fields', 400);
        }
        const aiSuggestions = await aiService_1.aiService.checkSpellingAndGrammar(content);
        const topicValidation = await aiService_1.aiService.validateTopic(content, 'Subject', 'Module', 'Topic');
        const questionData = {
            content,
            questionType,
            difficulty,
            marks,
            subjectId,
            moduleId,
            topicId,
            contributor,
            metadata: {
                ...metadata,
                aiSuggestions,
                topicValidation,
                submittedAt: new Date().toISOString()
            }
        };
        const ipfsHash = await ipfsService_1.ipfsService.uploadQuestion(questionData);
        const result = await blockchainService_1.blockchainService.submitQuestion({
            content,
            questionType,
            difficulty,
            marks,
            subjectId,
            moduleId,
            topicId,
            ipfsHash
        });
        res.status(201).json({
            success: true,
            message: 'Question submitted successfully',
            data: {
                ipfsHash,
                transactionHash: result.transactionHash,
                questionId: result.questionId,
                aiSuggestions,
                topicValidation
            }
        });
    }
    catch (error) {
        next(error);
    }
});
router.get('/', async (req, res, next) => {
    try {
        const { page = 1, limit = 10, status, contributor, subjectId } = req.query;
        res.json({
            success: true,
            message: 'Question retrieval functionality coming soon',
            data: {
                questions: [],
                pagination: {
                    page: parseInt(page),
                    limit: parseInt(limit),
                    total: 0,
                    pages: 0
                }
            }
        });
    }
    catch (error) {
        next(error);
    }
});
router.get('/:questionId', async (req, res, next) => {
    try {
        const { questionId } = req.params;
        if (!questionId || isNaN(parseInt(questionId))) {
            throw (0, errorHandler_1.createError)('Invalid question ID', 400);
        }
        const question = await blockchainService_1.blockchainService.getQuestion(parseInt(questionId));
        if (!question) {
            throw (0, errorHandler_1.createError)('Question not found', 404);
        }
        let ipfsData = null;
        if (question.ipfsHash) {
            try {
                ipfsData = await ipfsService_1.ipfsService.getJSON(question.ipfsHash);
            }
            catch (error) {
                const errorMessage = error instanceof Error ? error.message : 'Unknown error';
                console.warn(`Failed to retrieve IPFS data for question ${questionId}:`, errorMessage);
            }
        }
        res.json({
            success: true,
            data: {
                ...question,
                ipfsData
            }
        });
    }
    catch (error) {
        next(error);
    }
});
router.patch('/:questionId/approve', async (req, res, next) => {
    try {
        const { questionId } = req.params;
        if (!questionId || isNaN(parseInt(questionId))) {
            throw (0, errorHandler_1.createError)('Invalid question ID', 400);
        }
        const txHash = await blockchainService_1.blockchainService.approveQuestion(questionId);
        res.json({
            success: true,
            message: 'Question approved successfully',
            data: {
                questionId: parseInt(questionId),
                transactionHash: txHash,
                status: 'approved'
            }
        });
    }
    catch (error) {
        next(error);
    }
});
router.patch('/:questionId/reject', async (req, res, next) => {
    try {
        const { questionId } = req.params;
        const { reason } = req.body;
        if (!questionId || isNaN(parseInt(questionId))) {
            throw (0, errorHandler_1.createError)('Invalid question ID', 400);
        }
        if (!reason) {
            throw (0, errorHandler_1.createError)('Rejection reason is required', 400);
        }
        const txHash = await blockchainService_1.blockchainService.rejectQuestion(questionId, reason);
        res.json({
            success: true,
            message: 'Question rejected successfully',
            data: {
                questionId: parseInt(questionId),
                transactionHash: txHash,
                status: 'rejected',
                reason
            }
        });
    }
    catch (error) {
        next(error);
    }
});
router.get('/contributor/:address', async (req, res, next) => {
    try {
        const { address } = req.params;
        const { page = 1, limit = 10 } = req.query;
        res.json({
            success: true,
            message: 'Contributor question retrieval coming soon',
            data: {
                contributor: address,
                questions: [],
                pagination: {
                    page: parseInt(page),
                    limit: parseInt(limit),
                    total: 0,
                    pages: 0
                }
            }
        });
    }
    catch (error) {
        next(error);
    }
});
router.get('/status/:status', async (req, res, next) => {
    try {
        const { status } = req.params;
        const { page = 1, limit = 100 } = req.query;
        if (!['pending', 'approved', 'rejected'].includes(status)) {
            throw (0, errorHandler_1.createError)('Invalid status. Must be pending, approved, or rejected', 400);
        }
        const statusMap = {
            'pending': 0,
            'approved': 1,
            'rejected': 2
        };
        const statusNumber = statusMap[status];
        const allQuestions = await blockchainService_1.blockchainService.getAllQuestions();
        console.log(`📊 Total questions fetched: ${allQuestions.length}`);
        console.log(`🔍 Filtering for status: ${status} (${statusNumber})`);
        const filteredQuestions = allQuestions.filter(q => {
            const questionStatus = typeof q.status === 'number' ? q.status : parseInt(q.status);
            console.log(`Question ${q.id} status: ${questionStatus} (expected: ${statusNumber})`);
            return questionStatus === statusNumber;
        });
        console.log(`✅ Found ${filteredQuestions.length} questions with status ${status}`);
        const pageNum = parseInt(page);
        const limitNum = parseInt(limit);
        const startIndex = (pageNum - 1) * limitNum;
        const endIndex = startIndex + limitNum;
        const paginatedQuestions = filteredQuestions.slice(startIndex, endIndex);
        res.json({
            success: true,
            data: {
                status,
                questions: paginatedQuestions,
                pagination: {
                    page: pageNum,
                    limit: limitNum,
                    total: filteredQuestions.length,
                    pages: Math.ceil(filteredQuestions.length / limitNum)
                }
            }
        });
    }
    catch (error) {
        next(error);
    }
});
router.post('/:questionId/analyze', async (req, res, next) => {
    try {
        const { questionId } = req.params;
        if (!questionId || isNaN(parseInt(questionId))) {
            throw (0, errorHandler_1.createError)('Invalid question ID', 400);
        }
        const question = await blockchainService_1.blockchainService.getQuestion(parseInt(questionId));
        if (!question) {
            throw (0, errorHandler_1.createError)('Question not found', 404);
        }
        const qualityAnalysis = await aiService_1.aiService.analyzeQuestionQuality(question.content);
        const answerKey = await aiService_1.aiService.generateAnswerKey(question.content, 'Question');
        res.json({
            success: true,
            data: {
                questionId: parseInt(questionId),
                qualityAnalysis,
                answerKey,
                timestamp: new Date().toISOString()
            }
        });
    }
    catch (error) {
        next(error);
    }
});
router.post('/suggestions', async (req, res, next) => {
    try {
        const { content, topic, difficulty, questionType } = req.body;
        if (!content || !topic) {
            throw (0, errorHandler_1.createError)('Content and topic are required', 400);
        }
        const suggestions = await aiService_1.aiService.generateQuestionSuggestions(topic, difficulty || 'medium', questionType || 'SHORT_ANSWER');
        res.json({
            success: true,
            data: {
                suggestions,
                topic,
                difficulty: difficulty || 'medium',
                questionType: questionType || 'SHORT_ANSWER'
            }
        });
    }
    catch (error) {
        next(error);
    }
});
exports.default = router;
//# sourceMappingURL=questions.js.map