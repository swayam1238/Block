"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AIService = void 0;
const generative_ai_1 = require("@google/generative-ai");
const natural_1 = __importDefault(require("natural"));
const compromise_1 = __importDefault(require("compromise"));
const errorHandler_1 = require("../middleware/errorHandler");
class AIService {
    constructor() {
        this.genAI = null;
        this.model = null;
        // Initialize Gemini if API key is available
        console.log('🔧 Initializing AI Service...');
        console.log('Environment variables check:');
        console.log('GEMINI_API_KEY:', process.env.GEMINI_API_KEY ? '***configured***' : 'NOT SET');
        console.log('GEMINI_MODEL:', process.env.GEMINI_MODEL || 'not set');
        console.log('GEMINI_MAX_TOKENS:', process.env.GEMINI_MAX_TOKENS || 'not set');
        console.log('GEMINI_TEMPERATURE:', process.env.GEMINI_TEMPERATURE || 'not set');
        if (process.env.GEMINI_API_KEY) {
            this.genAI = new generative_ai_1.GoogleGenerativeAI(process.env.GEMINI_API_KEY);
            this.model = this.genAI.getGenerativeModel({
                model: process.env.GEMINI_MODEL || 'gemini-2.0-flash',
                generationConfig: {
                    maxOutputTokens: parseInt(process.env.GEMINI_MAX_TOKENS || '2000'),
                    temperature: parseFloat(process.env.GEMINI_TEMPERATURE || '0.7'),
                }
            });
            console.log('✅ AI Service initialized with Gemini API');
        }
        else {
            console.log('⚠️ No Gemini API key found, AI features will use fallback');
        }
        // Initialize natural language processing
        this.spellcheck = new natural_1.default.Spellcheck([]);
        this.tokenizer = new natural_1.default.WordTokenizer();
    }
    // Spell and grammar check using multiple approaches
    async checkSpellingAndGrammar(text) {
        try {
            const suggestions = {
                spelling: [],
                grammar: [],
                suggestions: [],
                confidence: 0.8
            };
            // Basic spell check using natural
            const words = this.tokenizer.tokenize(text);
            if (words) {
                for (const word of words) {
                    if (word.length > 2 && !this.spellcheck.isCorrect(word)) {
                        const corrections = this.spellcheck.getCorrections(word, 1);
                        if (corrections.length > 0) {
                            suggestions.spelling.push(`${word} → ${corrections[0]}`);
                        }
                    }
                }
            }
            // Grammar check using compromise
            const doc = (0, compromise_1.default)(text);
            const sentences = doc.sentences().out('array');
            // Basic grammar rules
            sentences.forEach((sentence, index) => {
                if (sentence.length > 0) {
                    // Check for sentence capitalization
                    if (sentence[0] !== sentence[0].toUpperCase()) {
                        suggestions.grammar.push(`Sentence ${index + 1}: Should start with capital letter`);
                    }
                    // Check for ending punctuation
                    if (!/[.!?]$/.test(sentence)) {
                        suggestions.grammar.push(`Sentence ${index + 1}: Missing ending punctuation`);
                    }
                }
            });
            // Use Gemini for advanced analysis if available
            if (this.model) {
                try {
                    const prompt = `You are an expert English teacher. Analyze the text for spelling and grammar errors. Provide specific corrections and suggestions.

Text to analyze: "${text}"

Please provide:
1. Spelling corrections
2. Grammar improvements
3. Overall suggestions for better writing`;
                    const result = await this.model.generateContent(prompt);
                    const response = await result.response;
                    const aiSuggestions = response.text();
                    if (aiSuggestions) {
                        suggestions.suggestions.push(aiSuggestions);
                        suggestions.confidence = 0.95;
                    }
                }
                catch (error) {
                    console.warn('Gemini API call failed, using local analysis only');
                }
            }
            return suggestions;
        }
        catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Unknown error';
            throw (0, errorHandler_1.createError)(`Failed to check spelling and grammar: ${errorMessage}`, 500);
        }
    }
    // Topic validation
    async validateTopic(topic, subject, module) {
        try {
            const validation = {
                isValid: true,
                confidence: 0.7,
                suggestions: [],
                relatedTopics: []
            };
            // Basic topic validation using NLP
            const doc = (0, compromise_1.default)(topic);
            const nouns = doc.nouns().out('array');
            const adjectives = doc.adjectives().out('array');
            if (nouns.length === 0) {
                validation.isValid = false;
                validation.suggestions.push('Topic should contain at least one noun');
            }
            // Use Gemini for advanced validation if available
            if (this.model) {
                try {
                    const prompt = `You are an expert in ${subject}. Validate if the given topic is relevant and appropriate for this subject.

Topic: "${topic}"
Subject: ${subject}
${module ? `Module: ${module}` : ''}

Please provide:
1. Is this topic valid for the subject?
2. Specific suggestions for improvement
3. Related topics that might be more appropriate
4. Confidence level in your assessment`;
                    const result = await this.model.generateContent(prompt);
                    const response = await result.response;
                    const aiValidation = response.text();
                    if (aiValidation) {
                        validation.suggestions.push(aiValidation);
                        validation.confidence = 0.9;
                    }
                }
                catch (error) {
                    console.warn('Gemini API call failed, using local validation only');
                }
            }
            return validation;
        }
        catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Unknown error';
            throw (0, errorHandler_1.createError)(`Failed to validate topic: ${errorMessage}`, 500);
        }
    }
    // Question generation
    async generateQuestions(subject, module, topic, count, difficulty, marks) {
        try {
            if (this.model) {
                const prompt = `You are an expert ${subject} teacher. Generate ${count} questions for the topic "${topic}"${module ? ` in module "${module}"` : ''}.

Requirements:
- Number of questions: ${count}
- Difficulty: ${difficulty || 'medium'}
- Marks per question: ${marks || '5'}
- Topic: ${topic}
- Subject: ${subject}

Please format your response as a JSON array with the following structure:
[
  {
    "question": "The question text",
    "answer": "The correct answer",
    "explanation": "Step-by-step explanation",
    "difficulty": "${difficulty || 'medium'}",
    "marks": ${marks || 5}
  }
]`;
                const result = await this.model.generateContent(prompt);
                const response = await result.response;
                const content = response.text();
                if (content) {
                    try {
                        const questions = JSON.parse(content);
                        return Array.isArray(questions) ? questions : [questions];
                    }
                    catch {
                        return [{ question: content, answer: 'Generated by AI', explanation: 'Please review and format manually' }];
                    }
                }
            }
            // Fallback: generate basic questions
            return this.generateFallbackQuestions(subject, topic, count, difficulty, marks);
        }
        catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Unknown error';
            throw (0, errorHandler_1.createError)(`Failed to generate questions: ${errorMessage}`, 500);
        }
    }
    // Question quality analysis
    async analyzeQuestionQuality(question, answer, subject, topic) {
        try {
            const quality = {
                score: 0.7,
                feedback: [],
                suggestions: [],
                difficulty: 'medium'
            };
            // Basic quality checks
            if (question.length < 10) {
                quality.feedback.push('Question is too short');
                quality.score -= 0.2;
            }
            if (question.length > 200) {
                quality.feedback.push('Question is too long');
                quality.score -= 0.1;
            }
            if (question.includes('?')) {
                quality.feedback.push('Question format is good');
                quality.score += 0.1;
            }
            // Use Gemini for advanced analysis if available
            if (this.model) {
                try {
                    const prompt = `You are an expert ${subject || 'education'} evaluator. Analyze the quality of this question and provide feedback.

Question: "${question}"
${answer ? `Answer: "${answer}"` : ''}
${topic ? `Topic: ${topic}` : ''}

Please provide:
1. Quality score (1-10)
2. Specific feedback points
3. Suggestions for improvement
4. Difficulty assessment (easy/medium/hard)
5. Overall recommendation`;
                    const result = await this.model.generateContent(prompt);
                    const response = await result.response;
                    const aiAnalysis = response.text();
                    if (aiAnalysis) {
                        quality.suggestions.push(aiAnalysis);
                        quality.score = Math.min(1.0, quality.score + 0.2);
                    }
                }
                catch (error) {
                    console.warn('Gemini API call failed, using local analysis only');
                }
            }
            // Normalize score
            quality.score = Math.max(0, Math.min(1, quality.score));
            // Determine difficulty based on score
            if (quality.score >= 0.8)
                quality.difficulty = 'easy';
            else if (quality.score >= 0.6)
                quality.difficulty = 'medium';
            else
                quality.difficulty = 'hard';
            return quality;
        }
        catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Unknown error';
            throw (0, errorHandler_1.createError)(`Failed to analyze question quality: ${errorMessage}`, 500);
        }
    }
    // Answer key generation
    async generateAnswerKey(question, subject, topic) {
        try {
            if (this.model) {
                const prompt = `You are an expert ${subject || 'teacher'}. Generate a comprehensive answer key for the given question.

Question: "${question}"
${topic ? `Topic: ${topic}` : ''}

Please provide:
1. Step-by-step solution
2. Key concepts covered
3. Common mistakes to avoid
4. Alternative solution methods
5. Grading rubric`;
                const result = await this.model.generateContent(prompt);
                const response = await result.response;
                const content = response.text();
                if (content) {
                    return { answer: content, generated: true };
                }
            }
            // Fallback answer
            return {
                answer: 'Answer key generation requires AI service. Please provide manually.',
                generated: false
            };
        }
        catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Unknown error';
            throw (0, errorHandler_1.createError)(`Failed to generate answer key: ${errorMessage}`, 500);
        }
    }
    // Content analysis
    async analyzeContent(content, contentType, subject) {
        try {
            const analysis = {
                contentType,
                subject,
                wordCount: content.split(' ').length,
                characterCount: content.length,
                readability: this.calculateReadability(content),
                topics: this.extractTopics(content),
                suggestions: []
            };
            // Use Gemini for advanced content analysis if available
            if (this.model) {
                try {
                    const prompt = `You are an expert content analyst. Analyze this ${contentType} content and provide insights.

Content: "${content.substring(0, 500)}..."
Content Type: ${contentType}
${subject ? `Subject: ${subject}` : ''}

Please provide:
1. Content quality assessment
2. Key themes and topics
3. Suggestions for improvement
4. Educational value assessment
5. Target audience recommendations`;
                    const result = await this.model.generateContent(prompt);
                    const response = await result.response;
                    const aiAnalysis = response.text();
                    if (aiAnalysis) {
                        analysis.suggestions.push(aiAnalysis);
                    }
                }
                catch (error) {
                    console.warn('Gemini API call failed, using local analysis only');
                }
            }
            return analysis;
        }
        catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Unknown error';
            throw (0, errorHandler_1.createError)(`Failed to analyze content: ${errorMessage}`, 500);
        }
    }
    // Private helper methods
    generateFallbackQuestions(subject, topic, count, difficulty, marks) {
        const questions = [];
        for (let i = 1; i <= count; i++) {
            questions.push({
                question: `Sample question ${i} about ${topic} in ${subject}`,
                answer: `Sample answer ${i}`,
                explanation: `This is a placeholder question. Please replace with actual content.`,
                difficulty: difficulty || 'medium',
                marks: marks || 5
            });
        }
        return questions;
    }
    calculateReadability(text) {
        const words = text.split(' ').length;
        const sentences = text.split(/[.!?]+/).length;
        const syllables = text.toLowerCase().replace(/[^a-z]/g, '').split('').filter(char => 'aeiou'.includes(char)).length;
        if (words === 0 || sentences === 0)
            return 0;
        // Flesch Reading Ease formula
        return 206.835 - (1.015 * (words / sentences)) - (84.6 * (syllables / words));
    }
    extractTopics(text) {
        const doc = (0, compromise_1.default)(text);
        const nouns = doc.nouns().out('array');
        const uniqueNouns = [...new Set(nouns)];
        return uniqueNouns.slice(0, 5).filter((noun) => typeof noun === 'string'); // Return top 5 unique nouns as topics
    }
    // Get AI suggestions for question improvement
    async getQuestionSuggestions(question, answer) {
        if (this.model && question) {
            try {
                const prompt = `Analyze this question and provide improvement suggestions:
        
Question: "${question}"
${answer ? `Answer: "${answer}"` : ''}

Please provide 3-5 specific suggestions to improve this question. Focus on:
1. Clarity and wording
2. Completeness of information
3. Educational value
4. Grammar and structure

Return suggestions as a JSON array of strings.`;
                const result = await this.model.generateContent(prompt);
                const response = await result.response;
                const content = response.text();
                try {
                    const suggestions = JSON.parse(content);
                    return Array.isArray(suggestions) ? suggestions : [suggestions];
                }
                catch {
                    // If JSON parsing fails, extract suggestions from text
                    const lines = content.split('\n').filter((line) => line.trim());
                    return lines.slice(0, 5); // Return first 5 lines as suggestions
                }
            }
            catch (error) {
                console.warn('AI suggestions failed, using fallback:', error);
            }
        }
        // Fallback suggestions
        return [
            'Consider adding more context to the question',
            'The answer could be more detailed',
            'Grammar check: Review sentence structure',
            'Ensure the question tests the intended learning objective',
            'Consider adding examples or diagrams if helpful'
        ];
    }
    // Parse question file using AI/OCR
    async parseQuestionFile(file) {
        try {
            const fileType = file.mimetype;
            let extractedText = '';
            // Handle different file types
            if (fileType.startsWith('text/')) {
                extractedText = file.buffer.toString('utf-8');
            }
            else if (fileType === 'application/pdf') {
                // For PDF files, we would need a PDF parser library
                // For now, return mock data
                extractedText = 'PDF content would be extracted here';
            }
            else if (fileType.startsWith('image/')) {
                // For image files, we would need OCR
                // For now, return mock data
                extractedText = 'Image content would be extracted via OCR here';
            }
            // Use AI to parse the extracted text
            if (this.model && extractedText) {
                try {
                    const prompt = `Parse this question content and extract the following information in JSON format:
          
Content: "${extractedText}"

Extract and return:
{
  "content": "The main question text",
  "answer": "The answer to the question",
  "difficulty": 1-3 (1=easy, 2=medium, 3=hard),
  "marks": "Estimated marks (1-20)",
  "subjectName": "Subject name (e.g., Mathematics, Physics)",
  "subjectCode": "Subject code (e.g., MATH101, PHY201)",
  "moduleId": "Module number (1-10)",
  "topicName": "Topic name (e.g., Calculus, Algebra)",
  "confidence": "Confidence score (0-1)"
}`;
                    const result = await this.model.generateContent(prompt);
                    const response = await result.response;
                    const content = response.text();
                    try {
                        return JSON.parse(content);
                    }
                    catch {
                        // If JSON parsing fails, return structured data
                        return {
                            content: extractedText,
                            answer: 'Answer not found',
                            difficulty: 2,
                            marks: 5,
                            subjectName: 'General',
                            subjectCode: 'GEN101',
                            moduleId: 1,
                            topicName: 'General Topic',
                            confidence: 0.5
                        };
                    }
                }
                catch (error) {
                    console.warn('AI parsing failed, using fallback:', error);
                }
            }
            // Fallback parsing
            return {
                content: extractedText,
                answer: 'Answer not found',
                difficulty: 2,
                marks: 5,
                subjectName: 'General',
                subjectCode: 'GEN101',
                moduleId: 1,
                topicName: 'General Topic',
                confidence: 0.3
            };
        }
        catch (error) {
            console.error('File parsing error:', error);
            throw new Error('Failed to parse question file');
        }
    }
}
exports.AIService = AIService;
//# sourceMappingURL=aiService.js.map