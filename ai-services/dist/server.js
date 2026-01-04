"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const morgan_1 = __importDefault(require("morgan"));
const dotenv_1 = __importDefault(require("dotenv"));
const errorHandler_1 = require("./middleware/errorHandler");
const notFound_1 = require("./middleware/notFound");
const ai_1 = __importDefault(require("./routes/ai"));
const health_1 = __importDefault(require("./routes/health"));
// Load environment variables
dotenv_1.default.config();
const app = (0, express_1.default)();
const PORT = process.env.PORT || 5001;
// Middleware
app.use((0, helmet_1.default)());
app.use((0, cors_1.default)());
app.use((0, morgan_1.default)('combined'));
app.use(express_1.default.json({ limit: '10mb' }));
app.use(express_1.default.urlencoded({ extended: true, limit: '10mb' }));
// Routes
app.use('/api/ai', ai_1.default);
app.use('/api/health', health_1.default);
// Health check
app.get('/', (req, res) => {
    res.json({
        message: 'AI Services Microservice',
        status: 'running',
        timestamp: new Date().toISOString()
    });
});
// Error handling
app.use(notFound_1.notFound);
app.use(errorHandler_1.errorHandler);
// Start server
app.listen(PORT, () => {
    console.log(`🚀 AI Services running on port ${PORT}`);
    console.log(`📊 Health check: http://localhost:${PORT}/api/health`);
    console.log(`🤖 AI endpoints: http://localhost:${PORT}/api/ai`);
    console.log(`📝 Available endpoints:`);
    console.log(`   • POST /api/ai/suggestions - Get AI suggestions for questions`);
    console.log(`   • POST /api/ai/nlp/check-question - NLP quality check`);
    console.log(`   • POST /api/ai/ai/generate-questions - Generate questions`);
    console.log(`   • POST /api/ai/ai/parse-question-file - Parse question files`);
    console.log(`   • POST /api/ai/spell-check - Spell and grammar check`);
    console.log(`   • POST /api/ai/validate-topic - Topic validation`);
    console.log(`   • POST /api/ai/analyze-quality - Quality analysis`);
    console.log(`   • POST /api/ai/analyze-content - Content analysis`);
});
exports.default = app;
//# sourceMappingURL=server.js.map