import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { 
  FileText, 
  CheckCircle, 
  XCircle, 
  Clock, 
  TrendingUp, 
  Award,
  Calendar,
  Target
} from 'lucide-react';

const ContributorAnalytics: React.FC = () => {
  // Mock data for charts
  const submissionTrends = [
    { month: 'Jan', submitted: 8, approved: 6, rejected: 2 },
    { month: 'Feb', submitted: 12, approved: 10, rejected: 2 },
    { month: 'Mar', submitted: 10, approved: 8, rejected: 2 },
    { month: 'Apr', submitted: 15, approved: 12, rejected: 3 },
    { month: 'May', submitted: 18, approved: 15, rejected: 3 },
    { month: 'Jun', submitted: 22, approved: 18, rejected: 4 }
  ];

  const subjectPerformance = [
    { name: 'Mathematics', submitted: 25, approved: 22, color: '#3B82F6' },
    { name: 'Physics', submitted: 20, approved: 17, color: '#10B981' },
    { name: 'Chemistry', submitted: 15, approved: 12, color: '#F59E0B' },
    { name: 'Computer Science', submitted: 18, approved: 15, color: '#8B5CF6' },
    { name: 'English', submitted: 12, approved: 8, color: '#EF4444' }
  ];

  const approvalRateTrends = [
    { month: 'Jan', rate: 75, target: 80 },
    { month: 'Feb', rate: 83, target: 80 },
    { month: 'Mar', rate: 80, target: 80 },
    { month: 'Apr', rate: 80, target: 80 },
    { month: 'May', rate: 83, target: 80 },
    { month: 'Jun', rate: 82, target: 80 }
  ];

  const topQuestions = [
    { title: 'Advanced Calculus Integration', views: 156, downloads: 89, subject: 'Mathematics' },
    { title: 'Quantum Mechanics Principles', views: 134, downloads: 67, subject: 'Physics' },
    { title: 'Organic Chemistry Reactions', views: 98, downloads: 54, subject: 'Chemistry' },
    { title: 'Data Structures Implementation', views: 87, downloads: 43, subject: 'Computer Science' },
    { title: 'English Literature Analysis', views: 65, downloads: 32, subject: 'English' }
  ];

  const recentAchievements = [
    { achievement: '100+ Questions Milestone', date: '2024-01-10', type: 'milestone' },
    { achievement: 'Quality Excellence Award', date: '2024-01-05', type: 'award' },
    { achievement: 'Top Contributor 2023', date: '2023-12-31', type: 'recognition' },
    { achievement: '50+ Approved Questions', date: '2023-12-15', type: 'milestone' }
  ];

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-gray-800 border border-gray-700 p-3 rounded-lg shadow-lg">
          <p className="text-white font-medium">{label}</p>
          {payload.map((entry: any, index: number) => (
            <p key={index} className="text-gray-300" style={{ color: entry.color }}>
              {entry.name}: {entry.value}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="p-6 bg-gray-900 min-h-screen">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">Analytics Dashboard</h1>
        <p className="text-gray-400">Track your question submission performance and insights</p>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card className="bg-gray-800 border-gray-700">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-400">Total Questions</p>
                <p className="text-2xl font-bold text-white">45</p>
                <p className="text-sm text-green-400">+12% from last month</p>
              </div>
              <div className="p-3 rounded-full bg-blue-500/20">
                <FileText className="h-6 w-6 text-blue-500" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gray-800 border-gray-700">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-400">Approval Rate</p>
                <p className="text-2xl font-bold text-white">82%</p>
                <p className="text-sm text-green-400">+2% from last month</p>
              </div>
              <div className="p-3 rounded-full bg-green-500/20">
                <CheckCircle className="h-6 w-6 text-green-500" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gray-800 border-gray-700">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-400">Pending Review</p>
                <p className="text-2xl font-bold text-white">7</p>
                <p className="text-sm text-yellow-400">3 under review</p>
              </div>
              <div className="p-3 rounded-full bg-yellow-500/20">
                <Clock className="h-6 w-6 text-yellow-500" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gray-800 border-gray-700">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-400">Total Views</p>
                <p className="text-2xl font-bold text-white">1,247</p>
                <p className="text-sm text-blue-400">+18% from last month</p>
              </div>
              <div className="p-3 rounded-full bg-purple-500/20">
                <TrendingUp className="h-6 w-6 text-purple-500" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Submission Trends */}
        <Card className="bg-gray-800 border-gray-700">
          <CardHeader>
            <CardTitle className="text-white">Submission Trends</CardTitle>
            <CardDescription className="text-gray-400">Monthly question submissions and outcomes</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={submissionTrends}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey="month" stroke="#9CA3AF" />
                <YAxis stroke="#9CA3AF" />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="submitted" fill="#3B82F6" name="Submitted" />
                <Bar dataKey="approved" fill="#10B981" name="Approved" />
                <Bar dataKey="rejected" fill="#EF4444" name="Rejected" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Subject Performance */}
        <Card className="bg-gray-800 border-gray-700">
          <CardHeader>
            <CardTitle className="text-white">Subject Performance</CardTitle>
            <CardDescription className="text-gray-400">Performance by subject area</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={subjectPerformance}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="approved"
                  label={({ name, approved, submitted }) => `${name} (${approved}/${submitted})`}
                >
                  {subjectPerformance.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Approval Rate Trends */}
        <Card className="bg-gray-800 border-gray-700">
          <CardHeader>
            <CardTitle className="text-white">Approval Rate Trends</CardTitle>
            <CardDescription className="text-gray-400">Monthly approval rate vs target</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={approvalRateTrends}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey="month" stroke="#9CA3AF" />
                <YAxis stroke="#9CA3AF" />
                <Tooltip content={<CustomTooltip />} />
                <Line type="monotone" dataKey="rate" stroke="#10B981" name="Approval Rate" strokeWidth={2} />
                <Line type="monotone" dataKey="target" stroke="#6B7280" name="Target" strokeWidth={2} strokeDasharray="5 5" />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Top Questions */}
        <Card className="bg-gray-800 border-gray-700">
          <CardHeader>
            <CardTitle className="text-white">Top Performing Questions</CardTitle>
            <CardDescription className="text-gray-400">Most viewed and downloaded questions</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {topQuestions.map((question, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-700 rounded-lg">
                  <div className="flex-1">
                    <h4 className="text-white font-medium text-sm truncate">{question.title}</h4>
                    <div className="flex items-center space-x-2 mt-1">
                      <Badge variant="secondary" className="text-xs">{question.subject}</Badge>
                      <span className="text-gray-400 text-xs">{question.views} views</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-bold text-blue-400">{question.downloads}</div>
                    <div className="text-xs text-gray-400">downloads</div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Achievements */}
      <Card className="bg-gray-800 border-gray-700">
        <CardHeader>
          <CardTitle className="text-white">Recent Achievements</CardTitle>
          <CardDescription className="text-gray-400">Your latest accomplishments and milestones</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {recentAchievements.map((achievement, index) => (
              <div key={index} className="flex items-center space-x-3 p-3 rounded-lg bg-gray-700">
                <div className={`p-2 rounded-full ${
                  achievement.type === 'milestone' ? 'bg-blue-500' :
                  achievement.type === 'award' ? 'bg-yellow-500' : 'bg-green-500'
                }`}>
                  {achievement.type === 'milestone' && <Target className="h-4 w-4 text-white" />}
                  {achievement.type === 'award' && <Award className="h-4 w-4 text-white" />}
                  {achievement.type === 'recognition' && <CheckCircle className="h-4 w-4 text-white" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-white truncate">{achievement.achievement}</p>
                  <p className="text-xs text-gray-400">{achievement.date}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ContributorAnalytics;


