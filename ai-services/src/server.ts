import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';
import { errorHandler } from './middleware/errorHandler';
import { notFound } from './middleware/notFound';
import aiRoutes from './routes/ai';
import healthRoutes from './routes/health';

// Load environment variables
const path = require('path');
dotenv.config({ path: path.resolve(__dirname, '../.env') });

// Debug environment variables
console.log('🔧 Environment variables loaded:');
console.log('Current working directory:', process.cwd());
console.log('__dirname:', __dirname);
console.log('GEMINI_API_KEY:', process.env.GEMINI_API_KEY ? '***configured***' : 'NOT SET');
console.log('GEMINI_MODEL:', process.env.GEMINI_MODEL || 'not set');
console.log('PORT:', process.env.PORT || 'not set');

const app = express();
const PORT = process.env.PORT || 5001;

// Middleware
app.use(helmet());
app.use(cors());
app.use(morgan('combined'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Routes
app.use('/api/ai', aiRoutes);
app.use('/api/health', healthRoutes);

// Health check
app.get('/', (req, res) => {
  res.json({
    message: 'AI Services Microservice',
    status: 'running',
    timestamp: new Date().toISOString()
  });
});

// Error handling
app.use(notFound);
app.use(errorHandler);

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

export default app;

