import { Router } from 'express';
import { authenticateUser } from '../middleware/auth';
import { ipfsService } from '../services/ipfsService';
import { createError } from '../middleware/errorHandler';
import multer from 'multer';

const router = Router();

// Configure multer for file uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
});

// Get IPFS service status
router.get('/status', async (req, res, next) => {
  try {
    const isAvailable = !ipfsService.mockMode;
    const health = await ipfsService.healthCheck();
    
    res.json({
      success: true,
      data: {
        available: isAvailable,
        healthy: health,
        service: ipfsService.mockMode ? 'Mock IPFS' : 'IPFS Desktop',
        timestamp: new Date().toISOString()
      }
    });
  } catch (error) {
    next(error);
  }
});

// Upload file to IPFS
router.post('/upload', authenticateUser, upload.single('file'), async (req, res, next) => {
  try {
    if (!req.file) {
      throw createError('No file provided', 400);
    }

    const { originalname, buffer, mimetype, size } = req.file;
    
    console.log(`📁 Uploading file: ${originalname} (${size} bytes)`);

    const cid = await ipfsService.uploadFile(buffer, originalname);

    res.json({
      success: true,
      data: {
        cid,
        fileName: originalname,
        fileSize: size,
        mimeType: mimetype,
        gatewayUrl: `https://ipfs.io/ipfs/${cid}`,
        uploadedAt: new Date().toISOString()
      }
    });
  } catch (error) {
    next(error);
  }
});

// Upload JSON data to IPFS
router.post('/upload-json', authenticateUser, async (req, res, next) => {
  try {
    const { data, fileName = 'data.json' } = req.body;

    if (!data) {
      throw createError('Data is required', 400);
    }

    console.log(`📄 Uploading JSON data: ${fileName}`);

    const cid = await ipfsService.uploadJSON(data);

    res.json({
      success: true,
      data: {
        cid,
        fileName,
        dataSize: JSON.stringify(data).length,
        gatewayUrl: `https://ipfs.io/ipfs/${cid}`,
        uploadedAt: new Date().toISOString()
      }
    });
  } catch (error) {
    next(error);
  }
});

// Download file from IPFS
router.get('/download/:cid', authenticateUser, async (req, res, next) => {
  try {
    const { cid } = req.params;

    if (!cid) {
      throw createError('CID is required', 400);
    }

    console.log(`📥 Downloading file: ${cid}`);

    const buffer = await ipfsService.getFile(cid);

    res.setHeader('Content-Type', 'application/octet-stream');
    res.setHeader('Content-Disposition', `attachment; filename="${cid}"`);
    res.send(buffer);
  } catch (error) {
    next(error);
  }
});

// Get JSON data from IPFS
router.get('/json/:cid', authenticateUser, async (req, res, next) => {
  try {
    const { cid } = req.params;

    if (!cid) {
      throw createError('CID is required', 400);
    }

    console.log(`📥 Downloading JSON: ${cid}`);

    const data = await ipfsService.getJSON(cid);

    res.json({
      success: true,
      data: {
        cid,
        content: data,
        gatewayUrl: `https://ipfs.io/ipfs/${cid}`,
        retrievedAt: new Date().toISOString()
      }
    });
  } catch (error) {
    next(error);
  }
});

// Pin file to IPFS
router.post('/pin/:cid', authenticateUser, async (req, res, next) => {
  try {
    const { cid } = req.params;

    if (!cid) {
      throw createError('CID is required', 400);
    }

    console.log(`📌 Pinning file: ${cid}`);

    await ipfsService.pinFile(cid);

    res.json({
      success: true,
      data: {
        cid,
        pinned: true,
        pinnedAt: new Date().toISOString()
      }
    });
  } catch (error) {
    next(error);
  }
});

// Unpin file from IPFS
router.delete('/pin/:cid', authenticateUser, async (req, res, next) => {
  try {
    const { cid } = req.params;

    if (!cid) {
      throw createError('CID is required', 400);
    }

    console.log(`📌 Unpinning file: ${cid}`);

    await ipfsService.unpinFile(cid);

    res.json({
      success: true,
      data: {
        cid,
        pinned: false,
        unpinnedAt: new Date().toISOString()
      }
    });
  } catch (error) {
    next(error);
  }
});

// Get file information
router.get('/info/:cid', authenticateUser, async (req, res, next) => {
  try {
    const { cid } = req.params;

    if (!cid) {
      throw createError('CID is required', 400);
    }

    console.log(`ℹ️ Getting file info: ${cid}`);

    const info = await ipfsService.getFileInfo(cid);

    res.json({
      success: true,
      data: {
        cid,
        info,
        gatewayUrl: `https://ipfs.io/ipfs/${cid}`,
        retrievedAt: new Date().toISOString()
      }
    });
  } catch (error) {
    next(error);
  }
});

// Get IPFS statistics
router.get('/stats', authenticateUser, async (req, res, next) => {
  try {
    console.log('📊 Getting IPFS statistics');

    const stats = await ipfsService.getStats();

    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    next(error);
  }
});

// Upload question to IPFS
router.post('/upload-question', async (req, res, next) => {
  try {
    const questionData = req.body;

    if (!questionData.content) {
      throw createError('Question content is required', 400);
    }

    console.log(`📝 Uploading question to IPFS`);

    const cid = await ipfsService.uploadQuestion(questionData);

    res.json({
      success: true,
      data: {
        cid,
        questionData,
        gatewayUrl: `https://ipfs.io/ipfs/${cid}`,
        uploadedAt: new Date().toISOString()
      }
    });
  } catch (error) {
    next(error);
  }
});

// Upload question paper to IPFS
router.post('/upload-paper', async (req, res, next) => {
  try {
    const { paper, metadata } = req.body;

    if (!paper || !paper.title || !paper.questions) {
      throw createError('Paper title and questions are required', 400);
    }

    console.log(`📄 Uploading question paper to IPFS`);
    console.log(`📄 Paper data:`, { title: paper.title, questionsCount: paper.questions.length });

    // Prepare paper data for IPFS
    const paperData = {
      ...paper,
      metadata: {
        ...metadata,
        uploadedAt: new Date().toISOString()
      }
    };

    const hash = await ipfsService.uploadQuestionPaper(paperData);

    res.json({
      success: true,
      data: {
        hash,
        cid: hash,
        paperData,
        gatewayUrl: `https://ipfs.io/ipfs/${hash}`,
        uploadedAt: new Date().toISOString()
      }
    });
  } catch (error) {
    next(error);
  }
});

// Upload answer key to IPFS
router.post('/upload-answer-key', authenticateUser, async (req, res, next) => {
  try {
    const answerKeyData = req.body;

    if (!answerKeyData.answers) {
      throw createError('Answer key data is required', 400);
    }

    console.log(`🔑 Uploading answer key to IPFS`);

    const cid = await ipfsService.uploadAnswerKey(answerKeyData);

    res.json({
      success: true,
      data: {
        cid,
        answerKeyData,
        gatewayUrl: `https://ipfs.io/ipfs/${cid}`,
        uploadedAt: new Date().toISOString()
      }
    });
  } catch (error) {
    next(error);
  }
});

// Upload discussion message to IPFS
router.post('/upload-message', authenticateUser, async (req, res, next) => {
  try {
    const messageData = req.body;

    if (!messageData.content) {
      throw createError('Message content is required', 400);
    }

    console.log(`💬 Uploading discussion message to IPFS`);

    const cid = await ipfsService.uploadDiscussionMessage(messageData);

    res.json({
      success: true,
      data: {
        cid,
        messageData,
        gatewayUrl: `https://ipfs.io/ipfs/${cid}`,
        uploadedAt: new Date().toISOString()
      }
    });
  } catch (error) {
    next(error);
  }
});

// Health check
router.get('/health', async (req, res, next) => {
  try {
    const health = await ipfsService.healthCheck();
    
    if (health) {
      res.json({
        success: true,
        message: 'IPFS service is healthy',
        data: {
          status: 'healthy',
          service: ipfsService.mockMode ? 'Mock IPFS' : 'IPFS Desktop',
          available: true,
          timestamp: new Date().toISOString()
        }
      });
    } else {
      res.status(503).json({
        success: false,
        message: 'IPFS service is unavailable',
        data: {
          status: 'unhealthy',
          service: ipfsService.mockMode ? 'Mock IPFS' : 'IPFS Desktop',
          available: false,
          timestamp: new Date().toISOString()
        }
      });
    }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    res.status(500).json({
      success: false,
      message: 'IPFS service health check failed',
      error: errorMessage
    });
  }
});

export default router;

