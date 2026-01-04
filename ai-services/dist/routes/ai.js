"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const aiService_1 = require("../services/aiService");
const multer_1 = __importDefault(require("multer"));
const router = (0, express_1.Router)();
const aiService = new aiService_1.AIService();
// Configure multer for file uploads
const upload = (0, multer_1.default)({
    storage: multer_1.default.memoryStorage(),
    limits: {
        fileSize: 10 * 1024 * 1024, // 10MB limit
    },
});
// Spell and grammar check
router.post('/spell-check', async (req, res, next) => {
    try {
        const { text } = req.body;
        if (!text) {
            return res.status(400).json({ success: false, error: 'Text is required' });
        }
        const suggestions = await aiService.checkSpellingAndGrammar(text);
        return res.json({ success: true, data: suggestions });
    }
    catch (error) {
        return next(error);
    }
});
// Topic validation
router.post('/validate-topic', async (req, res, next) => {
    try {
        const { topic, subject, module } = req.body;
        if (!topic || !subject) {
            return res.status(400).json({ success: false, error: 'Topic and subject are required' });
        }
        const validation = await aiService.validateTopic(topic, subject, module);
        return res.json({ success: true, data: validation });
    }
    catch (error) {
        return next(error);
    }
});
// Question generation
router.post('/generate-questions', async (req, res, next) => {
    try {
        const { subject, module, topic, count, difficulty, marks } = req.body;
        if (!subject || !topic || !count) {
            return res.status(400).json({ success: false, error: 'Subject, topic, and count are required' });
        }
        const questions = await aiService.generateQuestions(subject, module, topic, count, difficulty, marks);
        return res.json({ success: true, data: questions });
    }
    catch (error) {
        return next(error);
    }
});
// Quality analysis
router.post('/analyze-quality', async (req, res, next) => {
    try {
        const { question, answer, subject, topic } = req.body;
        if (!question || !subject) {
            return res.status(400).json({ success: false, error: 'Question and subject are required' });
        }
        const analysis = await aiService.analyzeQuestionQuality(question, answer, subject, topic);
        return res.json({ success: true, data: analysis });
    }
    catch (error) {
        return next(error);
    }
});
// Answer key generation
router.post('/generate-answer-key', async (req, res, next) => {
    try {
        const { question, subject, topic } = req.body;
        if (!question || !subject) {
            return res.status(400).json({ success: false, error: 'Question and subject are required' });
        }
        const answerKey = await aiService.generateAnswerKey(question, subject, topic);
        return res.json({ success: true, data: answerKey });
    }
    catch (error) {
        return next(error);
    }
});
// Content analysis
router.post('/analyze-content', async (req, res, next) => {
    try {
        const { content, contentType, subject } = req.body;
        if (!content || !contentType) {
            return res.status(400).json({ success: false, error: 'Content and content type are required' });
        }
        const analysis = await aiService.analyzeContent(content, contentType, subject);
        return res.json({ success: true, data: analysis });
    }
    catch (error) {
        return next(error);
    }
});
// NLP Question Quality Check (Frontend Integration)
router.post('/nlp/check-question', async (req, res, next) => {
    try {
        const { questionText, subject, topic } = req.body;
        if (!questionText || !subject) {
            return res.status(400).json({ success: false, error: 'Question text and subject are required' });
        }
        const qualityCheck = await aiService.checkSpellingAndGrammar(questionText);
        const topicValidation = await aiService.validateTopic(topic || '', subject, '');
        const contentAnalysis = await aiService.analyzeContent(questionText, 'question', subject);
        return res.json({
            success: true,
            data: {
                spelling: qualityCheck,
                topicValidation,
                contentAnalysis,
                suggestions: {
                    spelling: qualityCheck.suggestions || [],
                    grammar: qualityCheck.grammar || [],
                    content: contentAnalysis.suggestions || []
                }
            }
        });
    }
    catch (error) {
        return next(error);
    }
});
// AI Question Generation (Frontend Integration)
router.post('/ai/generate-questions', async (req, res, next) => {
    try {
        const { subject, module, topic, difficulty, questionType, count, marks } = req.body;
        if (!subject || !topic || !count) {
            return res.status(400).json({ success: false, error: 'Subject, topic, and count are required' });
        }
        const questions = await aiService.generateQuestions(subject, module, topic, count, difficulty, marks);
        return res.json({ success: true, data: questions });
    }
    catch (error) {
        return next(error);
    }
});
// AI Answer Key Generation (Frontend Integration)
router.post('/ai/generate-answer-key', async (req, res, next) => {
    try {
        const { questionPaper } = req.body;
        if (!questionPaper) {
            return res.status(400).json({ success: false, error: 'Question paper is required' });
        }
        const answerKey = await aiService.generateAnswerKey(questionPaper, questionPaper.subject, questionPaper.topic);
        return res.json({ success: true, data: answerKey });
    }
    catch (error) {
        return next(error);
    }
});
// AI Error Detection (Frontend Integration)
router.post('/ai/detect-errors', async (req, res, next) => {
    try {
        const { content, type } = req.body;
        if (!content || !type) {
            return res.status(400).json({ success: false, error: 'Content and type are required' });
        }
        const errorAnalysis = await aiService.analyzeContent(content, type, '');
        return res.json({ success: true, data: errorAnalysis });
    }
    catch (error) {
        return next(error);
    }
});
// AI Suggestions endpoint (Frontend Integration)
router.post('/suggestions', async (req, res, next) => {
    try {
        const { question, answer } = req.body;
        if (!question) {
            return res.status(400).json({ success: false, error: 'Question is required' });
        }
        // Get AI suggestions for the question
        const suggestions = await aiService.getQuestionSuggestions(question, answer);
        return res.json({
            success: true,
            data: {
                suggestions: suggestions,
                confidence: 0.8
            }
        });
    }
    catch (error) {
        return next(error);
    }
});
// AI File Parsing (Frontend Integration)
router.post('/ai/parse-question-file', upload.single('file'), async (req, res, next) => {
    try {
        if (!req.file) {
            return res.status(400).json({ success: false, error: 'No file provided' });
        }
        const file = req.file;
        const parsedData = await aiService.parseQuestionFile(file);
        return res.json({ success: true, data: parsedData });
    }
    catch (error) {
        return next(error);
    }
});
// Syllabus Analysis (Frontend Integration)
router.post('/ai/analyze-syllabus', async (req, res, next) => {
    try {
        // This would handle file upload and syllabus parsing
        // For now, return a mock response
        return res.json({
            success: true,
            data: {
                subjects: ['Mathematics', 'Physics', 'Chemistry', 'Biology'],
                modules: {
                    'Mathematics': ['Algebra', 'Calculus', 'Geometry', 'Statistics', 'Trigonometry'],
                    'Physics': ['Mechanics', 'Thermodynamics', 'Electromagnetism', 'Optics', 'Modern Physics'],
                    'Chemistry': ['Organic Chemistry', 'Inorganic Chemistry', 'Physical Chemistry', 'Analytical Chemistry', 'Biochemistry'],
                    'Biology': ['Cell Biology', 'Genetics', 'Ecology', 'Evolution', 'Physiology']
                },
                topics: {
                    'Mathematics': {
                        'Algebra': ['Linear Equations', 'Quadratic Equations', 'Polynomials', 'Matrices'],
                        'Calculus': ['Derivatives', 'Integrals', 'Limits', 'Series'],
                        'Geometry': ['Euclidean Geometry', 'Analytic Geometry', 'Trigonometry', 'Vectors']
                    }
                }
            }
        });
    }
    catch (error) {
        return next(error);
    }
});
exports.default = router;
//# sourceMappingURL=ai.js.map