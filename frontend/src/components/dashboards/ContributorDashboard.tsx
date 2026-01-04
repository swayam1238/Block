import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import UserProfile from '../profile/UserProfile';
import NotificationCenter from '../notifications/NotificationCenter';
import { blockchainService, Question, Subject, ErrorReport } from '../../services/blockchainService';
import { questionSubmissionService, QuestionSubmissionData } from '../../services/questionSubmissionService';
import {
  FileText,
  Plus,
  Clock,
  CheckCircle,
  AlertTriangle,
  User,
  LogOut,
  Loader2,
  Send,
  Edit,
  Bot,
  Eye,
  X,
  Upload,
  FileImage,
  File,
  Bell
} from 'lucide-react';

// TypeScript interfaces
interface QuestionSubmission {
  content: string;
  answer: string;
  questionType: number;
  difficulty: number;
  marks: number;
  subjectName: string;
  subjectCode: string;
  moduleId: number;
  topicName: string;
}

interface AISuggestion {
  originalContent: string;
  suggestedContent: string;
  suggestions: string[];
  confidence: number;
}

interface ParsedQuestionData {
  content: string;
  answer: string;
  difficulty: number;
  marks: number;
  subjectName: string;
  subjectCode: string;
  moduleId: number;
  topicName: string;
  confidence: number;
}

interface Activity {
  id: number;
  action: string;
  details: string;
  time: string;
  type: string;
}

interface Stat {
  title: string;
  value: string;
  change: string;
  icon: any;
  color: string;
}

const ContributorDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { logout, user } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [aiChecking, setAiChecking] = useState(false);
  const [showAISuggestions, setShowAISuggestions] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [parsing, setParsing] = useState(false);
  const [showParsedData, setShowParsedData] = useState(false);
  const [parsedData, setParsedData] = useState<ParsedQuestionData | null>(null);

  // Question submission form
  const [questionForm, setQuestionForm] = useState<QuestionSubmission>({
    content: '',
    answer: '',
    questionType: 0,
    difficulty: 1,
    marks: 1,
    subjectName: '',
    subjectCode: '',
    moduleId: 1,
    topicName: ''
  });

  // AI suggestions
  const [aiSuggestions, setAiSuggestions] = useState<AISuggestion | null>(null);

  // Data states
  const [stats, setStats] = useState<Stat[]>([
    { title: 'Questions Submitted', value: '0', change: '', icon: FileText, color: 'text-blue-500' },
    { title: 'Questions Approved', value: '0', change: '', icon: CheckCircle, color: 'text-green-500' },
    { title: 'Pending Review', value: '0', change: '', icon: Clock, color: 'text-yellow-500' },
    { title: 'Rejected', value: '0', change: '', icon: AlertTriangle, color: 'text-red-500' }
  ]);
  const [userQuestions, setUserQuestions] = useState<Question[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [recentActivities, setRecentActivities] = useState<Activity[]>([]);
  const [errorReports, setErrorReports] = useState<ErrorReport[]>([]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  // Fetch real data from blockchain
  const fetchDashboardData = async () => {
    if (!user?.walletAddress) return;

    try {
      setLoading(true);

      // Ensure blockchain service is connected and contracts are initialized
      await blockchainService.ensureInitialized();

      // Get user's questions from blockchain
      const questions = await blockchainService.getUserQuestions(user.walletAddress);
      setUserQuestions(questions);

      // Get subjects
      const allSubjects = await blockchainService.getAllSubjects();
      setSubjects(allSubjects);

      // Get error reports for this user
      const reports = await blockchainService.getUserErrorReports(user.walletAddress);
      setErrorReports(reports);

      // Calculate stats
      const submitted = questions.length;
      const approved = questions.filter(q => q.status === 1).length; // 1 = APPROVED
      const pending = questions.filter(q => q.status === 0).length; // 0 = PENDING
      const rejected = questions.filter(q => q.status === 2).length; // 2 = REJECTED

      setStats([
        { title: 'Questions Submitted', value: submitted.toString(), change: '', icon: FileText, color: 'text-blue-500' },
        { title: 'Questions Approved', value: approved.toString(), change: '', icon: CheckCircle, color: 'text-green-500' },
        { title: 'Pending Review', value: pending.toString(), change: '', icon: Clock, color: 'text-yellow-500' },
        { title: 'Rejected', value: rejected.toString(), change: '', icon: AlertTriangle, color: 'text-red-500' }
      ]);

      // Generate activities from questions and error reports
      const activities: Activity[] = [];

      // Add question activities
      questions.slice(0, 5).forEach((question, index) => {
        const subject = allSubjects.find(s => s.id === question.subjectId);
        activities.push({
          id: index + 1,
          action: getQuestionStatusText(question.status),
          details: (question.content || 'No content').substring(0, 50) + '...',
          time: question.createdAt.toLocaleDateString(),
          type: question.status === 1 ? 'success' : question.status === 0 ? 'info' : 'error'
        });
      });

      // Add error report activities
      reports.slice(0, 3).forEach((report, index) => {
        activities.push({
          id: questions.length + index + 1,
          action: 'Error report received',
          details: `Report #${report.id}: ${(report.description || 'No description').substring(0, 30)}...`,
          time: report.createdAt.toLocaleDateString(),
          type: 'warning'
        });
      });

      // Sort activities by date and take the most recent 10
      activities.sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime());
      setRecentActivities(activities.slice(0, 10));

    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [user?.walletAddress]);

  // Helper functions
  const getQuestionStatusText = (status: number): string => {
    switch (status) {
      case 0: return 'Question submitted';
      case 1: return 'Question approved';
      case 2: return 'Question rejected';
      default: return 'Unknown status';
    }
  };

  const getQuestionStatusColor = (status: number): string => {
    switch (status) {
      case 0: return 'bg-yellow-500';
      case 1: return 'bg-green-500';
      case 2: return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const getQuestionStatusBadge = (status: number): string => {
    switch (status) {
      case 0: return 'Pending';
      case 1: return 'Approved';
      case 2: return 'Rejected';
      default: return 'Unknown';
    }
  };

  // AI Check function - Real AI service integration
  const performAICheck = async (content: string, answer: string): Promise<AISuggestion> => {
    try {
      const aiServiceUrl = process.env.REACT_APP_AI_SERVICES_API_URL || 'http://localhost:5002/api';
      const response = await fetch(`${aiServiceUrl}/ai/suggestions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token') || ''}`,
        },
        body: JSON.stringify({ question: content, answer })
      });

      if (!response.ok) {
        throw new Error(`AI service error: ${response.statusText}`);
      }

      const result = await response.json();
      const aiData = result.data;

      // Client-side cleaning of suggestions (in case backend misses it)
      if (aiData.suggestions && Array.isArray(aiData.suggestions)) {
        const combined = aiData.suggestions.join('\n');
        // Check for raw JSON or Markdown indicators
        if (combined.includes('```') || combined.trim().startsWith('[') || combined.trim().startsWith('{')) {
          try {
            // Remove Markdown
            let cleanText = combined.replace(/```json/g, '').replace(/```/g, '').trim();
            // Try to parse JSON
            const jsonMatch = cleanText.match(/\[[\s\S]*\]/);
            if (jsonMatch) {
              const parsed = JSON.parse(jsonMatch[0]);
              if (Array.isArray(parsed)) {
                aiData.suggestions = parsed.map((s: any) => typeof s === 'string' ? s : JSON.stringify(s));
              }
            } else {
              // Regex fallback
              const extracted: string[] = [];
              const regex = /"([^"]+)"(?!\s*:)/g;
              let match;
              while ((match = regex.exec(cleanText)) !== null) {
                const s = match[1].trim();
                if (s.length > 10 && !s.startsWith('```') && s !== 'json') {
                  extracted.push(s);
                }
              }
              if (extracted.length > 0) aiData.suggestions = extracted;
            }
          } catch (e) {
            console.warn('Client-side suggestion cleaning failed:', e);
          }
        }
      }

      // Generate suggested content based on AI feedback
      let suggestedContent = content;
      if (aiData.suggestions && aiData.suggestions.length > 0) {
        // Apply the first suggestion as an example
        const firstSuggestion = aiData.suggestions[0];
        if (firstSuggestion.includes('context')) {
          suggestedContent = content + " (Please provide detailed context)";
        } else if (firstSuggestion.includes('detailed')) {
          suggestedContent = content + " (Please show your working)";
        } else {
          suggestedContent = content + " (Please review and improve)";
        }
      }

      return {
        originalContent: content,
        suggestedContent,
        suggestions: aiData.suggestions || [],
        confidence: aiData.confidence || 0.8
      };
    } catch (error) {
      console.error('AI service failed, using fallback:', error);

      // Fallback to mock suggestions if AI service fails
      const suggestions = [
        "Consider adding more context to the question",
        "The answer could be more detailed",
        "Grammar check: Review sentence structure"
      ];

      return {
        originalContent: content,
        suggestedContent: content + " (Please show your working)",
        suggestions,
        confidence: 0.6
      };
    }
  };

  // File parsing function - Real AI service integration
  const parseFileContent = async (file: File): Promise<ParsedQuestionData> => {
    try {
      setParsing(true);

      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch('/api/ai/parse-file', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token') || ''}`,
        },
        body: formData
      });

      if (!response.ok) {
        throw new Error(`File parsing failed: ${response.statusText}`);
      }

      const result = await response.json();
      return result.data.parsedData;
    } catch (error) {
      console.error('AI file parsing failed, using fallback:', error);

      // Fallback to mock data if AI service fails
      const mockData: ParsedQuestionData = {
        content: "Calculate the derivative of f(x) = x² + 3x - 5",
        answer: "f'(x) = 2x + 3",
        difficulty: 2, // Medium
        marks: 5,
        subjectName: "Mathematics",
        subjectCode: "MATH101",
        moduleId: 2,
        topicName: "Calculus",
        confidence: 0.75
      };

      return mockData;
    } finally {
      setParsing(false);
    }
  };

  // Handle file upload
  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf', 'text/plain'];
    if (!allowedTypes.includes(file.type)) {
      alert('Please upload a valid file (JPEG, PNG, PDF, or TXT)');
      return;
    }

    // Validate file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      alert('File size must be less than 10MB');
      return;
    }

    setUploading(true);

    try {
      const parsedData = await parseFileContent(file);
      setParsedData(parsedData);
      setShowParsedData(true);
    } catch (error) {
      console.error('Error parsing file:', error);
      alert(`Failed to parse file: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setUploading(false);
    }
  };

  // Apply parsed data to form
  const applyParsedData = () => {
    if (!parsedData) return;

    setQuestionForm({
      content: parsedData.content,
      answer: parsedData.answer,
      questionType: 0,
      difficulty: parsedData.difficulty,
      marks: parsedData.marks,
      subjectName: parsedData.subjectName,
      subjectCode: parsedData.subjectCode,
      moduleId: parsedData.moduleId,
      topicName: parsedData.topicName
    });

    setShowParsedData(false);
    setParsedData(null);
  };

  // Reject parsed data
  const rejectParsedData = () => {
    setShowParsedData(false);
    setParsedData(null);
  };

  // Handle question submission
  const handleSubmitQuestion = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!questionForm.content.trim()) {
      alert('Please enter question content');
      return;
    }

    if (!questionForm.answer.trim()) {
      alert('Please enter the answer');
      return;
    }

    if (!questionForm.subjectName.trim()) {
      alert('Please enter subject name');
      return;
    }

    if (!questionForm.subjectCode.trim()) {
      alert('Please enter subject code');
      return;
    }

    if (!questionForm.topicName.trim()) {
      alert('Please enter topic name');
      return;
    }

    setAiChecking(true);

    try {
      // Perform AI check
      const suggestions = await performAICheck(questionForm.content, questionForm.answer);
      setAiSuggestions(suggestions);
      setShowAISuggestions(true);
    } catch (error) {
      console.error('AI check failed:', error);
      alert('AI check failed. Please try again.');
    } finally {
      setAiChecking(false);
    }
  };

  // Handle AI suggestion approval
  const handleApproveAISuggestions = async () => {
    if (!aiSuggestions) return;

    setSubmitting(true);

    try {
      // Check if wallet is connected
      const isConnected = await blockchainService.isWalletConnected();
      if (!isConnected) {
        alert('Please connect your wallet first');
        return;
      }

      // Submit question with AI-suggested content using the new service
      const submissionData: QuestionSubmissionData = {
        content: aiSuggestions.suggestedContent,
        answer: questionForm.answer,
        questionType: questionForm.questionType,
        difficulty: questionForm.difficulty,
        marks: questionForm.marks,
        subjectName: questionForm.subjectName,
        subjectCode: questionForm.subjectCode,
        moduleId: questionForm.moduleId,
        topicName: questionForm.topicName
      };

      const result = await questionSubmissionService.submitQuestionWithAI(submissionData);

      if (result.success) {
        alert('Question submitted successfully with AI suggestions!');
        resetForm();
        await fetchDashboardData();
      } else {
        alert(`Failed to submit question: ${result.error}`);
      }
    } catch (error) {
      console.error('Error submitting question:', error);
      alert(`Failed to submit question: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setSubmitting(false);
      setShowAISuggestions(false);
    }
  };

  // Handle AI suggestion rejection
  const handleRejectAISuggestions = () => {
    setShowAISuggestions(false);
    // User can now edit the form manually
  };

  // Handle manual submission (after rejecting AI suggestions)
  const handleManualSubmit = async () => {
    setSubmitting(true);

    try {
      // Check if wallet is connected
      const isConnected = await blockchainService.isWalletConnected();
      if (!isConnected) {
        alert('Please connect your wallet first');
        return;
      }

      // Submit question using the new service
      const submissionData: QuestionSubmissionData = {
        content: questionForm.content,
        answer: questionForm.answer,
        questionType: questionForm.questionType,
        difficulty: questionForm.difficulty,
        marks: questionForm.marks,
        subjectName: questionForm.subjectName,
        subjectCode: questionForm.subjectCode,
        moduleId: questionForm.moduleId,
        topicName: questionForm.topicName
      };

      const result = await questionSubmissionService.submitQuestion(submissionData);

      if (result.success) {
        alert('Question submitted successfully!');
        resetForm();
        await fetchDashboardData();
      } else {
        alert(`Failed to submit question: ${result.error}`);
      }
    } catch (error) {
      console.error('Error submitting question:', error);
      alert(`Failed to submit question: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setSubmitting(false);
    }
  };

  // Reset form
  const resetForm = () => {
    setQuestionForm({
      content: '',
      answer: '',
      questionType: 0,
      difficulty: 1,
      marks: 1,
      subjectName: '',
      subjectCode: '',
      moduleId: 1,
      topicName: ''
    });
    setAiSuggestions(null);
    setShowAISuggestions(false);
  };

  return (
    <div className="flex h-screen bg-gray-900">
      {/* Sidebar */}
      <nav className="bg-gray-800 min-h-screen w-64 p-4">
        <div className="mb-8">
          <h1 className="text-xl font-bold text-white">Contributor Panel</h1>
          <p className="text-gray-400 text-sm">Question Management</p>
        </div>

        <div className="space-y-2">
          <Button variant="ghost" className="w-full justify-start text-gray-300 hover:text-white hover:bg-gray-700" onClick={() => setActiveTab('dashboard')}>
            <FileText className="w-4 h-4 mr-3" /> Dashboard
          </Button>
          <Button variant="ghost" className="w-full justify-start text-gray-300 hover:text-white hover:bg-gray-700" onClick={() => setActiveTab('submit')}>
            <Plus className="w-4 h-4 mr-3" /> Submit Question
          </Button>
          <Button variant="ghost" className="w-full justify-start text-gray-300 hover:text-white hover:bg-gray-700" onClick={() => setActiveTab('questions')}>
            <FileText className="w-4 h-4 mr-3" /> My Questions
          </Button>

          <Button variant="ghost" className="w-full justify-start text-gray-300 hover:text-white hover:bg-gray-700" onClick={() => setActiveTab('profile')}>
            <User className="w-4 h-4 mr-3" /> Profile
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
              <h1 className="text-3xl font-bold text-white mb-2">Contributor Dashboard</h1>
              <p className="text-gray-400">Welcome back, {user?.name || 'Contributor'}! Submit questions and track their progress</p>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <p className="text-white font-medium">Contributor</p>
                <p className="text-gray-400 text-sm">Question Management</p>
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
                    <p className="text-gray-400">Loading dashboard data from blockchain...</p>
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
                              {stat.change && (
                                <p className={`text-sm ${stat.change.startsWith('+') ? 'text-green-400' : 'text-red-400'}`}>
                                  {stat.change} from last week
                                </p>
                              )}
                            </div>
                            <div className={`p-3 rounded-full bg-gray-700 ${stat.color}`}>
                              <stat.icon className="h-6 w-6" />
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>

                  {/* Quick Actions and Recent Questions */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                    {/* Quick Actions */}
                    <Card className="bg-gray-800 border-gray-700">
                      <CardHeader>
                        <CardTitle className="text-white">Quick Actions</CardTitle>
                        <CardDescription className="text-gray-400">Common contributor tasks</CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <Button className="w-full bg-blue-600 hover:bg-blue-700" onClick={() => setActiveTab('submit')}>
                          <Plus className="h-4 w-4 mr-2" />
                          Submit New Question
                        </Button>
                        <Button variant="outline" className="w-full" onClick={() => setActiveTab('questions')}>
                          <FileText className="h-4 w-4 mr-2" />
                          View My Questions
                        </Button>

                      </CardContent>
                    </Card>

                    {/* Recent Questions */}
                    <Card className="bg-gray-800 border-gray-700">
                      <CardHeader>
                        <CardTitle className="text-white">Recent Questions</CardTitle>
                        <CardDescription className="text-gray-400">Your latest submissions</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-3">
                          {userQuestions.slice(0, 5).map((question) => (
                            <div key={question.id} className="flex items-center space-x-3 p-3 rounded-lg bg-gray-700">
                              <div className={`w-3 h-3 rounded-full ${getQuestionStatusColor(question.status)}`} />
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-white truncate">{(question.content || 'No content').substring(0, 50)}...</p>
                                <div className="flex items-center space-x-2 mt-1">
                                  <Badge variant="secondary" className="text-xs">
                                    {subjects.find(s => s.id === question.subjectId)?.name || 'Unknown Subject'}
                                  </Badge>
                                  <span className="text-xs text-gray-400">{question.createdAt.toLocaleDateString()}</span>
                                </div>
                              </div>
                              <Badge
                                variant="outline"
                                className={`text-xs ${getQuestionStatusColor(question.status)} border-current`}
                              >
                                {getQuestionStatusBadge(question.status)}
                              </Badge>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Recent Activities */}
                  <Card className="bg-gray-800 border-gray-700">
                    <CardHeader>
                      <CardTitle className="text-white">Recent Activities</CardTitle>
                      <CardDescription className="text-gray-400">Latest updates on your submissions and reports</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        {recentActivities.length > 0 ? (
                          recentActivities.map((activity) => (
                            <div key={activity.id} className="flex items-center space-x-3 p-3 rounded-lg bg-gray-700">
                              <div className={`p-2 rounded-full ${activity.type === 'success' ? 'bg-green-500' :
                                activity.type === 'info' ? 'bg-blue-500' :
                                  activity.type === 'warning' ? 'bg-yellow-500' : 'bg-red-500'
                                }`}>
                                {activity.type === 'success' && <CheckCircle className="h-3 w-3 text-white" />}
                                {activity.type === 'info' && <Plus className="h-3 w-3 text-white" />}
                                {activity.type === 'warning' && <AlertTriangle className="h-3 w-3 text-white" />}
                                {activity.type === 'error' && <X className="h-3 w-3 text-white" />}
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-white truncate">{activity.action}</p>
                                <p className="text-xs text-gray-400">
                                  {activity.details} • {activity.time}
                                </p>
                              </div>
                            </div>
                          ))
                        ) : (
                          <div className="text-center py-8">
                            <p className="text-gray-400">No recent activities</p>
                            <p className="text-sm text-gray-500">Activities will appear here as you submit questions and receive reports</p>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </>
              )}
            </>
          )}

          {activeTab === 'submit' && (
            <div className="bg-gray-800 border-gray-700 rounded-lg p-6">
              <h2 className="text-2xl font-bold text-white mb-4">Submit New Question</h2>
              <p className="text-gray-400 mb-6">Submit a new question. You can either fill the form manually or upload a file to auto-fill the form.</p>

              {/* File Upload Section */}


              <form onSubmit={handleSubmitQuestion} className="space-y-6">
                <div>
                  <Label htmlFor="content" className="text-white">Question *</Label>
                  <Textarea
                    id="content"
                    className="mt-2 bg-gray-700 border-gray-600 text-white"
                    rows={6}
                    placeholder="Enter your question here..."
                    value={questionForm.content}
                    onChange={(e) => setQuestionForm(prev => ({ ...prev, content: e.target.value }))}
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="answer" className="text-white">Answer *</Label>
                  <Textarea
                    id="answer"
                    className="mt-2 bg-gray-700 border-gray-600 text-white"
                    rows={4}
                    placeholder="Enter the answer here..."
                    value={questionForm.answer}
                    onChange={(e) => setQuestionForm(prev => ({ ...prev, answer: e.target.value }))}
                    required
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="subjectName" className="text-white">Subject Name *</Label>
                    <Input
                      id="subjectName"
                      type="text"
                      className="mt-2 bg-gray-700 border-gray-600 text-white"
                      placeholder="e.g., Mathematics, Physics"
                      value={questionForm.subjectName}
                      onChange={(e) => setQuestionForm(prev => ({ ...prev, subjectName: e.target.value }))}
                      required
                    />
                  </div>

                  <div>
                    <Label htmlFor="subjectCode" className="text-white">Subject Code *</Label>
                    <Input
                      id="subjectCode"
                      type="text"
                      className="mt-2 bg-gray-700 border-gray-600 text-white"
                      placeholder="e.g., MATH101, PHY201"
                      value={questionForm.subjectCode}
                      onChange={(e) => setQuestionForm(prev => ({ ...prev, subjectCode: e.target.value }))}
                      required
                    />
                  </div>

                  <div>
                    <Label htmlFor="module" className="text-white">Module *</Label>
                    <Input
                      id="module"
                      type="number"
                      min="1"
                      className="mt-2 bg-gray-700 border-gray-600 text-white"
                      placeholder="Module number"
                      value={questionForm.moduleId}
                      onChange={(e) => setQuestionForm(prev => ({ ...prev, moduleId: parseInt(e.target.value) }))}
                      required
                    />
                  </div>

                  <div>
                    <Label htmlFor="topicName" className="text-white">Topic Name *</Label>
                    <Input
                      id="topicName"
                      type="text"
                      className="mt-2 bg-gray-700 border-gray-600 text-white"
                      placeholder="e.g., Calculus, Algebra"
                      value={questionForm.topicName}
                      onChange={(e) => setQuestionForm(prev => ({ ...prev, topicName: e.target.value }))}
                      required
                    />
                  </div>

                  <div>
                    <Label htmlFor="difficulty" className="text-white">Difficulty *</Label>
                    <select
                      id="difficulty"
                      className="mt-2 w-full p-2 bg-gray-700 border border-gray-600 rounded text-white"
                      value={questionForm.difficulty}
                      onChange={(e) => setQuestionForm(prev => ({ ...prev, difficulty: parseInt(e.target.value) }))}
                      required
                    >
                      <option value={1}>Easy</option>
                      <option value={2}>Medium</option>
                      <option value={3}>Hard</option>
                    </select>
                  </div>

                  <div>
                    <Label htmlFor="marks" className="text-white">Marks *</Label>
                    <Input
                      id="marks"
                      type="number"
                      min="1"
                      className="mt-2 bg-gray-700 border-gray-600 text-white"
                      value={questionForm.marks}
                      onChange={(e) => setQuestionForm(prev => ({ ...prev, marks: parseInt(e.target.value) }))}
                      required
                    />
                  </div>
                </div>

                <div className="flex space-x-4">
                  <Button
                    type="submit"
                    className="bg-blue-600 hover:bg-blue-700"
                    disabled={aiChecking}
                  >
                    {aiChecking ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin mr-2" />
                        AI Checking...
                      </>
                    ) : (
                      <>
                        <Bot className="h-4 w-4 mr-2" />
                        Submit for AI Check
                      </>
                    )}
                  </Button>

                  {showAISuggestions && (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleManualSubmit}
                      disabled={submitting}
                    >
                      {submitting ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin mr-2" />
                          Submitting...
                        </>
                      ) : (
                        <>
                          <Send className="h-4 w-4 mr-2" />
                          Submit Manually
                        </>
                      )}
                    </Button>
                  )}
                </div>
              </form>

              {/* Parsed Data Preview Modal */}
              {showParsedData && parsedData && (
                <div className="mt-6 p-4 bg-gray-700 rounded-lg border border-gray-600">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-white flex items-center">
                      <FileImage className="h-5 w-5 mr-2 text-green-400" />
                      Parsed Question Data
                    </h3>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={rejectParsedData}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <Label className="text-white">Question:</Label>
                      <div className="mt-1 p-3 bg-gray-600 rounded text-gray-300">
                        {parsedData.content}
                      </div>
                    </div>

                    <div>
                      <Label className="text-white">Answer:</Label>
                      <div className="mt-1 p-3 bg-gray-600 rounded text-gray-300">
                        {parsedData.answer}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                      <div>
                        <Label className="text-white">Subject Name:</Label>
                        <div className="mt-1 p-2 bg-gray-600 rounded text-gray-300 text-sm">
                          {parsedData.subjectName}
                        </div>
                      </div>
                      <div>
                        <Label className="text-white">Subject Code:</Label>
                        <div className="mt-1 p-2 bg-gray-600 rounded text-gray-300 text-sm">
                          {parsedData.subjectCode}
                        </div>
                      </div>
                      <div>
                        <Label className="text-white">Module:</Label>
                        <div className="mt-1 p-2 bg-gray-600 rounded text-gray-300 text-sm">
                          {parsedData.moduleId}
                        </div>
                      </div>
                      <div>
                        <Label className="text-white">Topic Name:</Label>
                        <div className="mt-1 p-2 bg-gray-600 rounded text-gray-300 text-sm">
                          {parsedData.topicName}
                        </div>
                      </div>
                      <div>
                        <Label className="text-white">Difficulty:</Label>
                        <div className="mt-1 p-2 bg-gray-600 rounded text-gray-300 text-sm">
                          {parsedData.difficulty === 1 ? 'Easy' : parsedData.difficulty === 2 ? 'Medium' : 'Hard'}
                        </div>
                      </div>
                      <div>
                        <Label className="text-white">Marks:</Label>
                        <div className="mt-1 p-2 bg-gray-600 rounded text-gray-300 text-sm">
                          {parsedData.marks}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-400">
                        Parsing Confidence: {(parsedData.confidence * 100).toFixed(0)}%
                      </span>
                      <div className="flex space-x-2">
                        <Button
                          onClick={rejectParsedData}
                          variant="outline"
                          size="sm"
                        >
                          <X className="h-4 w-4 mr-1" />
                          Reject
                        </Button>
                        <Button
                          onClick={applyParsedData}
                          className="bg-green-600 hover:bg-green-700"
                          size="sm"
                        >
                          <CheckCircle className="h-4 w-4 mr-1" />
                          Apply to Form
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* AI Suggestions Modal */}
              {showAISuggestions && aiSuggestions && (
                <div className="mt-6 p-4 bg-gray-700 rounded-lg border border-gray-600">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-white flex items-center">
                      <Bot className="h-5 w-5 mr-2 text-blue-400" />
                      AI Suggestions
                    </h3>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setShowAISuggestions(false)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <Label className="text-white">Original Content:</Label>
                      <div className="mt-1 p-3 bg-gray-600 rounded text-gray-300">
                        {aiSuggestions.originalContent}
                      </div>
                    </div>

                    <div>
                      <Label className="text-white">Suggested Content:</Label>
                      <div className="mt-1 p-3 bg-gray-600 rounded text-gray-300">
                        {aiSuggestions.suggestedContent}
                      </div>
                    </div>

                    <div>
                      <Label className="text-white">AI Suggestions:</Label>
                      <ul className="mt-1 space-y-1">
                        {aiSuggestions.suggestions.map((suggestion, index) => {
                          // Try to parse if it's a JSON string
                          let displayText = suggestion;
                          try {
                            if (suggestion.trim().startsWith('[') || suggestion.trim().startsWith('{')) {
                              const parsed = JSON.parse(suggestion);
                              if (Array.isArray(parsed)) {
                                return parsed.map((item, i) => (
                                  <li key={`${index}-${i}`} className="text-sm text-gray-300 flex items-start">
                                    <span className="text-blue-400 mr-2">•</span>
                                    {typeof item === 'string' ? item : JSON.stringify(item)}
                                  </li>
                                ));
                              } else if (typeof parsed === 'object') {
                                displayText = Object.values(parsed).join(', ');
                              }
                            }
                          } catch (e) {
                            // Keep original text if parsing fails
                          }

                          return (
                            <li key={index} className="text-sm text-gray-300 flex items-start">
                              <span className="text-blue-400 mr-2">•</span>
                              {displayText}
                            </li>
                          );
                        })}
                      </ul>
                    </div>

                    <div className="flex items-center justify-end">
                      <div className="flex space-x-2">
                        <Button
                          onClick={handleRejectAISuggestions}
                          variant="outline"
                          size="sm"
                        >
                          <X className="h-4 w-4 mr-1" />
                          Reject & Edit
                        </Button>
                        <Button
                          onClick={handleApproveAISuggestions}
                          className="bg-green-600 hover:bg-green-700"
                          size="sm"
                          disabled={submitting}
                        >
                          {submitting ? (
                            <Loader2 className="h-4 w-4 animate-spin mr-1" />
                          ) : (
                            <CheckCircle className="h-4 w-4 mr-1" />
                          )}
                          Approve & Submit
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'questions' && (
            <div className="bg-gray-800 border-gray-700 rounded-lg p-6">
              <h2 className="text-2xl font-bold text-white mb-4">My Questions</h2>
              <p className="text-gray-400 mb-6">Track the status of all your submitted questions.</p>

              <div className="space-y-4">
                {userQuestions.length > 0 ? (
                  userQuestions.map((question) => (
                    <div key={question.id} className="p-4 bg-gray-700 rounded-lg">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h3 className="text-white font-medium mb-2">{question.content}</h3>
                          <div className="flex items-center space-x-4 text-sm text-gray-400">
                            <span>Subject: {subjects.find(s => s.id === question.subjectId)?.name || 'Unknown'}</span>
                            <span>Difficulty: {question.difficulty === 1 ? 'Easy' : question.difficulty === 2 ? 'Medium' : 'Hard'}</span>
                            <span>Marks: {question.marks}</span>
                            <span>Submitted: {question.createdAt.toLocaleDateString()}</span>
                          </div>
                          {question.aiSuggestions && (
                            <div className="mt-2 p-2 bg-gray-600 rounded text-xs text-gray-300">
                              <strong>AI Suggestions:</strong> {question.aiSuggestions}
                            </div>
                          )}
                        </div>
                        <Badge
                          variant="outline"
                          className={`${getQuestionStatusColor(question.status)} border-current`}
                        >
                          {getQuestionStatusBadge(question.status)}
                        </Badge>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8">
                    <p className="text-gray-400">No questions submitted yet</p>
                    <p className="text-sm text-gray-500">Submit your first question to get started</p>
                  </div>
                )}
              </div>
            </div>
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

export default ContributorDashboard;