# AI Services Microservice

This microservice provides AI/NLP capabilities for the Decentralized Question Paper Generation & Distribution System.

## Features

- **Spell & Grammar Check**: Advanced text analysis using OpenAI GPT and local NLP libraries
- **Topic Validation**: Validate question topics against subjects and modules
- **Question Generation**: AI-powered question generation with customizable parameters
- **Quality Analysis**: Analyze question quality and provide feedback
- **Answer Key Generation**: Generate comprehensive answer keys
- **Content Analysis**: Analyze various content types for educational purposes

## Tech Stack

- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js
- **AI/ML**: OpenAI GPT-4, Natural.js, Compromise.js
- **Testing**: Jest
- **Build**: TypeScript compiler

## Prerequisites

- Node.js 18+ 
- OpenAI API key (optional, for enhanced features)
- npm or yarn

## Installation

```bash
cd ai-services
npm install
```

## Environment Variables

Create a `.env` file in the root directory:

```env
PORT=3002
NODE_ENV=development
OPENAI_API_KEY=your_openai_api_key_here
```

## Development

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run tests
npm test
```

## API Endpoints

### Health Check
- `GET /api/health` - Basic health check
- `GET /api/health/detailed` - Detailed health information

### AI Services
- `POST /api/ai/spell-check` - Check spelling and grammar
- `POST /api/ai/validate-topic` - Validate topic relevance
- `POST /api/ai/generate-questions` - Generate questions
- `POST /api/ai/analyze-quality` - Analyze question quality
- `POST /api/ai/generate-answer-key` - Generate answer keys
- `POST /api/ai/analyze-content` - Analyze content

## Architecture

The service uses a hybrid approach:
- **Local NLP**: Basic text processing using Natural.js and Compromise.js
- **AI Enhancement**: OpenAI GPT for advanced analysis when available
- **Fallback Mode**: Graceful degradation when AI services are unavailable

## Testing

```bash
npm test
```

Tests cover all major functionality including:
- Spell and grammar checking
- Topic validation
- Question generation
- Quality analysis
- Error handling

## Deployment

The service can be deployed as a standalone microservice or as part of a larger system using Docker.

## Contributing

1. Follow TypeScript best practices
2. Add tests for new features
3. Update documentation
4. Ensure error handling is robust


