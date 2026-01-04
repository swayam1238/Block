"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.QuestionGenerationService = void 0;
const generative_ai_1 = require("@google/generative-ai");
const dotenv_1 = require("dotenv");
(0, dotenv_1.config)();
class QuestionGenerationService {
    constructor() {
        const apiKey = process.env.GEMINI_API_KEY;
        if (!apiKey) {
            throw new Error('Gemini API key not configured');
        }
        this.genAI = new generative_ai_1.GoogleGenerativeAI(apiKey);
        this.model = this.genAI.getGenerativeModel({
            model: process.env.GEMINI_MODEL || 'gemini-pro',
            generationConfig: {
                maxOutputTokens: parseInt(process.env.GEMINI_MAX_TOKENS || '2000'),
                temperature: parseFloat(process.env.GEMINI_TEMPERATURE || '0.7'),
            }
        });
    }
    async generateQuestion(subject, topic, difficulty, questionType, marks) {
        try {
            const prompt = this.buildQuestionPrompt(subject, topic, difficulty, questionType, marks);
            const result = await this.model.generateContent(prompt);
            const response = await result.response;
            const generatedContent = response.text();
            if (!generatedContent) {
                throw new Error('No content generated from Gemini');
            }
            return this.parseGeneratedQuestion(generatedContent, questionType);
        }
        catch (error) {
            console.error('Error generating question:', error);
            throw new Error(`Failed to generate question: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
    }
    async analyzeQuestionQuality(questionContent, subject) {
        try {
            const prompt = `Analyze the following ${subject} question for quality, clarity, and educational value. Provide a score from 1-10 and specific feedback.

Question: ${questionContent}

Please provide:
1. Quality Score (1-10)
2. Clarity Assessment
3. Educational Value
4. Specific Improvements
5. Overall Recommendation`;
            const result = await this.model.generateContent(prompt);
            const response = await result.response;
            const analysis = response.text();
            return this.parseQualityAnalysis(analysis || '');
        }
        catch (error) {
            console.error('Error analyzing question quality:', error);
            throw new Error(`Failed to analyze question quality: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
    }
    async suggestImprovements(questionContent, feedback) {
        try {
            const prompt = `Based on the following feedback, suggest specific improvements for this question:

Question: ${questionContent}
Feedback: ${feedback}

Please provide:
1. Specific wording improvements
2. Additional context if needed
3. Alternative approaches
4. Enhanced difficulty options
5. Related follow-up questions`;
            const result = await this.model.generateContent(prompt);
            const response = await result.response;
            const improvements = response.text();
            return improvements || 'No improvements suggested';
        }
        catch (error) {
            console.error('Error suggesting improvements:', error);
            throw new Error(`Failed to suggest improvements: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
    }
    async generateAnswerKey(questionContent, subject) {
        try {
            const prompt = `Generate a comprehensive answer key for the following ${subject} question:

Question: ${questionContent}

Please provide:
1. Step-by-step solution
2. Key concepts covered
3. Common mistakes to avoid
4. Alternative solution methods
5. Grading rubric`;
            const result = await this.model.generateContent(prompt);
            const response = await result.response;
            const answerKey = response.text();
            return answerKey || 'No answer key generated';
        }
        catch (error) {
            console.error('Error generating answer key:', error);
            throw new Error(`Failed to generate answer key: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
    }
    buildQuestionPrompt(subject, topic, difficulty, questionType, marks) {
        const difficultyDescriptions = {
            easy: 'basic concepts, straightforward application',
            medium: 'moderate complexity, requires some analysis',
            hard: 'advanced concepts, complex problem-solving required'
        };
        const questionTypeDescriptions = {
            multiple_choice: 'multiple choice question with 4 options (A, B, C, D)',
            short_answer: 'short answer question requiring brief explanation',
            essay: 'essay question requiring detailed analysis',
            problem_solving: 'problem-solving question with step-by-step solution'
        };
        return `Create a ${difficulty} ${questionTypeDescriptions[questionType]} for ${subject} on the topic of ${topic}.

Requirements:
- Difficulty: ${difficultyDescriptions[difficulty]}
- Marks: ${marks}
- Question Type: ${questionTypeDescriptions[questionType]}
- Subject: ${subject}
- Topic: ${topic}

Please provide:
1. The question content
2. If multiple choice: 4 options (A, B, C, D) with the correct answer marked
3. If problem-solving: step-by-step solution approach
4. If essay: key points to be covered
5. Estimated time to complete
6. Learning objectives addressed`;
    }
    parseGeneratedQuestion(content, questionType) {
        // This is a simplified parser - in production, you'd want more sophisticated parsing
        const lines = content.split('\n').filter(line => line.trim());
        const question = {
            content: '',
            options: [],
            correctAnswer: '',
            solution: '',
            timeEstimate: '',
            learningObjectives: []
        };
        let currentSection = '';
        for (const line of lines) {
            if (line.toLowerCase().includes('question:')) {
                currentSection = 'question';
                question.content = line.replace(/^.*?:/i, '').trim();
            }
            else if (line.toLowerCase().includes('options:') || line.toLowerCase().includes('a)') || line.toLowerCase().includes('b)')) {
                currentSection = 'options';
            }
            else if (line.toLowerCase().includes('correct answer:')) {
                currentSection = 'correctAnswer';
                question.correctAnswer = line.replace(/^.*?:/i, '').trim();
            }
            else if (line.toLowerCase().includes('solution:')) {
                currentSection = 'solution';
                question.solution = line.replace(/^.*?:/i, '').trim();
            }
            else if (line.toLowerCase().includes('time:')) {
                currentSection = 'time';
                question.timeEstimate = line.replace(/^.*?:/i, '').trim();
            }
            else if (line.toLowerCase().includes('learning objectives:')) {
                currentSection = 'objectives';
            }
            else if (currentSection === 'options' && /^[a-d]\)/i.test(line)) {
                question.options.push(line.trim());
            }
            else if (currentSection === 'solution') {
                question.solution += ' ' + line.trim();
            }
            else if (currentSection === 'objectives' && line.trim()) {
                question.learningObjectives.push(line.trim());
            }
        }
        return question;
    }
    parseQualityAnalysis(content) {
        const lines = content.split('\n').filter(line => line.trim());
        const analysis = {
            score: 0,
            clarity: '',
            educationalValue: '',
            improvements: [],
            recommendation: ''
        };
        for (const line of lines) {
            if (line.toLowerCase().includes('score:') || line.toLowerCase().includes('quality score:')) {
                const scoreMatch = line.match(/(\d+)/);
                if (scoreMatch) {
                    analysis.score = parseInt(scoreMatch[1]);
                }
            }
            else if (line.toLowerCase().includes('clarity:')) {
                analysis.clarity = line.replace(/^.*?:/i, '').trim();
            }
            else if (line.toLowerCase().includes('educational value:')) {
                analysis.educationalValue = line.replace(/^.*?:/i, '').trim();
            }
            else if (line.toLowerCase().includes('improvements:')) {
                analysis.improvements.push(line.replace(/^.*?:/i, '').trim());
            }
            else if (line.toLowerCase().includes('recommendation:')) {
                analysis.recommendation = line.replace(/^.*?:/i, '').trim();
            }
        }
        return analysis;
    }
}
exports.QuestionGenerationService = QuestionGenerationService;
exports.default = QuestionGenerationService;
//# sourceMappingURL=questionGenerationService.js.map