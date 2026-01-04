// AI Integration Service - Connects to AI Services backend
import axios from 'axios';
import { createError } from '../middleware/errorHandler';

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

export class AIIntegrationService {
  private aiServiceUrl: string;
  private isAvailable: boolean;

  constructor() {
    this.aiServiceUrl = process.env.AI_SERVICE_URL || 'http://localhost:5002/api';
    this.isAvailable = false;
    this.checkAvailability();
  }

  // Check if AI service is available
  private async checkAvailability(): Promise<void> {
    try {
      const response = await axios.get(`${this.aiServiceUrl}/health`, { timeout: 5000 });
      this.isAvailable = response.status === 200;
      console.log(`✅ AI Service: ${this.isAvailable ? 'Available' : 'Unavailable'}`);
    } catch (error) {
      this.isAvailable = false;
      console.log('⚠️ AI Service: Not available, using fallback methods');
    }
  }

  // Analyze question quality using AI service
  async analyzeQuestionQuality(question: string, answer?: string, subject?: string, topic?: string): Promise<AIQuestionAnalysis> {
    if (!this.isAvailable) {
      return this.getFallbackQualityAnalysis(question);
    }

    try {
      const response = await axios.post(`${this.aiServiceUrl}/nlp/check-question`, {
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
    } catch (error) {
      console.warn('⚠️ AI service failed, using fallback analysis');
      return this.getFallbackQualityAnalysis(question);
    }
  }

  // Generate AI suggestions for question improvement
  async generateQuestionSuggestions(question: string, answer: string): Promise<AISuggestions> {
    if (!this.isAvailable) {
      return this.getFallbackSuggestions(question);
    }

    try {
      const response = await axios.post(`${this.aiServiceUrl}/nlp/check-question`, {
        questionText: question,
        subject: 'General',
        topic: 'General'
      }, { timeout: 10000 });

      const data = response.data.data;

      // Clean up suggestions if they contain raw JSON or Markdown
      let suggestions = data.suggestions?.content || [];
      suggestions = this.cleanAISuggestions(suggestions);

      return {
        spelling: data.spelling?.suggestions || [],
        grammar: data.grammar || [],
        suggestions: suggestions,
        confidence: data.contentAnalysis?.confidence || 0.8
      };
    } catch (error) {
      console.warn('⚠️ AI service failed, using fallback suggestions');
      return this.getFallbackSuggestions(question);
    }
  }

  // Helper to clean AI suggestions that might be raw JSON or Markdown
  private cleanAISuggestions(suggestions: any[]): string[] {
    if (!Array.isArray(suggestions)) return [];

    // Check if the array looks like split JSON or contains Markdown
    const combined = suggestions.join('\n');
    const hasMarkdown = combined.includes('```');
    const hasJsonStructure = combined.trim().startsWith('[') || combined.trim().startsWith('{');

    if (hasMarkdown || hasJsonStructure) {
      try {
        // Remove Markdown code blocks
        let cleanText = combined.replace(/```json/g, '').replace(/```/g, '').trim();

        // Find JSON array
        const jsonMatch = cleanText.match(/\[[\s\S]*\]/);
        if (jsonMatch) {
          const parsed = JSON.parse(jsonMatch[0]);
          if (Array.isArray(parsed)) {
            return parsed.map(s => typeof s === 'string' ? s : JSON.stringify(s));
          }
        }
      } catch (e) {
        console.warn('Failed to parse raw AI suggestions, falling back to regex extraction');
      }

      // Fallback: Aggressively extract strings that look like suggestions
      // This regex looks for strings in quotes that are NOT keys (followed by :)
      const extractedStrings: string[] = [];
      const stringRegex = /"([^"]+)"(?!\s*:)/g;
      let match;
      while ((match = stringRegex.exec(combined)) !== null) {
        // Filter out obvious JSON structural strings or short garbage
        const s = match[1].trim();
        if (s.length > 10 && !s.startsWith('```') && s !== 'json') {
          extractedStrings.push(s);
        }
      }

      if (extractedStrings.length > 0) {
        return extractedStrings;
      }
    }

    // Final fallback: just return the original list but filter out structural lines
    return suggestions.filter(s => {
      const trimmed = s.trim();
      return !trimmed.startsWith('```') &&
        trimmed !== '[' &&
        trimmed !== ']' &&
        trimmed !== '{' &&
        trimmed !== '}' &&
        trimmed !== 'json';
    });
  }

  // Parse file content using AI/OCR service
  async parseFileContent(file: Express.Multer.File): Promise<ParsedQuestionData> {
    if (!this.isAvailable) {
      return this.getFallbackParsedData();
    }

    try {
      const formData = new FormData();
      // Create a Blob from the buffer for Express.Multer.File
      const fileBlob = new Blob([file.buffer], { type: file.mimetype });
      formData.append('file', fileBlob, file.originalname);

      const response = await axios.post(`${this.aiServiceUrl}/ai/parse-question-file`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 30000 // 30 seconds for file processing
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
    } catch (error) {
      console.warn('⚠️ AI file parsing failed, using fallback parsing');
      return this.getFallbackParsedData();
    }
  }

  // Generate questions using AI
  async generateQuestions(config: {
    subject: string;
    module: string;
    topic: string;
    difficulty: string;
    questionType: string;
    count: number;
    marks: number;
    syllabus?: string;
  }): Promise<any[]> {
    if (!this.isAvailable) {
      return this.getFallbackGeneratedQuestions(config);
    }

    try {
      console.log('📤 Sending to AI service:', { ...config, syllabusLength: config.syllabus?.length });
      const response = await axios.post(`${this.aiServiceUrl}/ai/generate-questions`, config, {
        timeout: 30000 // Increased timeout for better prompts
      });

      console.log('📥 AI service response:', response.data);
      return response.data.data || [];
    } catch (error) {
      console.warn('⚠️ AI question generation failed, using fallback');
      console.error('AI service error:', error);
      return this.getFallbackGeneratedQuestions(config);
    }
  }

  // Generate answer key using AI
  async generateAnswerKey(questionPaper: any): Promise<string> {
    if (!this.isAvailable) {
      return this.getFallbackAnswerKey();
    }

    try {
      const response = await axios.post(`${this.aiServiceUrl}/ai/generate-answer-key`, {
        questionPaper
      }, { timeout: 15000 });

      return response.data.data || this.getFallbackAnswerKey();
    } catch (error) {
      console.warn('⚠️ AI answer key generation failed, using fallback');
      return this.getFallbackAnswerKey();
    }
  }

  // Fallback methods when AI service is not available
  private getFallbackQualityAnalysis(question: string): AIQuestionAnalysis {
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

  private getFallbackSuggestions(question: string): AISuggestions {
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

  private getFallbackParsedData(): ParsedQuestionData {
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

  private getFallbackGeneratedQuestions(config: any): any[] {
    const questions = [];
    const count = config.count || 1;

    for (let i = 1; i <= count; i++) {
      questions.push({
        content: `[AI Service Unavailable] Question ${i} about ${config.topic}:\n\nThe AI service is currently experiencing high traffic (Rate Limit Exceeded). Please try again in a few minutes.\n\nIn the meantime, you can edit this placeholder to add your own question about ${config.topic}.`,
        answer: 'Answer for question [Please replace with actual answer]',
        difficulty: config.difficulty,
        marks: config.marks,
        subject: config.subject,
        topic: config.topic,
        isFallback: true
      });
    }
    return questions;
  }

  private getFallbackAnswerKey(): string {
    return 'Sample answer key generated by fallback method';
  }

  private estimateMarks(question: string): number {
    // Simple heuristic to estimate marks based on question length and complexity
    const length = question.length;
    if (length < 50) return 1;
    if (length < 100) return 2;
    if (length < 200) return 5;
    if (length < 400) return 10;
    return 15;
  }

  // Health check for AI service
  async healthCheck(): Promise<boolean> {
    try {
      await this.checkAvailability();
      return this.isAvailable;
    } catch (error) {
      return false;
    }
  }
}

// Create singleton instance
export const aiIntegrationService = new AIIntegrationService();
