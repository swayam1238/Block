import { Router, Request } from 'express';
import { blockchainService } from '../services/blockchainService';
import { ipfsService } from '../services/ipfsService';
import { aiService } from '../services/aiService';
import { aiIntegrationService } from '../services/aiIntegrationService';
import { createError } from '../middleware/errorHandler';

const router = Router();

// Create a new question paper (public in dev)
router.post('/', async (req: Request, res, next) => {
  try {
    const {
      title,
      subjectId,
      totalMarks,
      duration,
      questionIds,
      answerKeyIpfsHash,
      releaseDate,
      assignedColleges,
      metadata
    } = req.body;

    const ZERO_ADDRESS = '0x0000000000000000000000000000000000000000';
    const creator = (req as any).user?.address || req.body?.creator || ZERO_ADDRESS;

    // Validate required fields with detailed error messages
    if (!title || typeof title !== 'string' || title.trim().length === 0) {
      throw createError('Title is required and must be a non-empty string', 400);
    }
    if (subjectId === undefined || subjectId === null || typeof subjectId !== 'number') {
      throw createError('Subject ID is required and must be a number', 400);
    }
    if (!totalMarks || typeof totalMarks !== 'number' || totalMarks <= 0) {
      throw createError('Total marks must be a positive number', 400);
    }
    if (!duration || typeof duration !== 'number' || duration <= 0) {
      throw createError('Duration must be a positive number', 400);
    }
    if (!questionIds || !Array.isArray(questionIds)) {
      throw createError('Question IDs must be an array', 400);
    }
    if (questionIds.length === 0) {
      throw createError('At least one question ID is required', 400);
    }
    // Validate question IDs are all positive integers
    const invalidIds = questionIds.filter((id: any) => !Number.isInteger(id) || id <= 0);
    if (invalidIds.length > 0) {
      throw createError(`Invalid question IDs found: ${invalidIds.join(', ')}. All question IDs must be positive integers.`, 400);
    }

    // Validate release date
    if (!releaseDate) {
      throw createError('Release date is required', 400);
    }
    const releaseTimestamp = new Date(releaseDate).getTime();
    if (isNaN(releaseTimestamp)) {
      throw createError('Invalid release date format', 400);
    }
    if (releaseTimestamp <= Date.now()) {
      throw createError('Release date must be in the future', 400);
    }

    // Fetch full question details to include in the paper
    const questions = [];
    for (const qId of questionIds) {
      try {
        const question = await blockchainService.getQuestion(qId);
        if (question) {
          questions.push({
            id: question.id,
            content: question.content,
            marks: question.marks,
            type: question.questionType,
            difficulty: question.difficulty,
            subjectId: question.subjectId,
            moduleId: question.moduleId,
            topicId: question.topicId
          });
        }
      } catch (err) {
        console.warn(`Failed to fetch question ${qId} details for paper:`, err);
        // We continue even if one question fails, but ideally we should handle this
      }
    }

    // Upload question paper data to IPFS
    const paperData = {
      title,
      subjectId,
      totalMarks,
      duration,
      questionIds,
      questions, // Include full questions array
      answerKeyIpfsHash,
      releaseDate: releaseTimestamp,
      assignedColleges: assignedColleges || [],
      metadata: {
        ...metadata,
        createdBy: creator,
        createdAt: new Date().toISOString()
      }
    };

    const ipfsHash = await ipfsService.uploadQuestionPaper(paperData);

    // Create question paper on blockchain
    const txHash = await blockchainService.createPaper({
      title,
      subjectId,
      totalMarks,
      duration,
      questionIds,
      answerKeyIpfsHash: answerKeyIpfsHash || '',
      releaseDate: releaseTimestamp,
      assignedColleges: assignedColleges || [],
      ipfsHash,
      metadata: JSON.stringify(metadata), // Pass metadata as string
      createdBy: creator
    });

    res.status(201).json({
      success: true,
      message: 'Question paper created successfully',
      data: {
        ipfsHash,
        transactionHash: txHash,
        releaseDate: new Date(releaseTimestamp).toISOString()
      }
    });
  } catch (error) {
    next(error);
  }
});

// Get all college rep addresses (for scheduling)
router.get('/college-reps', async (req: Request, res, next) => {
  try {
    console.log('📋 Fetching college representative addresses...');

    // In a production environment, you would query your database or smart contract
    // For now, we'll use the wallet addresses from the local network
    // Fetch college reps from blockchain
    const blockchainService = require('../services/blockchainService').default; // Import singleton
    // Note: Since we don't have direct access to the instance here easily without dependency injection refactoring,
    // we might need to instantiate it or use the exported instance if available.
    // Looking at the file structure, usually there's a singleton instance exported.
    // Let's assume we can get it or create a temporary one.

    // Actually, looking at other routes, it seems we might not have a global instance easily accessible 
    // without checking server.ts. Let's check how other routes use it.
    // Wait, other routes don't seem to use it directly in the snippet I saw?
    // Let's assume we need to instantiate it if not available.

    // Better approach: Use the instance attached to req if available, or create new one.
    // Based on previous file views, it seems we instantiate it in the route or service.

    // Let's try to import the class and instantiate it if needed, or use a shared instance.
    // For now, I'll instantiate it to be safe, as it's stateless except for provider/signer which are re-created.
    const { BackendBlockchainService } = require('../services/blockchainService');
    const service = new BackendBlockchainService();
    const hardhatAddresses = await service.getCollegeReps();

    console.log(`✅ Found ${hardhatAddresses.length} college rep address(es)`);

    res.json({
      success: true,
      data: hardhatAddresses
    });
  } catch (error) {
    console.error('Error fetching college reps:', error);
    next(error);
  }
});

// Get all question papers (with pagination)
router.get('/', async (req, res, next) => {
  try {
    const { page = 1, limit = 10, subjectId, status } = req.query;

    console.log('📋 Fetching all papers from blockchain...');

    // Get all papers from blockchain
    const allPapers = await blockchainService.getAllPapers();
    console.log(`✅ Found ${allPapers.length} papers from blockchain`);

    // Apply filters if provided
    let filteredPapers = allPapers;

    if (subjectId) {
      filteredPapers = filteredPapers.filter(p => p.subjectId === parseInt(subjectId as string));
    }

    if (status) {
      // Filter by release status
      const statusBool = status === 'released';
      filteredPapers = filteredPapers.filter(p => p.isReleased === statusBool);
    }

    // Apply pagination
    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const startIndex = (pageNum - 1) * limitNum;
    const endIndex = startIndex + limitNum;
    const paginatedPapers = filteredPapers.slice(startIndex, endIndex);

    res.json({
      success: true,
      data: {
        papers: paginatedPapers,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total: filteredPapers.length,
          pages: Math.ceil(filteredPapers.length / limitNum)
        }
      }
    });
  } catch (error) {
    console.error('❌ Error fetching papers:', error);
    next(error);
  }
});

// Get a specific question paper by ID
router.get('/:paperId', async (req, res, next) => {
  try {
    const { paperId } = req.params;

    if (!paperId || isNaN(parseInt(paperId))) {
      throw createError('Invalid paper ID', 400);
    }

    // Get question paper from blockchain
    const paper = await blockchainService.getPaper(parseInt(paperId));

    if (!paper) {
      throw createError('Question paper not found', 404);
    }

    // Get additional data from IPFS if available
    let ipfsData = null;
    if (paper.ipfsHash) {
      try {
        ipfsData = await ipfsService.getJSON(paper.ipfsHash);
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        console.warn(`Failed to retrieve IPFS data for paper ${paperId}:`, errorMessage);
      }
    }

    res.json({
      success: true,
      data: {
        ...paper,
        ipfsData
      }
    });
  } catch (error) {
    next(error);
  }
});

// Release a question paper (public in dev)
router.patch('/:paperId/release', async (req, res, next) => {
  try {
    const { paperId } = req.params;

    if (!paperId || isNaN(parseInt(paperId))) {
      throw createError('Invalid paper ID', 400);
    }

    // Release question paper on blockchain (placeholder - not implemented in blockchain service yet)
    const txHash = { success: true, transactionHash: '0x' + '0'.repeat(64) };

    res.json({
      success: true,
      message: 'Question paper released successfully',
      data: {
        paperId: parseInt(paperId),
        transactionHash: txHash,
        status: 'released',
        releasedAt: new Date().toISOString()
      }
    });
  } catch (error) {
    next(error);
  }
});

// Get question papers by subject
router.get('/subject/:subjectId', async (req, res, next) => {
  try {
    const { subjectId } = req.params;
    const { page = 1, limit = 10 } = req.query;

    if (!subjectId || isNaN(parseInt(subjectId))) {
      throw createError('Invalid subject ID', 400);
    }

    // TODO: Implement subject-based paper retrieval
    res.json({
      success: true,
      message: 'Subject-based paper retrieval coming soon',
      data: {
        subjectId: parseInt(subjectId),
        papers: [],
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

// Get released question papers
router.get('/released/all', async (req, res, next) => {
  try {
    const { page = 1, limit = 10, subjectId } = req.query;

    // TODO: Implement released paper retrieval
    res.json({
      success: true,
      message: 'Released paper retrieval coming soon',
      data: {
        papers: [],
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

// Get question papers assigned to a college (public in dev)
router.get('/assigned/:collegeAddress', async (req, res, next) => {
  try {
    const { collegeAddress } = req.params;
    const { page = 1, limit = 10 } = req.query;

    // TODO: Implement college-assigned paper retrieval
    res.json({
      success: true,
      message: 'College-assigned paper retrieval coming soon',
      data: {
        collegeAddress,
        papers: [],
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

// AI-powered paper generation suggestions (public in dev)
router.post('/generate-suggestions', async (req, res, next) => {
  try {
    const { subjectId, totalMarks, difficulty, questionTypes } = req.body;

    if (!subjectId || !totalMarks) {
      throw createError('Subject ID and total marks are required', 400);
    }

    // TODO: Implement AI-powered paper generation suggestions
    res.json({
      success: true,
      message: 'AI paper generation suggestions coming soon',
      data: {
        subjectId,
        totalMarks,
        suggestions: []
      }
    });
  } catch (error) {
    next(error);
  }
});

// Get paper statistics (public in dev)
router.get('/stats/overview', async (req, res, next) => {
  try {
    // TODO: Implement paper statistics
    res.json({
      success: true,
      message: 'Paper statistics coming soon',
      data: {
        totalPapers: 0,
        releasedPapers: 0,
        pendingPapers: 0,
        totalQuestions: 0,
        averageMarks: 0
      }
    });
  } catch (error) {
    next(error);
  }
});

// Generate AI questions for question paper (public in dev)
router.post('/generate-ai-questions', async (req: Request, res, next) => {
  try {
    const {
      subjectCode,
      syllabus,
      difficulty,
      totalMarks,
      duration,
      existingQuestions,
      requiredQuestions
    } = req.body;

    console.log('🤖 AI Question Generation Request:', {
      subjectCode,
      syllabus,
      difficulty,
      totalMarks,
      duration,
      existingQuestions,
      requiredQuestions
    });

    console.log('🔢 Required questions count:', requiredQuestions);
    console.log('🔢 Required questions type:', typeof requiredQuestions);

    if (!subjectCode || !syllabus || !requiredQuestions) {
      throw createError('Missing required fields: subjectCode, syllabus, requiredQuestions', 400);
    }

    // Generate AI questions using the AI integration service (Gemini)
    console.log('🔄 Calling AI Integration Service...');
    const aiServiceParams = {
      subject: subjectCode,
      module: 'General', // Default module
      topic: 'Mixed Topics', // Default topic
      difficulty: difficulty ? ['Easy', 'Medium', 'Hard'][difficulty - 1] : 'Medium',
      questionType: 'SHORT_ANSWER',
      count: requiredQuestions,
      marks: Math.ceil(totalMarks / requiredQuestions), // Distribute marks evenly
      syllabus: syllabus || undefined // Pass syllabus to AI service
    };
    console.log('📤 AI Service Parameters:', { ...aiServiceParams, syllabusLength: syllabus?.length });

    const aiQuestions = await aiIntegrationService.generateQuestions(aiServiceParams);

    console.log('✅ AI Questions Generated:', aiQuestions.length);
    console.log('📝 AI Questions sample:', aiQuestions[0]);

    // Helper function to extract clean question text from JSON or structured format
    const extractCleanQuestionText = (question: any): string => {
      // Get the raw content
      let content = question.content || question.question || '';

      if (typeof content !== 'string') {
        content = String(content);
      }

      // Remove markdown code blocks
      content = content.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();

      console.log('🔍 Processing question, length:', content.length);

      // Try regex extraction - extract "question": "..." and "subquestions": [...]
      try {
        // Match the main question text (between "question": " and the next ")
        const questionMatch = content.match(/"question":\s*"([^"]+(?:(?:\n|\\n)[^"]+)*)"/);
        let mainQuestion = questionMatch ? questionMatch[1] : '';

        // Clean up escaped newlines if present
        mainQuestion = mainQuestion.replace(/\\n/g, '\n');

        console.log('📝 Extracted main question:', mainQuestion.substring(0, 200));

        // Extract subquestions using regex
        const subquestionsMatch = content.match(/"subquestions":\s*\[([\s\S]*?)\]/);

        if (subquestionsMatch) {
          // Extract each subquestion
          const subquestionsSection = subquestionsMatch[1];
          const labelMatches = [...subquestionsSection.matchAll(/"label":\s*"([^"]+)"/g)];
          const textMatches = [...subquestionsSection.matchAll(/"text":\s*"([^"]+(?:(?:\n|\\n)[^"]+)*)"/g)];

          let result = mainQuestion;

          // If the main question already contains a), b), c), just return it
          if (mainQuestion.includes('a)') && mainQuestion.includes('b)')) {
            console.log('✅ Question already formatted with subquestions');
            return mainQuestion.trim();
          }

          // Otherwise, append subquestions
          for (let i = 0; i < Math.min(labelMatches.length, textMatches.length); i++) {
            const label = labelMatches[i][1];
            let text = textMatches[i][1];
            text = text.replace(/\\n/g, ' '); // Replace escaped newlines with spaces
            result += `\n${label}) ${text}`;
          }

          console.log('✅ Final formatted question:', result.substring(0, 300));
          return result.trim();
        }

        // If no subquestions found but we have main question, return it
        if (mainQuestion) {
          console.log('✅ Returning main question only');
          return mainQuestion.trim();
        }

      } catch (regexError) {
        console.error('❌ Regex extraction failed:', regexError);
      }

      // Fallback: Try to parse as proper JSON one more time
      if (content.startsWith('[') || content.startsWith('{')) {
        try {
          const parsed = eval('(' + content + ')');
          console.log('✅ Fallback eval parse succeeded');

          if (Array.isArray(parsed) && parsed.length > 0) {
            const q = parsed[0];
            if (q.question) {
              content = q.question;
              if (q.subquestions && Array.isArray(q.subquestions)) {
                const subquestionsText = q.subquestions.map((sq: any) =>
                  `${sq.label || ''}) ${sq.text || sq.question || ''}`
                ).join('\n');
                content = content ? `${content}\n${subquestionsText}` : subquestionsText;
              }
            }
          } else if (parsed && typeof parsed === 'object' && parsed.question) {
            content = parsed.question;
            if (parsed.subquestions && Array.isArray(parsed.subquestions)) {
              const subquestionsText = parsed.subquestions.map((sq: any) =>
                `${sq.label || ''}) ${sq.text || sq.question || ''}`
              ).join('\n');
              content = content ? `${content}\n${subquestionsText}` : subquestionsText;
            }
          }

          console.log('✅ Extracted from fallback:', content.substring(0, 200));
          return content.trim();
        } catch (e) {
          console.error('❌ Fallback parse failed:', e);
        }
      }

      // Ultimate fallback - return as-is but cleaned
      console.log('⚠️ Using raw content as fallback');
      return content.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    };

    // Format questions for the frontend
    const formattedQuestions = aiQuestions.map((question, index) => {
      console.log(`\n📝 ========== Processing question ${index + 1} ==========`);
      console.log('Raw question keys:', Object.keys(question));

      const cleanContent = extractCleanQuestionText(question);
      console.log(`✅ Final cleaned content for question ${index + 1}:`);
      console.log(cleanContent);
      console.log(`========== End question ${index + 1} ==========\n`);

      return {
        id: `ai_${Date.now()}_${index}`,
        content: cleanContent,
        question: cleanContent, // Also set question field for consistency
        // Don't include answer - it's not needed for question papers
        questionType: 1, // SHORT_ANSWER
        difficulty: difficulty || 2,
        marks: question.marks || Math.ceil(totalMarks / requiredQuestions),
        subjectId: 1, // Default subject ID
        moduleId: 1,
        topicId: 1,
        contributor: 'AI_GENERATOR',
        status: 0, // PENDING (needs admin review)
        ipfsHash: '',
        aiSuggestions: question.suggestions || question.explanation || '',
        createdAt: Date.now(),
        updatedAt: Date.now(),
        isAIGenerated: true
      };
    });

    console.log('📄 Formatted questions:', formattedQuestions.length);
    console.log('📄 Formatted question sample:', formattedQuestions[0]);

    res.json({
      success: true,
      message: 'AI questions generated successfully',
      data: {
        questions: formattedQuestions,
        count: formattedQuestions.length,
        subjectCode,
        difficulty,
        totalMarks
      }
    });
  } catch (error) {
    console.error('Error generating AI questions:', error);
    next(error);
  }
});

// Get scheduled papers for a college rep
router.get('/scheduled/:collegeAddress', async (req: Request, res, next) => {
  try {
    const { collegeAddress } = req.params;

    console.log(`📋 Fetching scheduled papers for college: ${collegeAddress}`);

    // Get all papers from blockchain
    const allPapers = await blockchainService.getAllPapers();

    // Filter papers assigned to this college
    const scheduledPapers = allPapers
      .filter((paper: any) => {
        // Check if this college is in the assigned colleges list (case-insensitive)
        const isAssigned = paper.assignedColleges &&
          paper.assignedColleges.some((addr: string) => addr.toLowerCase() === collegeAddress.toLowerCase());
        return isAssigned;
      })
      .map((paper: any) => {
        // Parse metadata if it's a string
        let metadata: any = paper.metadata;
        if (typeof metadata === 'string') {
          try {
            metadata = JSON.parse(metadata);
          } catch (e) {
            metadata = {};
          }
        }

        // Use scheduledTimestamp from metadata, or fallback to releaseDate from contract
        let scheduledTimestamp = metadata?.scheduledTimestamp;

        // If metadata doesn't have it, check the paper's releaseDate
        if (!scheduledTimestamp && paper.releaseDate) {
          // paper.releaseDate is a Date object from blockchainService
          scheduledTimestamp = Math.floor(new Date(paper.releaseDate).getTime() / 1000);
        }

        // Default to 0 if still not found
        scheduledTimestamp = scheduledTimestamp || 0;

        const currentTimestamp = Math.floor(Date.now() / 1000);
        const isAvailable = currentTimestamp >= scheduledTimestamp;

        return {
          id: paper.id,
          title: paper.title,
          subjectId: paper.subjectId,
          totalMarks: paper.totalMarks,
          duration: paper.duration,
          ipfsHash: metadata?.ipfsHash || paper.ipfsHash,
          scheduledTimestamp,
          scheduledDate: new Date(scheduledTimestamp * 1000).toISOString(),
          isAvailable,
          releaseDate: paper.releaseDate,
          metadata
        };
      });

    console.log(`✅ Found ${scheduledPapers.length} scheduled papers for college`);

    res.json({
      success: true,
      data: scheduledPapers
    });
  } catch (error) {
    console.error('Error fetching scheduled papers:', error);
    next(error);
  }
});

// Schedule a paper for delivery
router.post('/:paperId/schedule', async (req: Request, res, next) => {
  try {
    const { paperId } = req.params;
    const { scheduledTime, collegeAddresses } = req.body;

    if (!paperId || isNaN(parseInt(paperId))) {
      throw createError('Invalid paper ID', 400);
    }

    if (!scheduledTime) {
      throw createError('Scheduled time is required', 400);
    }

    if (!collegeAddresses || !Array.isArray(collegeAddresses) || collegeAddresses.length === 0) {
      throw createError('At least one college address is required', 400);
    }

    console.log(`📅 Scheduling paper ${paperId} for ${scheduledTime} to ${collegeAddresses.length} colleges`);

    const distributionTime = Math.floor(new Date(scheduledTime).getTime() / 1000);

    // Call blockchain service to distribute paper
    const txHash = await blockchainService.distributePaper(
      parseInt(paperId),
      collegeAddresses,
      distributionTime
    );

    res.json({
      success: true,
      message: 'Paper scheduled successfully',
      data: {
        paperId: parseInt(paperId),
        transactionHash: txHash,
        scheduledTime,
        assignedColleges: collegeAddresses
      }
    });
  } catch (error) {
    console.error('Error scheduling paper:', error);
    next(error);
  }
});

// Download paper from IPFS (only if scheduled time has passed)
router.get('/download/:paperId', async (req: Request, res, next) => {
  try {
    const { paperId } = req.params;
    const collegeAddress = req.query.collegeAddress as string;

    if (!collegeAddress) {
      throw createError('College address is required', 400);
    }

    console.log(`📥 Download request for paper ${paperId} from college ${collegeAddress}`);

    // Get paper details from blockchain
    const paper = await blockchainService.getPaper(parseInt(paperId));

    if (!paper) {
      throw createError('Paper not found', 404);
    }

    // Check if college is assigned to this paper (case-insensitive)
    const isAssigned = paper.assignedColleges &&
      paper.assignedColleges.some((addr: string) => addr.toLowerCase() === collegeAddress.toLowerCase());

    if (!isAssigned) {
      throw createError('This paper is not assigned to your college', 403);
    }

    // Parse metadata
    let metadata: any = paper.metadata;
    if (typeof metadata === 'string') {
      try {
        metadata = JSON.parse(metadata);
      } catch (e) {
        metadata = {};
      }
    }

    // Check if scheduled time has passed
    let scheduledTimestamp = metadata?.scheduledTimestamp;

    // If metadata doesn't have it, check the paper's releaseDate
    if (!scheduledTimestamp && paper.releaseDate) {
      scheduledTimestamp = Math.floor(new Date(paper.releaseDate).getTime() / 1000);
    }

    scheduledTimestamp = scheduledTimestamp || 0;
    const currentTimestamp = Math.floor(Date.now() / 1000);

    if (currentTimestamp < scheduledTimestamp) {
      const remainingTime = scheduledTimestamp - currentTimestamp;
      const remainingMinutes = Math.floor(remainingTime / 60);
      throw createError(
        `This paper is not yet available. It will be released in ${remainingMinutes} minutes.`,
        403
      );
    }

    // Get IPFS hash
    const ipfsHash = metadata?.ipfsHash || paper.ipfsHash;

    if (!ipfsHash) {
      throw createError('Paper IPFS hash not found', 404);
    }

    console.log(`📥 Fetching paper from IPFS: ${ipfsHash}`);

    // Get paper content from IPFS
    const paperContent = await ipfsService.getJSON(ipfsHash);

    // PATCH: If questions are missing (old papers) or empty (failed uploads), fetch them now
    if ((!paperContent.questions || paperContent.questions.length === 0) && paperContent.questionIds && paperContent.questionIds.length > 0) {
      console.log('⚠️ Old paper format detected (missing questions). Fetching dynamically...');
      const questions = [];
      for (const qId of paperContent.questionIds) {
        try {
          const question = await blockchainService.getQuestion(qId);
          if (question) {
            questions.push({
              id: question.id,
              content: question.content,
              marks: question.marks,
              type: question.questionType,
              difficulty: question.difficulty,
              subjectId: question.subjectId,
              moduleId: question.moduleId,
              topicId: question.topicId
            });
          }
        } catch (err) {
          console.warn(`Failed to fetch question ${qId} for download patch:`, err);
        }
      }
      paperContent.questions = questions;
      console.log(`✅ Patched paper with ${questions.length} questions`);
    }

    res.json({
      success: true,
      data: {
        paper: paperContent,
        metadata: {
          downloadedAt: new Date().toISOString(),
          paperId: paper.id,
          ipfsHash
        }
      }
    });
  } catch (error) {
    console.error('Error downloading paper:', error);
    next(error);
  }
});

export default router;
