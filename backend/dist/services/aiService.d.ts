export interface AISuggestions {
    spellCheck: {
        original: string;
        corrected: string;
        suggestions: string[];
    };
    grammarCheck: {
        original: string;
        corrected: string;
        suggestions: string[];
    };
    topicValidation: {
        isValid: boolean;
        confidence: number;
        suggestedTopics: string[];
        subjectMatch: boolean;
        moduleMatch: boolean;
    };
    contentAnalysis: {
        readability: number;
        complexity: 'easy' | 'medium' | 'hard';
        wordCount: number;
        estimatedTime: number;
    };
}
export declare class AIService {
    private apiKey;
    private baseUrl;
    constructor();
    isAvailable(): boolean;
    checkSpellingAndGrammar(text: string): Promise<AISuggestions>;
    validateTopic(content: string, subject: string, module: string, topic: string): Promise<AISuggestions['topicValidation']>;
    generateQuestionSuggestions(topic: string, difficulty: 'easy' | 'medium' | 'hard', questionType: 'MCQ' | 'SHORT_ANSWER' | 'LONG_ANSWER'): Promise<string[]>;
    analyzeQuestionQuality(question: string): Promise<{
        quality: number;
        suggestions: string[];
        estimatedMarks: number;
    }>;
    generateAnswerKey(question: string, questionType: string): Promise<string>;
    private callOpenAI;
    private parseAIResponse;
    generateQuestions(config: {
        subject: string;
        module: string;
        topic: string;
        difficulty: string;
        questionType: string;
        count: number;
        marks: number;
    }): Promise<any[]>;
    private getFallbackSuggestions;
    private getFallbackTopicValidation;
    private getFallbackQuestionSuggestions;
    private getFallbackQualityAnalysis;
    private getFallbackAnswerKey;
    private getFallbackGeneratedQuestions;
    private parseQuestionsFromText;
}
export declare const aiService: AIService;
//# sourceMappingURL=aiService.d.ts.map