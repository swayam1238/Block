// Frontend IPFS Service - Uses backend API for secure IPFS operations
// This keeps API keys secure on the backend and provides centralized management
import { blockchainAuthService } from './blockchainAuthService';

export interface IPFSUploadResult {
  hash: string;
  path: string;
  size: number;
}

export interface IPFSConfig {
  backendUrl: string;
  gateway: string;
}

class IPFSService {
  private config: IPFSConfig;

  constructor() {
    // Get configuration from environment variables
    this.config = {
      backendUrl: process.env.REACT_APP_BACKEND_API_URL || 'http://localhost:5000/api',
      gateway: process.env.REACT_APP_IPFS_GATEWAY || 'https://ipfs.io/ipfs/',
    };
    
    console.log('IPFS service initialized - using backend API');
  }

  // Upload a file to IPFS via backend API
  async uploadFile(file: File): Promise<IPFSUploadResult> {
    try {
      console.log('Uploading file to IPFS via backend:', file.name, 'Size:', file.size);

      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch(`${this.config.backendUrl}/ipfs/upload`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token') || ''}`,
        },
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      console.log('File uploaded to IPFS:', result.data);

      return {
        hash: result.data.cid,
        path: result.data.cid,
        size: result.data.fileSize,
      };
    } catch (error) {
      console.error('Error uploading file to IPFS:', error);
      throw new Error(`Failed to upload file to IPFS: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  // Upload text content to IPFS via backend API
  async uploadText(content: string): Promise<IPFSUploadResult> {
    try {
      console.log('Uploading text to IPFS via backend. Length:', content.length);

      const response = await fetch(`${this.config.backendUrl}/ipfs/upload-json`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token') || ''}`,
        },
        body: JSON.stringify({
          data: content,
          fileName: 'text.txt'
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      console.log('Text uploaded to IPFS:', result.data);

      return {
        hash: result.data.cid,
        path: result.data.cid,
        size: result.data.dataSize,
      };
    } catch (error) {
      console.error('Error uploading text to IPFS:', error);
      throw new Error(`Failed to upload text to IPFS: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  // Upload JSON data to IPFS
  async uploadJSON(data: any): Promise<IPFSUploadResult> {
    const jsonString = JSON.stringify(data, null, 2);
    return this.uploadText(jsonString);
  }

  // Download content from IPFS via backend API
  async downloadContent(hash: string): Promise<string> {
    try {
      console.log('Downloading content from IPFS via backend:', hash);

      const response = await fetch(`${this.config.backendUrl}/ipfs/json/${hash}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token') || ''}`,
        },
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      console.log('Content downloaded from IPFS. Length:', result.data.content.length);

      return result.data.content;
    } catch (error) {
      console.error('Error downloading content from IPFS:', error);
      throw new Error(`Failed to download content from IPFS: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  // Download JSON data from IPFS
  async downloadJSON(hash: string): Promise<any> {
    const content = await this.downloadContent(hash);
    try {
      return JSON.parse(content);
    } catch (error) {
      throw new Error('Downloaded content is not valid JSON');
    }
  }

  // Get the public gateway URL for a hash
  getGatewayUrl(hash: string): string {
    return `${this.config.gateway}${hash}`;
  }

  // Pin content to IPFS via backend API
  async pinContent(hash: string): Promise<boolean> {
    try {
      console.log('Pinning content to IPFS via backend:', hash);
      
      const response = await fetch(`${this.config.backendUrl}/ipfs/pin/${hash}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token') || ''}`,
        },
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
      }

      console.log('Content pinned successfully');
      return true;
    } catch (error) {
      console.error('Error pinning content to IPFS:', error);
      return false;
    }
  }

  // Unpin content from IPFS via backend API
  async unpinContent(hash: string): Promise<boolean> {
    try {
      console.log('Unpinning content from IPFS via backend:', hash);
      
      const response = await fetch(`${this.config.backendUrl}/ipfs/pin/${hash}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token') || ''}`,
        },
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
      }

      console.log('Content unpinned successfully');
      return true;
    } catch (error) {
      console.error('Error unpinning content from IPFS:', error);
      return false;
    }
  }

  // Check if IPFS is available
  isAvailable(): boolean {
    return !!this.config.backendUrl;
  }

  // Get IPFS node information via backend API
  async getNodeInfo(): Promise<any> {
    try {
      const response = await fetch(`${this.config.backendUrl}/ipfs/status`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token') || ''}`,
        },
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      return result.data;
    } catch (error) {
      console.error('Error getting IPFS node info:', error);
      throw new Error(`Failed to get IPFS node info: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  // Upload question with metadata via backend API
  async uploadQuestion(questionData: {
    content: string;
    type: string;
    difficulty: string;
    marks: number;
    options?: string[];
    correctAnswer?: string | number;
    subject: string;
    module: string;
    topic: string;
    contributor: string;
    timestamp: string;
  }): Promise<IPFSUploadResult> {
    try {
      console.log('Uploading question to IPFS via backend');
      const authHeader = blockchainAuthService.getAuthHeader();
      console.log('Auth header:', authHeader);
      console.log('Token:', blockchainAuthService.getToken());

      const response = await fetch(`${this.config.backendUrl}/ipfs/upload-question`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...authHeader,
        },
        body: JSON.stringify(questionData),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      console.log('Question uploaded to IPFS:', result.data);

      return {
        hash: result.data.cid,
        path: result.data.cid,
        size: JSON.stringify(questionData).length,
      };
    } catch (error) {
      console.error('Error uploading question to IPFS:', error);
      throw new Error(`Failed to upload question to IPFS: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  // Upload question paper with metadata via backend API
  async uploadQuestionPaper(paperData: {
    title: string;
    subject: string;
    totalMarks: number;
    duration: number;
    questions: any[];
    instructions: string[];
    createdBy: string;
    createdAt: string;
  }): Promise<IPFSUploadResult> {
    try {
      console.log('Uploading question paper to IPFS via backend');

      const response = await fetch(`${this.config.backendUrl}/ipfs/upload-paper`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token') || ''}`,
        },
        body: JSON.stringify(paperData),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      console.log('Question paper uploaded to IPFS:', result.data);

      return {
        hash: result.data.cid,
        path: result.data.cid,
        size: JSON.stringify(paperData).length,
      };
    } catch (error) {
      console.error('Error uploading question paper to IPFS:', error);
      throw new Error(`Failed to upload question paper to IPFS: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  // Upload answer key with metadata via backend API
  async uploadAnswerKey(answerData: {
    questionPaperId: string;
    answers: any[];
    solutions: any[];
    createdBy: string;
    createdAt: string;
  }): Promise<IPFSUploadResult> {
    try {
      console.log('Uploading answer key to IPFS via backend');

      const response = await fetch(`${this.config.backendUrl}/ipfs/upload-answer-key`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token') || ''}`,
        },
        body: JSON.stringify(answerData),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      console.log('Answer key uploaded to IPFS:', result.data);

      return {
        hash: result.data.cid,
        path: result.data.cid,
        size: JSON.stringify(answerData).length,
      };
    } catch (error) {
      console.error('Error uploading answer key to IPFS:', error);
      throw new Error(`Failed to upload answer key to IPFS: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  // Upload discussion message via backend API
  async uploadDiscussionMessage(messageData: {
    content: string;
    sender: string;
    senderRole: string;
    timestamp: string;
    replyTo?: string;
  }): Promise<IPFSUploadResult> {
    try {
      console.log('Uploading discussion message to IPFS via backend');

      const response = await fetch(`${this.config.backendUrl}/ipfs/upload-message`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token') || ''}`,
        },
        body: JSON.stringify(messageData),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      console.log('Discussion message uploaded to IPFS:', result.data);

      return {
        hash: result.data.cid,
        path: result.data.cid,
        size: JSON.stringify(messageData).length,
      };
    } catch (error) {
      console.error('Error uploading discussion message to IPFS:', error);
      throw new Error(`Failed to upload discussion message to IPFS: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }
}

// Create and export singleton instance
export const ipfsService = new IPFSService();
export default ipfsService;
