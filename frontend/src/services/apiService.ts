// UserRole is used in type definitions but not directly in this file

// API Base URLs
const BACKEND_API_URL = process.env.REACT_APP_BACKEND_API_URL || 'http://localhost:5000/api';
const AI_SERVICES_API_URL = process.env.REACT_APP_AI_SERVICES_API_URL || 'http://localhost:5001/api';

// API Service for backend integration
export class ApiService {
  private baseUrl: string;
  private aiBaseUrl: string;

  constructor() {
    this.baseUrl = BACKEND_API_URL;
    this.aiBaseUrl = AI_SERVICES_API_URL;
  }

  // Generic HTTP methods
  private async request<T>(url: string, options: RequestInit = {}): Promise<T> {
    const response = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    });

    if (!response.ok) {
      throw new Error(`API Error: ${response.status} ${response.statusText}`);
    }

    return response.json();
  }

  // User Management APIs
  async getUserProfile(walletAddress: string) {
    return this.request(`${this.baseUrl}/users/${walletAddress}`);
  }

  async updateUserProfile(walletAddress: string, profileData: any) {
    return this.request(`${this.baseUrl}/users/${walletAddress}`, {
      method: 'PUT',
      body: JSON.stringify(profileData),
    });
  }

  // Question Management APIs
  async submitQuestion(questionData: any) {
    return this.request(`${this.baseUrl}/questions`, {
      method: 'POST',
      body: JSON.stringify(questionData),
    });
  }

  async getQuestions(status?: string, contributor?: string) {
    const params = new URLSearchParams();
    if (status) params.append('status', status);
    if (contributor) params.append('contributor', contributor);
    
    return this.request(`${this.baseUrl}/questions?${params.toString()}`);
  }

  async approveQuestion(questionId: string, adminNotes?: string) {
    return this.request(`${this.baseUrl}/questions/${questionId}/approve`, {
      method: 'PUT',
      body: JSON.stringify({ adminNotes }),
    });
  }

  async rejectQuestion(questionId: string, reason: string) {
    return this.request(`${this.baseUrl}/questions/${questionId}/reject`, {
      method: 'PUT',
      body: JSON.stringify({ reason }),
    });
  }

  // Paper Management APIs
  async generateQuestionPaper(paperConfig: any) {
    return this.request(`${this.baseUrl}/papers/generate`, {
      method: 'POST',
      body: JSON.stringify(paperConfig),
    });
  }

  async getQuestionPapers(status?: string) {
    const params = status ? `?status=${status}` : '';
    return this.request(`${this.baseUrl}/papers${params}`);
  }

  async distributePaper(paperId: string, distributionConfig: any) {
    return this.request(`${this.baseUrl}/papers/${paperId}/distribute`, {
      method: 'POST',
      body: JSON.stringify(distributionConfig),
    });
  }

  // Discussion APIs
  async sendMessage(messageData: any) {
    return this.request(`${this.baseUrl}/discussions/messages`, {
      method: 'POST',
      body: JSON.stringify(messageData),
    });
  }

  async getMessages(limit: number = 50) {
    return this.request(`${this.baseUrl}/discussions/messages?limit=${limit}`);
  }

  // File Upload APIs
  async uploadFile(file: File, type: 'question' | 'syllabus' | 'paper' | 'answer_key') {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('type', type);

    const response = await fetch(`${this.baseUrl}/files/upload`, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      throw new Error(`File upload failed: ${response.statusText}`);
    }

    return response.json();
  }

  // Analytics APIs
  async getAnalytics(type: 'questions' | 'papers' | 'users', filters?: any) {
    const params = filters ? `?${new URLSearchParams(filters).toString()}` : '';
    return this.request(`${this.baseUrl}/analytics/${type}${params}`);
  }
}

// AI Services Integration
export class AiService {
  private baseUrl: string;

  constructor() {
    this.baseUrl = AI_SERVICES_API_URL;
  }

  // NLP/ML Question Checking
  async checkQuestionQuality(questionText: string, subject: string, topic: string) {
    const response = await fetch(`${this.baseUrl}/nlp/check-question`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ questionText, subject, topic }),
    });

    if (!response.ok) {
      throw new Error(`AI Service Error: ${response.statusText}`);
    }

    return response.json();
  }

  // AI Question Generation
  async generateQuestions(config: {
    subject: string;
    module: string;
    topic: string;
    difficulty: string;
    questionType: string;
    count: number;
    marks: number;
  }) {
    const response = await fetch(`${this.baseUrl}/ai/generate-questions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(config),
    });

    if (!response.ok) {
      throw new Error(`AI Generation Error: ${response.statusText}`);
    }

    return response.json();
  }

  // AI Answer Key Generation
  async generateAnswerKey(questionPaper: any) {
    const response = await fetch(`${this.baseUrl}/ai/generate-answer-key`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ questionPaper }),
    });

    if (!response.ok) {
      throw new Error(`AI Answer Key Error: ${response.statusText}`);
    }

    return response.json();
  }

  // AI Error Detection
  async detectErrors(content: string, type: 'question' | 'answer' | 'paper') {
    const response = await fetch(`${this.baseUrl}/ai/detect-errors`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content, type }),
    });

    if (!response.ok) {
      throw new Error(`AI Error Detection Error: ${response.statusText}`);
    }

    return response.json();
  }

  // Syllabus Analysis
  async analyzeSyllabus(syllabusFile: File) {
    const formData = new FormData();
    formData.append('syllabus', syllabusFile);

    const response = await fetch(`${this.baseUrl}/ai/analyze-syllabus`, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      throw new Error(`Syllabus Analysis Error: ${response.statusText}`);
    }

    return response.json();
  }
}

// Export instances
export const apiService = new ApiService();
export const aiService = new AiService();
