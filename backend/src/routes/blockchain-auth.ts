import { Router } from 'express';
import { ethers } from 'ethers';
import { createError } from '../middleware/errorHandler';

const router = Router();

// Generate a nonce for the user to sign
router.post('/nonce', async (req, res, next) => {
  try {
    const { address } = req.body;
    
    if (!address) {
      throw createError('Wallet address is required', 400);
    }

    // Generate a unique nonce for this address
    const nonce = `Login nonce for ${address} at ${Date.now()}`;
    
    // In a real implementation, you'd store this nonce temporarily
    // For now, we'll just return it
    res.json({
      success: true,
      data: {
        nonce,
        message: `Please sign this message to authenticate: ${nonce}`
      }
    });
  } catch (error) {
    next(error);
  }
});

// Verify wallet signature and return authentication token
router.post('/verify', async (req, res, next) => {
  try {
    const { address, signature, nonce } = req.body;
    
    if (!address || !signature || !nonce) {
      throw createError('Address, signature, and nonce are required', 400);
    }

    // Verify the signature
    const isValid = await verifyWalletSignature(nonce, signature, address);
    
    if (!isValid) {
      throw createError('Invalid signature', 401);
    }

    // In a real implementation, you'd:
    // 1. Check if the user is registered in the smart contract
    // 2. Get user details from the blockchain
    // 3. Generate a JWT token or session
    
    // Determine role (temporary logic until on-chain roles are integrated)
    let role = 'contributor';
    try {
      const adminWallet = new ethers.Wallet(process.env.ADMIN_PRIVATE_KEY as string);
      if (adminWallet.address.toLowerCase() === (address as string).toLowerCase()) {
        role = 'admin';
      }
    } catch (e) {
      // If ADMIN_PRIVATE_KEY is missing or invalid, default to contributor
    }

    // For now, we'll return a simple token that encodes address and timestamp
    const token = Buffer.from(`${address}:${Date.now()}`).toString('base64');
    
    res.json({
      success: true,
      data: {
        token,
        user: {
          address,
          role,
          name: 'Blockchain User',
          email: `${address}@blockchain.local`
        }
      }
    });
  } catch (error) {
    next(error);
  }
});

// Helper function to verify wallet signature
async function verifyWalletSignature(message: string, signature: string, address: string): Promise<boolean> {
  try {
    const recoveredAddress = ethers.utils.verifyMessage(message, signature);
    return recoveredAddress.toLowerCase() === address.toLowerCase();
  } catch (error) {
    console.error('Signature verification failed:', error);
    return false;
  }
}

export default router;







