import { Router } from 'express';
import { AIService } from '../services/aiService';
import multer from 'multer';

const router = Router();
let aiService: AIService | null = null;

// Lazy initialization of AI service
const getAIService = (): AIService => {
  if (!aiService) {
    console.log('🔧 Creating new AI service instance...');
    aiService = new AIService();
  }
  return aiService;
};

// Configure multer for file uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
});

// Spell and grammar check
router.post('/spell-check', async (req, res, next) => {
  try {
    const { text } = req.body;
    if (!text) {
      return res.status(400).json({ success: false, error: 'Text is required' });
    }

    const suggestions = await getAIService().checkSpellingAndGrammar(text);
    return res.json({ success: true, data: suggestions });
  } catch (error) {
    return next(error);
  }
});

// Topic validation
router.post('/validate-topic', async (req, res, next) => {
  try {
    const { topic, subject, module } = req.body;
    if (!topic || !subject) {
      return res.status(400).json({ success: false, error: 'Topic and subject are required' });
    }

    const validation = await getAIService().validateTopic(topic, subject, module);
    return res.json({ success: true, data: validation });
  } catch (error) {
    return next(error);
  }
});

// Question generation
router.post('/generate-questions', async (req, res, next) => {
  try {
    const { subject, module, topic, count, difficulty, marks, syllabus } = req.body;
    console.log('🤖 AI Service received request:', { subject, module, topic, count, difficulty, marks, syllabusLength: syllabus?.length });
    
    if (!subject || !topic || !count) {
      console.log('❌ Missing required fields:', { subject: !!subject, topic: !!topic, count: !!count });
      return res.status(400).json({ success: false, error: 'Subject, topic, and count are required' });
    }

    console.log('🔢 Generating', count, 'questions for', subject, 'with syllabus:', syllabus ? 'Yes' : 'No');
    const questions = await getAIService().generateQuestions(subject, module, topic, count, difficulty, marks, syllabus);
    console.log('✅ Generated', questions.length, 'questions');
    return res.json({ success: true, data: questions });
  } catch (error) {
    console.error('❌ Error in AI service:', error);
    return next(error);
  }
});

// Quality analysis
router.post('/analyze-quality', async (req, res, next) => {
  try {
    const { question, answer, subject, topic } = req.body;
    if (!question || !subject) {
      return res.status(400).json({ success: false, error: 'Question and subject are required' });
    }

    const analysis = await getAIService().analyzeQuestionQuality(question, answer, subject, topic);
    return res.json({ success: true, data: analysis });
  } catch (error) {
    return next(error);
  }
});

// Answer key generation
router.post('/generate-answer-key', async (req, res, next) => {
  try {
    const { question, subject, topic } = req.body;
    if (!question || !subject) {
      return res.status(400).json({ success: false, error: 'Question and subject are required' });
    }

    const answerKey = await getAIService().generateAnswerKey(question, subject, topic);
    return res.json({ success: true, data: answerKey });
  } catch (error) {
    return next(error);
  }
});

// Content analysis
router.post('/analyze-content', async (req, res, next) => {
  try {
    const { content, contentType, subject } = req.body;
    if (!content || !contentType) {
      return res.status(400).json({ success: false, error: 'Content and content type are required' });
    }

    const analysis = await getAIService().analyzeContent(content, contentType, subject);
    return res.json({ success: true, data: analysis });
  } catch (error) {
    return next(error);
  }
});

// NLP Question Quality Check (Frontend Integration)
router.post('/nlp/check-question', async (req, res, next) => {
  try {
    const { questionText, subject, topic } = req.body;
    if (!questionText || !subject) {
      return res.status(400).json({ success: false, error: 'Question text and subject are required' });
    }

    const qualityCheck = await getAIService().checkSpellingAndGrammar(questionText);
    const topicValidation = await getAIService().validateTopic(topic || '', subject, '');
    const contentAnalysis = await getAIService().analyzeContent(questionText, 'question', subject);

    return res.json({
      success: true,
      data: {
        spelling: qualityCheck,
        topicValidation,
        contentAnalysis,
        suggestions: {
          spelling: qualityCheck.suggestions || [],
          grammar: qualityCheck.grammar || [],
          content: contentAnalysis.suggestions || []
        }
      }
    });
  } catch (error) {
    return next(error);
  }
});

// AI Question Generation (Frontend Integration)
router.post('/ai/generate-questions', async (req, res, next) => {
  try {
    const { subject, module, topic, difficulty, questionType, count, marks, syllabus } = req.body;
    console.log('🤖 AI Service received request:', { subject, module, topic, difficulty, questionType, count, marks, syllabusLength: syllabus?.length });
    
    if (!subject || !topic || !count) {
      return res.status(400).json({ success: false, error: 'Subject, topic, and count are required' });
    }

    console.log('🔢 Generating', count, 'questions for', subject, 'with syllabus:', syllabus ? 'Yes' : 'No');
    const questions = await getAIService().generateQuestions(subject, module, topic, count, difficulty, marks, syllabus);
    console.log('✅ Generated', questions.length, 'questions');
    
    return res.json({ success: true, data: questions });
  } catch (error) {
    console.error('❌ AI Service error:', error);
    return next(error);
  }
});

// AI Answer Key Generation (Frontend Integration)
router.post('/ai/generate-answer-key', async (req, res, next) => {
  try {
    const { questionPaper } = req.body;
    if (!questionPaper) {
      return res.status(400).json({ success: false, error: 'Question paper is required' });
    }

    const answerKey = await getAIService().generateAnswerKey(questionPaper, questionPaper.subject, questionPaper.topic);
    return res.json({ success: true, data: answerKey });
  } catch (error) {
    return next(error);
  }
});

// AI Error Detection (Frontend Integration)
router.post('/ai/detect-errors', async (req, res, next) => {
  try {
    const { content, type } = req.body;
    if (!content || !type) {
      return res.status(400).json({ success: false, error: 'Content and type are required' });
    }

    const errorAnalysis = await getAIService().analyzeContent(content, type, '');
    return res.json({ success: true, data: errorAnalysis });
  } catch (error) {
    return next(error);
  }
});

// AI Suggestions endpoint (Frontend Integration)
router.post('/suggestions', async (req, res, next) => {
  try {
    const { question, answer } = req.body;
    if (!question) {
      return res.status(400).json({ success: false, error: 'Question is required' });
    }

    // Get AI suggestions for the question
    const suggestions = await getAIService().getQuestionSuggestions(question, answer);
    
    return res.json({ 
      success: true, 
      data: {
        suggestions: suggestions,
        confidence: 0.8
      }
    });
  } catch (error) {
    return next(error);
  }
});

// AI File Parsing (Frontend Integration)
router.post('/ai/parse-question-file', upload.single('file'), async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, error: 'No file provided' });
    }

    const file = req.file;
    const parsedData = await getAIService().parseQuestionFile(file);
    return res.json({ success: true, data: parsedData });
  } catch (error) {
    return next(error);
  }
});

// Syllabus Analysis (Frontend Integration)
router.post('/ai/analyze-syllabus', async (req, res, next) => {
  try {
    // This would handle file upload and syllabus parsing
    // For now, return a mock response
    return res.json({
      success: true,
      data: {
        subjects: ['Mathematics', 'Physics', 'Chemistry', 'Biology'],
        modules: {
          'Mathematics': ['Algebra', 'Calculus', 'Geometry', 'Statistics', 'Trigonometry'],
          'Physics': ['Mechanics', 'Thermodynamics', 'Electromagnetism', 'Optics', 'Modern Physics'],
          'Chemistry': ['Organic Chemistry', 'Inorganic Chemistry', 'Physical Chemistry', 'Analytical Chemistry', 'Biochemistry'],
          'Biology': ['Cell Biology', 'Genetics', 'Ecology', 'Evolution', 'Physiology']
        },
        topics: {
          'Mathematics': {
            'Algebra': ['Linear Equations', 'Quadratic Equations', 'Polynomials', 'Matrices'],
            'Calculus': ['Derivatives', 'Integrals', 'Limits', 'Series'],
            'Geometry': ['Euclidean Geometry', 'Analytic Geometry', 'Trigonometry', 'Vectors']
          }
        }
      }
    });
  } catch (error) {
    return next(error);
  }
});

export default router;

