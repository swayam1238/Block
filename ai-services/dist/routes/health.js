"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const router = (0, express_1.Router)();
// Health check endpoint
router.get('/', (req, res) => {
    res.json({
        status: 'healthy',
        service: 'AI Services',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        memory: process.memoryUsage(),
        environment: process.env.NODE_ENV || 'development'
    });
});
// Detailed health check
router.get('/detailed', (req, res) => {
    const healthCheck = {
        status: 'healthy',
        service: 'AI Services',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        memory: process.memoryUsage(),
        environment: process.env.NODE_ENV || 'development',
        version: process.version,
        platform: process.platform,
        arch: process.arch,
        pid: process.pid,
        features: {
            openai: !!process.env.OPENAI_API_KEY,
            natural: true,
            compromise: true
        }
    };
    res.json(healthCheck);
});
exports.default = router;
//# sourceMappingURL=health.js.map