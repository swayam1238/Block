import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Badge } from '../ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { 
  Search, 
  Filter, 
  Eye, 
  Edit, 
  Trash2, 
  Clock, 
  CheckCircle, 
  XCircle,
  FileText,
  Plus
} from 'lucide-react';

interface ContributorQuestion {
  id: string;
  title: string;
  subject: string;
  difficulty: 'easy' | 'medium' | 'hard';
  status: 'draft' | 'submitted' | 'under_review' | 'approved' | 'rejected';
  submittedDate: string;
  lastUpdated: string;
  adminFeedback?: string;
  tags: string[];
}

const ContributorQuestions: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [difficultyFilter, setDifficultyFilter] = useState('all');

  // Mock data
  const questions: ContributorQuestion[] = [
    {
      id: '1',
      title: 'Advanced Calculus Integration Techniques',
      subject: 'Mathematics',
      difficulty: 'hard',
      status: 'approved',
      submittedDate: '2024-01-15',
      lastUpdated: '2024-01-17',
      tags: ['calculus', 'integration', 'advanced']
    },
    {
      id: '2',
      title: 'Quantum Mechanics Wave Functions',
      subject: 'Physics',
      difficulty: 'hard',
      status: 'under_review',
      submittedDate: '2024-01-14',
      lastUpdated: '2024-01-16',
      tags: ['quantum', 'wave functions', 'physics']
    },
    {
      id: '3',
      title: 'Organic Chemistry Reaction Mechanisms',
      subject: 'Chemistry',
      difficulty: 'medium',
      status: 'approved',
      submittedDate: '2024-01-13',
      lastUpdated: '2024-01-15',
      tags: ['organic', 'reactions', 'mechanisms']
    },
    {
      id: '4',
      title: 'Data Structures Implementation',
      subject: 'Computer Science',
      difficulty: 'medium',
      status: 'submitted',
      submittedDate: '2024-01-12',
      lastUpdated: '2024-01-12',
      tags: ['data structures', 'algorithms', 'implementation']
    },
    {
      id: '5',
      title: 'English Literature Analysis Methods',
      subject: 'English',
      difficulty: 'easy',
      status: 'rejected',
      submittedDate: '2024-01-11',
      lastUpdated: '2024-01-14',
      adminFeedback: 'Question lacks depth and academic rigor. Please revise with more specific analytical approaches.',
      tags: ['literature', 'analysis', 'methods']
    }
  ];

  const subjects = ['all', 'Mathematics', 'Physics', 'Chemistry', 'Computer Science', 'English'];
  const statuses = ['all', 'draft', 'submitted', 'under_review', 'approved', 'rejected'];
  const difficulties = ['all', 'easy', 'medium', 'hard'];

  const filteredQuestions = questions.filter(question => {
    const matchesSearch = question.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         question.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesSubject = subjectFilter === 'all' || question.subject === subjectFilter;
    const matchesStatus = statusFilter === 'all' || question.status === statusFilter;
    const matchesDifficulty = difficultyFilter === 'all' || question.difficulty === difficultyFilter;
    
    return matchesSearch && matchesSubject && matchesStatus && matchesDifficulty;
  });

            const handleView = (questionId: string) => {
            // Implement view logic (placeholder implementation)
            // In production, this would navigate to a detailed view or open a modal
            console.log(`Viewing question ${questionId}`);
            // Example: navigate(`/contributor/questions/${questionId}`);
          };

          const handleEdit = (questionId: string) => {
            // Implement edit logic (placeholder implementation)
            // In production, this would navigate to an edit form or open an edit modal
            console.log(`Editing question ${questionId}`);
            // Example: navigate(`/contributor/questions/${questionId}/edit`);
          };

          const handleDelete = (questionId: string) => {
            // Implement delete logic (placeholder implementation)
            // In production, this would call a smart contract function to delete the question
            if (window.confirm('Are you sure you want to delete this question?')) {
              console.log(`Deleting question ${questionId}`);
              // Example: await deleteQuestion(questionId);
            }
          };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved': return 'bg-green-500';
      case 'under_review': return 'bg-blue-500';
      case 'submitted': return 'bg-yellow-500';
      case 'rejected': return 'bg-red-500';
      case 'draft': return 'bg-gray-500';
      default: return 'bg-gray-500';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'approved': return 'Approved';
      case 'under_review': return 'Under Review';
      case 'submitted': return 'Submitted';
      case 'rejected': return 'Rejected';
      case 'draft': return 'Draft';
      default: return 'Unknown';
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'bg-green-500';
      case 'medium': return 'bg-yellow-500';
      case 'hard': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <div className="p-6 bg-gray-900 min-h-screen">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">My Questions</h1>
        <p className="text-gray-400">Manage and track your submitted questions</p>
      </div>

      {/* Action Bar */}
      <div className="flex justify-between items-center mb-6">
        <Button className="bg-blue-600 hover:bg-blue-700">
          <Plus className="h-4 w-4 mr-2" />
          Submit New Question
        </Button>
      </div>

      {/* Filters */}
      <Card className="bg-gray-800 border-gray-700 mb-6">
        <CardHeader>
          <CardTitle className="text-white flex items-center">
            <Filter className="h-5 w-5 mr-2" />
            Filters
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-400 mb-2 block">Search</label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search questions..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 bg-gray-700 border-gray-600 text-white"
                />
              </div>
            </div>
            
            <div>
              <label className="text-sm font-medium text-gray-400 mb-2 block">Subject</label>
              <Select value={subjectFilter} onValueChange={setSubjectFilter}>
                <SelectTrigger className="bg-gray-700 border-gray-600 text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-gray-700 border-gray-600">
                  {subjects.map(subject => (
                    <SelectItem key={subject} value={subject} className="text-white">
                      {subject === 'all' ? 'All Subjects' : subject}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <label className="text-sm font-medium text-gray-400 mb-2 block">Status</label>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="bg-gray-700 border-gray-600 text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-gray-700 border-gray-600">
                  {statuses.map(status => (
                    <SelectItem key={status} value={status} className="text-white">
                      {status === 'all' ? 'All Statuses' : status.replace('_', ' ').charAt(0).toUpperCase() + status.replace('_', ' ').slice(1)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <label className="text-sm font-medium text-gray-400 mb-2 block">Difficulty</label>
              <Select value={difficultyFilter} onValueChange={setDifficultyFilter}>
                <SelectTrigger className="bg-gray-700 border-gray-600 text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-gray-700 border-gray-600">
                  {difficulties.map(difficulty => (
                    <SelectItem key={difficulty} value={difficulty} className="text-white">
                      {difficulty === 'all' ? 'All Difficulties' : difficulty.charAt(0).toUpperCase() + difficulty.slice(1)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Results Count */}
      <div className="mb-4">
        <p className="text-gray-400">
          Showing {filteredQuestions.length} of {questions.length} questions
        </p>
      </div>

      {/* Questions List */}
      <div className="space-y-4">
        {filteredQuestions.map((question) => (
          <Card key={question.id} className="bg-gray-800 border-gray-700">
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-3">
                    <h3 className="text-lg font-medium text-white">{question.title}</h3>
                    <div className={`w-3 h-3 rounded-full ${getStatusColor(question.status)}`} />
                    <div className={`w-3 h-3 rounded-full ${getDifficultyColor(question.difficulty)}`} />
                  </div>
                  
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm mb-3">
                    <div>
                      <span className="text-gray-400">Subject:</span>
                      <span className="text-white ml-2">{question.subject}</span>
                    </div>
                    <div>
                      <span className="text-gray-400">Difficulty:</span>
                      <Badge 
                        variant="outline" 
                        className={`ml-2 text-xs ${getDifficultyColor(question.difficulty)} border-current`}
                      >
                        {question.difficulty.charAt(0).toUpperCase() + question.difficulty.slice(1)}
                      </Badge>
                    </div>
                    <div>
                      <span className="text-gray-400">Status:</span>
                      <Badge 
                        variant="outline" 
                        className={`ml-2 text-xs ${getStatusColor(question.status)} border-current`}
                      >
                        {getStatusText(question.status)}
                      </Badge>
                    </div>
                    <div>
                      <span className="text-gray-400">Submitted:</span>
                      <span className="text-white ml-2">{formatDate(question.submittedDate)}</span>
                    </div>
                    <div>
                      <span className="text-gray-400">Last Updated:</span>
                      <span className="text-white ml-2">{formatDate(question.lastUpdated)}</span>
                    </div>
                  </div>
                  
                  <div className="mb-3">
                    <span className="text-gray-400 text-sm">Tags:</span>
                    <div className="flex flex-wrap gap-2 mt-1">
                      {question.tags.map((tag, index) => (
                        <Badge key={index} variant="secondary" className="text-xs">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  
                  {question.adminFeedback && (
                    <div className="mb-3 p-3 bg-gray-700 rounded-lg">
                      <span className="text-gray-400 text-sm">Admin Feedback:</span>
                      <p className="text-white mt-1">{question.adminFeedback}</p>
                    </div>
                  )}
                </div>
                
                <div className="flex flex-col space-y-2 ml-4">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleView(question.id)}
                  >
                    <Eye className="h-4 w-4 mr-2" />
                    View
                  </Button>
                  
                  {question.status === 'draft' && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleEdit(question.id)}
                    >
                      <Edit className="h-4 w-4 mr-2" />
                      Edit
                    </Button>
                  )}
                  
                  {question.status === 'draft' && (
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-red-400 hover:text-red-300 hover:bg-red-900/20"
                      onClick={() => handleDelete(question.id)}
                    >
                      <Trash2 className="h-4 w-4 mr-2" />
                      Delete
                    </Button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredQuestions.length === 0 && (
        <div className="text-center py-12">
          <FileText className="h-12 w-12 text-gray-500 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-400 mb-2">No questions found</h3>
          <p className="text-gray-500">Try adjusting your filters or submit your first question</p>
        </div>
      )}
    </div>
  );
};

export default ContributorQuestions;
