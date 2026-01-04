"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const blockchainService_1 = require("../services/blockchainService");
const ipfsService_1 = require("../services/ipfsService");
const aiIntegrationService_1 = require("../services/aiIntegrationService");
const errorHandler_1 = require("../middleware/errorHandler");
const router = (0, express_1.Router)();
router.post('/', async (req, res, next) => {
    try {
        const { title, subjectId, totalMarks, duration, questionIds, answerKeyIpfsHash, releaseDate, assignedColleges, metadata } = req.body;
        const ZERO_ADDRESS = '0x0000000000000000000000000000000000000000';
        const creator = req.user?.address || req.body?.creator || ZERO_ADDRESS;
        if (!title || typeof title !== 'string' || title.trim().length === 0) {
            throw (0, errorHandler_1.createError)('Title is required and must be a non-empty string', 400);
        }
        if (subjectId === undefined || subjectId === null || typeof subjectId !== 'number') {
            throw (0, errorHandler_1.createError)('Subject ID is required and must be a number', 400);
        }
        if (!totalMarks || typeof totalMarks !== 'number' || totalMarks <= 0) {
            throw (0, errorHandler_1.createError)('Total marks must be a positive number', 400);
        }
        if (!duration || typeof duration !== 'number' || duration <= 0) {
            throw (0, errorHandler_1.createError)('Duration must be a positive number', 400);
        }
        if (!questionIds || !Array.isArray(questionIds)) {
            throw (0, errorHandler_1.createError)('Question IDs must be an array', 400);
        }
        if (questionIds.length === 0) {
            throw (0, errorHandler_1.createError)('At least one question ID is required', 400);
        }
        const invalidIds = questionIds.filter((id) => !Number.isInteger(id) || id <= 0);
        if (invalidIds.length > 0) {
            throw (0, errorHandler_1.createError)(`Invalid question IDs found: ${invalidIds.join(', ')}. All question IDs must be positive integers.`, 400);
        }
        if (!releaseDate) {
            throw (0, errorHandler_1.createError)('Release date is required', 400);
        }
        const releaseTimestamp = new Date(releaseDate).getTime();
        if (isNaN(releaseTimestamp)) {
            throw (0, errorHandler_1.createError)('Invalid release date format', 400);
        }
        if (releaseTimestamp <= Date.now()) {
            throw (0, errorHandler_1.createError)('Release date must be in the future', 400);
        }
        const paperData = {
            title,
            subjectId,
            totalMarks,
            duration,
            questionIds,
            answerKeyIpfsHash,
            releaseDate: releaseTimestamp,
            assignedColleges: assignedColleges || [],
            metadata: {
                ...metadata,
                createdBy: creator,
                createdAt: new Date().toISOString()
            }
        };
        const ipfsHash = await ipfsService_1.ipfsService.uploadQuestionPaper(paperData);
        const txHash = await blockchainService_1.blockchainService.createPaper({
            title,
            subjectId,
            totalMarks,
            duration,
            questionIds,
            answerKeyIpfsHash: answerKeyIpfsHash || '',
            releaseDate: releaseTimestamp,
            assignedColleges: assignedColleges || [],
            ipfsHash,
            metadata: JSON.stringify(metadata),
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
    }
    catch (error) {
        next(error);
    }
});
router.get('/college-reps', async (req, res, next) => {
    try {
        console.log('📋 Fetching college representative addresses...');
        const hardhatAddresses = [];
        console.log(`✅ Found ${hardhatAddresses.length} college rep address(es)`);
        res.json({
            success: true,
            data: hardhatAddresses
        });
    }
    catch (error) {
        console.error('Error fetching college reps:', error);
        next(error);
    }
});
router.get('/', async (req, res, next) => {
    try {
        const { page = 1, limit = 10, subjectId, status } = req.query;
        console.log('📋 Fetching all papers from blockchain...');
        const allPapers = await blockchainService_1.blockchainService.getAllPapers();
        console.log(`✅ Found ${allPapers.length} papers from blockchain`);
        let filteredPapers = allPapers;
        if (subjectId) {
            filteredPapers = filteredPapers.filter(p => p.subjectId === parseInt(subjectId));
        }
        if (status) {
            const statusBool = status === 'released';
            filteredPapers = filteredPapers.filter(p => p.isReleased === statusBool);
        }
        const pageNum = parseInt(page);
        const limitNum = parseInt(limit);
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
    }
    catch (error) {
        console.error('❌ Error fetching papers:', error);
        next(error);
    }
});
router.get('/:paperId', async (req, res, next) => {
    try {
        const { paperId } = req.params;
        if (!paperId || isNaN(parseInt(paperId))) {
            throw (0, errorHandler_1.createError)('Invalid paper ID', 400);
        }
        const paper = await blockchainService_1.blockchainService.getPaper(parseInt(paperId));
        if (!paper) {
            throw (0, errorHandler_1.createError)('Question paper not found', 404);
        }
        let ipfsData = null;
        if (paper.ipfsHash) {
            try {
                ipfsData = await ipfsService_1.ipfsService.getJSON(paper.ipfsHash);
            }
            catch (error) {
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
    }
    catch (error) {
        next(error);
    }
});
router.patch('/:paperId/release', async (req, res, next) => {
    try {
        const { paperId } = req.params;
        if (!paperId || isNaN(parseInt(paperId))) {
            throw (0, errorHandler_1.createError)('Invalid paper ID', 400);
        }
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
    }
    catch (error) {
        next(error);
    }
});
router.get('/subject/:subjectId', async (req, res, next) => {
    try {
        const { subjectId } = req.params;
        const { page = 1, limit = 10 } = req.query;
        if (!subjectId || isNaN(parseInt(subjectId))) {
            throw (0, errorHandler_1.createError)('Invalid subject ID', 400);
        }
        res.json({
            success: true,
            message: 'Subject-based paper retrieval coming soon',
            data: {
                subjectId: parseInt(subjectId),
                papers: [],
                pagination: {
                    page: parseInt(page),
                    limit: parseInt(limit),
                    total: 0,
                    pages: 0
                }
            }
        });
    }
    catch (error) {
        next(error);
    }
});
router.get('/released/all', async (req, res, next) => {
    try {
        const { page = 1, limit = 10, subjectId } = req.query;
        res.json({
            success: true,
            message: 'Released paper retrieval coming soon',
            data: {
                papers: [],
                pagination: {
                    page: parseInt(page),
                    limit: parseInt(limit),
                    total: 0,
                    pages: 0
                }
            }
        });
    }
    catch (error) {
        next(error);
    }
});
router.get('/assigned/:collegeAddress', async (req, res, next) => {
    try {
        const { collegeAddress } = req.params;
        const { page = 1, limit = 10 } = req.query;
        res.json({
            success: true,
            message: 'College-assigned paper retrieval coming soon',
            data: {
                collegeAddress,
                papers: [],
                pagination: {
                    page: parseInt(page),
                    limit: parseInt(limit),
                    total: 0,
                    pages: 0
                }
            }
        });
    }
    catch (error) {
        next(error);
    }
});
router.post('/generate-suggestions', async (req, res, next) => {
    try {
        const { subjectId, totalMarks, difficulty, questionTypes } = req.body;
        if (!subjectId || !totalMarks) {
            throw (0, errorHandler_1.createError)('Subject ID and total marks are required', 400);
        }
        res.json({
            success: true,
            message: 'AI paper generation suggestions coming soon',
            data: {
                subjectId,
                totalMarks,
                suggestions: []
            }
        });
    }
    catch (error) {
        next(error);
    }
});
router.get('/stats/overview', async (req, res, next) => {
    try {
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
    }
    catch (error) {
        next(error);
    }
});
router.post('/generate-ai-questions', async (req, res, next) => {
    try {
        const { subjectCode, syllabus, difficulty, totalMarks, duration, existingQuestions, requiredQuestions } = req.body;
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
            throw (0, errorHandler_1.createError)('Missing required fields: subjectCode, syllabus, requiredQuestions', 400);
        }
        console.log('🔄 Calling AI Integration Service...');
        const aiServiceParams = {
            subject: subjectCode,
            module: 'General',
            topic: 'Mixed Topics',
            difficulty: difficulty ? ['Easy', 'Medium', 'Hard'][difficulty - 1] : 'Medium',
            questionType: 'SHORT_ANSWER',
            count: requiredQuestions,
            marks: Math.ceil(totalMarks / requiredQuestions),
            syllabus: syllabus || undefined
        };
        console.log('📤 AI Service Parameters:', { ...aiServiceParams, syllabusLength: syllabus?.length });
        const aiQuestions = await aiIntegrationService_1.aiIntegrationService.generateQuestions(aiServiceParams);
        console.log('✅ AI Questions Generated:', aiQuestions.length);
        console.log('📝 AI Questions sample:', aiQuestions[0]);
        const extractCleanQuestionText = (question) => {
            let content = question.content || question.question || '';
            if (typeof content !== 'string') {
                content = String(content);
            }
            content = content.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
            console.log('🔍 Processing question, length:', content.length);
            try {
                const questionMatch = content.match(/"question":\s*"([^"]+(?:(?:\n|\\n)[^"]+)*)"/);
                let mainQuestion = questionMatch ? questionMatch[1] : '';
                mainQuestion = mainQuestion.replace(/\\n/g, '\n');
                console.log('📝 Extracted main question:', mainQuestion.substring(0, 200));
                const subquestionsMatch = content.match(/"subquestions":\s*\[([\s\S]*?)\]/);
                if (subquestionsMatch) {
                    const subquestionsSection = subquestionsMatch[1];
                    const labelMatches = [...subquestionsSection.matchAll(/"label":\s*"([^"]+)"/g)];
                    const textMatches = [...subquestionsSection.matchAll(/"text":\s*"([^"]+(?:(?:\n|\\n)[^"]+)*)"/g)];
                    let result = mainQuestion;
                    if (mainQuestion.includes('a)') && mainQuestion.includes('b)')) {
                        console.log('✅ Question already formatted with subquestions');
                        return mainQuestion.trim();
                    }
                    for (let i = 0; i < Math.min(labelMatches.length, textMatches.length); i++) {
                        const label = labelMatches[i][1];
                        let text = textMatches[i][1];
                        text = text.replace(/\\n/g, ' ');
                        result += `\n${label}) ${text}`;
                    }
                    console.log('✅ Final formatted question:', result.substring(0, 300));
                    return result.trim();
                }
                if (mainQuestion) {
                    console.log('✅ Returning main question only');
                    return mainQuestion.trim();
                }
            }
            catch (regexError) {
                console.error('❌ Regex extraction failed:', regexError);
            }
            if (content.startsWith('[') || content.startsWith('{')) {
                try {
                    const parsed = eval('(' + content + ')');
                    console.log('✅ Fallback eval parse succeeded');
                    if (Array.isArray(parsed) && parsed.length > 0) {
                        const q = parsed[0];
                        if (q.question) {
                            content = q.question;
                            if (q.subquestions && Array.isArray(q.subquestions)) {
                                const subquestionsText = q.subquestions.map((sq) => `${sq.label || ''}) ${sq.text || sq.question || ''}`).join('\n');
                                content = content ? `${content}\n${subquestionsText}` : subquestionsText;
                            }
                        }
                    }
                    else if (parsed && typeof parsed === 'object' && parsed.question) {
                        content = parsed.question;
                        if (parsed.subquestions && Array.isArray(parsed.subquestions)) {
                            const subquestionsText = parsed.subquestions.map((sq) => `${sq.label || ''}) ${sq.text || sq.question || ''}`).join('\n');
                            content = content ? `${content}\n${subquestionsText}` : subquestionsText;
                        }
                    }
                    console.log('✅ Extracted from fallback:', content.substring(0, 200));
                    return content.trim();
                }
                catch (e) {
                    console.error('❌ Fallback parse failed:', e);
                }
            }
            console.log('⚠️ Using raw content as fallback');
            return content.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
        };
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
                question: cleanContent,
                questionType: 1,
                difficulty: difficulty || 2,
                marks: question.marks || Math.ceil(totalMarks / requiredQuestions),
                subjectId: 1,
                moduleId: 1,
                topicId: 1,
                contributor: 'AI_GENERATOR',
                status: 0,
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
    }
    catch (error) {
        console.error('Error generating AI questions:', error);
        next(error);
    }
});
router.get('/scheduled/:collegeAddress', async (req, res, next) => {
    try {
        const { collegeAddress } = req.params;
        console.log(`📋 Fetching scheduled papers for college: ${collegeAddress}`);
        const allPapers = await blockchainService_1.blockchainService.getAllPapers();
        const scheduledPapers = allPapers
            .filter((paper) => {
            const isAssigned = paper.assignedColleges &&
                paper.assignedColleges.includes(collegeAddress);
            return isAssigned;
        })
            .map((paper) => {
            let metadata = paper.metadata;
            if (typeof metadata === 'string') {
                try {
                    metadata = JSON.parse(metadata);
                }
                catch (e) {
                    metadata = {};
                }
            }
            const scheduledTimestamp = metadata?.scheduledTimestamp || 0;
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
    }
    catch (error) {
        console.error('Error fetching scheduled papers:', error);
        next(error);
    }
});
router.get('/download/:paperId', async (req, res, next) => {
    try {
        const { paperId } = req.params;
        const collegeAddress = req.query.collegeAddress;
        if (!collegeAddress) {
            throw (0, errorHandler_1.createError)('College address is required', 400);
        }
        console.log(`📥 Download request for paper ${paperId} from college ${collegeAddress}`);
        const paper = await blockchainService_1.blockchainService.getPaper(parseInt(paperId));
        if (!paper) {
            throw (0, errorHandler_1.createError)('Paper not found', 404);
        }
        const isAssigned = paper.assignedColleges &&
            paper.assignedColleges.includes(collegeAddress);
        if (!isAssigned) {
            throw (0, errorHandler_1.createError)('This paper is not assigned to your college', 403);
        }
        let metadata = paper.metadata;
        if (typeof metadata === 'string') {
            try {
                metadata = JSON.parse(metadata);
            }
            catch (e) {
                metadata = {};
            }
        }
        const scheduledTimestamp = metadata?.scheduledTimestamp || 0;
        const currentTimestamp = Math.floor(Date.now() / 1000);
        if (currentTimestamp < scheduledTimestamp) {
            const remainingTime = scheduledTimestamp - currentTimestamp;
            const remainingMinutes = Math.floor(remainingTime / 60);
            throw (0, errorHandler_1.createError)(`This paper is not yet available. It will be released in ${remainingMinutes} minutes.`, 403);
        }
        const ipfsHash = metadata?.ipfsHash || paper.ipfsHash;
        if (!ipfsHash) {
            throw (0, errorHandler_1.createError)('Paper IPFS hash not found', 404);
        }
        console.log(`📥 Fetching paper from IPFS: ${ipfsHash}`);
        const paperContent = await ipfsService_1.ipfsService.getJSON(ipfsHash);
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
    }
    catch (error) {
        console.error('Error downloading paper:', error);
        next(error);
    }
});
exports.default = router;
//# sourceMappingURL=papers.js.map