import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';

import { Textarea } from '../ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { 
  MessageSquare, 
  Send, 
  User, 
  Clock,
  AlertTriangle
} from 'lucide-react';
import { DiscussionMessage, UserRole } from '../../types';

interface DiscussionForumProps {
  messages: DiscussionMessage[];
  onSendMessage: (content: string) => Promise<void>;
  onReportError?: (messageId: string, description: string) => Promise<void>;
}

const DiscussionForum: React.FC<DiscussionForumProps> = ({
  messages,
  onSendMessage,
  onReportError
}) => {
  const [newMessage, setNewMessage] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [reportingMessage, setReportingMessage] = useState<string | null>(null);
  const [errorDescription, setErrorDescription] = useState('');

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    setIsSending(true);
    try {
      await onSendMessage(newMessage);
      setNewMessage('');
    } catch (error) {
      console.error('Failed to send message:', error);
    } finally {
      setIsSending(false);
    }
  };

  const handleReportError = async (messageId: string) => {
    if (!errorDescription.trim()) return;

    try {
      await onReportError?.(messageId, errorDescription);
      setReportingMessage(null);
      setErrorDescription('');
    } catch (error) {
      console.error('Failed to report error:', error);
    }
  };

  const getRoleBadge = (role: UserRole) => {
    switch (role) {
      case UserRole.ADMIN:
        return <span className="px-2 py-1 bg-red-600 text-white text-xs rounded-full">Admin</span>;
      case UserRole.CONTRIBUTOR:
        return <span className="px-2 py-1 bg-blue-600 text-white text-xs rounded-full">Contributor</span>;
      case UserRole.COLLEGE_REP:
        return <span className="px-2 py-1 bg-green-600 text-white text-xs rounded-full">College Rep</span>;
      default:
        return <span className="px-2 py-1 bg-gray-600 text-white text-xs rounded-full">User</span>;
    }
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleString();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center space-x-3">
        <MessageSquare className="w-8 h-8 text-blue-500" />
        <div>
          <h2 className="text-2xl font-bold text-white">Discussion Forum</h2>
          <p className="text-gray-400">Share ideas, ask questions, and collaborate with the community</p>
        </div>
      </div>

      {/* Messages */}
      <div className="space-y-4 max-h-96 overflow-y-auto">
        {messages.length === 0 ? (
          <Card className="bg-gray-800 border-gray-700">
            <CardContent className="p-8 text-center">
              <MessageSquare className="w-12 h-12 text-gray-500 mx-auto mb-4" />
              <p className="text-gray-400 text-lg">No messages yet</p>
              <p className="text-gray-500 text-sm">Be the first to start a conversation!</p>
            </CardContent>
          </Card>
        ) : (
          messages.map((message) => (
            <Card key={message.id} className="bg-gray-800 border-gray-700">
              <CardContent className="p-4">
                <div className="flex items-start space-x-3">
                  <Avatar className="w-10 h-10">
                    <AvatarImage src="" alt={message.senderId} />
                    <AvatarFallback className="bg-blue-600 text-white">
                      <User className="w-5 h-5" />
                    </AvatarFallback>
                  </Avatar>
                  
                  <div className="flex-1 space-y-2">
                    <div className="flex items-center space-x-2">
                      <span className="font-medium text-white">{message.senderId}</span>
                      {getRoleBadge(message.senderRole)}
                      <span className="text-gray-400 text-sm flex items-center">
                        <Clock className="w-3 h-3 mr-1" />
                        {formatDate(message.createdAt)}
                      </span>
                    </div>
                    
                    <p className="text-gray-200">{message.content}</p>
                    
                    {/* Blockchain Info */}
                    <div className="text-xs text-gray-500 space-y-1">
                      <p>IPFS Hash: {message.ipfsHash}</p>
                      <p>Transaction: {message.blockchainTxHash}</p>
                    </div>

                    {/* Error Report Button */}
                    {onReportError && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setReportingMessage(message.id)}
                        className="text-red-400 border-red-600 hover:bg-red-600 hover:text-white"
                      >
                        <AlertTriangle className="w-4 h-4 mr-2" />
                        Report Error
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Send Message Form */}
      <Card className="bg-gray-800 border-gray-700">
        <CardHeader>
          <CardTitle className="text-white">Send Message</CardTitle>
          <CardDescription className="text-gray-400">
            Share your thoughts with the community
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSendMessage} className="space-y-4">
            <Textarea
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder="Type your message here..."
              className="bg-gray-700 border-gray-600 text-white placeholder-gray-400 min-h-[100px]"
              required
            />
            <div className="flex justify-end">
              <Button
                type="submit"
                disabled={isSending || !newMessage.trim()}
                className="bg-blue-600 hover:bg-blue-700 text-white"
              >
                {isSending ? (
                  <>
                    <Clock className="w-4 h-4 animate-spin mr-2" />
                    Sending...
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4 mr-2" />
                    Send Message
                  </>
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Error Report Modal */}
      {reportingMessage && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <Card className="bg-gray-800 border-gray-700 w-full max-w-md mx-4">
            <CardHeader>
              <CardTitle className="text-white">Report Error</CardTitle>
              <CardDescription className="text-gray-400">
                Describe the issue with this message
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Textarea
                value={errorDescription}
                onChange={(e) => setErrorDescription(e.target.value)}
                placeholder="Describe the error..."
                className="bg-gray-700 border-gray-600 text-white placeholder-gray-400 min-h-[100px]"
                required
              />
              <div className="flex space-x-2">
                <Button
                  onClick={() => {
                    setReportingMessage(null);
                    setErrorDescription('');
                  }}
                  variant="outline"
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button
                  onClick={() => handleReportError(reportingMessage)}
                  disabled={!errorDescription.trim()}
                  className="flex-1 bg-red-600 hover:bg-red-700 text-white"
                >
                  <AlertTriangle className="w-4 h-4 mr-2" />
                  Report Error
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};

export default DiscussionForum;
