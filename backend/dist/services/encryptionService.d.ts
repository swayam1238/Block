export declare class EncryptionService {
    private static instance;
    private readonly keyLength;
    private readonly nonceLength;
    private constructor();
    static getInstance(): EncryptionService;
    generateKey(): Uint8Array;
    generateNonce(): Uint8Array;
    encrypt(data: string, key: Uint8Array): string;
    decrypt(encryptedData: string, key: Uint8Array): string;
    hashBlake3(data: string): string;
    hashFileBlake3(fileBuffer: Buffer): string;
    hashPassword(password: string): Promise<string>;
    verifyPassword(password: string, hash: string): Promise<boolean>;
    encryptQuestion(questionContent: string, userKey: Uint8Array): string;
    decryptQuestion(encryptedQuestion: string, userKey: Uint8Array): string;
    encryptAnswerKey(answerKey: string, adminKey: Uint8Array): string;
    decryptAnswerKey(encryptedAnswerKey: string, adminKey: Uint8Array): string;
    generateFileHash(fileBuffer: Buffer): string;
    generateContentHash(content: string): string;
    deriveKey(userAddress: string, secret: string): Uint8Array;
}
export default EncryptionService;
//# sourceMappingURL=encryptionService.d.ts.map