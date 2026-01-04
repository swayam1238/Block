import { Router } from 'express';
import { authenticateUser, requireRole, AuthenticatedRequest } from '../middleware/auth';
import { blockchainService } from '../services/blockchainService';
import { createError } from '../middleware/errorHandler';

const router = Router();

// User registration
router.post('/register', async (req, res, next) => {
  try {
    const { name, email, college, role, walletAddress, signature } = req.body;

    // Validate required fields
    if (!name || !email || !college || role === undefined || !walletAddress) {
      throw createError('Missing required fields', 400);
    }

    // Validate role
    if (![0, 1, 2].includes(role)) {
      throw createError('Invalid role. Must be 0 (Contributor), 1 (Admin), or 2 (College Rep)', 400);
    }

    // TODO: Verify wallet signature
    // const isValidSignature = await verifyWalletSignature(message, signature, walletAddress);
    // if (!isValidSignature) {
    //   throw createError('Invalid wallet signature', 401);
    // }

    // Register user on blockchain
    const txHash = await blockchainService.registerUser(name, email, college, role, walletAddress);

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: {
        walletAddress,
        role,
        transactionHash: txHash
      }
    });
  } catch (error) {
    next(error);
  }
});

// User login (wallet-based authentication)
router.post('/login', async (req, res, next) => {
  try {
    const { walletAddress, signature, message } = req.body;

    if (!walletAddress || !signature || !message) {
      throw createError('Missing required fields', 400);
    }

    // TODO: Verify wallet signature
    // const isValidSignature = await verifyWalletSignature(message, signature, walletAddress);
    // if (!isValidSignature) {
    //   throw createError('Invalid wallet signature', 401);
    // }

    // Get user info from blockchain
    const user = await blockchainService.getUser(walletAddress);

    if (!user || !user.isActive) {
      throw createError('User not found or inactive', 404);
    }

    // TODO: Generate JWT token
    const token = 'mock-jwt-token-' + Date.now();

    res.json({
      success: true,
      message: 'Login successful',
      data: {
        user: {
          address: walletAddress,
          name: user.name,
          email: user.email,
          role: user.role,
          college: user.college
        },
        token
      }
    });
  } catch (error) {
    next(error);
  }
});

// Get current user profile
router.get('/profile', authenticateUser, async (req: AuthenticatedRequest, res, next) => {
  try {
    const userAddress = req.user?.address;
    if (!userAddress) {
      throw createError('User not authenticated', 401);
    }

    const user = await blockchainService.getUser(userAddress);

    if (!user || !user.isActive) {
      throw createError('User not found or inactive', 404);
    }

    res.json({
      success: true,
      data: {
        address: userAddress,
        name: user.name,
        email: user.email,
        role: user.role,
        college: user.college,
        isActive: user.isActive,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt
      }
    });
  } catch (error) {
    next(error);
  }
});

// Update user profile
router.put('/profile', authenticateUser, async (req: AuthenticatedRequest, res, next) => {
  try {
    const { name, email, college } = req.body;
    const userAddress = req.user?.address;

    if (!userAddress) {
      throw createError('User not authenticated', 401);
    }

    // TODO: Implement profile update on blockchain
    // For now, return success message
    res.json({
      success: true,
      message: 'Profile update functionality coming soon',
      data: {
        address: userAddress,
        name: name || 'Not updated',
        email: email || 'Not updated',
        college: college || 'Not updated'
      }
    });
  } catch (error) {
    next(error);
  }
});

// Get blockchain network info
router.get('/network-info', async (req, res, next) => {
  try {
    const networkInfo = await blockchainService.getNetworkInfo();
    
    res.json({
      success: true,
      data: networkInfo
    });
  } catch (error) {
    next(error);
  }
});

// Health check for blockchain connection
router.get('/blockchain-health', async (req, res, next) => {
  try {
    const networkInfo = await blockchainService.getNetworkInfo();
    
    res.json({
      success: true,
      message: 'Blockchain connection healthy',
      data: {
        status: 'connected',
        network: networkInfo,
        timestamp: new Date().toISOString()
      }
    });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    res.status(503).json({
      success: false,
      message: 'Blockchain connection failed',
      error: errorMessage
    });
  }
});

export default router;
