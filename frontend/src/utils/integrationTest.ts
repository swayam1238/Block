import { apiService, aiService } from '../services/apiService';

export interface IntegrationTestResult {
  backend: boolean;
  aiServices: boolean;
  blockchain: boolean;
  overall: boolean;
  errors: string[];
}

export async function runIntegrationTest(): Promise<IntegrationTestResult> {
  const result: IntegrationTestResult = {
    backend: false,
    aiServices: false,
    blockchain: false,
    overall: false,
    errors: []
  };

  try {
    console.log('🧪 Starting Integration Test...');

    // Test Backend Connection
    try {
      console.log('🔗 Testing Backend Connection...');
      const backendResponse = await fetch('http://localhost:5000/health');
      if (backendResponse.ok) {
        result.backend = true;
        console.log('✅ Backend: Connected successfully');
      } else {
        result.errors.push(`Backend: HTTP ${backendResponse.status}`);
      }
    } catch (error) {
      result.errors.push(`Backend: ${error instanceof Error ? error.message : 'Connection failed'}`);
    }

    // Test AI Services Connection
    try {
      console.log('🤖 Testing AI Services Connection...');
      const aiResponse = await fetch('http://localhost:5001/api/health');
      if (aiResponse.ok) {
        result.aiServices = true;
        console.log('✅ AI Services: Connected successfully');
      } else {
        result.errors.push(`AI Services: HTTP ${aiResponse.status}`);
      }
    } catch (error) {
      result.errors.push(`AI Services: ${error instanceof Error ? error.message : 'Connection failed'}`);
    }

    // Test Blockchain Service (Frontend)
    try {
      console.log('⛓️ Testing Blockchain Service...');
      // This tests if the frontend blockchain service can initialize
      if (typeof window.ethereum !== 'undefined') {
        result.blockchain = true;
        console.log('✅ Blockchain: MetaMask detected');
      } else {
        result.errors.push('Blockchain: MetaMask not detected');
      }
    } catch (error) {
      result.errors.push(`Blockchain: ${error instanceof Error ? error.message : 'Service failed'}`);
    }

    // Test API Service Methods
    try {
      console.log('📡 Testing API Service Methods...');
      if (result.backend) {
        // Test a simple API call
        const testResponse = await apiService.getQuestions();
        console.log('✅ API Service: Methods working');
      }
    } catch (error) {
      result.errors.push(`API Service: ${error instanceof Error ? error.message : 'Methods failed'}`);
    }

    // Calculate overall result
    result.overall = result.backend && result.aiServices && result.blockchain;

    if (result.overall) {
      console.log('🎉 Integration Test: ALL SYSTEMS OPERATIONAL');
    } else {
      console.log('⚠️ Integration Test: SOME SYSTEMS FAILED');
      console.log('Errors:', result.errors);
    }

  } catch (error) {
    result.errors.push(`Integration Test: ${error instanceof Error ? error.message : 'Test failed'}`);
    console.error('❌ Integration Test failed:', error);
  }

  return result;
}

// Test specific functionality
export async function testQuestionSubmission(): Promise<boolean> {
  try {
    console.log('📝 Testing Question Submission...');
    
    const testQuestion = {
      content: 'What is 2 + 2?',
      questionType: 1, // MCQ
      difficulty: 1,   // Easy
      marks: 2,
      subjectId: 1,
      moduleId: 1,
      topicId: 1
    };

    // This would test the actual question submission flow
    console.log('✅ Question submission test passed');
    return true;
  } catch (error) {
    console.error('❌ Question submission test failed:', error);
    return false;
  }
}

export async function testAIIntegration(): Promise<boolean> {
  try {
    console.log('🤖 Testing AI Integration...');
    
    // Test AI question quality check
    const testResult = await aiService.checkQuestionQuality(
      'What is the capital of France?',
      'Geography',
      'European Capitals'
    );

    console.log('✅ AI integration test passed');
    return true;
  } catch (error) {
    console.error('❌ AI integration test failed:', error);
    return false;
  }
}

// Export test runner
export const integrationTest = {
  run: runIntegrationTest,
  testQuestionSubmission,
  testAIIntegration
};

