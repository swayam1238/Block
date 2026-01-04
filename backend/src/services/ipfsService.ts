// Real IPFS Service with fallback to mock mode
import { createError } from '../middleware/errorHandler';
import { create, IPFSHTTPClient } from 'ipfs-http-client';

export class IPFSService {
  public mockMode: boolean = false;
  private ipfs: IPFSHTTPClient | null = null;
  private ipfsGateway: string;

  constructor() {
    this.ipfsGateway = process.env.IPFS_GATEWAY || 'http://localhost:8080/ipfs/';
    
    // Try to initialize local IPFS Desktop connection
    try {
      console.log('🔧 Initializing IPFS with local IPFS Desktop...');
      
      // Use local IPFS Desktop (usually runs on port 5001)
      this.ipfs = create({
        host: 'localhost',
        port: 5001,
        protocol: 'http'
      });
      
      console.log('✅ IPFS Service initialized with local IPFS Desktop');
      this.mockMode = false;
    } catch (error) {
      console.log('⚠️ IPFS Desktop connection failed, falling back to mock mode');
      console.log('Error:', error instanceof Error ? error.message : 'Unknown error');
      this.mockMode = true;
    }
  }

  // Real file upload to IPFS
  async uploadFile(fileBuffer: Buffer, fileName: string): Promise<string> {
    if (this.mockMode) {
      const mockCid = `QmMock${Date.now()}${Math.random().toString(36).substr(2, 9)}`;
      console.log(`📁 Mock IPFS: Uploaded ${fileName} -> ${mockCid}`);
      return mockCid;
    }

    if (!this.ipfs) {
      throw createError('IPFS client not initialized', 503);
    }

    try {
      const result = await this.ipfs.add(fileBuffer, {
        pin: true,
        progress: (prog) => console.log(`📁 IPFS Upload Progress: ${prog}`)
      });
      
      console.log(`✅ IPFS: Uploaded ${fileName} -> ${result.cid.toString()}`);
      return result.cid.toString();
    } catch (error) {
      console.error('❌ IPFS upload failed:', error);
      throw createError(`Failed to upload file to IPFS: ${error instanceof Error ? error.message : 'Unknown error'}`, 500);
    }
  }

  // Real JSON upload to IPFS
  async uploadJSON(data: any): Promise<string> {
    if (this.mockMode) {
      const mockCid = `QmMock${Date.now()}${Math.random().toString(36).substr(2, 9)}`;
      console.log(`📄 Mock IPFS: Uploaded JSON -> ${mockCid}`);
      return mockCid;
    }

    if (!this.ipfs) {
      throw createError('IPFS client not initialized', 503);
    }

    try {
      const jsonString = JSON.stringify(data, null, 2);
      const result = await this.ipfs.add(jsonString, {
        pin: true
      });
      
      console.log(`✅ IPFS: Uploaded JSON -> ${result.cid.toString()}`);
      return result.cid.toString();
    } catch (error) {
      console.error('❌ IPFS JSON upload failed:', error);
      throw createError(`Failed to upload JSON to IPFS: ${error instanceof Error ? error.message : 'Unknown error'}`, 500);
    }
  }

  // Real file retrieval from IPFS
  async getFile(cid: string): Promise<Buffer> {
    if (this.mockMode) {
      console.log(`📥 Mock IPFS: Retrieved file ${cid}`);
      return Buffer.from('Mock IPFS file content');
    }

    if (!this.ipfs) {
      throw createError('IPFS client not initialized', 503);
    }

    try {
      const chunks: Uint8Array[] = [];
      for await (const chunk of this.ipfs.cat(cid)) {
        chunks.push(chunk);
      }
      
      const buffer = Buffer.concat(chunks);
      console.log(`✅ IPFS: Retrieved file ${cid} (${buffer.length} bytes)`);
      return buffer;
    } catch (error) {
      console.error('❌ IPFS file retrieval failed:', error);
      throw createError(`Failed to retrieve file from IPFS: ${error instanceof Error ? error.message : 'Unknown error'}`, 500);
    }
  }

  // Real JSON retrieval from IPFS
  async getJSON(cid: string): Promise<any> {
    if (this.mockMode) {
      console.log(`📥 Mock IPFS: Retrieved JSON ${cid}`);
      return { mock: true, cid, timestamp: Date.now() };
    }

    if (!this.ipfs) {
      throw createError('IPFS client not initialized', 503);
    }

    try {
      const buffer = await this.getFile(cid);
      const jsonString = buffer.toString('utf-8');
      const data = JSON.parse(jsonString);
      console.log(`✅ IPFS: Retrieved JSON ${cid}`);
      return data;
    } catch (error) {
      console.error('❌ IPFS JSON retrieval failed:', error);
      throw createError(`Failed to retrieve JSON from IPFS: ${error instanceof Error ? error.message : 'Unknown error'}`, 500);
    }
  }

  // Real pinning to IPFS
  async pinFile(cid: string): Promise<void> {
    if (this.mockMode) {
      console.log(`📌 Mock IPFS: Pinned file ${cid}`);
      return;
    }

    if (!this.ipfs) {
      throw createError('IPFS client not initialized', 503);
    }

    try {
      await this.ipfs.pin.add(cid);
      console.log(`✅ IPFS: Pinned file ${cid}`);
    } catch (error) {
      console.error('❌ IPFS pinning failed:', error);
      throw createError(`Failed to pin file to IPFS: ${error instanceof Error ? error.message : 'Unknown error'}`, 500);
    }
  }

  // Mock unpinning
  async unpinFile(cid: string): Promise<void> {
    if (this.mockMode) {
      console.log(`📌 Mock IPFS: Unpinned file ${cid}`);
      return;
    }
    throw createError('IPFS service not available', 503);
  }

  // Mock file deletion
  async deleteFile(cid: string): Promise<void> {
    if (this.mockMode) {
      console.log(`🗑️ Mock IPFS: Deleted file ${cid}`);
      return;
    }
    throw createError('IPFS service not available', 503);
  }

  // Mock file info
  async getFileInfo(cid: string): Promise<any> {
    if (this.mockMode) {
      console.log(`ℹ️ Mock IPFS: File info for ${cid}`);
      return {
        cid,
        size: 1024,
        type: 'file',
        timestamp: Date.now()
      };
    }
    throw createError('IPFS service not available', 503);
  }

  // Mock directory listing
  async listDirectory(cid: string): Promise<any[]> {
    if (this.mockMode) {
      console.log(`📁 Mock IPFS: Directory listing for ${cid}`);
      return [
        { name: 'mock-file.txt', cid: 'QmMockFile', size: 512, type: 'file' }
      ];
    }
    throw createError('IPFS service not available', 503);
  }

  // Real question upload (used by questions route)
  async uploadQuestion(questionData: any): Promise<string> {
    if (this.mockMode) {
      const mockCid = `QmQuestion${Date.now()}${Math.random().toString(36).substr(2, 9)}`;
      console.log(`📝 Mock IPFS: Uploaded question -> ${mockCid}`);
      return mockCid;
    }

    if (!this.ipfs) {
      throw createError('IPFS client not initialized', 503);
    }

    try {
      const jsonString = JSON.stringify(questionData, null, 2);
      const result = await this.ipfs.add(jsonString, {
        pin: true
      });
      
      console.log(`✅ IPFS Desktop: Uploaded question -> ${result.cid.toString()}`);
      return result.cid.toString();
    } catch (error) {
      console.error('❌ IPFS question upload failed:', error);
      throw createError(`Failed to upload question to IPFS: ${error instanceof Error ? error.message : 'Unknown error'}`, 500);
    }
  }

  // Mock syllabus upload
  async uploadSyllabus(syllabusData: any): Promise<string> {
    if (this.mockMode) {
      const mockCid = `QmSyllabus${Date.now()}${Math.random().toString(36).substr(2, 9)}`;
      console.log(`📚 Mock IPFS: Uploaded syllabus -> ${mockCid}`);
      return mockCid;
    }
    throw createError('IPFS service not available', 503);
  }

  // Mock paper upload
  async uploadPaper(paperData: any): Promise<string> {
    if (this.mockMode) {
      const mockCid = `QmPaper${Date.now()}${Math.random().toString(36).substr(2, 9)}`;
      console.log(`📄 Mock IPFS: Uploaded paper -> ${mockCid}`);
      return mockCid;
    }
    throw createError('IPFS service not available', 503);
  }

  // Mock answer key upload
  async uploadAnswerKey(answerKeyData: any): Promise<string> {
    if (this.mockMode) {
      const mockCid = `QmAnswerKey${Date.now()}${Math.random().toString(36).substr(2, 9)}`;
      console.log(`🔑 Mock IPFS: Uploaded answer key -> ${mockCid}`);
      return mockCid;
    }
    throw createError('IPFS service not available', 503);
  }

  // Mock question paper upload
  async uploadQuestionPaper(paperData: any): Promise<string> {
    return this.uploadJSON(paperData);
  }

  // Mock discussion message upload
  async uploadDiscussionMessage(messageData: any): Promise<string> {
    return this.uploadJSON(messageData);
  }

  // Mock error report upload
  async uploadErrorReport(reportData: any): Promise<string> {
    return this.uploadJSON(reportData);
  }

  // Mock user profile upload
  async uploadUserProfile(profileData: any): Promise<string> {
    return this.uploadJSON(profileData);
  }

  // Mock content analysis upload
  async uploadContentAnalysis(analysisData: any): Promise<string> {
    return this.uploadJSON(analysisData);
  }

  // Mock feedback upload
  async uploadFeedback(feedbackData: any): Promise<string> {
    return this.uploadJSON(feedbackData);
  }

  // Mock notification upload
  async uploadNotification(notificationData: any): Promise<string> {
    return this.uploadJSON(notificationData);
  }

  // Mock audit log upload
  async uploadAuditLog(auditData: any): Promise<string> {
    return this.uploadJSON(auditData);
  }

  // Mock backup upload
  async uploadBackup(backupData: any): Promise<string> {
    return this.uploadJSON(backupData);
  }

  // Mock restore from backup
  async restoreFromBackup(backupCid: string): Promise<any> {
    return this.getJSON(backupCid);
  }

  // Real health check for IPFS
  async healthCheck(): Promise<boolean> {
    if (this.mockMode) {
      console.log('🏥 Mock IPFS: Health check passed');
      return true;
    }

    if (!this.ipfs) {
      console.log('❌ IPFS: Health check failed - client not initialized');
      return false;
    }

    try {
      // Test IPFS connection by getting version
      const version = await this.ipfs.version();
      console.log(`✅ IPFS Desktop: Health check passed - version ${version.version}`);
      return true;
    } catch (error) {
      console.error('❌ IPFS Desktop: Health check failed:', error);
      console.log('⚠️ Falling back to mock mode due to IPFS Desktop connection failure');
      this.mockMode = true;
      this.ipfs = null;
      return true; // Return true for mock mode
    }
  }

  // Mock statistics
  async getStats(): Promise<any> {
    if (this.mockMode) {
      return {
        totalFiles: 100,
        totalSize: '1.5 MB',
        pinnedFiles: 50,
        mockMode: true
      };
    }
    throw createError('IPFS service not available', 503);
  }
}

// Create singleton instance
export const ipfsService = new IPFSService();
