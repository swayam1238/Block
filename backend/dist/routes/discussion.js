"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const blockchainService_1 = require("../services/blockchainService");
const ipfsService_1 = require("../services/ipfsService");
const errorHandler_1 = require("../middleware/errorHandler");
const router = (0, express_1.Router)();
router.post('/messages', async (req, res, next) => {
    try {
        const { content, metadata } = req.body;
        const ZERO_ADDRESS = '0x0000000000000000000000000000000000000000';
        const sender = req.user?.address || req.body?.sender || ZERO_ADDRESS;
        if (!content || content.trim().length === 0) {
            throw (0, errorHandler_1.createError)('Message content is required', 400);
        }
        const messageData = {
            content: content.trim(),
            sender,
            senderRole: req.user?.role || 'unknown',
            timestamp: Date.now(),
            metadata: {
                ...metadata,
                submittedAt: new Date().toISOString()
            }
        };
        const ipfsHash = await ipfsService_1.ipfsService.uploadDiscussionMessage(messageData);
        const txHash = await blockchainService_1.blockchainService.sendMessage(content.trim(), ipfsHash);
        res.status(201).json({
            success: true,
            message: 'Discussion message added successfully',
            data: {
                ipfsHash,
                transactionHash: txHash,
                timestamp: new Date().toISOString()
            }
        });
    }
    catch (error) {
        next(error);
    }
});
router.get('/messages', async (req, res, next) => {
    try {
        const { page = 1, limit = 20, sender } = req.query;
        res.json({
            success: true,
            message: 'Discussion message retrieval coming soon',
            data: {
                messages: [],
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
router.get('/messages/sender/:address', async (req, res, next) => {
    try {
        const { address } = req.params;
        const { page = 1, limit = 20 } = req.query;
        res.json({
            success: true,
            message: 'Sender-based message retrieval coming soon',
            data: {
                sender: address,
                messages: [],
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
router.post('/error-report', async (req, res, next) => {
    try {
        const { description, questionId, questionPaperId } = req.body;
        const ZERO_ADDRESS = '0x0000000000000000000000000000000000000000';
        const reportedBy = req.body?.reportedBy || req.body?.reporter || ZERO_ADDRESS;
        if (!description || description.trim().length === 0) {
            throw (0, errorHandler_1.createError)('Description is required', 400);
        }
        const paperId = questionPaperId || 0;
        const qId = questionId || 0;
        const severity = 1;
        console.log('📝 Submitting error report to blockchain:', {
            questionPaperId: paperId,
            questionId: qId,
            reportedBy,
            description: description.substring(0, 50) + '...'
        });
        const txHash = await blockchainService_1.blockchainService.submitErrorReport({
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
    }
    catch (error) {
        next(error);
    }
});
router.post('/error-reports', async (req, res, next) => {
    try {
        const { questionPaperId, questionId, description, severity, metadata } = req.body;
        const ZERO_ADDRESS = '0x0000000000000000000000000000000000000000';
        const reporter = req.user?.address || req.body?.reporter || ZERO_ADDRESS;
        if (!description || description.trim().length === 0) {
            throw (0, errorHandler_1.createError)('Description is required', 400);
        }
        const paperId = questionPaperId || 0;
        const qId = questionId || 0;
        const sev = severity !== undefined ? severity : 1;
        if (![0, 1, 2, 3].includes(sev)) {
            throw (0, errorHandler_1.createError)('Invalid severity level. Must be 0 (Low), 1 (Medium), 2 (High), or 3 (Critical)', 400);
        }
        console.log('📝 Submitting error report to blockchain:', {
            questionPaperId: paperId,
            questionId: qId,
            reporter,
            severity: sev
        });
        const txHash = await blockchainService_1.blockchainService.submitErrorReport({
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
    }
    catch (error) {
        next(error);
    }
});
router.get('/error-reports', async (req, res, next) => {
    try {
        const { page = 1, limit = 20, status, severity, reporter } = req.query;
        console.log('📋 Fetching error reports from blockchain...');
        const allReports = await blockchainService_1.blockchainService.getAllErrorReports();
        let filteredReports = allReports;
        if (status) {
            const statusMap = {
                'pending': 0,
                'investigating': 1,
                'resolved': 2,
                'closed': 3
            };
            const statusNum = statusMap[status];
            if (statusNum !== undefined) {
                filteredReports = filteredReports.filter((r) => r.status === statusNum);
            }
        }
        if (reporter) {
            filteredReports = filteredReports.filter((r) => r.reportedBy.toLowerCase() === reporter.toLowerCase());
        }
        if (severity !== undefined) {
            const sev = parseInt(severity);
            filteredReports = filteredReports.filter((r) => r.severity === sev);
        }
        filteredReports.sort((a, b) => {
            const aTime = a.createdAt instanceof Date ? a.createdAt.getTime() : new Date(a.createdAt).getTime();
            const bTime = b.createdAt instanceof Date ? b.createdAt.getTime() : new Date(b.createdAt).getTime();
            return bTime - aTime;
        });
        const pageNum = parseInt(page);
        const limitNum = parseInt(limit);
        const start = (pageNum - 1) * limitNum;
        const end = start + limitNum;
        const paginatedReports = filteredReports.slice(start, end).map((report) => ({
            id: report.id,
            questionPaperId: report.questionPaperId?.toString() || '0',
            questionId: report.questionId?.toString() || '0',
            reporter: report.reportedBy,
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
    }
    catch (error) {
        next(error);
    }
});
router.get('/error-reports/status/:status', async (req, res, next) => {
    try {
        const { status } = req.params;
        const { page = 1, limit = 20 } = req.query;
        if (!['pending', 'investigating', 'resolved', 'closed'].includes(status)) {
            throw (0, errorHandler_1.createError)('Invalid status. Must be pending, investigating, resolved, or closed', 400);
        }
        res.json({
            success: true,
            message: 'Status-based error report retrieval coming soon',
            data: {
                status,
                reports: [],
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
router.get('/error-reports/severity/:severity', async (req, res, next) => {
    try {
        const { severity } = req.params;
        const { page = 1, limit = 20 } = req.query;
        if (!['0', '1', '2', '3'].includes(severity)) {
            throw (0, errorHandler_1.createError)('Invalid severity level. Must be 0 (Low), 1 (Medium), 2 (High), or 3 (Critical)', 400);
        }
        res.json({
            success: true,
            message: 'Severity-based error report retrieval coming soon',
            data: {
                severity: parseInt(severity),
                reports: [],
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
router.get('/error-reports/reporter/:address', async (req, res, next) => {
    try {
        const { address } = req.params;
        const { page = 1, limit = 20 } = req.query;
        res.json({
            success: true,
            message: 'Reporter-based error report retrieval coming soon',
            data: {
                reporter: address,
                reports: [],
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
router.patch('/error-reports/:reportId/status', async (req, res, next) => {
    try {
        const { reportId } = req.params;
        const { status, adminNotes, resolution } = req.body;
        if (!reportId || isNaN(parseInt(reportId))) {
            throw (0, errorHandler_1.createError)('Invalid report ID', 400);
        }
        const statusMap = {
            'pending': 0,
            'investigating': 1,
            'resolved': 2,
            'closed': 3
        };
        const statusNum = statusMap[status];
        if (statusNum === undefined) {
            throw (0, errorHandler_1.createError)('Invalid status. Must be pending, investigating, resolved, or closed', 400);
        }
        console.log(`📝 Updating error report ${reportId} status to ${status}...`);
        const txHash = await blockchainService_1.blockchainService.updateErrorReportStatus({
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
    }
    catch (error) {
        next(error);
    }
});
router.get('/stats/overview', async (req, res, next) => {
    try {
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
    }
    catch (error) {
        next(error);
    }
});
exports.default = router;
//# sourceMappingURL=discussion.js.map