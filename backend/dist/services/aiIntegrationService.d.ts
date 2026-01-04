export interface AIQuestionAnalysis {
    quality: number;
    suggestions: string[];
    estimatedMarks: number;
    confidence: number;
}
export interface AISuggestions {
    spelling: string[];
    grammar: string[];
    suggestions: string[];
    confidence: number;
}
export interface ParsedQuestionData {
    content: string;
    answer: string;
    difficulty: number;
    marks: number;
    subjectName: string;
    subjectCode: string;
    moduleId: number;
    topicName: string;
    confidence: number;
}
export declare class AIIntegrationService {
    private aiServiceUrl;
    private isAvailable;
    constructor();
    private checkAvailability;
    analyzeQuestionQuality(question: string, answer?: string, subject?: string, topic?: string): Promise<AIQuestionAnalysis>;
    generateQuestionSuggestions(question: string, answer: string): Promise<AISuggestions>;
    parseFileContent(file: Express.Multer.File): Promise<ParsedQuestionData>;
    generateQuestions(config: {
        subject: string;
        module: string;
        topic: string;
        difficulty: string;
        questionType: string;
        count: number;
        marks: number;
        syllabus?: string;
    }): Promise<any[]>;
    generateAnswerKey(questionPaper: any): Promise<string>;
    private getFallbackQualityAnalysis;
    private getFallbackSuggestions;
    private getFallbackParsedData;
    private getFallbackGeneratedQuestions;
    private getFallbackAnswerKey;
    private estimateMarks;
    healthCheck(): Promise<boolean>;
}
export declare const aiIntegrationService: AIIntegrationService;
//# sourceMappingURL=aiIntegrationService.d.ts.map