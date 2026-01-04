import { Router, Request } from 'express';
import { blockchainService } from '../services/blockchainService';
import { ipfsService } from '../services/ipfsService';
import { createError } from '../middleware/errorHandler';

const router = Router();

// Add a discussion message
router.post('/messages', async (req: Request, res, next) => {
  try {
    const { content, metadata } = req.body;
    const ZERO_ADDRESS = '0x0000000000000000000000000000000000000000';
    const sender = (req as any).user?.address || req.body?.sender || ZERO_ADDRESS;

    if (!content || content.trim().length === 0) {
      throw createError('Message content is required', 400);
    }

    // Upload message to IPFS
    const messageData = {
      content: content.trim(),
      sender,
      senderRole: (req as any).user?.role || 'unknown',
      timestamp: Date.now(),
      metadata: {
        ...metadata,
        submittedAt: new Date().toISOString()
      }
    };

    const ipfsHash = await ipfsService.uploadDiscussionMessage(messageData);

    // Add message to blockchain
    const txHash = await blockchainService.sendMessage(content.trim(), ipfsHash);

    res.status(201).json({
      success: true,
      message: 'Discussion message added successfully',
      data: {
        ipfsHash,
        transactionHash: txHash,
        timestamp: new Date().toISOString()
      }
    });
  } catch (error) {
    next(error);
  }
});

// Get all discussion messages (with pagination)
router.get('/messages', async (req, res, next) => {
  try {
    const { page = 1, limit = 20, sender } = req.query;

    // TODO: Implement message retrieval with pagination
    res.json({
      success: true,
      message: 'Discussion message retrieval coming soon',
      data: {
        messages: [],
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

// Get messages by sender
router.get('/messages/sender/:address', async (req, res, next) => {
  try {
    const { address } = req.params;
    const { page = 1, limit = 20 } = req.query;

    // TODO: Implement sender-based message retrieval
    res.json({
      success: true,
      message: 'Sender-based message retrieval coming soon',
      data: {
        sender: address,
        messages: [],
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

// Submit an error report (query from college rep)
router.post('/error-report', async (req: Request, res, next) => {
  try {
    const { description, questionId, questionPaperId } = req.body;
    const ZERO_ADDRESS = '0x0000000000000000000000000000000000000000';
    const reportedBy = req.body?.reportedBy || req.body?.reporter || ZERO_ADDRESS;

    if (!description || description.trim().length === 0) {
      throw createError('Description is required', 400);
    }

    // For general queries, use 0 for questionPaperId and questionId
    const paperId = questionPaperId || 0;
    const qId = questionId || 0;
    const severity = 1; // Default to MEDIUM for general queries

    console.log('📝 Submitting error report to blockchain:', {
      questionPaperId: paperId,
      questionId: qId,
      reportedBy,
      description: description.substring(0, 50) + '...'
    });

    // Submit error report to blockchain
    const txHash = await blockchainService.submitErrorReport({
      questionPaperId: paperId,
      questionId: qId,
      description: description.trim(),
      severity,
      reportedBy
    });

    res.status(201).json({
      success: true,
      message: 'Error report submitted successfully',
      data: {
        transactionHash: txHash,
        timestamp: new Date().toISOString()
      }
    });
  } catch (error) {
    next(error);
  }
});

// Submit an error report (legacy endpoint)
router.post('/error-reports', async (req: Request, res, next) => {
  try {
    const { questionPaperId, questionId, description, severity, metadata } = req.body;
    const ZERO_ADDRESS = '0x0000000000000000000000000000000000000000';
    const reporter = (req as any).user?.address || req.body?.reporter || ZERO_ADDRESS;

    if (!description || description.trim().length === 0) {
      throw createError('Description is required', 400);
    }

    // Use defaults if not provided
    const paperId = questionPaperId || 0;
    const qId = questionId || 0;
    const sev = severity !== undefined ? severity : 1; // Default to MEDIUM

    // Validate severity level
    if (![0, 1, 2, 3].includes(sev)) {
      throw createError('Invalid severity level. Must be 0 (Low), 1 (Medium), 2 (High), or 3 (Critical)', 400);
    }

    console.log('📝 Submitting error report to blockchain:', {
      questionPaperId: paperId,
      questionId: qId,
      reporter,
      severity: sev
    });

    // Submit error report to blockchain
    const txHash = await blockchainService.submitErrorReport({
      questionPaperId: paperId,
      questionId: qId,
      description: description.trim(),
      severity: sev,
      reportedBy: reporter
    });

    res.status(201).json({
      success: true,
      message: 'Error report submitted successfully',
      data: {
        transactionHash: txHash,
        severity: sev,
        submittedAt: new Date().toISOString()
      }
    });
  } catch (error) {
    next(error);
  }
});

// Get all error reports (with pagination)
router.get('/error-reports', async (req, res, next) => {
  try {
    const { page = 1, limit = 20, status, severity, reporter } = req.query;

    console.log('📋 Fetching error reports from blockchain...');

    // Get all error reports from blockchain
    const allReports = await blockchainService.getAllErrorReports();

    // Filter by status if provided
    let filteredReports = allReports;
    if (status) {
      const statusMap: { [key: string]: number } = {
        'pending': 0,
        'investigating': 1,
        'resolved': 2,
        'closed': 3
      };
      const statusNum = statusMap[status as string];
      if (statusNum !== undefined) {
        filteredReports = filteredReports.filter((r: any) => r.status === statusNum);
      }
    }

    // Filter by reporter if provided
    if (reporter) {
      filteredReports = filteredReports.filter((r: any) =>
        r.reportedBy.toLowerCase() === (reporter as string).toLowerCase()
      );
    }

    // Filter by severity if provided
    if (severity !== undefined) {
      const sev = parseInt(severity as string);
      filteredReports = filteredReports.filter((r: any) => r.severity === sev);
    }

    // Sort by createdAt (newest first)
    filteredReports.sort((a: any, b: any) => {
      const aTime = a.createdAt instanceof Date ? a.createdAt.getTime() : new Date(a.createdAt).getTime();
      const bTime = b.createdAt instanceof Date ? b.createdAt.getTime() : new Date(b.createdAt).getTime();
      return bTime - aTime;
    });

    // Pagination
    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const start = (pageNum - 1) * limitNum;
    const end = start + limitNum;
    const paginatedReports = filteredReports.slice(start, end).map((report: any) => ({
      id: report.id,
      questionPaperId: report.questionPaperId?.toString() || '0',
      questionId: report.questionId?.toString() || '0',
      reporter: report.reportedBy, // Map for compatibility
      reportedBy: report.reportedBy,
      description: report.description,
      severity: report.severity,
      status: report.status,
      adminNotes: report.adminNotes || '',
      resolution: report.resolution || '',
      createdAt: report.createdAt instanceof Date ? report.createdAt : new Date(report.createdAt),
      updatedAt: report.updatedAt instanceof Date ? report.updatedAt : new Date(report.updatedAt)
    }));

    res.json({
      success: true,
      data: {
        reports: paginatedReports,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total: filteredReports.length,
          pages: Math.ceil(filteredReports.length / limitNum)
        }
      }
    });
  } catch (error) {
    next(error);
  }
});

// Get error reports by status
router.get('/error-reports/status/:status', async (req, res, next) => {
  try {
    const { status } = req.params;
    const { page = 1, limit = 20 } = req.query;

    if (!['pending', 'investigating', 'resolved', 'closed'].includes(status)) {
      throw createError('Invalid status. Must be pending, investigating, resolved, or closed', 400);
    }

    // TODO: Implement status-based error report retrieval
    res.json({
      success: true,
      message: 'Status-based error report retrieval coming soon',
      data: {
        status,
        reports: [],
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

// Get error reports by severity
router.get('/error-reports/severity/:severity', async (req, res, next) => {
  try {
    const { severity } = req.params;
    const { page = 1, limit = 20 } = req.query;

    if (!['0', '1', '2', '3'].includes(severity)) {
      throw createError('Invalid severity level. Must be 0 (Low), 1 (Medium), 2 (High), or 3 (Critical)', 400);
    }

    // TODO: Implement severity-based error report retrieval
    res.json({
      success: true,
      message: 'Severity-based error report retrieval coming soon',
      data: {
        severity: parseInt(severity),
        reports: [],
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

// Get error reports by reporter
router.get('/error-reports/reporter/:address', async (req, res, next) => {
  try {
    const { address } = req.params;
    const { page = 1, limit = 20 } = req.query;

    // TODO: Implement reporter-based error report retrieval
    res.json({
      success: true,
      message: 'Reporter-based error report retrieval coming soon',
      data: {
        reporter: address,
        reports: [],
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

// Update error report status and add resolution (Admin only)
router.patch('/error-reports/:reportId/status', async (req, res, next) => {
  try {
    const { reportId } = req.params;
    const { status, adminNotes, resolution } = req.body;

    if (!reportId || isNaN(parseInt(reportId))) {
      throw createError('Invalid report ID', 400);
    }

    const statusMap: { [key: string]: number } = {
      'pending': 0,
      'investigating': 1,
      'resolved': 2,
      'closed': 3
    };

    const statusNum = statusMap[status as string];
    if (statusNum === undefined) {
      throw createError('Invalid status. Must be pending, investigating, resolved, or closed', 400);
    }

    console.log(`📝 Updating error report ${reportId} status to ${status}...`);

    // Update error report on blockchain
    const txHash = await blockchainService.updateErrorReportStatus({
      reportId: parseInt(reportId),
      status: statusNum,
      adminNotes: adminNotes || '',
      resolution: resolution || ''
    });

    res.json({
      success: true,
      message: 'Error report status updated successfully',
      data: {
        reportId: parseInt(reportId),
        status: statusNum,
        statusName: status,
        adminNotes: adminNotes || '',
        resolution: resolution || '',
        transactionHash: txHash,
        updatedAt: new Date().toISOString()
      }
    });
  } catch (error) {
    next(error);
  }
});

// Get discussion statistics
router.get('/stats/overview', async (req, res, next) => {
  try {
    // TODO: Implement discussion statistics
    res.json({
      success: true,
      message: 'Discussion statistics coming soon',
      data: {
        totalMessages: 0,
        totalErrorReports: 0,
        pendingErrorReports: 0,
        resolvedErrorReports: 0,
        activeDiscussions: 0
      }
    });
  } catch (error) {
    next(error);
  }
});

export default router;
