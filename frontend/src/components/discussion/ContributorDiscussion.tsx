import React from 'react';
import DiscussionForum from './DiscussionForum';

const ContributorDiscussion: React.FC = () => {
  // Mock data - in real app, this would come from API
  const mockMessages: any[] = [];
  
  const handleSendMessage = async (content: string) => {
    // TODO: Implement message sending to backend/blockchain
    console.log('Sending message:', content);
    await new Promise(resolve => setTimeout(resolve, 1000));
    console.log('Message sent successfully');
  };

  const handleReportError = async (messageId: string, description: string) => {
    // TODO: Implement error reporting to backend/blockchain
    console.log('Reporting error for message:', messageId, description);
    await new Promise(resolve => setTimeout(resolve, 1000));
    console.log('Error reported successfully');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-3">
        <h1 className="text-3xl font-bold text-white">Discussion Forum</h1>
      </div>
      
      <DiscussionForum 
        messages={mockMessages}
        onSendMessage={handleSendMessage}
        onReportError={handleReportError}
      />
    </div>
  );
};

export default ContributorDiscussion;
