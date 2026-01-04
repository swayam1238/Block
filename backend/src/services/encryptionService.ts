import * as nacl from 'tweetnacl';
import * as naclUtil from 'tweetnacl-util';
import { createHash, randomBytes } from 'crypto';
import * as argon2 from 'argon2';
import { createHash as blake3Hash } from 'blake3';

/**
 * Modern Encryption Service using latest algorithms
 * - XChaCha20-Poly1305 for encryption
 * - BLAKE3 for hashing
 * - Argon2id for password hashing
 */
export class EncryptionService {
  private static instance: EncryptionService;
  private readonly keyLength = 32; // 256 bits
  private readonly nonceLength = 24; // 192 bits for XChaCha20

  private constructor() {}

  public static getInstance(): EncryptionService {
    if (!EncryptionService.instance) {
      EncryptionService.instance = new EncryptionService();
    }
    return EncryptionService.instance;
  }

  /**
   * Generate a secure random key for encryption
   */
  public generateKey(): Uint8Array {
    return nacl.randomBytes(this.keyLength);
  }

  /**
   * Generate a secure random nonce
   */
  public generateNonce(): Uint8Array {
    return nacl.randomBytes(this.nonceLength);
  }

  /**
   * Encrypt data using XChaCha20-Poly1305
   * @param data - Data to encrypt
   * @param key - Encryption key
   * @returns Encrypted data with nonce
   */
  public encrypt(data: string, key: Uint8Array): string {
    try {
      const nonce = this.generateNonce();
      const dataBytes = naclUtil.decodeUTF8(data);
      
      // Use XChaCha20-Poly1305 for encryption
      const encrypted = nacl.secretbox(dataBytes, nonce, key);
      
      // Combine nonce and encrypted data
      const combined = new Uint8Array(nonce.length + encrypted.length);
      combined.set(nonce);
      combined.set(encrypted, nonce.length);
      
      return naclUtil.encodeBase64(combined);
    } catch (error) {
      throw new Error(`Encryption failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Decrypt data using XChaCha20-Poly1305
   * @param encryptedData - Encrypted data with nonce
   * @param key - Decryption key
   * @returns Decrypted data
   */
  public decrypt(encryptedData: string, key: Uint8Array): string {
    try {
      const combined = naclUtil.decodeBase64(encryptedData);
      
      // Extract nonce and encrypted data
      const nonce = combined.slice(0, this.nonceLength);
      const encrypted = combined.slice(this.nonceLength);
      
      // Decrypt using XChaCha20-Poly1305
      const decrypted = nacl.secretbox.open(encrypted, nonce, key);
      
      if (!decrypted) {
        throw new Error('Decryption failed - invalid key or corrupted data');
      }
      
      return naclUtil.encodeUTF8(decrypted);
    } catch (error) {
      throw new Error(`Decryption failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Hash data using BLAKE3 (faster than SHA-256)
   * @param data - Data to hash
   * @returns BLAKE3 hash
   */
  public hashBlake3(data: string): string {
    try {
      const hash = blake3Hash(data, 'utf8');
      return hash.digest('hex');
    } catch (error) {
      throw new Error(`BLAKE3 hashing failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Hash file content using BLAKE3
   * @param fileBuffer - File buffer
   * @returns BLAKE3 hash
   */
  public hashFileBlake3(fileBuffer: Buffer): string {
    try {
      const hash = blake3Hash(fileBuffer);
      return hash.digest('hex');
    } catch (error) {
      throw new Error(`File BLAKE3 hashing failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Hash password using Argon2id (modern password hashing)
   * @param password - Plain text password
   * @returns Argon2id hash
   */
  public async hashPassword(password: string): Promise<string> {
    try {
      return await argon2.hash(password, {
        type: argon2.argon2id,
        memoryCost: 2 ** 16, // 64 MB
        timeCost: 3,
        parallelism: 1,
        hashLength: 32
      });
    } catch (error) {
      throw new Error(`Password hashing failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Verify password against Argon2id hash
   * @param password - Plain text password
   * @param hash - Argon2id hash
   * @returns True if password matches
   */
  public async verifyPassword(password: string, hash: string): Promise<boolean> {
    try {
      return await argon2.verify(hash, password);
    } catch (error) {
      throw new Error(`Password verification failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Encrypt question content before storing in IPFS
   * @param questionContent - Question text
   * @param userKey - User's encryption key
   * @returns Encrypted question
   */
  public encryptQuestion(questionContent: string, userKey: Uint8Array): string {
    return this.encrypt(questionContent, userKey);
  }

  /**
   * Decrypt question content from IPFS
   * @param encryptedQuestion - Encrypted question
   * @param userKey - User's encryption key
   * @returns Decrypted question
   */
  public decryptQuestion(encryptedQuestion: string, userKey: Uint8Array): string {
    return this.decrypt(encryptedQuestion, userKey);
  }

  /**
   * Encrypt answer key before storing
   * @param answerKey - Answer key content
   * @param adminKey - Admin's encryption key
   * @returns Encrypted answer key
   */
  public encryptAnswerKey(answerKey: string, adminKey: Uint8Array): string {
    return this.encrypt(answerKey, adminKey);
  }

  /**
   * Decrypt answer key
   * @param encryptedAnswerKey - Encrypted answer key
   * @param adminKey - Admin's encryption key
   * @returns Decrypted answer key
   */
  public decryptAnswerKey(encryptedAnswerKey: string, adminKey: Uint8Array): string {
    return this.decrypt(encryptedAnswerKey, adminKey);
  }

  /**
   * Generate file integrity hash using BLAKE3
   * @param fileBuffer - File buffer
   * @returns File integrity hash
   */
  public generateFileHash(fileBuffer: Buffer): string {
    return this.hashFileBlake3(fileBuffer);
  }

  /**
   * Generate content hash for blockchain storage
   * @param content - Content to hash
   * @returns Content hash
   */
  public generateContentHash(content: string): string {
    return this.hashBlake3(content);
  }

  /**
   * Derive encryption key from user address and secret
   * @param userAddress - User's blockchain address
   * @param secret - Secret phrase or password
   * @returns Derived encryption key
   */
  public deriveKey(userAddress: string, secret: string): Uint8Array {
    try {
      const combined = userAddress + secret;
      const hash = blake3Hash(combined, 'utf8');
      return new Uint8Array(hash.digest().slice(0, this.keyLength));
    } catch (error) {
      throw new Error(`Key derivation failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }
}

export default EncryptionService;


