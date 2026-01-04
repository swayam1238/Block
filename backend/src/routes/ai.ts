// AI Integration Routes
import express from 'express';
import multer from 'multer';
import { authenticateUser } from '../middleware/auth';
import { aiIntegrationService } from '../services/aiIntegrationService';
import { createError } from '../middleware/errorHandler';

const router = express.Router();

// Configure multer for file uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf', 'text/plain'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only JPEG, PNG, PDF, and TXT files are allowed.'));
    }
  }
});

// AI Health Check
router.get('/health', async (req, res, next) => {
  try {
    const isHealthy = await aiIntegrationService.healthCheck();
    res.json({
      success: true,
      data: {
        aiServiceAvailable: isHealthy,
        timestamp: new Date().toISOString()
      }
    });
  } catch (error) {
    next(error);
  }
});

// Analyze Question Quality
router.post('/analyze-question', authenticateUser, async (req, res, next) => {
  try {
    const { question, answer, subject, topic } = req.body;

    if (!question) {
      throw createError('Question content is required', 400);
    }

    const analysis = await aiIntegrationService.analyzeQuestionQuality(
      question,
      answer,
      subject,
      topic
    );

    res.json({
      success: true,
      data: {
        analysis,
        timestamp: new Date().toISOString()
      }
    });
  } catch (error) {
    next(error);
  }
});

// Generate Question Suggestions
router.post('/suggestions', authenticateUser, async (req, res, next) => {
  try {
    const { question, answer } = req.body;

    if (!question) {
      throw createError('Question content is required', 400);
    }

    const suggestions = await aiIntegrationService.generateQuestionSuggestions(question, answer);

    res.json({
      success: true,
      data: {
        suggestions,
        timestamp: new Date().toISOString()
      }
    });
  } catch (error) {
    next(error);
  }
});

// Parse File Content
router.post('/parse-file', authenticateUser, upload.single('file'), async (req, res, next) => {
  try {
    if (!req.file) {
      throw createError('No file provided', 400);
    }

    const file = req.file as Express.Multer.File;
    const parsedData = await aiIntegrationService.parseFileContent(file);

    res.json({
      success: true,
      data: {
        parsedData,
        fileName: file.originalname,
        fileSize: file.size,
        timestamp: new Date().toISOString()
      }
    });
  } catch (error) {
    next(error);
  }
});

// Generate Questions
router.post('/generate-questions', authenticateUser, async (req, res, next) => {
  try {
    const { subject, module, topic, difficulty, questionType, count, marks } = req.body;

    if (!subject || !topic || !count) {
      throw createError('Subject, topic, and count are required', 400);
    }

    const questions = await aiIntegrationService.generateQuestions({
      subject,
      module: module || 'General',
      topic,
      difficulty: difficulty || 'medium',
      questionType: questionType || 'problem_solving',
      count: parseInt(count),
      marks: parseInt(marks) || 5
    });

    res.json({
      success: true,
      data: {
        questions,
        count: questions.length,
        timestamp: new Date().toISOString()
      }
    });
  } catch (error) {
    next(error);
  }
});

// Generate Answer Key
router.post('/generate-answer-key', authenticateUser, async (req, res, next) => {
  try {
    const { questionPaper } = req.body;

    if (!questionPaper) {
      throw createError('Question paper data is required', 400);
    }

    const answerKey = await aiIntegrationService.generateAnswerKey(questionPaper);

    res.json({
      success: true,
      data: {
        answerKey,
        timestamp: new Date().toISOString()
      }
    });
  } catch (error) {
    next(error);
  }
});

// AI Service Status
router.get('/status', authenticateUser, async (req, res, next) => {
  try {
    const isAvailable = await aiIntegrationService.healthCheck();
    
    res.json({
      success: true,
      data: {
        aiServiceAvailable: isAvailable,
        features: {
          questionAnalysis: isAvailable,
          fileParsing: isAvailable,
          questionGeneration: isAvailable,
          answerKeyGeneration: isAvailable
        },
        timestamp: new Date().toISOString()
      }
    });
  } catch (error) {
    next(error);
  }
});

export default router;