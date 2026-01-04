import { Router, Request } from 'express';
import { blockchainService } from '../services/blockchainService';
import { ipfsService } from '../services/ipfsService';
import { aiService } from '../services/aiService';
import { createError } from '../middleware/errorHandler';

const router = Router();

// Submit a new question (public in dev)
router.post('/', async (req: Request, res, next) => {
  try {
    const {
      content,
      questionType,
      difficulty,
      marks,
      subjectId,
      moduleId,
      topicId,
      metadata
    } = req.body;

    // If not authenticated, accept contributor from body or mark as anonymous
    // If not authenticated, accept contributor from body or mark as anonymous
    const ZERO_ADDRESS = '0x0000000000000000000000000000000000000000';
    const contributor = (req as any).user?.address || req.body?.contributor || ZERO_ADDRESS;

    // Validate required fields
    if (!content || questionType === undefined || difficulty === undefined || !marks ||
      subjectId === undefined || moduleId === undefined || topicId === undefined) {
      throw createError('Missing required fields', 400);
    }

    // AI-powered content analysis
    const aiSuggestions = await aiService.checkSpellingAndGrammar(content);

    // Topic validation
    const topicValidation = await aiService.validateTopic(
      content,
      'Subject', // TODO: Get actual subject name
      'Module',  // TODO: Get actual module name
      'Topic'    // TODO: Get actual topic name
    );

    // Upload question content to IPFS
    const questionData = {
      content,
      questionType,
      difficulty,
      marks,
      subjectId,
      moduleId,
      topicId,
      contributor,
      metadata: {
        ...metadata,
        aiSuggestions,
        topicValidation,
        submittedAt: new Date().toISOString()
      }
    };

    const ipfsHash = await ipfsService.uploadQuestion(questionData);

    // Submit question to blockchain
    const result = await blockchainService.submitQuestion({
      content,
      questionType,
      difficulty,
      marks,
      subjectId,
      moduleId,
      topicId,
      ipfsHash
    });

    res.status(201).json({
      success: true,
      message: 'Question submitted successfully',
      data: {
        ipfsHash,
        transactionHash: result.transactionHash,
        questionId: result.questionId,
        aiSuggestions,
        topicValidation
      }
    });
  } catch (error) {
    next(error);
  }
});

// Get all questions (with pagination)
router.get('/', async (req, res, next) => {
  try {
    const { page = 1, limit = 10, status, contributor, subjectId } = req.query;

    // TODO: Implement pagination and filtering
    // For now, return a placeholder response
    res.json({
      success: true,
      message: 'Question retrieval functionality coming soon',
      data: {
        questions: [],
        pagination: {
          page: parseInt(page as string),
          limit: parseInt(limit as string),
          total: 0,
          pages: 0
        }
      }
    });
  } catch (error) {
    next(error);
  }
});

// Get a specific question by ID
router.get('/:questionId', async (req, res, next) => {
  try {
    const { questionId } = req.params;

    if (!questionId || isNaN(parseInt(questionId))) {
      throw createError('Invalid question ID', 400);
    }

    // Get question from blockchain
    const question = await blockchainService.getQuestion(parseInt(questionId));

    if (!question) {
      throw createError('Question not found', 404);
    }

    // Get additional data from IPFS if available
    let ipfsData = null;
    if (question.ipfsHash) {
      try {
        ipfsData = await ipfsService.getJSON(question.ipfsHash);
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        console.warn(`Failed to retrieve IPFS data for question ${questionId}:`, errorMessage);
      }
    }

    res.json({
      success: true,
      data: {
        ...question,
        ipfsData
      }
    });
  } catch (error) {
    next(error);
  }
});

// Approve a question (public in dev)
router.patch('/:questionId/approve', async (req, res, next) => {
  try {
    const { questionId } = req.params;

    if (!questionId || isNaN(parseInt(questionId))) {
      throw createError('Invalid question ID', 400);
    }

    // Approve question on blockchain
    const txHash = await blockchainService.approveQuestion(questionId);

    res.json({
      success: true,
      message: 'Question approved successfully',
      data: {
        questionId: parseInt(questionId),
        transactionHash: txHash,
        status: 'approved'
      }
    });
  } catch (error) {
    next(error);
  }
});

// Reject a question (public in dev)
router.patch('/:questionId/reject', async (req, res, next) => {
  try {
    const { questionId } = req.params;
    const { reason } = req.body;

    if (!questionId || isNaN(parseInt(questionId))) {
      throw createError('Invalid question ID', 400);
    }

    if (!reason) {
      throw createError('Rejection reason is required', 400);
    }

    // Reject question on blockchain
    const txHash = await blockchainService.rejectQuestion(questionId, reason);

    res.json({
      success: true,
      message: 'Question rejected successfully',
      data: {
        questionId: parseInt(questionId),
        transactionHash: txHash,
        status: 'rejected',
        reason
      }
    });
  } catch (error) {
    next(error);
  }
});

// Get questions by contributor
router.get('/contributor/:address', async (req, res, next) => {
  try {
    const { address } = req.params;
    const { page = 1, limit = 10 } = req.query;

    // TODO: Implement contributor question retrieval
    res.json({
      success: true,
      message: 'Contributor question retrieval coming soon',
      data: {
        contributor: address,
        questions: [],
        pagination: {
          page: parseInt(page as string),
          limit: parseInt(limit as string),
          total: 0,
          pages: 0
        }
      }
    });
  } catch (error) {
    next(error);
  }
});

// Get questions by status
router.get('/status/:status', async (req, res, next) => {
  try {
    const { status } = req.params;
    const { page = 1, limit = 100 } = req.query;

    if (!['pending', 'approved', 'rejected'].includes(status)) {
      throw createError('Invalid status. Must be pending, approved, or rejected', 400);
    }

    // Map status string to number: pending=0, approved=1, rejected=2
    const statusMap: { [key: string]: number } = {
      'pending': 0,
      'approved': 1,
      'rejected': 2
    };

    const statusNumber = statusMap[status];

    // Get all questions from blockchain and filter by status
    const allQuestions = await blockchainService.getAllQuestions();
    console.log(`📊 Total questions fetched: ${allQuestions.length}`);
    console.log(`🔍 Filtering for status: ${status} (${statusNumber})`);

    // Filter questions by status
    const filteredQuestions = allQuestions.filter(q => {
      const questionStatus = typeof q.status === 'number' ? q.status : parseInt(q.status);
      console.log(`Question ${q.id} status: ${questionStatus} (expected: ${statusNumber})`);
      return questionStatus === statusNumber;
    });

    console.log(`✅ Found ${filteredQuestions.length} questions with status ${status}`);

    // Apply pagination
    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const startIndex = (pageNum - 1) * limitNum;
    const endIndex = startIndex + limitNum;
    const paginatedQuestions = filteredQuestions.slice(startIndex, endIndex);

    res.json({
      success: true,
      data: {
        status,
        questions: paginatedQuestions,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total: filteredQuestions.length,
          pages: Math.ceil(filteredQuestions.length / limitNum)
        }
      }
    });
  } catch (error) {
    next(error);
  }
});

// AI-powered question analysis (public in dev)
router.post('/:questionId/analyze', async (req, res, next) => {
  try {
    const { questionId } = req.params;

    if (!questionId || isNaN(parseInt(questionId))) {
      throw createError('Invalid question ID', 400);
    }

    // Get question from blockchain
    const question = await blockchainService.getQuestion(parseInt(questionId));

    if (!question) {
      throw createError('Question not found', 404);
    }

    // Analyze question quality
    const qualityAnalysis = await aiService.analyzeQuestionQuality(question.content);

    // Generate answer key suggestion
    const answerKey = await aiService.generateAnswerKey(question.content, 'Question');

    res.json({
      success: true,
      data: {
        questionId: parseInt(questionId),
        qualityAnalysis,
        answerKey,
        timestamp: new Date().toISOString()
      }
    });
  } catch (error) {
    next(error);
  }
});

// Get AI suggestions for question improvement (public in dev)
router.post('/suggestions', async (req, res, next) => {
  try {
    const { content, topic, difficulty, questionType } = req.body;

    if (!content || !topic) {
      throw createError('Content and topic are required', 400);
    }

    // Get AI suggestions
    const suggestions = await aiService.generateQuestionSuggestions(
      topic,
      difficulty || 'medium',
      questionType || 'SHORT_ANSWER'
    );

    res.json({
      success: true,
      data: {
        suggestions,
        topic,
        difficulty: difficulty || 'medium',
        questionType: questionType || 'SHORT_ANSWER'
      }
    });
  } catch (error) {
    next(error);
  }
});

export default router;
