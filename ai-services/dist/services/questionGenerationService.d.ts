export declare class QuestionGenerationService {
    private genAI;
    private model;
    constructor();
    generateQuestion(subject: string, topic: string, difficulty: 'easy' | 'medium' | 'hard', questionType: 'multiple_choice' | 'short_answer' | 'essay' | 'problem_solving', marks: number): Promise<{
        content: string;
        options: string[];
        correctAnswer: string;
        solution: string;
        timeEstimate: string;
        learningObjectives: string[];
    }>;
    analyzeQuestionQuality(questionContent: string, subject: string): Promise<{
        score: number;
        clarity: string;
        educationalValue: string;
        improvements: string[];
        recommendation: string;
    }>;
    suggestImprovements(questionContent: string, feedback: string): Promise<any>;
    generateAnswerKey(questionContent: string, subject: string): Promise<any>;
    private buildQuestionPrompt;
    private parseGeneratedQuestion;
    private parseQualityAnalysis;
}
export default QuestionGenerationService;
//# sourceMappingURL=questionGenerationService.d.ts.map