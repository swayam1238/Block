# 🚀 **GEMINI API SETUP GUIDE**

## **Overview**
This guide will help you set up Google's Gemini API for the AI services in your Decentralized Question Paper System.

## **📋 Prerequisites**

### **Required Accounts**
- **Google Account** - You need a Google account to access Gemini API
- **Google AI Studio Access** - Request access to [Google AI Studio](https://makersuite.google.com/)

## **🔧 Step 1: Get Gemini API Key**

### **1.1 Access Google AI Studio**
1. Go to [Google AI Studio](https://makersuite.google.com/)
2. Sign in with your Google account
3. If you don't have access, request it (usually approved within 24-48 hours)

### **1.2 Create API Key**
1. In Google AI Studio, click on **"Get API key"** in the top right
2. Click **"Create API key in new project"** or select an existing project
3. Copy your API key (it starts with `AIza...`)

**⚠️ Important:** Keep your API key secure and never share it publicly!

## **🔧 Step 2: Install Gemini Dependencies**

### **2.1 Install in AI Services Directory**
```bash
cd ai-services
npm install @google/generative-ai
```

### **2.2 Verify Installation**
```bash
npm list @google/generative-ai
```

## **🔧 Step 3: Configure Environment Variables**

### **3.1 Create Environment File**
```bash
cd ai-services
cp env.example .env
```

### **3.2 Update .env File**
```env
# Server Configuration
PORT=3002
NODE_ENV=development

# Google Gemini Configuration
GEMINI_API_KEY=AIza...your_actual_api_key_here...
GEMINI_MODEL=gemini-pro
GEMINI_MAX_TOKENS=2000
GEMINI_TEMPERATURE=0.7

# AI Service Configuration
AI_SERVICE_ENABLED=true
QUESTION_GENERATION_ENABLED=true
CONTENT_ANALYSIS_ENABLED=true
QUALITY_ASSESSMENT_ENABLED=true

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# CORS Configuration
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:5000

# Logging
LOG_LEVEL=info
LOG_FILE=ai-services.log
```

## **🔧 Step 4: Test Gemini Integration**

### **4.1 Build AI Services**
```bash
cd ai-services
npm run build
```

### **4.2 Start AI Services**
```bash
npm run dev
```

### **4.3 Test API Endpoint**
```bash
# Test health endpoint
curl http://localhost:3002/api/health

# Test question generation (replace with your actual API key)
curl -X POST http://localhost:3002/api/ai/generate-question \
  -H "Content-Type: application/json" \
  -d '{
    "subject": "Mathematics",
    "topic": "Calculus",
    "difficulty": "medium",
    "questionType": "problem_solving",
    "marks": 10
  }'
```

## **🔧 Step 5: Update Other Services**

### **5.1 Backend Configuration**
```bash
cd backend
cp env.example .env
```

Update the backend `.env` file:
```env
# ... other configurations ...

# AI Services Configuration
AI_SERVICE_URL=http://localhost:3002
GEMINI_API_KEY=AIza...your_actual_api_key_here...
```

### **5.2 Frontend Configuration**
Create `.env.local` in the frontend directory:
```env
# ... other configurations ...

# AI Services
REACT_APP_AI_SERVICE_URL=http://localhost:3002
REACT_APP_GEMINI_API_KEY=AIza...your_actual_api_key_here...
```

## **🔧 Step 6: Verify Complete Integration**

### **6.1 Test All Services**
1. **Smart Contracts**: Deploy and test
2. **Backend**: Start and test blockchain connection
3. **AI Services**: Start and test Gemini integration
4. **Frontend**: Start and test complete workflow

### **6.2 Expected Behavior**
- AI services should respond to question generation requests
- Questions should be generated using Gemini AI
- Quality analysis should work with Gemini
- Answer key generation should function properly

## **🔧 Step 7: Production Considerations**

### **7.1 Environment Variables**
- Use production environment variables
- Secure API key storage
- Implement rate limiting
- Monitor API usage

### **7.2 API Key Security**
- Never commit API keys to version control
- Use environment variables or secure key management
- Rotate keys regularly
- Monitor for unauthorized usage

## **🔧 Troubleshooting**

### **Common Issues**

#### **1. API Key Invalid**
```bash
# Error: Gemini API key not configured
# Solution: Check your .env file and ensure GEMINI_API_KEY is set correctly
```

#### **2. Rate Limiting**
```bash
# Error: Rate limit exceeded
# Solution: Implement proper rate limiting and check your quota
```

#### **3. Model Not Available**
```bash
# Error: Model not found
# Solution: Ensure you're using 'gemini-pro' or check available models
```

#### **4. Network Issues**
```bash
# Error: Network error
# Solution: Check internet connection and firewall settings
```

## **📚 Additional Resources**

- [Google AI Studio](https://makersuite.google.com/)
- [Gemini API Documentation](https://ai.google.dev/docs)
- [Gemini API Reference](https://ai.google.dev/api)
- [Google AI Terms of Service](https://ai.google.dev/terms)

## **🎯 Next Steps**

1. **Test Basic Integration**: Ensure Gemini API is working
2. **Customize Prompts**: Adjust prompts for your specific use case
3. **Implement Caching**: Add caching for generated content
4. **Add Error Handling**: Implement robust error handling
5. **Monitor Usage**: Track API usage and costs

---

**🎉 Congratulations!** You now have Gemini AI integrated into your question paper system!


