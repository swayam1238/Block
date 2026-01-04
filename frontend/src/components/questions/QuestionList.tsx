import React, { useState } from 'react';
import { Card, CardContent } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { 
  Eye, 
  Edit, 
  Trash2, 
  CheckCircle, 
  XCircle, 
  Clock,
  FileText,
  BarChart3
} from 'lucide-react';
import { Question, QuestionStatus, DifficultyLevel } from '../../types';

interface QuestionListProps {
  questions: Question[];
  onView: (question: Question) => void;
  onEdit?: (question: Question) => void;
  onDelete?: (question: Question) => void;
  onApprove?: (question: Question) => void;
  onReject?: (question: Question) => void;
  showActions?: boolean;
}

const QuestionList: React.FC<QuestionListProps> = ({
  questions,
  onView,
  onEdit,
  onDelete,
  onApprove,
  onReject,
  showActions = true
}) => {
  const [selectedStatus, setSelectedStatus] = useState<string>('all');

  const filteredQuestions = selectedStatus === 'all' 
    ? questions 
    : questions.filter(q => q.status === selectedStatus);

  const getStatusBadge = (status: QuestionStatus) => {
    switch (status) {
      case QuestionStatus.APPROVED:
        return <Badge className="bg-green-600 text-white">Approved</Badge>;
      case QuestionStatus.REJECTED:
        return <Badge className="bg-red-600 text-white">Rejected</Badge>;
      case QuestionStatus.PENDING:
        return <Badge className="bg-yellow-600 text-white">Pending</Badge>;
      default:
        return <Badge className="bg-gray-600 text-white">{status}</Badge>;
    }
  };

  const getDifficultyBadge = (difficulty: DifficultyLevel) => {
    switch (difficulty) {
      case DifficultyLevel.EASY:
        return <Badge className="bg-green-500 text-white">Easy</Badge>;
      case DifficultyLevel.MEDIUM:
        return <Badge className="bg-yellow-500 text-white">Medium</Badge>;
      case DifficultyLevel.HARD:
        return <Badge className="bg-red-500 text-white">Hard</Badge>;
      default:
        return <Badge className="bg-gray-500 text-white">{difficulty}</Badge>;
    }
  };

  const getQuestionTypeIcon = (type: string) => {
    switch (type) {
      case 'mcq':
        return <BarChart3 className="w-4 h-4" />;
      case 'short_answer':
        return <FileText className="w-4 h-4" />;
      case 'long_answer':
        return <FileText className="w-4 h-4" />;
      default:
        return <FileText className="w-4 h-4" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Filter Controls */}
      <div className="flex items-center space-x-4">
        <h3 className="text-lg font-semibold text-white">Questions</h3>
        <select
          value={selectedStatus}
          onChange={(e) => setSelectedStatus(e.target.value)}
          className="bg-gray-700 border border-gray-600 text-white px-3 py-1 rounded-md"
        >
          <option value="all">All Status</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
        <span className="text-gray-400 text-sm">
          {filteredQuestions.length} of {questions.length} questions
        </span>
      </div>

      {/* Questions List */}
      <div className="space-y-4">
        {filteredQuestions.map((question) => (
          <Card key={question.id} className="bg-gray-800 border-gray-700">
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div className="flex-1 space-y-3">
                  {/* Question Header */}
                  <div className="flex items-center space-x-3">
                    {getQuestionTypeIcon(question.type)}
                    <div className="flex items-center space-x-2">
                      {getStatusBadge(question.status)}
                      {getDifficultyBadge(question.difficulty)}
                      <Badge className="bg-blue-500 text-white">{question.marks} marks</Badge>
                    </div>
                  </div>

                  {/* Question Content */}
                  <div>
                    <p className="text-white text-sm line-clamp-3">
                      {question.content}
                    </p>
                  </div>

                  {/* Question Metadata */}
                  <div className="flex items-center space-x-4 text-sm text-gray-400">
                    <span>Subject: {question.subjectId}</span>
                    <span>Module: {question.moduleId}</span>
                    <span>Topic: {question.topicId}</span>
                    <span>Contributor: {question.contributorId}</span>
                  </div>

                  {/* AI Suggestions */}
                  {question.aiSuggestions && question.aiSuggestions.length > 0 && (
                    <div className="bg-blue-900/20 border border-blue-700 rounded-md p-3">
                      <p className="text-blue-300 text-sm font-medium mb-2">AI Suggestions:</p>
                      <ul className="text-blue-200 text-sm space-y-1">
                        {question.aiSuggestions.map((suggestion, index) => (
                          <li key={index} className="flex items-start space-x-2">
                            <span className="text-blue-400">•</span>
                            <span>{suggestion}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                {/* Action Buttons */}
                {showActions && (
                  <div className="flex flex-col space-y-2 ml-4">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => onView(question)}
                      className="text-blue-400 border-blue-600 hover:bg-blue-600 hover:text-white"
                    >
                      <Eye className="w-4 h-4" />
                    </Button>

                    {onEdit && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => onEdit(question)}
                        className="text-green-400 border-green-600 hover:bg-green-600 hover:text-white"
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                    )}

                    {onDelete && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => onDelete(question)}
                        className="text-red-400 border-red-600 hover:bg-red-600 hover:text-white"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    )}

                    {/* Admin Actions */}
                    {question.status === QuestionStatus.PENDING && onApprove && onReject && (
                      <>
                        <Button
                          size="sm"
                          className="bg-green-600 hover:bg-green-700 text-white"
                          onClick={() => onApprove(question)}
                        >
                          <CheckCircle className="w-4 h-4" />
                        </Button>
                        <Button
                          size="sm"
                          className="bg-red-600 hover:bg-red-700 text-white"
                          onClick={() => onReject(question)}
                        >
                          <XCircle className="w-4 h-4" />
                        </Button>
                      </>
                    )}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        ))}

        {filteredQuestions.length === 0 && (
          <Card className="bg-gray-800 border-gray-700">
            <CardContent className="p-8 text-center">
              <Clock className="w-12 h-12 text-gray-500 mx-auto mb-4" />
              <p className="text-gray-400 text-lg">No questions found</p>
              <p className="text-gray-500 text-sm">
                {selectedStatus === 'all' 
                  ? 'No questions have been submitted yet.' 
                  : `No questions with status "${selectedStatus}" found.`}
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default QuestionList;
