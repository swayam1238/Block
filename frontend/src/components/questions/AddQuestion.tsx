import React from 'react';
import QuestionForm from './QuestionForm';

const AddQuestion: React.FC = () => {
  const handleSubmit = async (questionData: any) => {
    // Implement question submission to backend/blockchain (placeholder implementation)
    // In production, this would call a smart contract function to submit the question
    console.log('Submitting question:', questionData);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // For now, just log the data
    console.log('Question submitted successfully');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-3">
        <h1 className="text-3xl font-bold text-white">Submit New Question</h1>
      </div>
      
      <QuestionForm onSubmit={handleSubmit} />
    </div>
  );
};

export default AddQuestion;
