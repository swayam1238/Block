import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { 
  BarChart3, 
  FileText,
  CheckCircle,
  XCircle,
  Clock
} from 'lucide-react';

const ContributorAnalytics: React.FC = () => {
  // Mock data - in real app, this would come from API
  const mockData = {
    totalQuestions: 15,
    approvedQuestions: 12,
    rejectedQuestions: 2,
    pendingQuestions: 1,
    difficultyDistribution: {
      easy: 5,
      medium: 7,
      hard: 3
    },
    subjectCoverage: [
      { subjectId: '1', subjectName: 'Mathematics', questionCount: 8, coveragePercentage: 53.3 },
      { subjectId: '2', subjectName: 'Physics', questionCount: 4, coveragePercentage: 26.7 },
      { subjectId: '3', subjectName: 'Chemistry', questionCount: 3, coveragePercentage: 20.0 }
    ],
    monthlySubmissions: [
      { month: 'Jan', count: 3 },
      { month: 'Feb', count: 5 },
      { month: 'Mar', count: 4 },
      { month: 'Apr', count: 3 }
    ]
  };

  const difficultyData = [
    { name: 'Easy', value: mockData.difficultyDistribution.easy, color: '#10B981' },
    { name: 'Medium', value: mockData.difficultyDistribution.medium, color: '#F59E0B' },
    { name: 'Hard', value: mockData.difficultyDistribution.hard, color: '#EF4444' }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center space-x-3">
        <BarChart3 className="w-8 h-8 text-blue-500" />
        <div>
          <h2 className="text-2xl font-bold text-white">My Analytics</h2>
          <p className="text-gray-400">Track your question submission performance and progress</p>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="bg-gray-800 border-gray-700">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-400">Total Questions</CardTitle>
            <FileText className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white">{mockData.totalQuestions}</div>
            <p className="text-xs text-gray-400">All time submissions</p>
          </CardContent>
        </Card>

        <Card className="bg-gray-800 border-gray-700">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-400">Approved</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white">{mockData.approvedQuestions}</div>
            <p className="text-xs text-gray-400">
              {((mockData.approvedQuestions / mockData.totalQuestions) * 100).toFixed(1)}% approval rate
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gray-800 border-gray-700">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-400">Pending</CardTitle>
            <Clock className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white">{mockData.pendingQuestions}</div>
            <p className="text-xs text-gray-400">Awaiting review</p>
          </CardContent>
        </Card>

        <Card className="bg-gray-800 border-gray-700">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-400">Rejected</CardTitle>
            <XCircle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white">{mockData.rejectedQuestions}</div>
            <p className="text-xs text-gray-400">
              {((mockData.rejectedQuestions / mockData.totalQuestions) * 100).toFixed(1)}% rejection rate
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly Submissions */}
        <Card className="bg-gray-800 border-gray-700">
          <CardHeader>
            <CardTitle className="text-white">Monthly Submissions</CardTitle>
            <CardDescription className="text-gray-400">
              Your question submission trends over time
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={mockData.monthlySubmissions}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis 
                  dataKey="month" 
                  stroke="#9CA3AF"
                  fontSize={12}
                />
                <YAxis 
                  stroke="#9CA3AF"
                  fontSize={12}
                />
                <Tooltip 
                  contentStyle={{
                    backgroundColor: '#1F2937',
                    border: '1px solid #374151',
                    borderRadius: '8px',
                    color: '#F9FAFB'
                  }}
                />
                <Legend />
                <Bar 
                  dataKey="count" 
                  fill="#3B82F6"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Difficulty Distribution */}
        <Card className="bg-gray-800 border-gray-700">
          <CardHeader>
            <CardTitle className="text-white">Difficulty Distribution</CardTitle>
            <CardDescription className="text-gray-400">
              Breakdown of your questions by difficulty level
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={difficultyData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {difficultyData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{
                    backgroundColor: '#1F2937',
                    border: '1px solid #374151',
                    borderRadius: '8px',
                    color: '#F9FAFB'
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Subject Coverage */}
      <Card className="bg-gray-800 border-gray-700">
        <CardHeader>
          <CardTitle className="text-white">Subject Coverage</CardTitle>
          <CardDescription className="text-gray-400">
            Your questions distribution across different subjects
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={mockData.subjectCoverage}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis 
                dataKey="subjectName" 
                stroke="#9CA3AF"
                fontSize={12}
                angle={-45}
                textAnchor="end"
                height={80}
              />
              <YAxis 
                stroke="#9CA3AF"
                fontSize={12}
              />
              <Tooltip 
                contentStyle={{
                  backgroundColor: '#1F2937',
                  border: '1px solid #374151',
                  borderRadius: '8px',
                  color: '#F9FAFB'
                }}
              />
              <Legend />
              <Bar 
                dataKey="questionCount" 
                fill="#3B82F6"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Subject Coverage Table */}
      <Card className="bg-gray-800 border-gray-700">
        <CardHeader>
          <CardTitle className="text-white">Subject Coverage Details</CardTitle>
          <CardDescription className="text-gray-400">
            Detailed breakdown of your questions by subject
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-700">
                  <th className="text-left py-3 px-4 text-gray-300 font-medium">Subject</th>
                  <th className="text-left py-3 px-4 text-gray-300 font-medium">Questions</th>
                  <th className="text-left py-3 px-4 text-gray-300 font-medium">Coverage %</th>
                </tr>
              </thead>
              <tbody>
                {mockData.subjectCoverage.map((subject, index) => (
                  <tr key={index} className="border-b border-gray-700">
                    <td className="py-3 px-4 text-white">{subject.subjectName}</td>
                    <td className="py-3 px-4 text-gray-300">{subject.questionCount}</td>
                    <td className="py-3 px-4 text-gray-300">{subject.coveragePercentage.toFixed(1)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ContributorAnalytics;


