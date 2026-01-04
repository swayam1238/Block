import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import UserProfile from '../profile/UserProfile';
import { authService } from '../../services/authService';
import { blockchainService } from '../../services/blockchainService';
import { adminService } from '../../services/adminService';
import { notificationService } from '../../services/notificationService';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import {
  Users,
  FileText,
  AlertTriangle,
  BarChart3,
  Shield,
  Activity,
  LogOut,
  User,
  Loader2,
  CheckCircle,
  XCircle,
  Clock,
  Send,
  Upload,
  BookOpen,
  Settings,
  Eye,
  Edit,
  Trash2,
  Download,
  Calendar,
  Target,
  Brain,
  X
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

// TypeScript interfaces
interface Question {
  id: number;
  content: string;
  answer: string;
  questionType: number;
  difficulty: number;
  marks: number;
  subjectId: number;
  moduleId: number;
  topicId: number;
  contributor: string;
  status: number; // 0=Submitted, 1=UnderReview, 2=Approved, 3=Rejected, 4=Archived
  ipfsHash: string;
  aiSuggestions: string;
  createdAt: number;
  updatedAt: number;
}

interface ErrorReport {
  id: number;
  questionPaperId: number;
  questionId: number;
  description: string;
  severity: number;
  reporter: string;
  status: number; // 0=Open, 1=InProgress, 2=Resolved, 3=Closed
  createdAt: number;
  updatedAt: number;
  resolution?: string;
  adminNotes?: string;
}

interface QuestionPaper {
  id: number;
  title: string;
  subjectId: number;
  totalMarks: number;
  duration: number;
  questionIds: number[];
  answerKeyIpfsHash: string;
  releaseDate: number;
  isReleased: boolean;
  assignedColleges: string[];
  ipfsHash: string;
  createdBy: string;
  createdAt: number;
  updatedAt: number;
}

interface Stat {
  title: string;
  value: string;
  change: string;
  icon: any;
  color: string;
}

const AdminDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { logout, user } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<Stat[]>([]);
  const [allQuestions, setAllQuestions] = useState<Question[]>([]);
  const [pendingQuestions, setPendingQuestions] = useState<Question[]>([]);
  const [approvedQuestions, setApprovedQuestions] = useState<Question[]>([]);
  const [rejectedQuestions, setRejectedQuestions] = useState<Question[]>([]);
  const [errorReports, setErrorReports] = useState<ErrorReport[]>([]);
  const [questionPapers, setQuestionPapers] = useState<QuestionPaper[]>([]);
  const [questionFilter, setQuestionFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  // Fetch real data from blockchain
  const fetchDashboardData = async () => {
    try {
      setLoading(true);

      // Get real stats from blockchain
      const questionCount = await blockchainService.getQuestionCount();
      const paperCount = await blockchainService.getPaperCount();

      // Get all questions with different statuses
      const questionCounts = await fetchAllQuestions();

      // Get error reports
      const errorReportsData = await fetchErrorReports();

      // Get question papers
      const questionPapersData = await fetchQuestionPapers();

      // Update stats with actual question counts
      const totalQuestions = questionCounts.pending + questionCounts.approved + questionCounts.rejected;
      console.log('📊 Dashboard stats calculation:', {
        questionCounts,
        totalQuestions,
        errorReports: errorReportsData.length,
        questionPapers: questionPapersData.length
      });

      setStats([
        { title: 'Total Questions', value: totalQuestions.toString(), change: '', icon: FileText, color: 'text-blue-500' },
        { title: 'Pending Approval', value: questionCounts.pending.toString(), change: '', icon: Clock, color: 'text-yellow-500' },
        { title: 'Question Papers', value: questionPapersData.length.toString(), change: '', icon: BookOpen, color: 'text-green-500' }
      ]);

    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };



  // Fetch all questions with different statuses
  const fetchAllQuestions = async () => {
    try {
      console.log('🔍 Fetching questions from admin service...');
      const [pending, approved, rejected] = await Promise.all([
        adminService.getPendingQuestions(),
        adminService.getApprovedQuestions(),
        adminService.getRejectedQuestions()
      ]);

      console.log('📊 Questions fetched:', { pending: pending.length, approved: approved.length, rejected: rejected.length });
      console.log('📝 Pending questions:', pending);
      console.log('✅ Approved questions:', approved);
      console.log('❌ Rejected questions:', rejected);

      setPendingQuestions(pending);
      setApprovedQuestions(approved);
      setRejectedQuestions(rejected);
      setAllQuestions([...pending, ...approved, ...rejected]);

      console.log('🎯 Total questions set:', [...pending, ...approved, ...rejected].length);

      // Return the question counts for stats update
      return { pending: pending.length, approved: approved.length, rejected: rejected.length };
    } catch (error) {
      console.error('Error fetching questions:', error);
      return { pending: 0, approved: 0, rejected: 0 };
    }
  };

  // Fetch error reports
  const fetchErrorReports = async (): Promise<ErrorReport[]> => {
    try {
      return await adminService.getErrorReports();
    } catch (error) {
      console.error('Error fetching error reports:', error);
      return [];
    }
  };

  // Fetch question papers
  const fetchQuestionPapers = async (): Promise<QuestionPaper[]> => {
    try {
      return await adminService.getQuestionPapers();
    } catch (error) {
      console.error('Error fetching question papers:', error);
      return [];
    }
  };

  // Approve question
  const approveQuestion = async (questionId: number) => {
    try {
      setLoading(true);
      const result = await adminService.approveQuestion(questionId);
      console.log('Question approved:', result);

      // Find the question to get contributor address
      const question = allQuestions.find(q => q.id === questionId);
      if (question) {
        // Send notification to contributor
        await notificationService.notifyQuestionStatusChange(
          questionId,
          question.contributor,
          'approved'
        );
      }

      // Refresh data with a small delay to ensure blockchain state is updated
      setTimeout(async () => {
        await fetchDashboardData();
        setLoading(false);
      }, 1000);
    } catch (error) {
      console.error('Error approving question:', error);
      setLoading(false);
    }
  };

  // Reject question
  const rejectQuestion = async (questionId: number, reason: string) => {
    try {
      setLoading(true);
      const result = await adminService.rejectQuestion(questionId, reason);
      console.log('Question rejected:', result);

      // Find the question to get contributor address
      const question = allQuestions.find(q => q.id === questionId);
      if (question) {
        // Send notification to contributor
        await notificationService.notifyQuestionStatusChange(
          questionId,
          question.contributor,
          'rejected',
          reason
        );
      }

      // Refresh data with a small delay to ensure blockchain state is updated
      setTimeout(async () => {
        await fetchDashboardData();
        setLoading(false);
      }, 1000);
    } catch (error) {
      console.error('Error rejecting question:', error);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  // Refresh approved questions when Generate Papers tab is opened
  useEffect(() => {
    if (activeTab === 'papers') {
      // Trigger a refresh of approved questions for paper generation
      const refreshApprovedQuestions = async () => {
        try {
          const questions = await adminService.getApprovedQuestions();
          console.log('📚 Refreshed approved questions for paper generation:', questions.length);
        } catch (error) {
          console.error('Error refreshing approved questions:', error);
        }
      };
      refreshApprovedQuestions();
    }
  }, [activeTab]);

  return (
    <div className="flex h-screen bg-gray-900">
      {/* Sidebar */}
      <nav className="bg-gray-800 min-h-screen w-64 p-4">
        <div className="mb-8">
          <h1 className="text-xl font-bold text-white">Admin Panel</h1>
          <p className="text-gray-400 text-sm">System Administration</p>
        </div>

        <div className="space-y-2">
          <Button
            variant="ghost"
            className={`w-full justify-start text-gray-300 hover:text-white hover:bg-gray-700 ${activeTab === 'dashboard' ? 'bg-gray-700 text-white' : ''}`}
            onClick={() => setActiveTab('dashboard')}
          >
            <BarChart3 className="w-4 h-4 mr-3" />
            Dashboard
          </Button>
          <Button
            variant="ghost"
            className={`w-full justify-start text-gray-300 hover:text-white hover:bg-gray-700 ${activeTab === 'questions' ? 'bg-gray-700 text-white' : ''}`}
            onClick={() => setActiveTab('questions')}
          >
            <FileText className="w-4 h-4 mr-3" />
            Question Approval
          </Button>
          <Button
            variant="ghost"
            className={`w-full justify-start text-gray-300 hover:text-white hover:bg-gray-700 ${activeTab === 'papers' ? 'bg-gray-700 text-white' : ''}`}
            onClick={() => setActiveTab('papers')}
          >
            <BookOpen className="w-4 h-4 mr-3" />
            Generate Papers
          </Button>
          <Button
            variant="ghost"
            className={`w-full justify-start text-gray-300 hover:text-white hover:bg-gray-700 ${activeTab === 'schedule' ? 'bg-gray-700 text-white' : ''}`}
            onClick={() => setActiveTab('schedule')}
          >
            <Calendar className="w-4 h-4 mr-3" />
            Schedule Papers
          </Button>

          <Button
            variant="ghost"
            className={`w-full justify-start text-gray-300 hover:text-white hover:bg-gray-700 ${activeTab === 'profile' ? 'bg-gray-700 text-white' : ''}`}
            onClick={() => setActiveTab('profile')}
          >
            <User className="w-4 h-4 mr-3" />
            Profile
          </Button>

          {/* Logout Button */}
          <div className="pt-4 border-t border-gray-700">
            <Button
              variant="ghost"
              className="w-full justify-start text-red-400 hover:text-red-300 hover:bg-red-900/20"
              onClick={handleLogout}
            >
              <LogOut className="w-4 h-4 mr-3" /> Logout
            </Button>
          </div>
        </div>
      </nav>

      <div className="flex-1 overflow-auto">
        <div className="p-6">
          {/* Header with User Info and Logout */}
          <div className="flex justify-between items-center mb-8">
            <div>
              <h1 className="text-3xl font-bold text-white mb-2">Admin Dashboard</h1>
              <p className="text-gray-400">Welcome back, {user?.name || 'Administrator'}! Manage questions, papers, and system operations</p>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <p className="text-white font-medium">Administrator</p>
                <p className="text-gray-400 text-sm">System Management</p>
              </div>
              <Button
                variant="outline"
                className="border-red-500 text-red-400 hover:bg-red-500 hover:text-white"
                onClick={handleLogout}
              >
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>

          {/* Tab Content */}
          {activeTab === 'dashboard' && (
            <>
              {loading ? (
                <div className="flex items-center justify-center h-64">
                  <div className="text-center">
                    <Loader2 className="h-8 w-8 animate-spin text-blue-500 mx-auto mb-4" />
                    <p className="text-gray-400">Loading dashboard data...</p>
                  </div>
                </div>
              ) : (
                <>
                  {/* Stats Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    {stats.map((stat, index) => (
                      <Card key={index} className="bg-gray-800 border-gray-700">
                        <CardContent className="p-6">
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="text-sm font-medium text-gray-400">{stat.title}</p>
                              <p className="text-2xl font-bold text-white">{stat.value}</p>
                              {stat.change && <p className="text-sm text-green-400">{stat.change}</p>}
                            </div>
                            <div className={`p-3 rounded-full bg-gray-700 ${stat.color}`}>
                              <stat.icon className="h-6 w-6" />
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>

                  {/* Quick Actions */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                    <Card className="bg-gray-800 border-gray-700">
                      <CardHeader>
                        <CardTitle className="text-white">Quick Actions</CardTitle>
                        <CardDescription className="text-gray-400">Common administrative tasks</CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <div className="grid grid-cols-2 gap-3">
                          <Button className="w-full" onClick={() => setActiveTab('questions')}>
                            <FileText className="h-4 w-4 mr-2" />
                            Review Questions
                          </Button>
                          <Button variant="outline" className="w-full" onClick={() => setActiveTab('papers')}>
                            <BookOpen className="h-4 w-4 mr-2" />
                            Generate Papers
                          </Button>

                          <Button variant="outline" className="w-full" onClick={() => setActiveTab('schedule')}>
                            <Calendar className="h-4 w-4 mr-2" />
                            Schedule Papers
                          </Button>
                        </div>
                      </CardContent>
                    </Card>

                    <Card className="bg-gray-800 border-gray-700">
                      <CardHeader>
                        <CardTitle className="text-white">System Status</CardTitle>
                        <CardDescription className="text-gray-400">Current system health</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          <div className="flex items-center justify-between">
                            <span className="text-gray-400">Blockchain</span>
                            <div className="flex items-center">
                              <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                              <span className="text-green-400 text-sm">Connected</span>
                            </div>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-gray-400">IPFS</span>
                            <div className="flex items-center">
                              <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                              <span className="text-green-400 text-sm">Online</span>
                            </div>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-gray-400">AI Services</span>
                            <div className="flex items-center">
                              <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                              <span className="text-green-400 text-sm">Active</span>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </>
              )}
            </>
          )}

          {activeTab === 'questions' && (
            <QuestionApprovalTab
              allQuestions={allQuestions}
              pendingQuestions={pendingQuestions}
              approvedQuestions={approvedQuestions}
              rejectedQuestions={rejectedQuestions}
              questionFilter={questionFilter}
              onFilterChange={setQuestionFilter}
              onApprove={approveQuestion}
              onReject={rejectQuestion}
              loading={loading}
            />
          )}

          {activeTab === 'papers' && (
            <PaperGenerationTab />
          )}

          {activeTab === 'schedule' && (
            <PaperSchedulingTab />
          )}



          {activeTab === 'profile' && (
            <div className="bg-gray-900">
              <UserProfile />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// Question Approval Tab Component
const QuestionApprovalTab: React.FC<{
  allQuestions: Question[];
  pendingQuestions: Question[];
  approvedQuestions: Question[];
  rejectedQuestions: Question[];
  questionFilter: 'all' | 'pending' | 'approved' | 'rejected';
  onFilterChange: (filter: 'all' | 'pending' | 'approved' | 'rejected') => void;
  onApprove: (id: number) => void;
  onReject: (id: number, reason: string) => void;
  loading: boolean;
}> = ({
  allQuestions,
  pendingQuestions,
  approvedQuestions,
  rejectedQuestions,
  questionFilter,
  onFilterChange,
  onApprove,
  onReject,
  loading
}) => {
    const [selectedQuestion, setSelectedQuestion] = useState<Question | null>(null);
    const [rejectReason, setRejectReason] = useState('');

    // Get filtered questions based on current filter
    const getFilteredQuestions = () => {
      switch (questionFilter) {
        case 'pending':
          return pendingQuestions;
        case 'approved':
          return approvedQuestions;
        case 'rejected':
          return rejectedQuestions;
        default:
          return allQuestions;
      }
    };

    const filteredQuestions = getFilteredQuestions();

    if (loading) {
      return (
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <Loader2 className="h-8 w-8 animate-spin text-blue-500 mx-auto mb-4" />
            <p className="text-gray-400">Loading questions...</p>
          </div>
        </div>
      );
    }

    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold text-white">Question Management</h2>
            <p className="text-gray-400">Review and manage all questions submitted by contributors</p>
          </div>
          <div className="flex items-center space-x-4">
            <div className="text-sm text-gray-400">
              {filteredQuestions.length} questions shown
            </div>
            <div className="flex space-x-2">
              <Button
                variant={questionFilter === 'all' ? 'default' : 'outline'}
                size="sm"
                onClick={() => onFilterChange('all')}
              >
                All ({allQuestions.length})
              </Button>
              <Button
                variant={questionFilter === 'pending' ? 'default' : 'outline'}
                size="sm"
                onClick={() => onFilterChange('pending')}
              >
                Pending ({pendingQuestions.length})
              </Button>
              <Button
                variant={questionFilter === 'approved' ? 'default' : 'outline'}
                size="sm"
                onClick={() => onFilterChange('approved')}
              >
                Approved ({approvedQuestions.length})
              </Button>
              <Button
                variant={questionFilter === 'rejected' ? 'default' : 'outline'}
                size="sm"
                onClick={() => onFilterChange('rejected')}
              >
                Rejected ({rejectedQuestions.length})
              </Button>
            </div>
          </div>
        </div>

        {filteredQuestions.length === 0 ? (
          <Card className="bg-gray-800 border-gray-700">
            <CardContent className="p-8 text-center">
              <FileText className="h-12 w-12 text-gray-500 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-white mb-2">No Questions Found</h3>
              <p className="text-gray-400">
                {questionFilter === 'all' ? 'No questions have been submitted yet.' :
                  questionFilter === 'pending' ? 'No questions are pending review.' :
                    questionFilter === 'approved' ? 'No questions have been approved yet.' :
                      'No questions have been rejected yet.'}
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Questions List */}
            <Card className="bg-gray-800 border-gray-700">
              <CardHeader>
                <CardTitle className="text-white">
                  {questionFilter === 'all' ? 'All Questions' :
                    questionFilter === 'pending' ? 'Pending Questions' :
                      questionFilter === 'approved' ? 'Approved Questions' :
                        'Rejected Questions'}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {filteredQuestions.map((question) => (
                    <div
                      key={question.id}
                      className={`p-4 rounded-lg border cursor-pointer transition-colors ${selectedQuestion?.id === question.id
                        ? 'bg-gray-700 border-blue-500'
                        : 'bg-gray-700/50 border-gray-600 hover:bg-gray-700'
                        }`}
                      onClick={() => setSelectedQuestion(question)}
                    >
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <h4 className="text-white font-medium mb-1">
                            Question #{question.id}
                          </h4>
                          <p className="text-gray-400 text-sm mb-2 line-clamp-2">
                            {question.content}
                          </p>
                          <div className="flex items-center space-x-4 text-xs text-gray-500">
                            <span>Difficulty: {question.difficulty}/5</span>
                            <span>Marks: {question.marks}</span>
                            <span>Type: {question.questionType}</span>
                          </div>
                          <div className="mt-2">
                            <span className={`px-2 py-1 rounded text-xs ${question.status === 0 ? 'bg-yellow-500/20 text-yellow-400' :
                              question.status === 1 ? 'bg-green-500/20 text-green-400' :
                                question.status === 2 ? 'bg-red-500/20 text-red-400' :
                                  'bg-gray-500/20 text-gray-400'
                              }`}>
                              {question.status === 0 ? 'Pending' :
                                question.status === 1 ? 'Approved' :
                                  question.status === 2 ? 'Rejected' : 'Unknown'}
                            </span>
                          </div>
                        </div>
                        {question.status === 0 && (
                          <div className="flex space-x-2">
                            <Button
                              size="sm"
                              className="bg-green-600 hover:bg-green-700"
                              onClick={(e) => {
                                e.stopPropagation();
                                onApprove(question.id);
                              }}
                            >
                              <CheckCircle className="h-4 w-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={(e) => {
                                e.stopPropagation();
                                onReject(question.id, 'Not suitable for the curriculum');
                              }}
                            >
                              <XCircle className="h-4 w-4" />
                            </Button>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Question Details */}
            <Card className="bg-gray-800 border-gray-700">
              <CardHeader>
                <CardTitle className="text-white">Question Details</CardTitle>
              </CardHeader>
              <CardContent>
                {selectedQuestion ? (
                  <div className="space-y-4">
                    <div>
                      <label className="text-sm font-medium text-gray-400">Question Content</label>
                      <p className="text-white mt-1">{selectedQuestion.content}</p>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-sm font-medium text-gray-400">Difficulty</label>
                        <p className="text-white mt-1">{selectedQuestion.difficulty}/5</p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-400">Marks</label>
                        <p className="text-white mt-1">{selectedQuestion.marks}</p>
                      </div>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-400">Contributor</label>
                      <p className="text-white mt-1 font-mono text-sm">{selectedQuestion.contributor}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-400">Status</label>
                      <p className={`mt-1 ${selectedQuestion.status === 0 ? 'text-yellow-400' :
                        selectedQuestion.status === 1 ? 'text-green-400' :
                          selectedQuestion.status === 2 ? 'text-red-400' :
                            'text-gray-400'
                        }`}>
                        {selectedQuestion.status === 0 ? 'Pending' :
                          selectedQuestion.status === 1 ? 'Approved' :
                            selectedQuestion.status === 2 ? 'Rejected' : 'Unknown'}
                      </p>
                    </div>
                    {selectedQuestion.status === 0 && (
                      <div className="flex space-x-3 pt-4">
                        <Button
                          className="bg-green-600 hover:bg-green-700"
                          onClick={() => onApprove(selectedQuestion.id)}
                        >
                          <CheckCircle className="h-4 w-4 mr-2" />
                          Approve
                        </Button>
                        <Button
                          variant="destructive"
                          onClick={() => onReject(selectedQuestion.id, 'Not suitable for the curriculum')}
                        >
                          <XCircle className="h-4 w-4 mr-2" />
                          Reject
                        </Button>
                      </div>
                    )}
                    {selectedQuestion.status === 2 && (
                      <div className="pt-4 border-t border-gray-600">
                        <p className="text-green-400 text-sm">✅ This question has been approved and is available for question papers.</p>
                      </div>
                    )}
                    {selectedQuestion.status === 3 && (
                      <div className="pt-4 border-t border-gray-600">
                        <p className="text-red-400 text-sm">❌ This question has been rejected and is not available for question papers.</p>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <FileText className="h-12 w-12 text-gray-500 mx-auto mb-4" />
                    <p className="text-gray-400">Select a question to view details</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    );
  };

// Helper function to format questions with subquestions
const formatQuestionWithSubquestions = (questionText: string): React.ReactNode => {
  if (!questionText) return null;

  // Check if question has subquestions (a), b), c), etc.)
  if (questionText.includes('a)') || questionText.includes('b)') || questionText.includes('c)') || questionText.includes('d)')) {
    const lines = questionText.split('\n').filter(line => line.trim());
    return (
      <div className="space-y-2">
        {lines.map((line, idx) => {
          const trimmed = line.trim();
          // If line starts with a subquestion label
          if (trimmed.match(/^[a-d]\)/)) {
            return (
              <div key={idx} className="ml-5 mt-1">
                <span className="text-white font-medium">{trimmed}</span>
              </div>
            );
          } else if (trimmed && idx > 0) {
            // Continuation line after subquestion
            return (
              <div key={idx} className="ml-10 mt-1 text-gray-300">
                {trimmed}
              </div>
            );
          } else {
            // Main question text
            return (
              <div key={idx} className="mb-2 text-white">
                {trimmed}
              </div>
            );
          }
        })}
      </div>
    );
  }

  // Regular question without subquestions
  return <p className="whitespace-pre-wrap">{questionText}</p>;
};

// Paper Generation Tab Component
const PaperGenerationTab: React.FC = () => {
  const [subjectCode, setSubjectCode] = useState('');
  const [syllabus, setSyllabus] = useState('');
  const [difficulty, setDifficulty] = useState(3);
  const [totalMarks, setTotalMarks] = useState(100);
  const [duration, setDuration] = useState(180); // minutes
  const [generating, setGenerating] = useState(false);
  const [availableQuestions, setAvailableQuestions] = useState<Question[]>([]);
  const [aiGeneratedQuestions, setAiGeneratedQuestions] = useState<any[]>([]);
  const [selectedQuestions, setSelectedQuestions] = useState<number[]>([]);
  const [generatedPaper, setGeneratedPaper] = useState<any>(null);
  const [downloadingPDF, setDownloadingPDF] = useState(false);
  const [pendingAIQuestions, setPendingAIQuestions] = useState<any[]>([]);
  const [approvedAIQuestions, setApprovedAIQuestions] = useState<any[]>([]);
  const [showAIApproval, setShowAIApproval] = useState(false);
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [scheduleDate, setScheduleDate] = useState('');
  const [scheduleTime, setScheduleTime] = useState('');
  const [selectedColleges, setSelectedColleges] = useState<string[]>([]);
  const [scheduling, setScheduling] = useState(false);
  const [showFinalApproval, setShowFinalApproval] = useState(false);
  const [showQuestionSelection, setShowQuestionSelection] = useState(false);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [totalQuestionsNeeded, setTotalQuestionsNeeded] = useState(0);
  const [paperParams, setPaperParams] = useState<any>(null);
  const [aiQuestionsToGenerate, setAiQuestionsToGenerate] = useState<number>(0);
  const [generatingAI, setGeneratingAI] = useState(false);
  const [collegeReps, setCollegeReps] = useState<any[]>([]);
  const [loadingReps, setLoadingReps] = useState(false);

  // Fetch available questions for the subject
  const fetchAvailableQuestions = async (subjectId: number) => {
    try {
      const questions = await adminService.getApprovedQuestions(subjectId);
      setAvailableQuestions(questions);
      console.log('📚 Available approved questions for paper generation:', questions.length);
    } catch (error) {
      console.error('Error fetching available questions:', error);
    }
  };

  // Fetch college reps
  const fetchCollegeReps = async () => {
    try {
      setLoadingReps(true);
      console.log('🏫 Fetching college representatives...');
      const response = await fetch('http://localhost:5000/api/papers/college-reps');
      if (response.ok) {
        const data = await response.json();
        console.log('🏫 College reps fetched:', data.data);
        setCollegeReps(data.data || []);
        // Select all by default
        setSelectedColleges((data.data || []).map((rep: any) => rep.address));
      }
    } catch (error) {
      console.error('Error fetching college reps:', error);
    } finally {
      setLoadingReps(false);
    }
  };

  // Fetch approved questions when component mounts
  useEffect(() => {
    fetchAvailableQuestions(1); // Default subject ID
    fetchCollegeReps();
  }, []);



  // Generate AI questions
  const generateAIQuestions = async () => {
    try {
      // Calculate required questions based on marks per question (default 10, but flexible)
      const marksPerQuestion = Math.max(5, Math.floor(totalMarks / 10)); // At least 5 marks per question
      const totalRequiredQuestions = Math.ceil(totalMarks / marksPerQuestion);
      const requiredQuestions = Math.max(0, totalRequiredQuestions - availableQuestions.length);

      console.log('🤖 Generating AI questions:', {
        subjectCode,
        syllabus,
        difficulty,
        totalMarks,
        marksPerQuestion,
        totalRequiredQuestions,
        existingQuestions: availableQuestions.length,
        requiredQuestions
      });

      if (requiredQuestions <= 0) {
        console.log('✅ No AI questions needed');
        setAiGeneratedQuestions([]);
        return;
      }

      console.log('🚀 Sending to AI service:', {
        subjectCode,
        syllabus,
        difficulty,
        totalMarks,
        duration,
        existingQuestions: availableQuestions.length,
        requiredQuestions
      });

      const result = await adminService.generateAIQuestions({
        subjectCode,
        syllabus,
        difficulty,
        totalMarks,
        duration,
        existingQuestions: availableQuestions.length,
        requiredQuestions
      });

      console.log('✅ AI Questions result:', result);
      const newAIQuestions = result.questions || [];
      console.log('📝 Raw AI Questions:', newAIQuestions);
      console.log('📝 First AI Question:', newAIQuestions[0]);
      setPendingAIQuestions(newAIQuestions);
      setShowAIApproval(true);
      console.log('📝 AI Questions pending approval:', newAIQuestions.length);
    } catch (error) {
      console.error('❌ Error generating AI questions:', error);
      // Set fallback questions if AI generation fails
      const marksPerQuestion = Math.max(5, Math.floor(totalMarks / 10));
      const totalRequiredQuestions = Math.ceil(totalMarks / marksPerQuestion);
      const requiredQuestions = Math.max(0, totalRequiredQuestions - availableQuestions.length);

      const fallbackQuestions = Array.from({ length: requiredQuestions }, (_, index) => ({
        id: `fallback_${Date.now()}_${index}`,
        content: `AI Generated Question ${index + 1} for ${subjectCode}`,
        // No answer field - not needed for question papers
        questionType: 1,
        difficulty: difficulty || 2,
        marks: marksPerQuestion,
        subjectId: 1,
        moduleId: 1,
        topicId: 1,
        contributor: 'AI_GENERATOR',
        status: 0,
        ipfsHash: '',
        aiSuggestions: '',
        createdAt: Date.now(),
        updatedAt: Date.now(),
        isAIGenerated: true
      }));
      setPendingAIQuestions(fallbackQuestions);
      setShowAIApproval(true);
      console.log('🔄 Using fallback questions for approval:', fallbackQuestions.length);
    }
  };

  const handleGeneratePaper = async () => {
    setGenerating(true);
    try {
      console.log('🚀 Starting paper generation...');

      // Store paper parameters
      const params = {
        subjectCode,
        syllabus,
        difficulty,
        totalMarks,
        duration
      };
      setPaperParams(params);

      // 1. Get approved questions for the subject
      const subjectId = 1; // Map subjectCode to subjectId
      await fetchAvailableQuestions(subjectId);
      console.log('📚 Available questions after fetch:', availableQuestions.length);

      // 2. Calculate required questions
      const marksPerQuestion = Math.max(5, Math.floor(totalMarks / 10));
      const totalRequiredQuestions = Math.ceil(totalMarks / marksPerQuestion);
      setTotalQuestionsNeeded(totalRequiredQuestions);

      // Calculate default AI questions needed
      const defaultAINeeded = Math.max(0, totalRequiredQuestions - availableQuestions.length);
      setAiQuestionsToGenerate(defaultAINeeded);

      console.log('📊 Marks per question:', marksPerQuestion, 'Total required:', totalRequiredQuestions, 'Available:', availableQuestions.length);

      // Show question selection interface
      setShowQuestionSelection(true);
      setSelectedQuestions([]);
      setApprovedAIQuestions([]);
    } catch (error) {
      console.error('Error generating paper:', error);
      alert('Error generating paper');
    } finally {
      setGenerating(false);
    }
  };

  // Handle question selection/deselection
  const toggleQuestionSelection = (questionId: number) => {
    setSelectedQuestions(prev =>
      prev.includes(questionId)
        ? prev.filter(id => id !== questionId)
        : [...prev, questionId]
    );
  };

  // Select all approved questions
  const selectAllApproved = () => {
    setSelectedQuestions(availableQuestions.map(q => q.id));
  };

  // Deselect all approved questions
  const deselectAllApproved = () => {
    setSelectedQuestions([]);
  };

  // Generate AI questions based on user input
  const handleGenerateAIQuestions = async () => {
    if (aiQuestionsToGenerate <= 0) {
      alert('Please specify how many AI questions to generate');
      return;
    }

    setGeneratingAI(true);
    try {
      const params = paperParams || {
        subjectCode,
        syllabus,
        difficulty,
        totalMarks,
        duration
      };

      console.log('🤖 Generating', aiQuestionsToGenerate, 'AI questions...');
      const result = await adminService.generateAIQuestions({
        subjectCode: params.subjectCode,
        syllabus: params.syllabus,
        difficulty: params.difficulty,
        totalMarks: params.totalMarks,
        duration: params.duration,
        existingQuestions: selectedQuestions.length,
        requiredQuestions: aiQuestionsToGenerate
      });

      const newAIQuestions = result.questions || [];
      setPendingAIQuestions(newAIQuestions);
      setShowAIApproval(true);
      setCurrentQuestionIndex(0);
    } catch (error) {
      console.error('❌ Error generating AI questions:', error);
      alert('Error generating AI questions');
    } finally {
      setGeneratingAI(false);
    }
  };

  // Generate remaining AI questions (fill up to total required)
  const generateRemainingAI = () => {
    const marksPerQuestion = Math.max(5, Math.floor(totalMarks / 10));
    const totalRequiredQuestions = Math.ceil(totalMarks / marksPerQuestion);
    const selectedCount = selectedQuestions.length;
    const aiCount = approvedAIQuestions.length;
    const remaining = Math.max(0, totalRequiredQuestions - selectedCount - aiCount);
    setAiQuestionsToGenerate(remaining);
    handleGenerateAIQuestions();
  };

  // Generate final paper after AI questions are approved
  const generateFinalPaper = async () => {
    try {
      const marksPerQuestion = Math.max(5, Math.floor(totalMarks / 10));
      const totalRequiredQuestions = Math.ceil(totalMarks / marksPerQuestion);

      // Combine approved questions and approved AI questions
      const allQuestions = [...availableQuestions, ...approvedAIQuestions];
      console.log('📝 Final paper - Total questions:', allQuestions.length);
      console.log('📝 Final paper - Available questions:', availableQuestions.length);
      console.log('📝 Final paper - Approved AI questions:', approvedAIQuestions.length);

      const finalQuestionIds = selectedQuestions.length > 0 ? selectedQuestions :
        allQuestions.slice(0, totalRequiredQuestions).map(q => q.id);

      const result = await adminService.createQuestionPaper({
        title: `${subjectCode} Question Paper`,
        subjectId: 1,
        totalMarks,
        duration,
        questionIds: finalQuestionIds,
        releaseDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
        assignedColleges: [],
        metadata: {
          generatedBy: 'admin',
          syllabus,
          difficulty,
          aiGenerated: approvedAIQuestions.length > 0
        }
      });

      // Store the generated paper for PDF download
      const questionsForPaper = allQuestions.slice(0, totalRequiredQuestions);

      const paperData = {
        title: `${subjectCode} Question Paper`,
        subjectCode,
        totalMarks,
        duration,
        syllabus,
        difficulty,
        questions: questionsForPaper,
        generatedAt: new Date().toISOString()
      };

      console.log('📄 Final paper data:', paperData);
      setGeneratedPaper(paperData);

      console.log('Question paper created:', result);
      alert('Question paper generated successfully! You can now download the PDF.');
    } catch (error) {
      console.error('Error generating final paper:', error);
      alert('Error generating question paper');
    }
  };

  // Generate a single AI question
  const generateSingleAIQuestion = async () => {
    try {
      // Use current form values if paperParams is not set
      const params = paperParams || {
        subjectCode,
        syllabus,
        difficulty,
        totalMarks,
        duration
      };

      const marksPerQuestion = Math.max(5, Math.floor(params.totalMarks / 10));

      console.log('🤖 Generating single AI question with params:', params);
      const result = await adminService.generateAIQuestions({
        subjectCode: params.subjectCode,
        syllabus: params.syllabus,
        difficulty: params.difficulty,
        totalMarks: params.totalMarks,
        duration: params.duration,
        existingQuestions: availableQuestions.length + approvedAIQuestions.length,
        requiredQuestions: 1 // Generate only 1 question at a time
      });

      console.log('✅ Single AI question generated:', result);
      const newQuestion = result.questions?.[0];
      if (newQuestion) {
        setPendingAIQuestions([newQuestion]);
        setShowAIApproval(true);
        setCurrentQuestionIndex(0);
      }
    } catch (error) {
      console.error('❌ Error generating single AI question:', error);
      alert('Error generating AI question');
    }
  };

  // Helper function to extract clean question text from JSON or structured format
  const extractQuestionText = (question: any): string => {
    let content = question.content || question.question || '';

    // If content is JSON, parse it
    try {
      if (typeof content === 'string') {
        // Remove any markdown code blocks first
        let cleanContent = content.trim();
        cleanContent = cleanContent.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();

        // Check if it's a JSON string (starts with [ or {)
        if (cleanContent.startsWith('[') || cleanContent.startsWith('{')) {
          const parsed = JSON.parse(cleanContent);

          if (Array.isArray(parsed) && parsed.length > 0) {
            const q = parsed[0];
            if (q.question) {
              content = q.question;
              // Add subquestions if they exist
              if (q.subquestions && Array.isArray(q.subquestions) && q.subquestions.length > 0) {
                const subquestionsText = q.subquestions.map((sq: any) => {
                  const label = sq.label || '';
                  const text = sq.text || sq.question || '';
                  return `${label}) ${text}`;
                }).join('\n');
                content = content ? `${content}\n${subquestionsText}` : subquestionsText;
              }
            } else if (q.text) {
              content = q.text;
            }
          } else if (parsed && typeof parsed === 'object') {
            // It's a single object
            if (parsed.question) {
              content = parsed.question;
              if (parsed.subquestions && Array.isArray(parsed.subquestions) && parsed.subquestions.length > 0) {
                const subquestionsText = parsed.subquestions.map((sq: any) => {
                  const label = sq.label || '';
                  const text = sq.text || sq.question || '';
                  return `${label}) ${text}`;
                }).join('\n');
                content = content ? `${content}\n${subquestionsText}` : subquestionsText;
              }
            } else if (parsed.text) {
              content = parsed.text;
            }
          }
        }
      } else if (typeof content === 'object' && content !== null) {
        // Content is already an object
        if (content.question) {
          content = content.question;
          if (content.subquestions && Array.isArray(content.subquestions) && content.subquestions.length > 0) {
            const subquestionsText = content.subquestions.map((sq: any) => {
              const label = sq.label || '';
              const text = sq.text || sq.question || '';
              return `${label}) ${text}`;
            }).join('\n');
            content = content ? `${content}\n${subquestionsText}` : subquestionsText;
          }
        }
      }
    } catch (e) {
      // Not JSON, use as-is
      console.log('Question content is not JSON, using as-is:', e);
    }

    // Ensure content is a string
    if (typeof content !== 'string') {
      content = String(content);
    }

    // Final cleanup
    content = content
      .replace(/```json\n?/g, '')
      .replace(/```\n?/g, '')
      .replace(/^\[|\]$/g, '')
      .trim();

    return content;
  };

  // Approve current AI question
  const approveCurrentQuestion = () => {
    const currentQuestion = pendingAIQuestions[currentQuestionIndex];
    if (currentQuestion) {
      // Extract clean question text
      const cleanContent = extractQuestionText(currentQuestion);

      // Create cleaned question object
      const cleanedQuestion = {
        ...currentQuestion,
        content: cleanContent,
        question: cleanContent
      };

      const newApproved = [...approvedAIQuestions, cleanedQuestion];
      setApprovedAIQuestions(newApproved);

      // Move to next question or close approval
      if (currentQuestionIndex < pendingAIQuestions.length - 1) {
        setCurrentQuestionIndex(currentQuestionIndex + 1);
      } else {
        // All AI questions reviewed, close approval and go back to selection
        setPendingAIQuestions([]);
        setShowAIApproval(false);
        setCurrentQuestionIndex(0);
      }
    }
  };

  // Approve all pending AI questions at once
  const approveAllAIQuestions = () => {
    // Extract clean question text for all questions
    const cleanedQuestions = pendingAIQuestions.map(q => ({
      ...q,
      content: extractQuestionText(q),
      question: extractQuestionText(q)
    }));

    setApprovedAIQuestions([...approvedAIQuestions, ...cleanedQuestions]);
    setPendingAIQuestions([]);
    setShowAIApproval(false);
    setCurrentQuestionIndex(0);
  };

  // State for regenerating question
  const [regenerating, setRegenerating] = React.useState(false);

  // Reject current AI question and generate new one
  const rejectCurrentQuestion = async () => {
    try {
      setRegenerating(true);
      console.log('❌ Rejecting question and generating new one...');

      // Remove current question from pending
      const newPending = pendingAIQuestions.filter((_, idx) => idx !== currentQuestionIndex);

      // Always generate a new question to replace the rejected one
      const params = paperParams || {
        subjectCode,
        syllabus,
        difficulty,
        totalMarks,
        duration
      };

      console.log('🔄 Generating replacement question with params:', params);

      const result = await adminService.generateAIQuestions({
        subjectCode: params.subjectCode,
        syllabus: params.syllabus,
        difficulty: params.difficulty,
        totalMarks: params.totalMarks,
        duration: params.duration,
        existingQuestions: selectedQuestions.length + approvedAIQuestions.length,
        requiredQuestions: 1
      });

      const newQuestion = result.questions?.[0];
      if (newQuestion) {
        console.log('✅ New question generated:', newQuestion);

        // Insert the new question at the current position (replacing the rejected one)
        const updatedPending = [...newPending];
        // If currentQuestionIndex is beyond the array length after removal, add to end
        const insertIndex = Math.min(currentQuestionIndex, newPending.length);
        updatedPending.splice(insertIndex, 0, newQuestion);

        setPendingAIQuestions(updatedPending);
        // Keep the same index to show the newly generated question
        setCurrentQuestionIndex(insertIndex);

        console.log('📝 Updated pending questions:', updatedPending.length);
        console.log('📍 Current question index:', insertIndex);
      } else {
        console.error('❌ No question returned from API');
        alert('Failed to generate new question. Please try again.');
      }
    } catch (error) {
      console.error('❌ Error regenerating question:', error);
      alert('Error regenerating question: ' + (error instanceof Error ? error.message : 'Unknown error'));
    } finally {
      setRegenerating(false);
    }
  };

  // Final approval - generate paper with all questions
  const approveFinalPaper = async () => {
    try {
      // Use current form values if paperParams is not set
      const params = paperParams || {
        subjectCode,
        syllabus,
        difficulty,
        totalMarks,
        duration
      };

      // Get selected approved questions
      const selectedApprovedQuestions = availableQuestions.filter(q => selectedQuestions.includes(q.id));

      // Combine selected approved questions and approved AI questions
      const allQuestions = [...selectedApprovedQuestions, ...approvedAIQuestions];
      console.log('📝 Final paper - Selected approved questions:', selectedApprovedQuestions.length);
      console.log('📝 Final paper - Approved AI questions:', approvedAIQuestions.length);
      console.log('📝 Final paper - Total questions:', allQuestions.length);

      const questionsForPaper = allQuestions;

      const paperData = {
        title: `${params.subjectCode} Question Paper`,
        subjectCode: params.subjectCode,
        totalMarks: params.totalMarks,
        duration: params.duration,
        syllabus: params.syllabus,
        difficulty: params.difficulty,
        questions: questionsForPaper,
        generatedAt: new Date().toISOString()
      };

      console.log('📄 Final paper data:', paperData);
      setGeneratedPaper(paperData);
      setShowFinalApproval(false);

      // Instead of showing download, show schedule modal
      setShowScheduleModal(true);
      alert('Question paper generated successfully! Please schedule it for college representatives.');
    } catch (error) {
      console.error('Error generating final paper:', error);
      alert('Error generating final paper');
    }
  };

  // Schedule paper for college reps
  const schedulePaper = async () => {
    if (!generatedPaper) return;

    if (!scheduleDate || !scheduleTime) {
      alert('Please select both date and time');
      return;
    }

    try {
      setScheduling(true);

      // Combine date and time
      const scheduledDateTime = new Date(`${scheduleDate}T${scheduleTime}`);
      const scheduledTimestamp = Math.floor(scheduledDateTime.getTime() / 1000);

      console.log('📅 Scheduling paper for:', scheduledDateTime);

      // Fetch all college reps from backend
      console.log('🏫 Fetching all college representatives...');
      const collegeRepsResponse = await fetch('http://localhost:5000/api/papers/college-reps');

      if (!collegeRepsResponse.ok) {
        throw new Error('Failed to fetch college representatives');
      }

      const collegeRepsData = await collegeRepsResponse.json();
      const collegeAddresses = collegeRepsData.data || [];

      if (collegeAddresses.length === 0) {
        alert('No college representatives found in the system');
        setScheduling(false);
        return;
      }

      console.log(`📋 Found ${collegeReps.length} college rep(s). Selected: ${selectedColleges.length}`);

      if (selectedColleges.length === 0) {
        alert('Please select at least one college to assign the paper to.');
        setScheduling(false);
        return;
      }

      // Upload paper to IPFS first
      console.log('📤 Uploading paper to IPFS...');
      const ipfsResponse = await fetch('http://localhost:5000/api/ipfs/upload-paper', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('blockchain_auth_token')}`
        },
        body: JSON.stringify({
          paper: generatedPaper,
          metadata: {
            title: generatedPaper.title,
            subjectCode: generatedPaper.subjectCode,
            totalMarks: generatedPaper.totalMarks,
            duration: generatedPaper.duration,
            scheduledFor: scheduledTimestamp
          }
        })
      });

      if (!ipfsResponse.ok) {
        throw new Error('Failed to upload paper to IPFS');
      }

      const ipfsData = await ipfsResponse.json();
      console.log('✅ Paper uploaded to IPFS:', ipfsData.data.hash);

      // Create paper on blockchain with scheduling
      console.log('⛓️ Creating paper on blockchain...');

      // First, submit any AI-generated questions to blockchain to get real IDs
      const aiQuestions = generatedPaper.questions.filter((q: any) => {
        const id = q.id || q.questionId || '';
        return typeof id === 'string' && id.startsWith('ai_') || !id || id === 0;
      });

      const existingQuestionIds = generatedPaper.questions
        .map((q: any) => q.id || q.questionId || 0)
        .filter((id: any) => {
          // Keep only real blockchain IDs (positive integers, not strings starting with "ai_")
          return typeof id === 'number' && id > 0;
        });

      console.log(`📊 Found ${aiQuestions.length} AI questions to submit, ${existingQuestionIds.length} existing blockchain IDs`);

      // Submit AI questions to blockchain if any exist
      let newQuestionIds: number[] = [];
      if (aiQuestions.length > 0) {
        console.log('📤 Submitting AI questions to blockchain...');
        try {
          // Get current questions before submission to find new ones after
          const questionsBeforeResponse = await fetch('http://localhost:5000/api/questions', {
            headers: {
              'Authorization': `Bearer ${localStorage.getItem('blockchain_auth_token')}`
            }
          });

          let questionsBeforeIds: number[] = [];
          if (questionsBeforeResponse.ok) {
            const questionsBeforeData = await questionsBeforeResponse.json();
            questionsBeforeIds = (questionsBeforeData.data?.questions || []).map((q: any) => q.id || q.questionId).filter((id: any) => typeof id === 'number' && id > 0);
            console.log('📊 Question IDs before submission:', questionsBeforeIds);
          }

          // Submit all AI questions sequentially
          const submittedHashes: string[] = [];
          for (let i = 0; i < aiQuestions.length; i++) {
            const q = aiQuestions[i];
            const questionContent = q.content || q.question || '';

            console.log(`📝 Submitting AI question ${i + 1}/${aiQuestions.length}...`);

            // Submit via backend API
            const response = await fetch('http://localhost:5000/api/questions', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('blockchain_auth_token')}`
              },
              body: JSON.stringify({
                content: questionContent,
                questionType: q.questionType || 1, // SHORT_ANSWER
                difficulty: q.difficulty || 2,
                marks: q.marks || Math.max(5, Math.floor(generatedPaper.totalMarks / 10)),
                subjectId: 1, // Default subject
                moduleId: 1,
                topicId: 1,
                metadata: {
                  aiGenerated: true,
                  originalAIId: q.id
                }
              })
            });

            if (!response.ok) {
              const errorData = await response.json().catch(() => ({}));
              throw new Error(errorData.message || `Failed to submit question ${i + 1}: ${response.statusText}`);
            }

            const result = await response.json();
            const questionId = result.data?.questionId;
            const txHash = result.data?.transactionHash || result.transactionHash;

            if (questionId && questionId > 0) {
              newQuestionIds.push(questionId);
              console.log(`✅ Question ${i + 1} submitted, ID: ${questionId}, txHash:`, txHash);
            } else {
              submittedHashes.push(txHash);
              console.log(`✅ Question ${i + 1} submitted, txHash: ${txHash} (ID not returned, will fetch later)`);
            }

            // Wait a bit for blockchain to process
            await new Promise(resolve => setTimeout(resolve, 1000));
          }

          // If we didn't get all IDs from the response, fetch them
          if (newQuestionIds.length < aiQuestions.length) {
            console.log('⏳ Some question IDs missing, fetching from API...');
            await new Promise(resolve => setTimeout(resolve, 2000));

            const questionsAfterResponse = await fetch('http://localhost:5000/api/questions', {
              headers: {
                'Authorization': `Bearer ${localStorage.getItem('blockchain_auth_token')}`
              }
            });

            if (questionsAfterResponse.ok) {
              const questionsAfterData = await questionsAfterResponse.json();
              const allQuestionIds = (questionsAfterData.data?.questions || []).map((q: any) => q.id || q.questionId).filter((id: any) => typeof id === 'number' && id > 0);
              console.log('📊 All question IDs after submission:', allQuestionIds);

              // Find new IDs (those not in the before list)
              const fetchedNewIds = allQuestionIds.filter((id: number) => !questionsBeforeIds.includes(id) && !newQuestionIds.includes(id));
              newQuestionIds = [...newQuestionIds, ...fetchedNewIds];
              console.log('✅ All new question IDs:', newQuestionIds);

              // If still missing, use the last N questions
              if (newQuestionIds.length < aiQuestions.length) {
                const sortedIds = allQuestionIds.sort((a: number, b: number) => b - a);
                const missingCount = aiQuestions.length - newQuestionIds.length;
                const additionalIds = sortedIds.slice(0, missingCount).filter((id: number) => !newQuestionIds.includes(id));
                newQuestionIds = [...newQuestionIds, ...additionalIds];
                console.log('📋 Added fallback question IDs:', newQuestionIds);
              }
            }
          }

          console.log(`✅ Total new question IDs collected: ${newQuestionIds.length}/${aiQuestions.length}`);
        } catch (error) {
          console.error('❌ Error submitting AI questions:', error);
          throw new Error(`Failed to submit AI questions to blockchain: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
      }

      // Combine existing IDs with newly submitted question IDs
      const questionIds = [...existingQuestionIds, ...newQuestionIds].filter((id: number) => id > 0);

      if (questionIds.length === 0) {
        throw new Error('No valid question IDs found. Please ensure questions have valid blockchain IDs.');
      }

      // Validate release date is in the future
      if (scheduledDateTime <= new Date()) {
        throw new Error('Release date must be in the future.');
      }

      console.log('📋 Paper data being sent:', {
        title: generatedPaper.title,
        subjectId: 1,
        totalMarks: generatedPaper.totalMarks,
        duration: generatedPaper.duration,
        questionIds,
        questionIdsCount: questionIds.length,
        releaseDate: scheduledDateTime.toISOString(),
        assignedCollegesCount: collegeAddresses.length
      });

      const paperResponse = await adminService.createQuestionPaper({
        title: generatedPaper.title,
        subjectId: 1, // You might want to make this dynamic
        totalMarks: generatedPaper.totalMarks,
        duration: generatedPaper.duration,
        questionIds: questionIds,
        answerKeyIpfsHash: '', // Can be generated separately if needed
        releaseDate: scheduledDateTime.toISOString(),
        assignedColleges: selectedColleges,
        metadata: {
          ipfsHash: ipfsData.data.hash,
          syllabus: generatedPaper.syllabus,
          difficulty: generatedPaper.difficulty,
          scheduledTimestamp
        }
      });

      console.log('✅ Paper created and scheduled:', paperResponse);

      alert(`Paper scheduled successfully for ${scheduledDateTime.toLocaleString()}!\nIPFS Hash: ${ipfsData.data.hash}\nAssigned to ${selectedColleges.length} college representative(s)`);

      // Reset state
      setShowScheduleModal(false);
      setGeneratedPaper(null);
      setScheduleDate('');
      setScheduleTime('');

    } catch (error) {
      console.error('❌ Error scheduling paper:', error);
      alert('Error scheduling paper: ' + (error instanceof Error ? error.message : 'Unknown error'));
    } finally {
      setScheduling(false);
    }
  };

  const generatePDF = async () => {
    if (!generatedPaper) return;

    console.log('📄 Generating PDF for paper:', generatedPaper);
    console.log('📄 Questions in PDF:', generatedPaper.questions.length);
    console.log('📄 Questions array:', generatedPaper.questions);
    console.log('📄 First question:', generatedPaper.questions[0]);

    setDownloadingPDF(true);
    try {
      // Create a temporary div to render the paper content
      const paperContent = document.createElement('div');
      paperContent.style.padding = '20px';
      paperContent.style.fontFamily = 'Arial, sans-serif';
      paperContent.style.backgroundColor = 'white';
      paperContent.style.color = 'black';
      paperContent.style.maxWidth = '800px';
      paperContent.style.margin = '0 auto';

      paperContent.innerHTML = `
        <div style="text-align: center; margin-bottom: 30px; border-bottom: 2px solid #333; padding-bottom: 20px;">
          <h1 style="margin: 0; font-size: 24px; font-weight: bold;">${generatedPaper.title}</h1>
          <p style="margin: 10px 0 0 0; font-size: 16px;">Subject Code: ${generatedPaper.subjectCode}</p>
          <p style="margin: 5px 0 0 0; font-size: 14px;">Total Marks: ${generatedPaper.totalMarks} | Duration: ${generatedPaper.duration} minutes</p>
        </div>
        
        <div style="margin-bottom: 20px;">
          <h3 style="font-size: 18px; margin-bottom: 10px;">Instructions:</h3>
          <ul style="margin: 0; padding-left: 20px;">
            <li>Answer all questions</li>
            <li>Each question carries equal marks</li>
            <li>Write clearly and legibly</li>
            <li>Time: ${generatedPaper.duration} minutes</li>
          </ul>
        </div>
        
        <div>
          <h3 style="font-size: 18px; margin-bottom: 15px;">Questions:</h3>
          ${(() => {
          console.log('🔍 Generating questions HTML for PDF...');
          console.log('🔍 Questions to render:', generatedPaper.questions);
          const questionsHTML = generatedPaper.questions.map((question: any, index: number) => {
            const marksPerQuestion = Math.max(5, Math.floor(generatedPaper.totalMarks / 10));
            console.log(`🔍 Rendering question ${index + 1}:`, question);

            // Get question content
            let questionContent = question.content || question.question || 'Question content';

            // Parse JSON if question content is a JSON string
            try {
              // Check if it's a JSON string (starts with [ or {)
              if (typeof questionContent === 'string' && (questionContent.trim().startsWith('[') || questionContent.trim().startsWith('{'))) {
                // Try to parse JSON
                const parsed = JSON.parse(questionContent);

                // If it's an array, get first item
                if (Array.isArray(parsed) && parsed.length > 0) {
                  const q = parsed[0];
                  // Extract question text and subquestions
                  if (q.question) {
                    questionContent = q.question;

                    // Add subquestions if they exist
                    if (q.subquestions && Array.isArray(q.subquestions) && q.subquestions.length > 0) {
                      const subquestionsText = q.subquestions.map((sq: any) => {
                        const label = sq.label || '';
                        const text = sq.text || sq.question || '';
                        return `${label}) ${text}`;
                      }).join('\n');
                      questionContent = questionContent ? `${questionContent}\n${subquestionsText}` : subquestionsText;
                    }
                  } else if (q.text) {
                    questionContent = q.text;
                  }
                } else if (parsed.question) {
                  // It's a single object
                  questionContent = parsed.question;
                  if (parsed.subquestions && Array.isArray(parsed.subquestions) && parsed.subquestions.length > 0) {
                    const subquestionsText = parsed.subquestions.map((sq: any) => {
                      const label = sq.label || '';
                      const text = sq.text || sq.question || '';
                      return `${label}) ${text}`;
                    }).join('\n');
                    questionContent = questionContent ? `${questionContent}\n${subquestionsText}` : subquestionsText;
                  }
                }
              }
            } catch (e) {
              // Not JSON, continue with original content
              console.log('Question content is not JSON, using as-is');
            }

            // Clean up any markdown code blocks
            questionContent = questionContent
              .replace(/```json\n?/g, '')
              .replace(/```\n?/g, '')
              .replace(/^\[|\]$/g, '')
              .trim();

            // Format subquestions if they exist
            // Check if question already has subquestions formatted (a), b), c), etc.)
            if (questionContent.includes('a)') || questionContent.includes('b)') || questionContent.includes('c)') || questionContent.includes('d)')) {
              // Split by lines and format each subquestion with proper indentation
              const lines = questionContent.split('\n');
              questionContent = lines.map((line: string, lineIdx: number) => {
                const trimmed = line.trim();
                // If line starts with a subquestion label (a), b), c), d))
                if (trimmed.match(/^[a-d]\)/)) {
                  return `<div style="margin-left: 20px; margin-top: 8px; margin-bottom: 8px; line-height: 1.6;">${trimmed.replace(/[<>]/g, '')}</div>`;
                } else if (trimmed && lineIdx > 0) {
                  // If it's a continuation line after a subquestion, keep it indented
                  return `<div style="margin-left: 40px; margin-top: 4px; margin-bottom: 4px; line-height: 1.6;">${trimmed.replace(/[<>]/g, '')}</div>`;
                } else {
                  // Main question text (first line or lines before subquestions)
                  return `<div style="margin-bottom: 10px; line-height: 1.6;">${trimmed.replace(/[<>]/g, '')}</div>`;
                }
              }).join('');
            } else {
              // Fallback: format as regular text
              questionContent = questionContent
                .replace(/\n/g, '<br>')
                .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                .replace(/\*(.*?)\*/g, '<em>$1</em>')
                .replace(/[<>]/g, ''); // Remove any remaining HTML/JSON brackets
            }

            return `
              <div style="margin-bottom: 30px; page-break-inside: avoid;">
                <p style="margin: 0 0 15px 0; font-weight: bold; font-size: 16px;">${index + 1}. (${question.marks || marksPerQuestion} marks)</p>
                <div style="margin: 0 0 20px 0; line-height: 1.6; font-size: 14px;">${questionContent}</div>
                <div style="height: 60px; border-bottom: 1px solid #ccc; margin-bottom: 15px;"></div>
              </div>
            `;
          }).join('');
          console.log('🔍 Generated questions HTML:', questionsHTML);
          return questionsHTML;
        })()}
        </div>
        
        <div style="margin-top: 40px; text-align: center; font-size: 12px; color: #666;">
          <p>Generated on: ${new Date(generatedPaper.generatedAt).toLocaleString()}</p>
        </div>
      `;

      // Append to body temporarily
      document.body.appendChild(paperContent);

      // Generate PDF
      const canvas = await html2canvas(paperContent, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#ffffff'
      });

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');

      const imgWidth = 210;
      const pageHeight = 295;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      let heightLeft = imgHeight;

      let position = 0;

      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;

      while (heightLeft >= 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }

      // Download the PDF
      const fileName = `${generatedPaper.subjectCode}_Question_Paper_${new Date().toISOString().split('T')[0]}.pdf`;
      pdf.save(fileName);

      // Clean up
      document.body.removeChild(paperContent);

    } catch (error) {
      console.error('Error generating PDF:', error);
      alert('Error generating PDF');
    } finally {
      setDownloadingPDF(false);
    }
  };

  // Proceed to final review
  const proceedToFinalReview = () => {
    const marksPerQuestion = Math.max(5, Math.floor(totalMarks / 10));
    const totalRequiredQuestions = Math.ceil(totalMarks / marksPerQuestion);
    const totalSelected = selectedQuestions.length + approvedAIQuestions.length;

    if (totalSelected === 0) {
      alert('Please select at least one question or generate AI questions');
      return;
    }

    setShowQuestionSelection(false);
    setShowFinalApproval(true);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-white">Generate Question Paper</h2>
        <p className="text-gray-400">Create question papers using approved questions and AI generation</p>
      </div>

      {/* Question Selection Interface */}
      {showQuestionSelection && (
        <Card className="bg-gray-800 border-gray-700">
          <CardHeader>
            <CardTitle className="text-white">Select Questions for Paper</CardTitle>
            <CardDescription className="text-gray-400">
              Select approved questions and/or generate AI questions
            </CardDescription>
            <div className="flex gap-4 text-sm mt-2">
              <span className="text-blue-400">Selected: {selectedQuestions.length}</span>
              <span className="text-green-400">AI Generated: {approvedAIQuestions.length}</span>
              <span className="text-yellow-400">Total: {selectedQuestions.length + approvedAIQuestions.length}</span>
              <span className="text-purple-400">Required: {totalQuestionsNeeded}</span>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Approved Questions Selection */}
            <div>
              <div className="flex justify-between items-center mb-3">
                <h3 className="text-white font-medium">Approved Questions ({availableQuestions.length})</h3>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={selectAllApproved}
                    className="text-xs"
                  >
                    Select All
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={deselectAllApproved}
                    className="text-xs"
                  >
                    Deselect All
                  </Button>
                </div>
              </div>
              <div className="max-h-64 overflow-y-auto space-y-2 border border-gray-700 rounded-lg p-3">
                {availableQuestions.length === 0 ? (
                  <p className="text-gray-400 text-center py-4">No approved questions available</p>
                ) : (
                  availableQuestions.map((question) => (
                    <div
                      key={question.id}
                      className={`p-3 rounded-lg border-2 transition-colors cursor-pointer ${selectedQuestions.includes(question.id)
                        ? 'border-blue-500 bg-blue-600/20'
                        : 'border-gray-600 bg-gray-700 hover:border-gray-500'
                        }`}
                      onClick={() => toggleQuestionSelection(question.id)}
                    >
                      <div className="flex items-start gap-3">
                        <input
                          type="checkbox"
                          checked={selectedQuestions.includes(question.id)}
                          onChange={() => toggleQuestionSelection(question.id)}
                          className="mt-1"
                        />
                        <div className="flex-1">
                          <div className="flex justify-between items-start mb-1">
                            <span className="text-white font-medium">Question {question.id}</span>
                            <Badge variant="outline" className="text-xs">
                              {question.marks || 10} marks | Diff: {question.difficulty || 3}/5
                            </Badge>
                          </div>
                          <div className="text-gray-300 text-sm line-clamp-2">
                            {formatQuestionWithSubquestions(question.content || '')}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* AI Question Generation */}
            <div className="border-t border-gray-700 pt-4">
              <h3 className="text-white font-medium mb-3">AI Question Generation</h3>
              <div className="space-y-3">
                <div className="flex gap-3 items-end">
                  <div className="flex-1">
                    <label className="text-sm font-medium text-gray-400 mb-1 block">
                      Number of AI Questions to Generate
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={aiQuestionsToGenerate}
                      onChange={(e) => setAiQuestionsToGenerate(Math.max(0, parseInt(e.target.value) || 0))}
                      className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="0"
                    />
                  </div>
                  <Button
                    onClick={handleGenerateAIQuestions}
                    disabled={generatingAI || aiQuestionsToGenerate <= 0}
                    className="bg-purple-600 hover:bg-purple-700"
                  >
                    {generatingAI ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Generating...
                      </>
                    ) : (
                      <>
                        <Brain className="h-4 w-4 mr-2" />
                        Generate
                      </>
                    )}
                  </Button>
                  <Button
                    onClick={generateRemainingAI}
                    disabled={generatingAI}
                    variant="outline"
                    className="border-purple-500 text-purple-400 hover:bg-purple-500 hover:text-white"
                  >
                    Generate Remaining
                  </Button>
                </div>
                <p className="text-xs text-gray-500">
                  Generate AI questions to fill remaining slots. Remaining needed: {Math.max(0, totalQuestionsNeeded - selectedQuestions.length - approvedAIQuestions.length)}
                </p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3 pt-4 border-t border-gray-700">
              <Button
                onClick={proceedToFinalReview}
                className="bg-green-600 hover:bg-green-700"
                disabled={selectedQuestions.length === 0 && approvedAIQuestions.length === 0}
              >
                <CheckCircle className="h-4 w-4 mr-2" />
                Review & Generate Paper
              </Button>
              <Button
                onClick={() => {
                  setShowQuestionSelection(false);
                  setSelectedQuestions([]);
                  setApprovedAIQuestions([]);
                }}
                variant="outline"
                className="border-gray-500 text-gray-400 hover:bg-gray-500 hover:text-white"
              >
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Individual AI Question Approval Interface */}
      {showAIApproval && pendingAIQuestions.length > 0 && (
        <Card className="bg-gray-800 border-gray-700">
          <CardHeader>
            <CardTitle className="text-white">AI Generated Question - Review & Approve</CardTitle>
            <CardDescription className="text-gray-400">
              Review this AI generated question. Approve it to include in the question paper, or reject it to generate a new one.
            </CardDescription>
            <div className="flex gap-4 text-sm">
              <span className="text-blue-400">Available Questions: {availableQuestions.length}</span>
              <span className="text-green-400">Approved AI Questions: {approvedAIQuestions.length}</span>
              <span className="text-yellow-400">Total Needed: {totalQuestionsNeeded}</span>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {pendingAIQuestions.length > 0 && (
                <div className="mb-4">
                  <p className="text-sm text-gray-400">
                    Reviewing question {currentQuestionIndex + 1} of {pendingAIQuestions.length}
                  </p>
                </div>
              )}
              {pendingAIQuestions[currentQuestionIndex] && (() => {
                const currentQ = pendingAIQuestions[currentQuestionIndex];
                const cleanContent = extractQuestionText(currentQ);
                return (
                  <div className="p-4 bg-gray-700 rounded-lg border border-gray-600">
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="text-white font-medium">AI Question {approvedAIQuestions.length + currentQuestionIndex + 1}</h4>
                      <Badge variant="outline" className="text-yellow-400 border-yellow-400">
                        {currentQ.marks || Math.max(5, Math.floor((paperParams?.totalMarks || totalMarks) / 10))} marks
                      </Badge>
                    </div>
                    <div className="text-gray-300 mb-3">
                      {formatQuestionWithSubquestions(cleanContent)}
                    </div>
                  </div>
                );
              })()}

              <div className="flex gap-3 pt-4">
                <Button
                  onClick={approveCurrentQuestion}
                  className="bg-green-600 hover:bg-green-700"
                >
                  <CheckCircle className="h-4 w-4 mr-2" />
                  {currentQuestionIndex < pendingAIQuestions.length - 1 ? 'Approve & Next' : 'Approve'}
                </Button>
                {pendingAIQuestions.length > 1 && (
                  <Button
                    onClick={approveAllAIQuestions}
                    variant="outline"
                    className="border-green-500 text-green-400 hover:bg-green-500 hover:text-white"
                  >
                    <CheckCircle className="h-4 w-4 mr-2" />
                    Approve All ({pendingAIQuestions.length})
                  </Button>
                )}
                <Button
                  onClick={rejectCurrentQuestion}
                  variant="outline"
                  className="border-red-500 text-red-400 hover:bg-red-500 hover:text-white"
                  disabled={regenerating}
                >
                  <XCircle className="h-4 w-4 mr-2" />
                  {regenerating ? 'Generating...' : 'Reject & Generate New'}
                </Button>
                <Button
                  onClick={() => {
                    setPendingAIQuestions([]);
                    setShowAIApproval(false);
                    setCurrentQuestionIndex(0);
                  }}
                  variant="outline"
                  className="border-gray-500 text-gray-400 hover:bg-gray-500 hover:text-white"
                >
                  Back to Selection
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Final Approval Interface */}
      {showFinalApproval && (
        <Card className="bg-gray-800 border-gray-700">
          <CardHeader>
            <CardTitle className="text-white">Final Question Paper Review</CardTitle>
            <CardDescription className="text-gray-400">
              Review all questions that will be included in the question paper. Click "Generate Paper" to create the final PDF.
            </CardDescription>
            <div className="flex gap-4 text-sm">
              <span className="text-blue-400">Available Questions: {availableQuestions.length}</span>
              <span className="text-green-400">Approved AI Questions: {approvedAIQuestions.length}</span>
              <span className="text-yellow-400">Total Questions: {availableQuestions.length + approvedAIQuestions.length}</span>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {/* Show selected approved questions */}
              {availableQuestions
                .filter(q => selectedQuestions.includes(q.id))
                .map((question, index) => {
                  const cleanContent = extractQuestionText(question);
                  return (
                    <div key={`approved-${question.id}`} className="p-3 bg-blue-600/20 rounded-lg border border-blue-500">
                      <div className="flex justify-between items-start">
                        <h4 className="text-white font-medium">Selected Approved Question {index + 1}</h4>
                        <Badge variant="outline" className="text-blue-400 border-blue-400">
                          {question.marks || Math.max(5, Math.floor((paperParams?.totalMarks || totalMarks) / 10))} marks
                        </Badge>
                      </div>
                      <div className="text-gray-300 text-sm mt-1">
                        {formatQuestionWithSubquestions(cleanContent)}
                      </div>
                    </div>
                  );
                })}

              {approvedAIQuestions.map((question, index) => {
                const cleanContent = extractQuestionText(question);
                return (
                  <div key={`ai-${index}`} className="p-3 bg-green-600/20 rounded-lg border border-green-500">
                    <div className="flex justify-between items-start">
                      <h4 className="text-white font-medium">AI Generated Question {index + 1}</h4>
                      <Badge variant="outline" className="text-green-400 border-green-400">
                        {question.marks || Math.max(5, Math.floor((paperParams?.totalMarks || totalMarks) / 10))} marks
                      </Badge>
                    </div>
                    <div className="text-gray-300 text-sm mt-1">
                      {formatQuestionWithSubquestions(cleanContent)}
                    </div>
                  </div>
                );
              })}

              {selectedQuestions.length === 0 && approvedAIQuestions.length === 0 && (
                <div className="text-center py-8 text-gray-400">
                  <p>No questions selected. Please go back and select questions.</p>
                </div>
              )}

              <div className="flex gap-3 pt-4">
                <Button
                  onClick={approveFinalPaper}
                  className="bg-green-600 hover:bg-green-700"
                >
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Generate Question Paper
                </Button>
                <Button
                  onClick={() => {
                    setShowFinalApproval(false);
                    setShowQuestionSelection(true);
                  }}
                  variant="outline"
                  className="border-gray-500 text-gray-400 hover:bg-gray-500 hover:text-white"
                >
                  Back to Selection
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="bg-gray-800 border-gray-700">
          <CardHeader>
            <CardTitle className="text-white">Paper Parameters</CardTitle>
            <CardDescription className="text-gray-400">Configure the question paper settings</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium text-gray-400">Subject Code</label>
              <input
                type="text"
                value={subjectCode}
                onChange={(e) => setSubjectCode(e.target.value)}
                placeholder="e.g., CS101, MATH201"
                className="w-full mt-1 px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="text-sm font-medium text-gray-400">Syllabus</label>
              <textarea
                value={syllabus}
                onChange={(e) => setSyllabus(e.target.value)}
                placeholder="Upload or paste syllabus content..."
                rows={4}
                className="w-full mt-1 px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-400">Difficulty Level</label>
                <select
                  value={difficulty}
                  onChange={(e) => setDifficulty(Number(e.target.value))}
                  className="w-full mt-1 px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value={1}>Easy (1)</option>
                  <option value={2}>Easy-Medium (2)</option>
                  <option value={3}>Medium (3)</option>
                  <option value={4}>Medium-Hard (4)</option>
                  <option value={5}>Hard (5)</option>
                </select>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-400">Total Marks</label>
                <input
                  type="number"
                  value={totalMarks}
                  onChange={(e) => setTotalMarks(Number(e.target.value))}
                  className="w-full mt-1 px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-400">Duration (minutes)</label>
              <input
                type="number"
                value={duration}
                onChange={(e) => setDuration(Number(e.target.value))}
                className="w-full mt-1 px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <Button
              onClick={handleGeneratePaper}
              disabled={generating || !subjectCode || !syllabus}
              className="w-full mb-3"
            >
              {generating ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Generating Paper...
                </>
              ) : (
                <>
                  <Brain className="h-4 w-4 mr-2" />
                  Generate Question Paper
                </>
              )}
            </Button>

            {generatedPaper && (
              <Button
                onClick={() => setShowScheduleModal(true)}
                className="w-full bg-blue-600 hover:bg-blue-700"
              >
                <Calendar className="h-4 w-4 mr-2" />
                Schedule Paper for College Reps
              </Button>
            )}
          </CardContent>
        </Card>

        <Card className="bg-gray-800 border-gray-700">
          <CardHeader>
            <CardTitle className="text-white">Available Questions</CardTitle>
            <CardDescription className="text-gray-400">Approved questions for the selected subject</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex justify-between items-center p-3 bg-gray-700 rounded-lg">
                <span className="text-white">Total Approved Questions</span>
                <span className="text-blue-400 font-bold">{availableQuestions.length}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-gray-700 rounded-lg">
                <span className="text-white">AI Generated Questions</span>
                <span className="text-green-400 font-bold">{aiGeneratedQuestions.length}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-gray-700 rounded-lg">
                <span className="text-white">Required Questions</span>
                <span className="text-yellow-400 font-bold">{Math.ceil(totalMarks / Math.max(5, Math.floor(totalMarks / 10)))}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-gray-700 rounded-lg">
                <span className="text-white">Marks per Question</span>
                <span className="text-purple-400 font-bold">{Math.max(5, Math.floor(totalMarks / 10))}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-gray-700 rounded-lg">
                <span className="text-white">AI Generation Required</span>
                <span className={`font-bold ${availableQuestions.length >= Math.ceil(totalMarks / Math.max(5, Math.floor(totalMarks / 10))) ? 'text-green-400' : 'text-yellow-400'}`}>
                  {availableQuestions.length >= Math.ceil(totalMarks / Math.max(5, Math.floor(totalMarks / 10))) ? 'No' : 'Yes'}
                </span>
              </div>
            </div>

            {availableQuestions.length > 0 && (
              <div className="mt-4">
                <h4 className="text-white font-medium mb-2">Available Questions:</h4>
                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {availableQuestions.map((question) => (
                    <div key={question.id} className="p-2 bg-gray-600 rounded text-sm">
                      <div className="flex justify-between items-center">
                        <span className="text-white">Q{question.id}</span>
                        <span className="text-gray-400">{question.marks} marks</span>
                        <span className="text-gray-400">Diff: {question.difficulty}/5</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {aiGeneratedQuestions.length > 0 && (
              <div className="mt-4">
                <h4 className="text-white font-medium mb-2">AI Generated Questions:</h4>
                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {aiGeneratedQuestions.map((question, index) => (
                    <div key={index} className="p-2 bg-green-600/20 rounded text-sm">
                      <div className="flex justify-between items-center">
                        <span className="text-white">AI Q{index + 1}</span>
                        <span className="text-gray-400">{question.marks || 10} marks</span>
                        <span className="text-gray-400">Diff: {question.difficulty || difficulty}/5</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Schedule Paper Modal */}
      {showScheduleModal && generatedPaper && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <Card className="bg-gray-800 border-gray-700 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle className="text-white">Schedule Question Paper</CardTitle>
                <button
                  onClick={() => setShowScheduleModal(false)}
                  className="text-gray-400 hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <CardDescription className="text-gray-400">
                Schedule the paper for college representatives. They can download it after the scheduled time.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Paper Summary */}
              <div className="bg-gray-700 p-4 rounded-lg">
                <h3 className="text-white font-medium mb-2">Paper Details</h3>
                <div className="text-sm text-gray-300 space-y-1">
                  <p><strong>Title:</strong> {generatedPaper.title}</p>
                  <p><strong>Subject:</strong> {generatedPaper.subjectCode}</p>
                  <p><strong>Total Marks:</strong> {generatedPaper.totalMarks}</p>
                  <p><strong>Duration:</strong> {generatedPaper.duration} minutes</p>
                  <p><strong>Questions:</strong> {generatedPaper.questions.length}</p>
                </div>
              </div>

              {/* Date and Time Selection */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-400 block mb-2">Release Date</label>
                  <input
                    type="date"
                    value={scheduleDate}
                    onChange={(e) => setScheduleDate(e.target.value)}
                    min={new Date().toISOString().split('T')[0]}
                    className="w-full px-3 py-2 bg-gray-700 text-white border border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-400 block mb-2">Release Time</label>
                  <input
                    type="time"
                    value={scheduleTime}
                    onChange={(e) => setScheduleTime(e.target.value)}
                    className="w-full px-3 py-2 bg-gray-700 text-white border border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              {/* College Selection */}
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <label className="text-sm font-medium text-gray-400">Assign to Colleges</label>
                  <div className="flex gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-6 text-xs text-blue-400 hover:text-blue-300"
                      onClick={() => setSelectedColleges(collegeReps.map(r => r.address))}
                    >
                      Select All
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-6 text-xs text-gray-400 hover:text-gray-300"
                      onClick={() => setSelectedColleges([])}
                    >
                      Deselect All
                    </Button>
                  </div>
                </div>

                <div className="bg-gray-700 rounded-lg p-3 max-h-48 overflow-y-auto space-y-2 border border-gray-600">
                  {loadingReps ? (
                    <div className="flex justify-center py-4">
                      <Loader2 className="h-5 w-5 animate-spin text-blue-500" />
                    </div>
                  ) : collegeReps.length === 0 ? (
                    <p className="text-gray-400 text-sm text-center py-2">No college representatives found</p>
                  ) : (
                    collegeReps.map((rep) => (
                      <div key={rep.address} className="flex items-center space-x-3 p-2 hover:bg-gray-600 rounded transition-colors">
                        <input
                          type="checkbox"
                          id={`col-${rep.address}`}
                          checked={selectedColleges.includes(rep.address)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedColleges([...selectedColleges, rep.address]);
                            } else {
                              setSelectedColleges(selectedColleges.filter(addr => addr !== rep.address));
                            }
                          }}
                          className="h-4 w-4 rounded border-gray-500 bg-gray-600 text-blue-600 focus:ring-blue-500"
                        />
                        <label htmlFor={`col-${rep.address}`} className="flex-1 cursor-pointer">
                          <div className="text-sm font-medium text-white">{rep.college || 'Unknown Institution'}</div>
                          <div className="text-xs text-gray-400">{rep.name} ({rep.address.substring(0, 6)}...{rep.address.substring(38)})</div>
                        </label>
                      </div>
                    ))
                  )}
                </div>
                <p className="text-xs text-gray-500">
                  Selected: {selectedColleges.length} of {collegeReps.length} colleges
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 pt-4">
                <Button
                  onClick={schedulePaper}
                  disabled={scheduling || !scheduleDate || !scheduleTime}
                  className="flex-1 bg-blue-600 hover:bg-blue-700"
                >
                  {scheduling ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Scheduling...
                    </>
                  ) : (
                    <>
                      <Calendar className="h-4 w-4 mr-2" />
                      Schedule Paper
                    </>
                  )}
                </Button>
                <Button
                  onClick={() => setShowScheduleModal(false)}
                  variant="outline"
                  className="border-gray-600 text-gray-400 hover:bg-gray-700"
                  disabled={scheduling}
                >
                  Cancel
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};

// Paper Scheduling Tab Component
const PaperSchedulingTab: React.FC = () => {
  const [papers, setPapers] = useState<QuestionPaper[]>([]);
  const [scheduledPapers, setScheduledPapers] = useState<any[]>([]);
  const [selectedPaper, setSelectedPaper] = useState<QuestionPaper | null>(null);
  const [scheduledTime, setScheduledTime] = useState('');
  const [selectedColleges, setSelectedColleges] = useState<string[]>([]);
  const [collegeReps, setCollegeReps] = useState<any[]>([]);
  const [scheduling, setScheduling] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadingReps, setLoadingReps] = useState(false);

  // Fetch college reps
  const fetchCollegeReps = async () => {
    try {
      setLoadingReps(true);
      const response = await fetch('http://localhost:5000/api/papers/college-reps');
      if (response.ok) {
        const data = await response.json();
        setCollegeReps(data.data || []);
        // Select all by default
        setSelectedColleges((data.data || []).map((rep: any) => rep.address));
      }
    } catch (error) {
      console.error('Error fetching college reps:', error);
    } finally {
      setLoadingReps(false);
    }
  };

  // Fetch all papers from blockchain to see which are scheduled
  const fetchScheduledPapers = async () => {
    try {
      setLoading(true);
      console.log('📋 Fetching all papers from blockchain...');

      const response = await fetch('http://localhost:5000/api/papers');
      if (!response.ok) {
        throw new Error('Failed to fetch papers');
      }

      const result = await response.json();
      console.log('✅ All papers response:', result);
      console.log('✅ Result data:', result.data);
      console.log('✅ Papers array:', result.data?.papers || result.data);

      // Get papers array - handle different response structures
      const papersArray = result.data?.papers || result.data || [];
      console.log('✅ Using papers array:', papersArray);

      // Filter papers that have been scheduled (have metadata with scheduledTimestamp OR have assigned colleges)
      const scheduled = papersArray.filter((paper: any) => {
        try {
          const metadata = typeof paper.metadata === 'string'
            ? JSON.parse(paper.metadata)
            : paper.metadata;

          // Check for scheduledTimestamp in metadata OR if releaseDate is set and in future/past
          // OR if there are assigned colleges
          return (metadata && metadata.scheduledTimestamp) ||
            (paper.assignedColleges && paper.assignedColleges.length > 0) ||
            (paper.releaseDate && new Date(paper.releaseDate).getTime() > 0);
        } catch {
          return false;
        }
      }).map((paper: any) => {
        const metadata = typeof paper.metadata === 'string'
          ? JSON.parse(paper.metadata)
          : paper.metadata;

        // Use scheduledTimestamp from metadata, or fallback to releaseDate from contract
        let scheduledTimestamp = metadata?.scheduledTimestamp;

        if (!scheduledTimestamp && paper.releaseDate) {
          scheduledTimestamp = Math.floor(new Date(paper.releaseDate).getTime() / 1000);
        }

        const currentTimestamp = Math.floor(Date.now() / 1000);
        const isAvailable = currentTimestamp >= scheduledTimestamp;

        return {
          ...paper,
          scheduledTimestamp,
          scheduledDate: new Date(scheduledTimestamp * 1000).toISOString(),
          isAvailable,
          metadata
        };
      });

      console.log('✅ Scheduled papers:', scheduled);
      setScheduledPapers(scheduled);
    } catch (error) {
      console.error('❌ Error fetching scheduled papers:', error);
    } finally {
      setLoading(false);
    }
  };

  // Fetch available papers for scheduling
  const fetchPapers = async () => {
    try {
      const papers = await adminService.getQuestionPapers();
      setPapers(papers);
    } catch (error) {
      console.error('Error fetching papers:', error);
    }
  };



  // Schedule paper delivery
  const schedulePaper = async () => {
    if (!selectedPaper || !scheduledTime || selectedColleges.length === 0) {
      alert('Please fill in all required fields and select at least one college');
      return;
    }

    setScheduling(true);
    try {
      const result = await adminService.schedulePaper(
        selectedPaper.id,
        new Date(scheduledTime).toISOString(),
        selectedColleges
      );

      console.log('Paper scheduled:', result);
      alert('Question paper scheduled successfully!');
      setSelectedPaper(null);
      setScheduledTime('');
      // Reset selection to all
      setSelectedColleges(collegeReps.map(r => r.address));
      fetchScheduledPapers(); // Refresh list
    } catch (error) {
      console.error('Error scheduling paper:', error);
    } finally {
      setScheduling(false);
    }
  };

  useEffect(() => {
    fetchPapers();
    fetchScheduledPapers();
    fetchCollegeReps();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-white">Scheduled Question Papers</h2>
          <p className="text-gray-400">View and manage scheduled papers for college representatives</p>
        </div>
        <Button onClick={fetchScheduledPapers} variant="outline" disabled={loading}>
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              Refreshing...
            </>
          ) : (
            'Refresh'
          )}
        </Button>
      </div>

      {/* Scheduled Papers List */}
      <Card className="bg-gray-800 border-gray-700">
        <CardHeader>
          <CardTitle className="text-white">Scheduled Papers ({scheduledPapers.length})</CardTitle>
          <CardDescription className="text-gray-400">Papers that have been scheduled for delivery</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center items-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
            </div>
          ) : scheduledPapers.length === 0 ? (
            <div className="text-center py-12">
              <Calendar className="h-16 w-16 text-gray-600 mx-auto mb-4" />
              <p className="text-gray-400 text-lg">No scheduled papers found</p>
              <p className="text-gray-500 text-sm mt-2">Schedule papers from the "Generate Paper" tab</p>
            </div>
          ) : (
            <div className="space-y-4">
              {scheduledPapers.map((paper) => {
                const scheduledDate = new Date(paper.scheduledDate);
                const now = new Date();
                const timeRemaining = scheduledDate.getTime() - now.getTime();

                const days = Math.floor(timeRemaining / (1000 * 60 * 60 * 24));
                const hours = Math.floor((timeRemaining % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
                const minutes = Math.floor((timeRemaining % (1000 * 60 * 60)) / (1000 * 60));
                const seconds = Math.floor((timeRemaining % (1000 * 60)) / 1000);

                let timeDisplay = '';
                if (days > 0) timeDisplay = `${days}d ${hours}h`;
                else if (hours > 0) timeDisplay = `${hours}h ${minutes}m`;
                else if (minutes > 0) timeDisplay = `${minutes}m ${seconds}s`;
                else timeDisplay = `${seconds}s`;

                return (
                  <div key={paper.id} className={`p-4 rounded-lg border ${paper.isAvailable
                    ? 'bg-green-600/10 border-green-500/30'
                    : 'bg-yellow-600/10 border-yellow-500/30'
                    }`}>
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-2">
                          <Badge className={paper.isAvailable ? 'bg-green-600' : 'bg-yellow-600'}>
                            {paper.isAvailable ? 'Released' : 'Upcoming'}
                          </Badge>
                          <h4 className="text-white font-semibold text-lg">{paper.title}</h4>
                        </div>
                        <div className="text-sm text-gray-300 space-y-1">
                          <p><strong>Total Marks:</strong> {paper.totalMarks} | <strong>Duration:</strong> {paper.duration} minutes</p>
                          <p><strong>Scheduled For:</strong> {scheduledDate.toLocaleString()}</p>
                          <p><strong>Assigned Colleges:</strong> {paper.assignedColleges?.length || 0} college(s)</p>
                          {paper.isAvailable ? (
                            <p className="text-green-400"><strong>Status:</strong> Available for download</p>
                          ) : (
                            <p className="text-yellow-400">
                              <strong>Available in:</strong> {timeDisplay}
                            </p>
                          )}
                          {paper.metadata?.ipfsHash && (
                            <p className="text-xs text-gray-400"><strong>IPFS:</strong> {paper.metadata.ipfsHash.substring(0, 20)}...</p>
                          )}
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-gray-400">Paper ID: {paper.id}</p>

                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Available Papers */}
        <Card className="bg-gray-800 border-gray-700">
          <CardHeader>
            <CardTitle className="text-white">Available Papers</CardTitle>
            <CardDescription className="text-gray-400">Select a paper to schedule</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {papers.length === 0 ? (
                <div className="text-center py-4">
                  <FileText className="h-8 w-8 text-gray-500 mx-auto mb-2" />
                  <p className="text-gray-400">No papers available for scheduling</p>
                </div>
              ) : (
                papers.map((paper) => (
                  <div
                    key={paper.id}
                    className={`p-4 rounded-lg border cursor-pointer transition-colors ${selectedPaper?.id === paper.id
                      ? 'bg-gray-700 border-blue-500'
                      : 'bg-gray-700/50 border-gray-600 hover:bg-gray-700'
                      }`}
                    onClick={() => setSelectedPaper(paper)}
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <h4 className="text-white font-medium mb-1">{paper.title}</h4>
                        <p className="text-gray-400 text-sm mb-2">
                          {paper.totalMarks} marks • {paper.duration} minutes
                        </p>
                        <div className="flex items-center space-x-4 text-xs text-gray-500">
                          <span>Questions: {paper.questionIds.length}</span>
                          <span>Status: {paper.isReleased ? 'Released' : 'Draft'}</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-gray-400">
                          {new Date(paper.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        {/* Scheduling Form */}
        <Card className="bg-gray-800 border-gray-700">
          <CardHeader>
            <CardTitle className="text-white">Schedule Delivery</CardTitle>
            <CardDescription className="text-gray-400">Configure delivery settings</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {selectedPaper ? (
              <>
                <div>
                  <label className="text-sm font-medium text-gray-400">Selected Paper</label>
                  <p className="text-white mt-1">{selectedPaper.title}</p>
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-400">Scheduled Time</label>
                  <input
                    type="datetime-local"
                    value={scheduledTime}
                    onChange={(e) => setScheduledTime(e.target.value)}
                    min={new Date().toISOString().slice(0, 16)}
                    className="w-full mt-1 px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                {/* College Selection */}
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <label className="text-sm font-medium text-gray-400">Assign to Colleges</label>
                    <div className="flex gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-6 text-xs text-blue-400 hover:text-blue-300"
                        onClick={() => setSelectedColleges(collegeReps.map(r => r.address))}
                      >
                        Select All
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-6 text-xs text-gray-400 hover:text-gray-300"
                        onClick={() => setSelectedColleges([])}
                      >
                        Deselect All
                      </Button>
                    </div>
                  </div>

                  <div className="bg-gray-700 rounded-lg p-3 max-h-48 overflow-y-auto space-y-2 border border-gray-600">
                    {loadingReps ? (
                      <div className="flex justify-center py-4">
                        <Loader2 className="h-5 w-5 animate-spin text-blue-500" />
                      </div>
                    ) : collegeReps.length === 0 ? (
                      <p className="text-gray-400 text-sm text-center py-2">No college representatives found</p>
                    ) : (
                      collegeReps.map((rep) => (
                        <div key={rep.address} className="flex items-center space-x-3 p-2 hover:bg-gray-600 rounded transition-colors">
                          <input
                            type="checkbox"
                            id={`tab-col-${rep.address}`}
                            checked={selectedColleges.includes(rep.address)}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setSelectedColleges([...selectedColleges, rep.address]);
                              } else {
                                setSelectedColleges(selectedColleges.filter(addr => addr !== rep.address));
                              }
                            }}
                            className="h-4 w-4 rounded border-gray-500 bg-gray-600 text-blue-600 focus:ring-blue-500"
                          />
                          <label htmlFor={`tab-col-${rep.address}`} className="flex-1 cursor-pointer">
                            <div className="text-sm font-medium text-white">{rep.college || 'Unknown Institution'}</div>
                            <div className="text-xs text-gray-400">{rep.name} ({rep.address.substring(0, 6)}...{rep.address.substring(38)})</div>
                          </label>
                        </div>
                      ))
                    )}
                  </div>
                  <p className="text-xs text-gray-500">
                    Selected: {selectedColleges.length} of {collegeReps.length} colleges
                  </p>
                </div>

                <Button
                  onClick={schedulePaper}
                  disabled={scheduling || !scheduledTime || selectedColleges.length === 0}
                  className="w-full"
                >
                  {scheduling ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Scheduling...
                    </>
                  ) : (
                    <>
                      <Calendar className="h-4 w-4 mr-2" />
                      Schedule Paper
                    </>
                  )}
                </Button>
              </>
            ) : (
              <div className="text-center py-8">
                <Calendar className="h-12 w-12 text-gray-500 mx-auto mb-4" />
                <p className="text-gray-400">Select a paper to schedule delivery</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

// Error Reports Tab Component
const ErrorReportsTab: React.FC<{
  errorReports: ErrorReport[];
  loading: boolean;
}> = ({ errorReports, loading }) => {
  const [selectedReport, setSelectedReport] = useState<ErrorReport | null>(null);
  const [resolution, setResolution] = useState('');
  const [adminNotes, setAdminNotes] = useState('');
  const [resolving, setResolving] = useState(false);

  // Resolve error report
  const resolveErrorReport = async (reportId: number) => {
    if (!resolution.trim()) {
      alert('Please provide a resolution/solution');
      return;
    }

    setResolving(true);
    try {
      const result = await adminService.resolveErrorReport(
        reportId,
        'resolved',
        adminNotes.trim() || 'Issue resolved by admin',
        resolution.trim()
      );
      console.log('Error report resolved:', result);
      alert('Query resolved and solution sent to college rep!');
      setSelectedReport(null);
      setResolution('');
      setAdminNotes('');
      // Refresh the error reports list
      window.location.reload();
    } catch (error) {
      console.error('Error resolving report:', error);
      alert('Error resolving report: ' + (error instanceof Error ? error.message : 'Unknown error'));
    } finally {
      setResolving(false);
    }
  };

  // Check if question is AI generated (placeholder logic)
  const isAIGenerated = (questionId: number) => {
    // This would check if the question was AI generated
    // For now, return a random boolean
    return Math.random() > 0.5;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin text-blue-500 mx-auto mb-4" />
          <p className="text-gray-400">Loading error reports...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-white">Error Reports</h2>
        <p className="text-gray-400">Review and manage error reports from college representatives</p>
      </div>

      {errorReports.length === 0 ? (
        <Card className="bg-gray-800 border-gray-700">
          <CardContent className="p-8 text-center">
            <AlertTriangle className="h-12 w-12 text-gray-500 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-white mb-2">No Error Reports</h3>
            <p className="text-gray-400">No error reports have been submitted yet.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Error Reports List */}
          <Card className="bg-gray-800 border-gray-700">
            <CardHeader>
              <CardTitle className="text-white">Error Reports</CardTitle>
              <CardDescription className="text-gray-400">Click on a report to view details</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {errorReports.map((report) => (
                  <div
                    key={report.id}
                    className={`p-4 rounded-lg border cursor-pointer transition-colors ${selectedReport?.id === report.id
                      ? 'bg-gray-700 border-blue-500'
                      : 'bg-gray-700/50 border-gray-600 hover:bg-gray-700'
                      }`}
                    onClick={() => setSelectedReport(report)}
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <h4 className="text-white font-medium mb-1">Report #{report.id}</h4>
                        <p className="text-gray-400 text-sm mb-2 line-clamp-2">
                          {report.description}
                        </p>
                        <div className="flex items-center space-x-4 text-xs text-gray-500">
                          <span className={`px-2 py-1 rounded ${(typeof report.severity === 'number' ? report.severity : parseInt(report.severity)) >= 3 ? 'bg-red-500/20 text-red-400' :
                            (typeof report.severity === 'number' ? report.severity : parseInt(report.severity)) >= 2 ? 'bg-yellow-500/20 text-yellow-400' :
                              'bg-green-500/20 text-green-400'
                            }`}>
                            Severity: {typeof report.severity === 'number' ? ['Low', 'Medium', 'High', 'Critical'][report.severity] : report.severity}
                          </span>
                          {report.questionId && report.questionId !== 0 && <span>Q{report.questionId}</span>}
                          <span className="font-mono text-xs">{report.reporter || 'Unknown'}</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-gray-400">
                          {new Date(report.createdAt).toLocaleDateString()}
                        </p>
                        <span className={`text-xs px-2 py-1 rounded ${(typeof report.status === 'number' ? report.status : parseInt(report.status)) === 0 ? 'bg-yellow-500/20 text-yellow-400' :
                          (typeof report.status === 'number' ? report.status : parseInt(report.status)) === 1 ? 'bg-blue-500/20 text-blue-400' :
                            (typeof report.status === 'number' ? report.status : parseInt(report.status)) === 2 ? 'bg-green-500/20 text-green-400' :
                              'bg-gray-500/20 text-gray-400'
                          }`}>
                          {(typeof report.status === 'number' ? report.status : parseInt(report.status)) === 0 ? 'Pending' :
                            (typeof report.status === 'number' ? report.status : parseInt(report.status)) === 1 ? 'Investigating' :
                              (typeof report.status === 'number' ? report.status : parseInt(report.status)) === 2 ? 'Resolved' : 'Closed'}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Report Details and Resolution */}
          <Card className="bg-gray-800 border-gray-700">
            <CardHeader>
              <CardTitle className="text-white">Report Details</CardTitle>
              <CardDescription className="text-gray-400">Review and resolve error reports</CardDescription>
            </CardHeader>
            <CardContent>
              {selectedReport ? (
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium text-gray-400">Report ID</label>
                    <p className="text-white">#{selectedReport.id}</p>
                  </div>

                  <div>
                    <label className="text-sm font-medium text-gray-400">Description</label>
                    <p className="text-white mt-1">{selectedReport.description}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium text-gray-400">Severity</label>
                      <p className={`mt-1 ${selectedReport.severity >= 3 ? 'text-red-400' :
                        selectedReport.severity >= 2 ? 'text-yellow-400' :
                          'text-green-400'
                        }`}>
                        {selectedReport.severity}/5
                      </p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-400">Question ID</label>
                      <p className="text-white mt-1">#{selectedReport.questionId}</p>
                    </div>
                  </div>

                  <div>
                    <label className="text-sm font-medium text-gray-400">Reporter (College Rep Address)</label>
                    <p className="text-white font-mono text-sm mt-1">{selectedReport.reporter || 'Unknown'}</p>
                  </div>

                  <div>
                    <label className="text-sm font-medium text-gray-400">Question Source</label>
                    <p className={`mt-1 ${isAIGenerated(selectedReport.questionId) ? 'text-green-400' : 'text-blue-400'
                      }`}>
                      {isAIGenerated(selectedReport.questionId) ? 'AI Generated' : 'Contributor Submitted'}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      {isAIGenerated(selectedReport.questionId)
                        ? 'Admin will review and send changes to college rep'
                        : 'Will be sent to original contributor for correction'
                      }
                    </p>
                  </div>

                  {(typeof selectedReport.status === 'number' ? selectedReport.status : parseInt(selectedReport.status)) === 0 && (
                    <div className="space-y-3 pt-4 border-t border-gray-600">
                      <div>
                        <label className="text-sm font-medium text-gray-400">Solution / Resolution</label>
                        <textarea
                          value={resolution}
                          onChange={(e) => setResolution(e.target.value)}
                          placeholder="Provide the solution that will be sent to the college representative..."
                          rows={4}
                          className="w-full mt-1 px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                        <p className="text-xs text-gray-500 mt-1">This solution will be visible to the college rep who submitted the query.</p>
                      </div>

                      <div>
                        <label className="text-sm font-medium text-gray-400">Admin Notes (Internal)</label>
                        <textarea
                          value={adminNotes}
                          onChange={(e) => setAdminNotes(e.target.value)}
                          placeholder="Additional notes for internal use (not visible to college rep)..."
                          rows={2}
                          className="w-full mt-1 px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>

                      <Button
                        onClick={() => resolveErrorReport(selectedReport.id)}
                        disabled={resolving || !resolution.trim()}
                        className="w-full bg-green-600 hover:bg-green-700"
                      >
                        {resolving ? (
                          <>
                            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                            Sending Solution...
                          </>
                        ) : (
                          <>
                            <CheckCircle className="h-4 w-4 mr-2" />
                            Send Solution to College Rep
                          </>
                        )}
                      </Button>
                    </div>
                  )}

                  {selectedReport.status !== 0 && selectedReport.resolution && (
                    <div className="pt-4 border-t border-gray-600">
                      <div className="bg-green-900/30 border border-green-500/30 rounded-lg p-4">
                        <h4 className="text-sm font-medium text-green-400 mb-2">✅ Resolution Sent</h4>
                        <p className="text-white text-sm whitespace-pre-wrap">{selectedReport.resolution}</p>
                        {selectedReport.adminNotes && (
                          <div className="mt-3 pt-3 border-t border-green-500/30">
                            <p className="text-xs text-gray-400 mb-1">Admin Notes (Internal):</p>
                            <p className="text-gray-300 text-xs whitespace-pre-wrap">{selectedReport.adminNotes}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center py-8">
                  <AlertTriangle className="h-12 w-12 text-gray-500 mx-auto mb-4" />
                  <p className="text-gray-400">Select an error report to view details</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;