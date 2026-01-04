// Admin Service for admin-related API calls

export interface Question {
  id: number;
  content: string;
  answer: string;
  questionType: number;
  difficulty: number;
  marks: number;
  subjectId: number;
  moduleId: number;
  topicId: number;
  contributor: string;
  status: number;
  ipfsHash: string;
  aiSuggestions: string;
  createdAt: number;
  updatedAt: number;
}

export interface ErrorReport {
  id: number;
  questionPaperId: number;
  questionId: number;
  description: string;
  severity: number;
  reporter: string;
  status: number;
  createdAt: number;
  updatedAt: number;
}

export interface QuestionPaper {
  id: number;
  title: string;
  subjectId: number;
  totalMarks: number;
  duration: number;
  questionIds: number[];
  answerKeyIpfsHash: string;
  releaseDate: number;
  isReleased: boolean;
  assignedColleges: string[];
  ipfsHash: string;
  createdBy: string;
  createdAt: number;
  updatedAt: number;
}

export interface SystemStats {
  totalQuestions: number;
  pendingQuestions: number;
  approvedQuestions: number;
  totalPapers: number;
  errorReports: number;
}

class AdminService {
  private baseUrl = process.env.REACT_APP_API_URL || 'http://localhost:5000';

  private async makeRequest(endpoint: string, options: RequestInit = {}) {
    const token = localStorage.getItem('blockchain_auth_token');

    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
        ...options.headers,
      },
    });

    if (!response.ok) {
      // Try to get error message from response
      let errorMessage = `${response.status} ${response.statusText}`;
      try {
        const errorData = await response.json();
        if (errorData.message) {
          errorMessage = errorData.message;
        } else if (errorData.error) {
          errorMessage = errorData.error;
        }
      } catch (e) {
        // If response is not JSON, use default message
      }
      throw new Error(`API request failed: ${errorMessage}`);
    }

    return response.json();
  }

  // Dashboard Statistics
  async getSystemStats(): Promise<SystemStats> {
    const data = await this.makeRequest('/api/admin/stats');
    return data.data;
  }

  // Question Management
  async getPendingQuestions(): Promise<Question[]> {
    const data = await this.makeRequest('/api/questions/status/pending');
    return data.data?.questions || [];
  }

  async getApprovedQuestions(subjectId?: number): Promise<Question[]> {
    const endpoint = subjectId
      ? `/api/questions/status/approved?subjectId=${subjectId}`
      : '/api/questions/status/approved';
    const data = await this.makeRequest(endpoint);
    return data.data?.questions || [];
  }

  async getRejectedQuestions(): Promise<Question[]> {
    const data = await this.makeRequest('/api/questions/status/rejected');
    return data.data?.questions || [];
  }

  async approveQuestion(questionId: number): Promise<{ transactionHash: string }> {
    const data = await this.makeRequest(`/api/questions/${questionId}/approve`, {
      method: 'PATCH',
    });
    return data.data;
  }

  async rejectQuestion(questionId: number, reason: string): Promise<{ transactionHash: string }> {
    const data = await this.makeRequest(`/api/questions/${questionId}/reject`, {
      method: 'PATCH',
      body: JSON.stringify({ reason }),
    });
    return data.data;
  }

  // Question Paper Management
  async getQuestionPapers(): Promise<QuestionPaper[]> {
    const data = await this.makeRequest('/api/papers');
    return data.data?.papers || [];
  }

  async createQuestionPaper(paperData: {
    title: string;
    subjectId: number;
    totalMarks: number;
    duration: number;
    questionIds: number[];
    answerKeyIpfsHash?: string;
    releaseDate: string;
    assignedColleges?: string[];
    metadata?: any;
  }): Promise<{ transactionHash: string; ipfsHash: string }> {
    const data = await this.makeRequest('/api/papers', {
      method: 'POST',
      body: JSON.stringify(paperData),
    });
    return data.data;
  }

  // Helper function to extract clean question text from JSON or structured format
  private extractCleanQuestionText(question: any): string {
    // First check if question itself has the structure
    if (question && typeof question === 'object' && question.question && typeof question.question === 'string') {
      // Check if question.question is a JSON string
      let questionText = question.question;
      try {
        const trimmed = questionText.trim();
        if (trimmed.startsWith('[') || trimmed.startsWith('{')) {
          const parsed = JSON.parse(trimmed);
          if (parsed && typeof parsed === 'object') {
            if (Array.isArray(parsed) && parsed.length > 0) {
              questionText = parsed[0].question || '';
              if (parsed[0].subquestions) {
                const subquestionsText = parsed[0].subquestions.map((sq: any) => {
                  return `${sq.label || ''}) ${sq.text || sq.question || ''}`;
                }).join('\n');
                questionText = questionText ? `${questionText}\n${subquestionsText}` : subquestionsText;
              }
            } else if (parsed.question) {
              questionText = parsed.question;
              if (parsed.subquestions) {
                const subquestionsText = parsed.subquestions.map((sq: any) => {
                  return `${sq.label || ''}) ${sq.text || sq.question || ''}`;
                }).join('\n');
                questionText = questionText ? `${questionText}\n${subquestionsText}` : subquestionsText;
              }
            }
          }
        }
      } catch (e) {
        // Not JSON, use as-is
      }

      // If question object has subquestions directly, append them
      if (question.subquestions && Array.isArray(question.subquestions) && question.subquestions.length > 0) {
        const subquestionsText = question.subquestions.map((sq: any) => {
          return `${sq.label || ''}) ${sq.text || sq.question || ''}`;
        }).join('\n');
        questionText = questionText ? `${questionText}\n${subquestionsText}` : subquestionsText;
      }

      return questionText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    }

    // Fallback to content field
    let content = question.content || question.question || '';

    // If content is a JSON string, parse it
    if (typeof content === 'string') {
      try {
        // Remove markdown code blocks first
        let cleanContent = content.trim();
        cleanContent = cleanContent.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();

        // Check if it's a JSON string (starts with [ or {)
        if (cleanContent.startsWith('[') || cleanContent.startsWith('{')) {
          const parsed = JSON.parse(cleanContent);

          // If it's an array, get first item
          if (Array.isArray(parsed) && parsed.length > 0) {
            const q = parsed[0];
            if (q.question) {
              content = q.question;
              // Add subquestions if they exist
              if (q.subquestions && Array.isArray(q.subquestions) && q.subquestions.length > 0) {
                const subquestionsText = q.subquestions.map((sq: any) => {
                  const label = sq.label || '';
                  const text = sq.text || sq.question || '';
                  return `${label}) ${text}`;
                }).join('\n');
                content = content ? `${content}\n${subquestionsText}` : subquestionsText;
              }
            } else if (q.text) {
              content = q.text;
            }
          } else if (parsed && typeof parsed === 'object' && parsed.question) {
            // It's a single object
            content = parsed.question;
            if (parsed.subquestions && Array.isArray(parsed.subquestions) && parsed.subquestions.length > 0) {
              const subquestionsText = parsed.subquestions.map((sq: any) => {
                const label = sq.label || '';
                const text = sq.text || sq.question || '';
                return `${label}) ${text}`;
              }).join('\n');
              content = content ? `${content}\n${subquestionsText}` : subquestionsText;
            }
          }
        }
      } catch (e) {
        // Not JSON, use as-is
        console.log('Content is not JSON, using as-is');
      }
    }

    // If question object has subquestions directly, use them
    if (question.subquestions && Array.isArray(question.subquestions) && question.subquestions.length > 0 && typeof content === 'string') {
      const subquestionsText = question.subquestions.map((sq: any) => {
        return `${sq.label || ''}) ${sq.text || sq.question || ''}`;
      }).join('\n');
      content = content ? `${content}\n${subquestionsText}` : subquestionsText;
    }

    // Clean up markdown code blocks
    content = String(content)
      .replace(/```json\n?/g, '')
      .replace(/```\n?/g, '')
      .replace(/^\[|\]$/g, '')
      .trim();

    return content;
  }

  async generateAIQuestions(params: {
    subjectCode: string;
    syllabus: string;
    difficulty: number;
    totalMarks: number;
    duration: number;
    existingQuestions: number;
    requiredQuestions: number;
  }): Promise<{ questions: any[] }> {
    const data = await this.makeRequest('/api/papers/generate-ai-questions', {
      method: 'POST',
      body: JSON.stringify(params),
    });

    // Clean all questions before returning
    if (data.data?.questions && Array.isArray(data.data.questions)) {
      data.data.questions = data.data.questions.map((q: any) => ({
        ...q,
        content: this.extractCleanQuestionText(q),
        question: this.extractCleanQuestionText(q)
      }));
    }

    return data.data;
  }

  async schedulePaper(paperId: number, scheduledTime: string, collegeAddresses: string[]): Promise<{ success: boolean }> {
    const data = await this.makeRequest(`/api/papers/${paperId}/schedule`, {
      method: 'POST',
      body: JSON.stringify({
        scheduledTime,
        collegeAddresses,
      }),
    });
    return data.data;
  }

  // Error Report Management
  async getErrorReports(): Promise<ErrorReport[]> {
    const data = await this.makeRequest('/api/discussion/error-reports');
    return data.data?.reports || [];
  }

  async resolveErrorReport(reportId: number, status: string, adminNotes?: string, resolution?: string): Promise<{ success: boolean }> {
    const data = await this.makeRequest(`/api/discussion/error-reports/${reportId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status, adminNotes, resolution }),
    });
    return data.data;
  }

  // AI Integration
  async getQuestionSuggestions(topic: string, difficulty: string, questionType: string): Promise<{ suggestions: any[] }> {
    const data = await this.makeRequest('/api/questions/suggestions', {
      method: 'POST',
      body: JSON.stringify({ content: topic, topic, difficulty, questionType }),
    });
    return data.data;
  }

  async analyzeQuestion(questionId: number): Promise<{ qualityAnalysis: any; answerKey: any }> {
    const data = await this.makeRequest(`/api/questions/${questionId}/analyze`, {
      method: 'POST',
    });
    return data.data;
  }

  // Paper Statistics
  async getPaperStats(): Promise<{
    totalPapers: number;
    releasedPapers: number;
    pendingPapers: number;
    totalQuestions: number;
    averageMarks: number;
  }> {
    const data = await this.makeRequest('/api/papers/stats/overview');
    return data.data;
  }

  // Discussion Statistics
  async getDiscussionStats(): Promise<{
    totalMessages: number;
    totalErrorReports: number;
    pendingErrorReports: number;
    resolvedErrorReports: number;
    activeDiscussions: number;
  }> {
    const data = await this.makeRequest('/api/discussion/stats/overview');
    return data.data;
  }
}

export const adminService = new AdminService();

export { }
