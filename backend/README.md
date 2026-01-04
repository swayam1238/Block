# Backend Server - Decentralized Question Paper System

This is the backend server for the Decentralized Question Paper Generation & Distribution System, built with Node.js, Express, and TypeScript.

## 🚀 Features

- **Blockchain Integration**: Ethereum smart contract interaction using ethers.js
- **IPFS Storage**: Decentralized file storage for questions, papers, and metadata
- **AI/NLP Services**: OpenAI GPT-4 integration for content analysis and suggestions
- **Role-Based Access Control**: Contributor, Admin, and College Representative roles
- **RESTful API**: Comprehensive endpoints for all system functionality
- **Security**: Helmet, CORS, and authentication middleware
- **TypeScript**: Full type safety and modern JavaScript features

## 🏗️ Architecture

```
src/
├── config/          # Configuration files
├── controllers/     # Request handlers (to be implemented)
├── middleware/      # Custom middleware
├── routes/          # API route definitions
├── services/        # Business logic services
├── utils/           # Utility functions
└── server.ts        # Main server file
```

## 🛠️ Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Language**: TypeScript
- **Blockchain**: Ethereum (ethers.js)
- **Storage**: IPFS (InterPlanetary File System)
- **AI**: OpenAI GPT-4 API
- **Security**: Helmet, CORS, JWT (planned)

## 📋 Prerequisites

- Node.js 18+ 
- npm or yarn
- Ethereum node (local or testnet)
- IPFS node (optional, fallback available)
- OpenAI API key (optional, fallback available)

## 🚀 Installation

1. **Clone the repository**
   ```bash
   cd backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Configuration**
   Create a `.env` file based on `.env.example`:
   ```bash
   # Server Configuration
   PORT=5000
   NODE_ENV=development
   
   # Frontend URL for CORS
   FRONTEND_URL=http://localhost:3000
   
   # Blockchain Configuration
   ETHEREUM_RPC_URL=http://localhost:8545
   CONTRACT_ADDRESS=0x0000000000000000000000000000000000000000
   PRIVATE_KEY=0x0000000000000000000000000000000000000000000000000000000000000000
   
   # IPFS Configuration
   IPFS_URL=http://localhost:5001
   IPFS_AUTH_TOKEN=
   IPFS_GATEWAY=https://ipfs.io/ipfs
   
   # AI/NLP Configuration
   OPENAI_API_KEY=your_openai_api_key_here
   OPENAI_API_URL=https://api.openai.com/v1
   ```

4. **Build the project**
   ```bash
   npm run build
   ```

5. **Start the server**
   ```bash
   # Production
   npm start
   
   # Development
   npm run dev
   ```

## 📚 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get user profile
- `PUT /api/auth/profile` - Update user profile

### Questions
- `POST /api/questions` - Submit a question
- `GET /api/questions` - Get all questions
- `GET /api/questions/:id` - Get specific question
- `PATCH /api/questions/:id/approve` - Approve question (Admin)
- `PATCH /api/questions/:id/reject` - Reject question (Admin)

### Question Papers
- `POST /api/papers` - Create question paper (Admin)
- `GET /api/papers` - Get all papers
- `GET /api/papers/:id` - Get specific paper
- `PATCH /api/papers/:id/release` - Release paper (Admin)

### Discussion
- `POST /api/discussion/messages` - Add discussion message
- `GET /api/discussion/messages` - Get all messages
- `POST /api/discussion/error-reports` - Submit error report
- `GET /api/discussion/error-reports` - Get error reports

### AI Services
- `GET /api/ai/status` - Check AI service status
- `POST /api/ai/spell-check` - Spell check and grammar
- `POST /api/ai/validate-topic` - Topic validation
- `POST /api/ai/generate-questions` - Generate question suggestions
- `POST /api/ai/analyze-quality` - Analyze question quality

## 🔧 Development

### Scripts
- `npm run dev` - Start development server with hot reload
- `npm run build` - Build TypeScript to JavaScript
- `npm start` - Start production server
- `npm run clean` - Clean build directory

### Code Structure
- **Services**: Business logic and external integrations
- **Routes**: API endpoint definitions
- **Middleware**: Authentication, error handling, etc.
- **Types**: TypeScript interfaces and types

## 🔒 Security Features

- **Helmet**: Security headers
- **CORS**: Cross-origin resource sharing configuration
- **Authentication**: JWT-based authentication (planned)
- **Role-based Access**: Role verification middleware
- **Input Validation**: Request validation and sanitization

## 🌐 Blockchain Integration

The backend integrates with Ethereum smart contracts for:
- User management and authentication
- Question submission and approval
- Question paper creation and distribution
- Error reporting and discussion

## 📁 IPFS Integration

IPFS is used for decentralized storage of:
- Question content and metadata
- Question paper data
- Discussion messages
- Error reports

## 🤖 AI/NLP Services

AI services provide:
- Spell check and grammar correction
- Topic validation and relevance checking
- Question quality analysis
- Question generation suggestions
- Answer key generation

## 🚧 TODO

- [ ] Implement controllers for business logic
- [ ] Add JWT authentication
- [ ] Implement database integration (if needed)
- [ ] Add comprehensive error handling
- [ ] Implement caching layer
- [ ] Add rate limiting
- [ ] Write unit tests
- [ ] Add API documentation (Swagger)
- [ ] Implement file upload handling
- [ ] Add monitoring and logging

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the ISC License.

## 🆘 Support

For support and questions, please refer to the main project documentation or create an issue in the repository.


