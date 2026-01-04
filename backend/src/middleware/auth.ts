import { Request, Response, NextFunction } from 'express';
import { ethers } from 'ethers';
import { createError } from './errorHandler';

export interface AuthenticatedRequest extends Request {
  user?: {
    address: string;
    role: string;
    name: string;
    email: string;
  };
}

export const authenticateUser = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw createError('Access token required', 401);
    }

    const token = authHeader.substring(7);
    
    // Verify the JWT token or wallet signature
    // For now, we'll use a simple verification
    // In production, implement proper JWT verification
    
    // Extract user info from token (placeholder)
    const userInfo = await verifyToken(token);
    
    if (!userInfo) {
      throw createError('Invalid or expired token', 401);
    }

    req.user = userInfo;
    next();
  } catch (error) {
    next(error);
  }
};

export const requireRole = (allowedRoles: string[]) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      throw createError('Authentication required', 401);
    }

    if (!allowedRoles.includes(req.user.role)) {
      throw createError('Insufficient permissions', 403);
    }

    next();
  };
};

export const verifyWalletSignature = async (
  message: string,
  signature: string,
  address: string
): Promise<boolean> => {
  try {
    const recoveredAddress = ethers.utils.verifyMessage(message, signature);
    return recoveredAddress.toLowerCase() === address.toLowerCase();
  } catch (error) {
    return false;
  }
};

// Verify blockchain-based authentication token
const verifyToken = async (token: string): Promise<any> => {
  try {
    // Decode the simple token (address:timestamp)
    const decoded = Buffer.from(token, 'base64').toString('utf-8');
    const [address, timestamp] = decoded.split(':');
    
    if (!address || !timestamp) {
      return null;
    }
    
    // Check if token is not too old (24 hours)
    const tokenAge = Date.now() - parseInt(timestamp);
    const maxAge = 24 * 60 * 60 * 1000; // 24 hours
    
    if (tokenAge > maxAge) {
      return null;
    }
    
    // In a real implementation, you'd:
    // 1. Verify the address is registered in the smart contract
    // 2. Get user details from the blockchain
    // 3. Check if the user is active
    
    return {
      address: address.toLowerCase(),
      role: 'contributor', // This should come from blockchain
      name: 'Blockchain User', // This should come from blockchain
      email: `${address}@blockchain.local` // This should come from blockchain
    };
  } catch (error) {
    console.error('Token verification failed:', error);
    return null;
  }
};
