import React from 'react';

const SyllabusManagement: React.FC = () => {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-secondary-100">Syllabus Management</h1>
      </div>
      
      <div className="card">
        <div className="text-center py-12">
          <div className="w-16 h-16 bg-success-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-success-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-secondary-100 mb-2">Syllabus Management Coming Soon</h3>
          <p className="text-secondary-400">
            This component will include syllabus PDF upload, AI parsing for modules/topics, and blockchain storage.
          </p>
        </div>
      </div>
    </div>
  );
};

export default SyllabusManagement;


