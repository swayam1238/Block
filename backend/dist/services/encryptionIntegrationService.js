"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.EncryptionIntegrationService = void 0;
const encryptionService_1 = __importDefault(require("./encryptionService"));
class EncryptionIntegrationService {
    constructor() {
        this.encryptionService = encryptionService_1.default.getInstance();
    }
    async processQuestionSubmission(questionData, userAddress) {
        try {
            const userKey = this.encryptionService.deriveKey(userAddress, 'question-secret');
            const encryptedContent = this.encryptionService.encryptQuestion(questionData.content, userKey);
            const contentHash = this.encryptionService.generateContentHash(encryptedContent);
            const keyHash = this.encryptionService.generateContentHash(Buffer.from(userKey).toString('hex'));
            return {
                ...questionData,
                content: encryptedContent,
                encryptedContentHash: contentHash,
                encryptionKeyHash: keyHash,
                isEncrypted: true
            };
        }
        catch (error) {
            throw new Error(`Question encryption failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
    }
    async processAnswerKey(answerKeyData, adminAddress) {
        try {
            const adminKey = this.encryptionService.deriveKey(adminAddress, 'answer-secret');
            const encryptedAnswerKey = this.encryptionService.encryptAnswerKey(answerKeyData, adminKey);
            const answerKeyHash = this.encryptionService.generateContentHash(encryptedAnswerKey);
            const keyHash = this.encryptionService.generateContentHash(Buffer.from(adminKey).toString('hex'));
            return {
                encryptedAnswerKey,
                encryptedAnswerKeyHash: answerKeyHash,
                encryptionKeyHash: keyHash,
                isAnswerKeyEncrypted: true
            };
        }
        catch (error) {
            throw new Error(`Answer key encryption failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
    }
    async decryptQuestionForDisplay(encryptedQuestion, userAddress) {
        try {
            if (!encryptedQuestion.isEncrypted) {
                return encryptedQuestion;
            }
            const userKey = this.encryptionService.deriveKey(userAddress, 'question-secret');
            const decryptedContent = this.encryptionService.decryptQuestion(encryptedQuestion.content, userKey);
            return {
                ...encryptedQuestion,
                content: decryptedContent,
                isEncrypted: false
            };
        }
        catch (error) {
            console.warn(`Question decryption failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
            return encryptedQuestion;
        }
    }
    async decryptAnswerKeyForDisplay(encryptedAnswerKey, adminAddress) {
        try {
            const adminKey = this.encryptionService.deriveKey(adminAddress, 'answer-secret');
            return this.encryptionService.decryptAnswerKey(encryptedAnswerKey, adminKey);
        }
        catch (error) {
            throw new Error(`Answer key decryption failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
    }
    async processFileUpload(fileBuffer, userAddress) {
        try {
            const fileHash = this.encryptionService.generateFileHash(fileBuffer);
            const userKey = this.encryptionService.deriveKey(userAddress, 'file-secret');
            const fileContent = fileBuffer.toString('base64');
            const encryptedFile = this.encryptionService.encrypt(fileContent, userKey);
            return {
                encryptedFile,
                fileHash
            };
        }
        catch (error) {
            throw new Error(`File encryption failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
    }
    async decryptFileForDownload(encryptedFile, userAddress) {
        try {
            const userKey = this.encryptionService.deriveKey(userAddress, 'file-secret');
            const decryptedContent = this.encryptionService.decrypt(encryptedFile, userKey);
            return Buffer.from(decryptedContent, 'base64');
        }
        catch (error) {
            throw new Error(`File decryption failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
    }
    async hashPassword(password) {
        return this.encryptionService.hashPassword(password);
    }
    async verifyPassword(password, hash) {
        return this.encryptionService.verifyPassword(password, hash);
    }
    generateContentHash(content) {
        return this.encryptionService.generateContentHash(content);
    }
    generateFileHash(fileBuffer) {
        return this.encryptionService.generateFileHash(fileBuffer);
    }
}
exports.EncryptionIntegrationService = EncryptionIntegrationService;
exports.default = EncryptionIntegrationService;
//# sourceMappingURL=encryptionIntegrationService.js.map