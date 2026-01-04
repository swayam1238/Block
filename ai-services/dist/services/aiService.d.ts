export interface AISuggestions {
    spelling: string[];
    grammar: string[];
    suggestions: string[];
    confidence: number;
}
export interface TopicValidation {
    isValid: boolean;
    confidence: number;
    suggestions: string[];
    relatedTopics: string[];
}
export interface QuestionQuality {
    score: number;
    feedback: string[];
    suggestions: string[];
    difficulty: 'easy' | 'medium' | 'hard';
}
export declare class AIService {
    private genAI;
    private model;
    private spellcheck;
    private tokenizer;
    constructor();
    checkSpellingAndGrammar(text: string): Promise<AISuggestions>;
    validateTopic(topic: string, subject: string, module?: string): Promise<TopicValidation>;
    generateQuestions(subject: string, module: string, topic: string, count: number, difficulty?: string, marks?: number): Promise<any[]>;
    analyzeQuestionQuality(question: string, answer?: string, subject?: string, topic?: string): Promise<QuestionQuality>;
    generateAnswerKey(question: string, subject?: string, topic?: string): Promise<any>;
    analyzeContent(content: string, contentType: string, subject?: string): Promise<any>;
    private generateFallbackQuestions;
    private calculateReadability;
    private extractTopics;
    getQuestionSuggestions(question: string, answer?: string): Promise<string[]>;
    parseQuestionFile(file: Express.Multer.File): Promise<any>;
}
//# sourceMappingURL=aiService.d.ts.map