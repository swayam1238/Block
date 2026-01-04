"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.aiService = exports.AIService = void 0;
class AIService {
    constructor() {
        this.apiKey = process.env.OPENAI_API_KEY || '';
        this.baseUrl = process.env.OPENAI_API_URL || 'https://api.openai.com/v1';
    }
    isAvailable() {
        return !!this.apiKey;
    }
    async checkSpellingAndGrammar(text) {
        try {
            if (!this.isAvailable()) {
                return this.getFallbackSuggestions(text);
            }
            const prompt = `
        Please analyze the following text and provide:
        1. Spell check corrections
        2. Grammar improvements
        3. Content analysis (readability, complexity, word count)
        
        Text: "${text}"
        
        Respond in JSON format with the structure:
        {
          "spellCheck": {"original": "", "corrected": "", "suggestions": []},
          "grammarCheck": {"original": "", "corrected": "", "suggestions": []},
          "contentAnalysis": {"readability": 0-100, "complexity": "easy|medium|hard", "wordCount": 0, "estimatedTime": 0}
        }
      `;
            const response = await this.callOpenAI(prompt);
            return this.parseAIResponse(response);
        }
        catch (error) {
            console.warn('⚠️ AI service failed, using fallback');
            return this.getFallbackSuggestions(text);
        }
    }
    async validateTopic(content, subject, module, topic) {
        try {
            if (!this.isAvailable()) {
                return this.getFallbackTopicValidation(content, subject, module, topic);
            }
            const prompt = `
        Analyze if the following content is relevant to the specified subject, module, and topic:
        
        Content: "${content}"
        Subject: ${subject}
        Module: ${module}
        Topic: ${topic}
        
        Respond in JSON format:
        {
          "isValid": true/false,
          "confidence": 0-100,
          "suggestedTopics": [],
          "subjectMatch": true/false,
          "moduleMatch": true/false
        }
      `;
            const response = await this.callOpenAI(prompt);
            const parsed = this.parseAIResponse(response);
            return parsed.topicValidation;
        }
        catch (error) {
            console.warn('⚠️ AI service failed, using fallback');
            return this.getFallbackTopicValidation(content, subject, module, topic);
        }
    }
    async generateQuestionSuggestions(topic, difficulty, questionType) {
        try {
            if (!this.isAvailable()) {
                return this.getFallbackQuestionSuggestions(topic, difficulty, questionType);
            }
            const prompt = `
        Generate 3 ${difficulty} ${questionType} questions about "${topic}".
        Make them educational and relevant.
        Return only the questions, one per line.
      `;
            const response = await this.callOpenAI(prompt);
            return response.split('\n').filter(q => q.trim().length > 0);
        }
        catch (error) {
            console.warn('⚠️ AI service failed, using fallback');
            return this.getFallbackQuestionSuggestions(topic, difficulty, questionType);
        }
    }
    async analyzeQuestionQuality(question) {
        try {
            if (!this.isAvailable()) {
                return this.getFallbackQualityAnalysis(question);
            }
            const prompt = `
        Analyze the quality of this question and provide:
        1. Quality score (0-100)
        2. Improvement suggestions
        3. Estimated marks (1-10)
        
        Question: "${question}"
        
        Respond in JSON format:
        {
          "quality": 0-100,
          "suggestions": [],
          "estimatedMarks": 1-10
        }
      `;
            const response = await this.callOpenAI(prompt);
            return this.parseAIResponse(response);
        }
        catch (error) {
            console.warn('⚠️ AI service failed, using fallback');
            return this.getFallbackQualityAnalysis(question);
        }
    }
    async generateAnswerKey(question, questionType) {
        try {
            if (!this.isAvailable()) {
                return this.getFallbackAnswerKey(question, questionType);
            }
            const prompt = `
        Generate a comprehensive answer key for this ${questionType} question:
        
        Question: "${question}"
        
        Provide a detailed, accurate answer that would be worth full marks.
      `;
            const response = await this.callOpenAI(prompt);
            return response.trim();
        }
        catch (error) {
            console.warn('⚠️ AI service failed, using fallback');
            return this.getFallbackAnswerKey(question, questionType);
        }
    }
    async callOpenAI(prompt) {
        try {
            const response = await fetch(`${this.baseUrl}/chat/completions`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${this.apiKey}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    model: 'gpt-4',
                    messages: [
                        {
                            role: 'system',
                            content: 'You are an educational content analyzer and question generator. Provide accurate, helpful responses in the requested format.'
                        },
                        {
                            role: 'user',
                            content: prompt
                        }
                    ],
                    max_tokens: 1000,
                    temperature: 0.3
                })
            });
            if (!response.ok) {
                throw new Error(`OpenAI API error: ${response.status}`);
            }
            const data = await response.json();
            return data.choices?.[0]?.message?.content || '';
        }
        catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Unknown error';
            throw new Error(`Failed to call OpenAI API: ${errorMessage}`);
        }
    }
    parseAIResponse(response) {
        try {
            const jsonMatch = response.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
                return JSON.parse(jsonMatch[0]);
            }
            throw new Error('No JSON found in response');
        }
        catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Unknown error';
            throw new Error(`Failed to parse AI response: ${errorMessage}`);
        }
    }
    async generateQuestions(config) {
        try {
            if (!this.isAvailable()) {
                return this.getFallbackGeneratedQuestions(config);
            }
            const prompt = `
        Generate ${config.count} ${config.difficulty} difficulty questions for a ${config.subject} question paper.
        
        Subject: ${config.subject}
        Module: ${config.module}
        Topic: ${config.topic}
        Difficulty: ${config.difficulty}
        Question Type: ${config.questionType}
        Marks per question: ${config.marks}
        
        For each question, provide:
        1. Question content
        2. Answer
        3. Brief explanation
        4. Estimated time to solve
        
        Format as JSON array with objects containing: content, answer, explanation, timeEstimate
      `;
            const response = await fetch(`${this.baseUrl}/chat/completions`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${this.apiKey}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    model: 'gpt-3.5-turbo',
                    messages: [{ role: 'user', content: prompt }],
                    max_tokens: 2000,
                    temperature: 0.7,
                }),
            });
            if (!response.ok) {
                throw new Error(`OpenAI API error: ${response.statusText}`);
            }
            const data = await response.json();
            const content = data.choices?.[0]?.message?.content;
            try {
                const questions = JSON.parse(content);
                return Array.isArray(questions) ? questions : this.getFallbackGeneratedQuestions(config);
            }
            catch (parseError) {
                return this.parseQuestionsFromText(content, config);
            }
        }
        catch (error) {
            console.error('Error generating questions:', error);
            return this.getFallbackGeneratedQuestions(config);
        }
    }
    getFallbackSuggestions(text) {
        return {
            spellCheck: {
                original: text,
                corrected: text,
                suggestions: []
            },
            grammarCheck: {
                original: text,
                corrected: text,
                suggestions: []
            },
            topicValidation: {
                isValid: true,
                confidence: 80,
                suggestedTopics: [],
                subjectMatch: true,
                moduleMatch: true
            },
            contentAnalysis: {
                readability: 70,
                complexity: 'medium',
                wordCount: text.split(' ').length,
                estimatedTime: Math.ceil(text.split(' ').length / 20)
            }
        };
    }
    getFallbackTopicValidation(content, subject, module, topic) {
        return {
            isValid: true,
            confidence: 75,
            suggestedTopics: [topic],
            subjectMatch: true,
            moduleMatch: true
        };
    }
    getFallbackQuestionSuggestions(topic, difficulty, questionType) {
        return [
            `What are the key concepts of ${topic}?`,
            `Explain the importance of ${topic} in modern education.`,
            `How does ${topic} relate to other subjects?`
        ];
    }
    getFallbackQualityAnalysis(question) {
        return {
            quality: 75,
            suggestions: ['Consider adding more context', 'Make the question more specific'],
            estimatedMarks: 5
        };
    }
    getFallbackAnswerKey(question, questionType) {
        return `This is a sample answer for the ${questionType} question: "${question}". Please provide a comprehensive answer based on the subject matter and difficulty level.`;
    }
    getFallbackGeneratedQuestions(config) {
        const questions = [];
        for (let i = 1; i <= config.count; i++) {
            questions.push({
                content: `Sample ${config.difficulty} question ${i} for ${config.subject}: What are the key concepts of ${config.topic}?`,
                answer: `This is a sample answer for question ${i}. Please provide a comprehensive answer based on ${config.subject} concepts.`,
                explanation: `This question tests understanding of ${config.topic} in ${config.subject}.`,
                timeEstimate: Math.ceil(config.marks * 2),
                suggestions: [`Consider adding more context about ${config.topic}`, 'Make the question more specific']
            });
        }
        return questions;
    }
    parseQuestionsFromText(content, config) {
        const lines = content.split('\n').filter(line => line.trim());
        const questions = [];
        for (let i = 0; i < Math.min(config.count, lines.length); i++) {
            questions.push({
                content: lines[i] || `Sample question ${i + 1} for ${config.subject}`,
                answer: `Sample answer for question ${i + 1}`,
                explanation: `Explanation for question ${i + 1}`,
                timeEstimate: Math.ceil(config.marks * 2),
                suggestions: []
            });
        }
        return questions;
    }
}
exports.AIService = AIService;
exports.aiService = new AIService();
//# sourceMappingURL=aiService.js.map