// Question Submission Service - Handles complete question submission flow
import { blockchainService } from './blockchainService';
import { ipfsService } from './ipfsService';

export interface QuestionSubmissionData {
  content: string;
  answer: string;
  questionType: number;
  difficulty: number;
  marks: number;
  subjectName: string;
  subjectCode: string;
  moduleId: number;
  topicName: string;
}

export interface QuestionSubmissionResult {
  success: boolean;
  transactionHash?: string;
  ipfsHash?: string;
  questionId?: number;
  error?: string;
}

export class QuestionSubmissionService {
  // Complete question submission flow: Frontend -> Backend -> IPFS -> Blockchain
  async submitQuestion(questionData: QuestionSubmissionData): Promise<QuestionSubmissionResult> {
    try {
      console.log('🚀 Starting complete question submission flow...');

      // Step 1: Upload question data to IPFS via backend
      console.log('📁 Step 1: Uploading question to IPFS...');
      const ipfsResult = await ipfsService.uploadQuestion({
        content: questionData.content,
        type: questionData.questionType.toString(),
        difficulty: questionData.difficulty.toString(),
        marks: questionData.marks,
        subject: questionData.subjectName,
        module: `Module ${questionData.moduleId}`,
        topic: questionData.topicName,
        contributor: 'current_user', // Will be replaced with actual user
        timestamp: new Date().toISOString()
      });

      console.log('✅ IPFS upload successful:', ipfsResult.hash);

      // Step 2: Submit question to blockchain with IPFS hash
      console.log('⛓️ Step 2: Submitting question to blockchain...');
      const blockchainResult = await blockchainService.submitQuestion({
        content: questionData.content,
        answer: questionData.answer,
        questionType: questionData.questionType,
        difficulty: questionData.difficulty,
        marks: questionData.marks,
        subjectName: questionData.subjectName,
        subjectCode: questionData.subjectCode,
        moduleId: questionData.moduleId,
        topicName: questionData.topicName,
        ipfsHash: ipfsResult.hash
      });

      console.log('✅ Blockchain submission successful:', blockchainResult.transactionHash);

      return {
        success: true,
        transactionHash: blockchainResult.transactionHash,
        ipfsHash: ipfsResult.hash,
        questionId: 1 // Will be extracted from blockchain result
      };

    } catch (error) {
      console.error('❌ Question submission failed:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      };
    }
  }

  // AI-powered question submission with suggestions
  async submitQuestionWithAI(questionData: QuestionSubmissionData): Promise<QuestionSubmissionResult> {
    try {
      console.log('🤖 Starting AI-powered question submission...');

      // Step 1: Get AI suggestions
      console.log('🧠 Step 1: Getting AI suggestions...');
      const aiSuggestions = await this.getAISuggestions(questionData.content, questionData.answer);
      
      if (aiSuggestions.suggestions.length > 0) {
        console.log('💡 AI suggestions found:', aiSuggestions.suggestions);
        // For now, we'll proceed with original content
        // In a real implementation, you'd show suggestions to user first
      }

      // Step 2: Submit with AI-enhanced content
      return await this.submitQuestion(questionData);

    } catch (error) {
      console.error('❌ AI-powered submission failed:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'AI submission failed'
      };
    }
  }

  // Get AI suggestions for question improvement
  private async getAISuggestions(content: string, answer: string): Promise<{suggestions: string[]}> {
    try {
      const aiServiceUrl = process.env.REACT_APP_AI_SERVICES_API_URL || 'http://localhost:5002/api';
      const response = await fetch(`${aiServiceUrl}/ai/suggestions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token') || ''}`,
        },
        body: JSON.stringify({ question: content, answer })
      });

      if (!response.ok) {
        throw new Error(`AI service error: ${response.statusText}`);
      }

      const result = await response.json();
      return { suggestions: result.data.suggestions || [] };

    } catch (error) {
      console.warn('⚠️ AI suggestions failed, using fallback:', error);
      return {
        suggestions: [
          'Consider adding more context to the question',
          'The answer could be more detailed',
          'Grammar check: Review sentence structure'
        ]
      };
    }
  }

  // Parse file content using AI
  async parseFileContent(file: File): Promise<QuestionSubmissionData | null> {
    try {
      console.log('📄 Parsing file content with AI...');
      
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch('/api/ai/parse-file', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token') || ''}`,
        },
        body: formData
      });

      if (!response.ok) {
        throw new Error(`File parsing error: ${response.statusText}`);
      }

      const result = await response.json();
      const parsedData = result.data.parsedData;

      return {
        content: parsedData.content,
        answer: parsedData.answer,
        questionType: 0, // Default question type
        difficulty: parsedData.difficulty,
        marks: parsedData.marks,
        subjectName: parsedData.subjectName,
        subjectCode: parsedData.subjectCode,
        moduleId: parsedData.moduleId,
        topicName: parsedData.topicName
      };

    } catch (error) {
      console.error('❌ File parsing failed:', error);
      return null;
    }
  }
}

// Create singleton instance
export const questionSubmissionService = new QuestionSubmissionService();
