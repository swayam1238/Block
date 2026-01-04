import React from 'react';

const QuestionManagement: React.FC = () => {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-secondary-100">Question Management</h1>
      </div>
      
      <div className="card">
        <div className="text-center py-12">
          <div className="w-16 h-16 bg-warning-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-warning-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-secondary-100 mb-2">Question Management Coming Soon</h3>
          <p className="text-secondary-400">
            This component will include question approval/rejection workflow, AI suggestions review, and blockchain updates.
          </p>
        </div>
      </div>
    </div>
  );
};

export default QuestionManagement;


