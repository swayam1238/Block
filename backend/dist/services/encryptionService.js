"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.EncryptionService = void 0;
const nacl = __importStar(require("tweetnacl"));
const naclUtil = __importStar(require("tweetnacl-util"));
const argon2 = __importStar(require("argon2"));
const blake3_1 = require("blake3");
class EncryptionService {
    constructor() {
        this.keyLength = 32;
        this.nonceLength = 24;
    }
    static getInstance() {
        if (!EncryptionService.instance) {
            EncryptionService.instance = new EncryptionService();
        }
        return EncryptionService.instance;
    }
    generateKey() {
        return nacl.randomBytes(this.keyLength);
    }
    generateNonce() {
        return nacl.randomBytes(this.nonceLength);
    }
    encrypt(data, key) {
        try {
            const nonce = this.generateNonce();
            const dataBytes = naclUtil.decodeUTF8(data);
            const encrypted = nacl.secretbox(dataBytes, nonce, key);
            const combined = new Uint8Array(nonce.length + encrypted.length);
            combined.set(nonce);
            combined.set(encrypted, nonce.length);
            return naclUtil.encodeBase64(combined);
        }
        catch (error) {
            throw new Error(`Encryption failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
    }
    decrypt(encryptedData, key) {
        try {
            const combined = naclUtil.decodeBase64(encryptedData);
            const nonce = combined.slice(0, this.nonceLength);
            const encrypted = combined.slice(this.nonceLength);
            const decrypted = nacl.secretbox.open(encrypted, nonce, key);
            if (!decrypted) {
                throw new Error('Decryption failed - invalid key or corrupted data');
            }
            return naclUtil.encodeUTF8(decrypted);
        }
        catch (error) {
            throw new Error(`Decryption failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
    }
    hashBlake3(data) {
        try {
            const hash = (0, blake3_1.createHash)(data, 'utf8');
            return hash.digest('hex');
        }
        catch (error) {
            throw new Error(`BLAKE3 hashing failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
    }
    hashFileBlake3(fileBuffer) {
        try {
            const hash = (0, blake3_1.createHash)(fileBuffer);
            return hash.digest('hex');
        }
        catch (error) {
            throw new Error(`File BLAKE3 hashing failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
    }
    async hashPassword(password) {
        try {
            return await argon2.hash(password, {
                type: argon2.argon2id,
                memoryCost: 2 ** 16,
                timeCost: 3,
                parallelism: 1,
                hashLength: 32
            });
        }
        catch (error) {
            throw new Error(`Password hashing failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
    }
    async verifyPassword(password, hash) {
        try {
            return await argon2.verify(hash, password);
        }
        catch (error) {
            throw new Error(`Password verification failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
    }
    encryptQuestion(questionContent, userKey) {
        return this.encrypt(questionContent, userKey);
    }
    decryptQuestion(encryptedQuestion, userKey) {
        return this.decrypt(encryptedQuestion, userKey);
    }
    encryptAnswerKey(answerKey, adminKey) {
        return this.encrypt(answerKey, adminKey);
    }
    decryptAnswerKey(encryptedAnswerKey, adminKey) {
        return this.decrypt(encryptedAnswerKey, adminKey);
    }
    generateFileHash(fileBuffer) {
        return this.hashFileBlake3(fileBuffer);
    }
    generateContentHash(content) {
        return this.hashBlake3(content);
    }
    deriveKey(userAddress, secret) {
        try {
            const combined = userAddress + secret;
            const hash = (0, blake3_1.createHash)(combined, 'utf8');
            return new Uint8Array(hash.digest().slice(0, this.keyLength));
        }
        catch (error) {
            throw new Error(`Key derivation failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
    }
}
exports.EncryptionService = EncryptionService;
exports.default = EncryptionService;
//# sourceMappingURL=encryptionService.js.map