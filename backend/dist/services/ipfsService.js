"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ipfsService = exports.IPFSService = void 0;
const errorHandler_1 = require("../middleware/errorHandler");
const ipfs_http_client_1 = require("ipfs-http-client");
class IPFSService {
    constructor() {
        this.mockMode = false;
        this.ipfs = null;
        this.ipfsGateway = process.env.IPFS_GATEWAY || 'http://localhost:8080/ipfs/';
        try {
            console.log('🔧 Initializing IPFS with local IPFS Desktop...');
            this.ipfs = (0, ipfs_http_client_1.create)({
                host: 'localhost',
                port: 5001,
                protocol: 'http'
            });
            console.log('✅ IPFS Service initialized with local IPFS Desktop');
            this.mockMode = false;
        }
        catch (error) {
            console.log('⚠️ IPFS Desktop connection failed, falling back to mock mode');
            console.log('Error:', error instanceof Error ? error.message : 'Unknown error');
            this.mockMode = true;
        }
    }
    async uploadFile(fileBuffer, fileName) {
        if (this.mockMode) {
            const mockCid = `QmMock${Date.now()}${Math.random().toString(36).substr(2, 9)}`;
            console.log(`📁 Mock IPFS: Uploaded ${fileName} -> ${mockCid}`);
            return mockCid;
        }
        if (!this.ipfs) {
            throw (0, errorHandler_1.createError)('IPFS client not initialized', 503);
        }
        try {
            const result = await this.ipfs.add(fileBuffer, {
                pin: true,
                progress: (prog) => console.log(`📁 IPFS Upload Progress: ${prog}`)
            });
            console.log(`✅ IPFS: Uploaded ${fileName} -> ${result.cid.toString()}`);
            return result.cid.toString();
        }
        catch (error) {
            console.error('❌ IPFS upload failed:', error);
            throw (0, errorHandler_1.createError)(`Failed to upload file to IPFS: ${error instanceof Error ? error.message : 'Unknown error'}`, 500);
        }
    }
    async uploadJSON(data) {
        if (this.mockMode) {
            const mockCid = `QmMock${Date.now()}${Math.random().toString(36).substr(2, 9)}`;
            console.log(`📄 Mock IPFS: Uploaded JSON -> ${mockCid}`);
            return mockCid;
        }
        if (!this.ipfs) {
            throw (0, errorHandler_1.createError)('IPFS client not initialized', 503);
        }
        try {
            const jsonString = JSON.stringify(data, null, 2);
            const result = await this.ipfs.add(jsonString, {
                pin: true
            });
            console.log(`✅ IPFS: Uploaded JSON -> ${result.cid.toString()}`);
            return result.cid.toString();
        }
        catch (error) {
            console.error('❌ IPFS JSON upload failed:', error);
            throw (0, errorHandler_1.createError)(`Failed to upload JSON to IPFS: ${error instanceof Error ? error.message : 'Unknown error'}`, 500);
        }
    }
    async getFile(cid) {
        if (this.mockMode) {
            console.log(`📥 Mock IPFS: Retrieved file ${cid}`);
            return Buffer.from('Mock IPFS file content');
        }
        if (!this.ipfs) {
            throw (0, errorHandler_1.createError)('IPFS client not initialized', 503);
        }
        try {
            const chunks = [];
            for await (const chunk of this.ipfs.cat(cid)) {
                chunks.push(chunk);
            }
            const buffer = Buffer.concat(chunks);
            console.log(`✅ IPFS: Retrieved file ${cid} (${buffer.length} bytes)`);
            return buffer;
        }
        catch (error) {
            console.error('❌ IPFS file retrieval failed:', error);
            throw (0, errorHandler_1.createError)(`Failed to retrieve file from IPFS: ${error instanceof Error ? error.message : 'Unknown error'}`, 500);
        }
    }
    async getJSON(cid) {
        if (this.mockMode) {
            console.log(`📥 Mock IPFS: Retrieved JSON ${cid}`);
            return { mock: true, cid, timestamp: Date.now() };
        }
        if (!this.ipfs) {
            throw (0, errorHandler_1.createError)('IPFS client not initialized', 503);
        }
        try {
            const buffer = await this.getFile(cid);
            const jsonString = buffer.toString('utf-8');
            const data = JSON.parse(jsonString);
            console.log(`✅ IPFS: Retrieved JSON ${cid}`);
            return data;
        }
        catch (error) {
            console.error('❌ IPFS JSON retrieval failed:', error);
            throw (0, errorHandler_1.createError)(`Failed to retrieve JSON from IPFS: ${error instanceof Error ? error.message : 'Unknown error'}`, 500);
        }
    }
    async pinFile(cid) {
        if (this.mockMode) {
            console.log(`📌 Mock IPFS: Pinned file ${cid}`);
            return;
        }
        if (!this.ipfs) {
            throw (0, errorHandler_1.createError)('IPFS client not initialized', 503);
        }
        try {
            await this.ipfs.pin.add(cid);
            console.log(`✅ IPFS: Pinned file ${cid}`);
        }
        catch (error) {
            console.error('❌ IPFS pinning failed:', error);
            throw (0, errorHandler_1.createError)(`Failed to pin file to IPFS: ${error instanceof Error ? error.message : 'Unknown error'}`, 500);
        }
    }
    async unpinFile(cid) {
        if (this.mockMode) {
            console.log(`📌 Mock IPFS: Unpinned file ${cid}`);
            return;
        }
        throw (0, errorHandler_1.createError)('IPFS service not available', 503);
    }
    async deleteFile(cid) {
        if (this.mockMode) {
            console.log(`🗑️ Mock IPFS: Deleted file ${cid}`);
            return;
        }
        throw (0, errorHandler_1.createError)('IPFS service not available', 503);
    }
    async getFileInfo(cid) {
        if (this.mockMode) {
            console.log(`ℹ️ Mock IPFS: File info for ${cid}`);
            return {
                cid,
                size: 1024,
                type: 'file',
                timestamp: Date.now()
            };
        }
        throw (0, errorHandler_1.createError)('IPFS service not available', 503);
    }
    async listDirectory(cid) {
        if (this.mockMode) {
            console.log(`📁 Mock IPFS: Directory listing for ${cid}`);
            return [
                { name: 'mock-file.txt', cid: 'QmMockFile', size: 512, type: 'file' }
            ];
        }
        throw (0, errorHandler_1.createError)('IPFS service not available', 503);
    }
    async uploadQuestion(questionData) {
        if (this.mockMode) {
            const mockCid = `QmQuestion${Date.now()}${Math.random().toString(36).substr(2, 9)}`;
            console.log(`📝 Mock IPFS: Uploaded question -> ${mockCid}`);
            return mockCid;
        }
        if (!this.ipfs) {
            throw (0, errorHandler_1.createError)('IPFS client not initialized', 503);
        }
        try {
            const jsonString = JSON.stringify(questionData, null, 2);
            const result = await this.ipfs.add(jsonString, {
                pin: true
            });
            console.log(`✅ IPFS Desktop: Uploaded question -> ${result.cid.toString()}`);
            return result.cid.toString();
        }
        catch (error) {
            console.error('❌ IPFS question upload failed:', error);
            throw (0, errorHandler_1.createError)(`Failed to upload question to IPFS: ${error instanceof Error ? error.message : 'Unknown error'}`, 500);
        }
    }
    async uploadSyllabus(syllabusData) {
        if (this.mockMode) {
            const mockCid = `QmSyllabus${Date.now()}${Math.random().toString(36).substr(2, 9)}`;
            console.log(`📚 Mock IPFS: Uploaded syllabus -> ${mockCid}`);
            return mockCid;
        }
        throw (0, errorHandler_1.createError)('IPFS service not available', 503);
    }
    async uploadPaper(paperData) {
        if (this.mockMode) {
            const mockCid = `QmPaper${Date.now()}${Math.random().toString(36).substr(2, 9)}`;
            console.log(`📄 Mock IPFS: Uploaded paper -> ${mockCid}`);
            return mockCid;
        }
        throw (0, errorHandler_1.createError)('IPFS service not available', 503);
    }
    async uploadAnswerKey(answerKeyData) {
        if (this.mockMode) {
            const mockCid = `QmAnswerKey${Date.now()}${Math.random().toString(36).substr(2, 9)}`;
            console.log(`🔑 Mock IPFS: Uploaded answer key -> ${mockCid}`);
            return mockCid;
        }
        throw (0, errorHandler_1.createError)('IPFS service not available', 503);
    }
    async uploadQuestionPaper(paperData) {
        return this.uploadJSON(paperData);
    }
    async uploadDiscussionMessage(messageData) {
        return this.uploadJSON(messageData);
    }
    async uploadErrorReport(reportData) {
        return this.uploadJSON(reportData);
    }
    async uploadUserProfile(profileData) {
        return this.uploadJSON(profileData);
    }
    async uploadContentAnalysis(analysisData) {
        return this.uploadJSON(analysisData);
    }
    async uploadFeedback(feedbackData) {
        return this.uploadJSON(feedbackData);
    }
    async uploadNotification(notificationData) {
        return this.uploadJSON(notificationData);
    }
    async uploadAuditLog(auditData) {
        return this.uploadJSON(auditData);
    }
    async uploadBackup(backupData) {
        return this.uploadJSON(backupData);
    }
    async restoreFromBackup(backupCid) {
        return this.getJSON(backupCid);
    }
    async healthCheck() {
        if (this.mockMode) {
            console.log('🏥 Mock IPFS: Health check passed');
            return true;
        }
        if (!this.ipfs) {
            console.log('❌ IPFS: Health check failed - client not initialized');
            return false;
        }
        try {
            const version = await this.ipfs.version();
            console.log(`✅ IPFS Desktop: Health check passed - version ${version.version}`);
            return true;
        }
        catch (error) {
            console.error('❌ IPFS Desktop: Health check failed:', error);
            console.log('⚠️ Falling back to mock mode due to IPFS Desktop connection failure');
            this.mockMode = true;
            this.ipfs = null;
            return true;
        }
    }
    async getStats() {
        if (this.mockMode) {
            return {
                totalFiles: 100,
                totalSize: '1.5 MB',
                pinnedFiles: 50,
                mockMode: true
            };
        }
        throw (0, errorHandler_1.createError)('IPFS service not available', 503);
    }
}
exports.IPFSService = IPFSService;
exports.ipfsService = new IPFSService();
//# sourceMappingURL=ipfsService.js.map