import EncryptionService from './encryptionService';
import { Question, QuestionPaper } from '../types/blockchain';

/**
 * Service to integrate encryption with blockchain operations
 */
export class EncryptionIntegrationService {
  private encryptionService: EncryptionService;

  constructor() {
    this.encryptionService = EncryptionService.getInstance();
  }

  /**
   * Process question submission with encryption
   * @param questionData - Question data to process
   * @param userAddress - User's blockchain address
   * @returns Processed question data with encryption info
   */
  public async processQuestionSubmission(
    questionData: any,
    userAddress: string
  ): Promise<any> {
    try {
      // Derive encryption key from user address
      const userKey = this.encryptionService.deriveKey(userAddress, 'question-secret');
      
      // Encrypt question content
      const encryptedContent = this.encryptionService.encryptQuestion(
        questionData.content,
        userKey
      );
      
      // Generate content hash using BLAKE3
      const contentHash = this.encryptionService.generateContentHash(encryptedContent);
      
      // Generate encryption key hash
      const keyHash = this.encryptionService.generateContentHash(
        Buffer.from(userKey).toString('hex')
      );

      return {
        ...questionData,
        content: encryptedContent,
        encryptedContentHash: contentHash,
        encryptionKeyHash: keyHash,
        isEncrypted: true
      };
    } catch (error) {
      throw new Error(`Question encryption failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Process answer key with encryption
   * @param answerKeyData - Answer key data
   * @param adminAddress - Admin's blockchain address
   * @returns Processed answer key with encryption info
   */
  public async processAnswerKey(
    answerKeyData: string,
    adminAddress: string
  ): Promise<any> {
    try {
      // Derive encryption key from admin address
      const adminKey = this.encryptionService.deriveKey(adminAddress, 'answer-secret');
      
      // Encrypt answer key
      const encryptedAnswerKey = this.encryptionService.encryptAnswerKey(
        answerKeyData,
        adminKey
      );
      
      // Generate answer key hash using BLAKE3
      const answerKeyHash = this.encryptionService.generateContentHash(encryptedAnswerKey);
      
      // Generate encryption key hash
      const keyHash = this.encryptionService.generateContentHash(
        Buffer.from(adminKey).toString('hex')
      );

      return {
        encryptedAnswerKey,
        encryptedAnswerKeyHash: answerKeyHash,
        encryptionKeyHash: keyHash,
        isAnswerKeyEncrypted: true
      };
    } catch (error) {
      throw new Error(`Answer key encryption failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Decrypt question content for display
   * @param encryptedQuestion - Encrypted question data
   * @param userAddress - User's blockchain address
   * @returns Decrypted question content
   */
  public async decryptQuestionForDisplay(
    encryptedQuestion: Question,
    userAddress: string
  ): Promise<Question> {
    try {
      if (!encryptedQuestion.isEncrypted) {
        return encryptedQuestion;
      }

      // Derive encryption key from user address
      const userKey = this.encryptionService.deriveKey(userAddress, 'question-secret');
      
      // Decrypt question content
      const decryptedContent = this.encryptionService.decryptQuestion(
        encryptedQuestion.content,
        userKey
      );

      return {
        ...encryptedQuestion,
        content: decryptedContent,
        isEncrypted: false
      };
    } catch (error) {
      // If decryption fails, return original question
      console.warn(`Question decryption failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
      return encryptedQuestion;
    }
  }

  /**
   * Decrypt answer key for display
   * @param encryptedAnswerKey - Encrypted answer key
   * @param adminAddress - Admin's blockchain address
   * @returns Decrypted answer key
   */
  public async decryptAnswerKeyForDisplay(
    encryptedAnswerKey: string,
    adminAddress: string
  ): Promise<string> {
    try {
      // Derive encryption key from admin address
      const adminKey = this.encryptionService.deriveKey(adminAddress, 'answer-secret');
      
      // Decrypt answer key
      return this.encryptionService.decryptAnswerKey(encryptedAnswerKey, adminKey);
    } catch (error) {
      throw new Error(`Answer key decryption failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Process file upload with encryption
   * @param fileBuffer - File buffer
   * @param userAddress - User's blockchain address
   * @returns Encrypted file data and hash
   */
  public async processFileUpload(
    fileBuffer: Buffer,
    userAddress: string
  ): Promise<{ encryptedFile: string; fileHash: string }> {
    try {
      // Generate file hash using BLAKE3
      const fileHash = this.encryptionService.generateFileHash(fileBuffer);
      
      // Derive encryption key from user address
      const userKey = this.encryptionService.deriveKey(userAddress, 'file-secret');
      
      // Encrypt file content
      const fileContent = fileBuffer.toString('base64');
      const encryptedFile = this.encryptionService.encrypt(fileContent, userKey);

      return {
        encryptedFile,
        fileHash
      };
    } catch (error) {
      throw new Error(`File encryption failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Decrypt file for download
   * @param encryptedFile - Encrypted file data
   * @param userAddress - User's blockchain address
   * @returns Decrypted file buffer
   */
  public async decryptFileForDownload(
    encryptedFile: string,
    userAddress: string
  ): Promise<Buffer> {
    try {
      // Derive encryption key from user address
      const userKey = this.encryptionService.deriveKey(userAddress, 'file-secret');
      
      // Decrypt file content
      const decryptedContent = this.encryptionService.decrypt(encryptedFile, userKey);
      
      // Convert back to buffer
      return Buffer.from(decryptedContent, 'base64');
    } catch (error) {
      throw new Error(`File decryption failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Hash password using Argon2id
   * @param password - Plain text password
   * @returns Hashed password
   */
  public async hashPassword(password: string): Promise<string> {
    return this.encryptionService.hashPassword(password);
  }

  /**
   * Verify password against hash
   * @param password - Plain text password
   * @param hash - Hashed password
   * @returns True if password matches
   */
  public async verifyPassword(password: string, hash: string): Promise<boolean> {
    return this.encryptionService.verifyPassword(password, hash);
  }

  /**
   * Generate content hash using BLAKE3
   * @param content - Content to hash
   * @returns BLAKE3 hash
   */
  public generateContentHash(content: string): string {
    return this.encryptionService.generateContentHash(content);
  }

  /**
   * Generate file hash using BLAKE3
   * @param fileBuffer - File buffer
   * @returns BLAKE3 hash
   */
  public generateFileHash(fileBuffer: Buffer): string {
    return this.encryptionService.generateFileHash(fileBuffer);
  }
}

export default EncryptionIntegrationService;


