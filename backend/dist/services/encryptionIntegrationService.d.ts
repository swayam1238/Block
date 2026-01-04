import { Question } from '../types/blockchain';
export declare class EncryptionIntegrationService {
    private encryptionService;
    constructor();
    processQuestionSubmission(questionData: any, userAddress: string): Promise<any>;
    processAnswerKey(answerKeyData: string, adminAddress: string): Promise<any>;
    decryptQuestionForDisplay(encryptedQuestion: Question, userAddress: string): Promise<Question>;
    decryptAnswerKeyForDisplay(encryptedAnswerKey: string, adminAddress: string): Promise<string>;
    processFileUpload(fileBuffer: Buffer, userAddress: string): Promise<{
        encryptedFile: string;
        fileHash: string;
    }>;
    decryptFileForDownload(encryptedFile: string, userAddress: string): Promise<Buffer>;
    hashPassword(password: string): Promise<string>;
    verifyPassword(password: string, hash: string): Promise<boolean>;
    generateContentHash(content: string): string;
    generateFileHash(fileBuffer: Buffer): string;
}
export default EncryptionIntegrationService;
//# sourceMappingURL=encryptionIntegrationService.d.ts.map