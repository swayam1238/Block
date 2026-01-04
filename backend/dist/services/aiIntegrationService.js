"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.aiIntegrationService = exports.AIIntegrationService = void 0;
const axios_1 = __importDefault(require("axios"));
class AIIntegrationService {
    constructor() {
        this.aiServiceUrl = process.env.AI_SERVICE_URL || 'http://localhost:5002/api';
        this.isAvailable = false;
        this.checkAvailability();
    }
    async checkAvailability() {
        try {
            const response = await axios_1.default.get(`${this.aiServiceUrl}/health`, { timeout: 5000 });
            this.isAvailable = response.status === 200;
            console.log(`✅ AI Service: ${this.isAvailable ? 'Available' : 'Unavailable'}`);
        }
        catch (error) {
            this.isAvailable = false;
            console.log('⚠️ AI Service: Not available, using fallback methods');
        }
    }
    async analyzeQuestionQuality(question, answer, subject, topic) {
        if (!this.isAvailable) {
            return this.getFallbackQualityAnalysis(question);
        }
        try {
            const response = await axios_1.default.post(`${this.aiServiceUrl}/nlp/check-question`, {
                questionText: question,
                subject: subject || 'General',
                topic: topic || 'General'
            }, { timeout: 10000 });
            const data = response.data.data;
            return {
                quality: data.contentAnalysis?.quality || 0.7,
                suggestions: data.suggestions?.content || [],
                estimatedMarks: this.estimateMarks(question),
                confidence: data.contentAnalysis?.confidence || 0.8
            };
        }
        catch (error) {
            console.warn('⚠️ AI service failed, using fallback analysis');
            return this.getFallbackQualityAnalysis(question);
        }
    }
    async generateQuestionSuggestions(question, answer) {
        if (!this.isAvailable) {
            return this.getFallbackSuggestions(question);
        }
        try {
            const response = await axios_1.default.post(`${this.aiServiceUrl}/nlp/check-question`, {
                questionText: question,
                subject: 'General',
                topic: 'General'
            }, { timeout: 10000 });
            const data = response.data.data;
            return {
                spelling: data.spelling?.suggestions || [],
                grammar: data.grammar || [],
                suggestions: data.suggestions?.content || [],
                confidence: data.contentAnalysis?.confidence || 0.8
            };
        }
        catch (error) {
            console.warn('⚠️ AI service failed, using fallback suggestions');
            return this.getFallbackSuggestions(question);
        }
    }
    async parseFileContent(file) {
        if (!this.isAvailable) {
            return this.getFallbackParsedData();
        }
        try {
            const formData = new FormData();
            const fileBlob = new Blob([file.buffer], { type: file.mimetype });
            formData.append('file', fileBlob, file.originalname);
            const response = await axios_1.default.post(`${this.aiServiceUrl}/ai/parse-question-file`, formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
                timeout: 30000
            });
            const data = response.data.data;
            return {
                content: data.content || 'Parsed question content',
                answer: data.answer || 'Parsed answer',
                difficulty: data.difficulty || 2,
                marks: data.marks || 5,
                subjectName: data.subjectName || 'Mathematics',
                subjectCode: data.subjectCode || 'MATH101',
                moduleId: data.moduleId || 1,
                topicName: data.topicName || 'General',
                confidence: data.confidence || 0.85
            };
        }
        catch (error) {
            console.warn('⚠️ AI file parsing failed, using fallback parsing');
            return this.getFallbackParsedData();
        }
    }
    async generateQuestions(config) {
        if (!this.isAvailable) {
            return this.getFallbackGeneratedQuestions(config);
        }
        try {
            console.log('📤 Sending to AI service:', { ...config, syllabusLength: config.syllabus?.length });
            const response = await axios_1.default.post(`${this.aiServiceUrl}/ai/generate-questions`, config, {
                timeout: 30000
            });
            console.log('📥 AI service response:', response.data);
            return response.data.data || [];
        }
        catch (error) {
            console.warn('⚠️ AI question generation failed, using fallback');
            console.error('AI service error:', error);
            return this.getFallbackGeneratedQuestions(config);
        }
    }
    async generateAnswerKey(questionPaper) {
        if (!this.isAvailable) {
            return this.getFallbackAnswerKey();
        }
        try {
            const response = await axios_1.default.post(`${this.aiServiceUrl}/ai/generate-answer-key`, {
                questionPaper
            }, { timeout: 15000 });
            return response.data.data || this.getFallbackAnswerKey();
        }
        catch (error) {
            console.warn('⚠️ AI answer key generation failed, using fallback');
            return this.getFallbackAnswerKey();
        }
    }
    getFallbackQualityAnalysis(question) {
        const quality = Math.min(0.9, Math.max(0.3, 0.5 + (question.length / 1000)));
        return {
            quality,
            suggestions: [
                'Consider adding more context to the question',
                'Ensure the question is clear and unambiguous',
                'Check for proper grammar and spelling'
            ],
            estimatedMarks: this.estimateMarks(question),
            confidence: 0.6
        };
    }
    getFallbackSuggestions(question) {
        return {
            spelling: [],
            grammar: [],
            suggestions: [
                'Consider adding more context to the question',
                'The answer could be more detailed',
                'Grammar check: Review sentence structure'
            ],
            confidence: 0.6
        };
    }
    getFallbackParsedData() {
        return {
            content: "Calculate the derivative of f(x) = x² + 3x - 5",
            answer: "f'(x) = 2x + 3",
            difficulty: 2,
            marks: 5,
            subjectName: "Mathematics",
            subjectCode: "MATH101",
            moduleId: 2,
            topicName: "Calculus",
            confidence: 0.75
        };
    }
    getFallbackGeneratedQuestions(config) {
        return [
            {
                content: `Sample ${config.difficulty} difficulty question for ${config.subject}`,
                answer: 'Sample answer',
                difficulty: config.difficulty,
                marks: config.marks,
                subject: config.subject,
                topic: config.topic
            }
        ];
    }
    getFallbackAnswerKey() {
        return 'Sample answer key generated by fallback method';
    }
    estimateMarks(question) {
        const length = question.length;
        if (length < 50)
            return 1;
        if (length < 100)
            return 2;
        if (length < 200)
            return 5;
        if (length < 400)
            return 10;
        return 15;
    }
    async healthCheck() {
        try {
            await this.checkAvailability();
            return this.isAvailable;
        }
        catch (error) {
            return false;
        }
    }
}
exports.AIIntegrationService = AIIntegrationService;
exports.aiIntegrationService = new AIIntegrationService();
//# sourceMappingURL=aiIntegrationService.js.map