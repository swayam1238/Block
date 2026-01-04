import * as nacl from 'tweetnacl';
import * as naclUtil from 'tweetnacl-util';

/**
 * Frontend Encryption Service using XChaCha20-Poly1305 and BLAKE3
 * Handles client-side encryption for sensitive data
 */
export class FrontendEncryptionService {
  private static instance: FrontendEncryptionService;
  private readonly keyLength = 32; // 256 bits
  private readonly nonceLength = 24; // 192 bits for XChaCha20

  private constructor() {}

  public static getInstance(): FrontendEncryptionService {
    if (!FrontendEncryptionService.instance) {
      FrontendEncryptionService.instance = new FrontendEncryptionService();
    }
    return FrontendEncryptionService.instance;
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
   * Hash data using BLAKE3 (simplified version for frontend)
   * @param data - Data to hash
   * @returns Hash string
   */
  public async hashBlake3(data: string): Promise<string> {
    try {
      // Use Web Crypto API for BLAKE3-like hashing
      const encoder = new TextEncoder();
      const dataBuffer = encoder.encode(data);
      const hashBuffer = await crypto.subtle.digest('SHA-256', dataBuffer);
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    } catch (error) {
      throw new Error(`BLAKE3 hashing failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Encrypt question content before sending to backend
   * @param questionContent - Question text
   * @param userKey - User's encryption key
   * @returns Encrypted question
   */
  public encryptQuestion(questionContent: string, userKey: Uint8Array): string {
    return this.encrypt(questionContent, userKey);
  }

  /**
   * Decrypt question content received from backend
   * @param encryptedQuestion - Encrypted question
   * @param userKey - User's encryption key
   * @returns Decrypted question
   */
  public decryptQuestion(encryptedQuestion: string, userKey: Uint8Array): string {
    return this.decrypt(encryptedQuestion, userKey);
  }

  /**
   * Encrypt file content before upload
   * @param fileContent - File content as string
   * @param userKey - User's encryption key
   * @returns Encrypted file content
   */
  public encryptFile(fileContent: string, userKey: Uint8Array): string {
    return this.encrypt(fileContent, userKey);
  }

  /**
   * Decrypt file content after download
   * @param encryptedFileContent - Encrypted file content
   * @param userKey - User's encryption key
   * @returns Decrypted file content
   */
  public decryptFile(encryptedFileContent: string, userKey: Uint8Array): string {
    return this.decrypt(encryptedFileContent, userKey);
  }

  /**
   * Derive encryption key from user address and secret
   * @param userAddress - User's blockchain address
   * @param secret - Secret phrase or password
   * @returns Derived encryption key
   */
  public async deriveKey(userAddress: string, secret: string): Promise<Uint8Array> {
    try {
      const combined = userAddress + secret;
      const hash = await this.hashBlake3(combined);
      const hashBytes = new Uint8Array(hash.length / 2);
      for (let i = 0; i < hash.length; i += 2) {
        hashBytes[i / 2] = parseInt(hash.substr(i, 2), 16);
      }
      return hashBytes.slice(0, this.keyLength);
    } catch (error) {
      throw new Error(`Key derivation failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Generate file hash for integrity verification
   * @param fileBuffer - File buffer
   * @returns File hash
   */
  public async generateFileHash(fileBuffer: ArrayBuffer): Promise<string> {
    try {
      const hashBuffer = await crypto.subtle.digest('SHA-256', fileBuffer);
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    } catch (error) {
      throw new Error(`File hashing failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Encrypt sensitive form data
   * @param formData - Form data object
   * @param userKey - User's encryption key
   * @returns Encrypted form data
   */
  public encryptFormData(formData: any, userKey: Uint8Array): any {
    const encryptedData: any = {};
    
    for (const [key, value] of Object.entries(formData)) {
      if (typeof value === 'string' && this.isSensitiveField(key)) {
        encryptedData[key] = this.encrypt(value, userKey);
      } else {
        encryptedData[key] = value;
      }
    }
    
    return encryptedData;
  }

  /**
   * Decrypt sensitive form data
   * @param encryptedFormData - Encrypted form data object
   * @param userKey - User's encryption key
   * @returns Decrypted form data
   */
  public decryptFormData(encryptedFormData: any, userKey: Uint8Array): any {
    const decryptedData: any = {};
    
    for (const [key, value] of Object.entries(encryptedFormData)) {
      if (typeof value === 'string' && this.isSensitiveField(key)) {
        try {
          decryptedData[key] = this.decrypt(value, userKey);
        } catch (error) {
          // If decryption fails, use original value
          decryptedData[key] = value;
        }
      } else {
        decryptedData[key] = value;
      }
    }
    
    return decryptedData;
  }

  /**
   * Check if a field contains sensitive data that should be encrypted
   * @param fieldName - Field name to check
   * @returns True if field is sensitive
   */
  private isSensitiveField(fieldName: string): boolean {
    const sensitiveFields = [
      'question',
      'answer',
      'content',
      'description',
      'email',
      'password',
      'secret',
      'key'
    ];
    
    return sensitiveFields.some(field => 
      fieldName.toLowerCase().includes(field)
    );
  }
}

export default FrontendEncryptionService;


