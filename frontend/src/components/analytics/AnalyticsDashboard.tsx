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
  Cell,
  LineChart,
  Line
} from 'recharts';
import { 
  BarChart3, 
  TrendingUp, 
  Users, 
  FileText,
  CheckCircle,
  XCircle,
  Clock
} from 'lucide-react';


interface Analytics {
  totalQuestions: number;
  approvedQuestions: number;
  pendingQuestions: number;
  rejectedQuestions: number;
  difficultyDistribution: {
    easy: number;
    medium: number;
    hard: number;
  };
  monthlySubmissions: Array<{
    month: string;
    count: number;
  }>;
  subjectCoverage: Array<{
    subjectName: string;
    questionCount: number;
    coveragePercentage: number;
  }>;
}

interface AnalyticsDashboardProps {
  analytics?: Analytics;
}

const AnalyticsDashboard: React.FC<AnalyticsDashboardProps> = ({ analytics }) => {
  // Mock data if no analytics provided
  const mockAnalytics: Analytics = {
    totalQuestions: 1250,
    approvedQuestions: 980,
    pendingQuestions: 180,
    rejectedQuestions: 90,
    difficultyDistribution: {
      easy: 400,
      medium: 500,
      hard: 350
    },
          monthlySubmissions: [
        { month: 'Jan', count: 120 },
        { month: 'Feb', count: 135 },
        { month: 'Mar', count: 110 },
        { month: 'Apr', count: 145 },
        { month: 'May', count: 160 },
        { month: 'Jun', count: 175 }
      ],
      subjectCoverage: [
        { subjectName: 'Mathematics', questionCount: 320, coveragePercentage: 25.6 },
        { subjectName: 'Physics', questionCount: 280, coveragePercentage: 22.4 },
        { subjectName: 'Chemistry', questionCount: 240, coveragePercentage: 19.2 },
        { subjectName: 'Computer Science', questionCount: 200, coveragePercentage: 16.0 },
        { subjectName: 'English', questionCount: 120, coveragePercentage: 9.6 },
        { subjectName: 'Biology', questionCount: 90, coveragePercentage: 7.2 }
      ]
  };

  const data = analytics || mockAnalytics;
  const COLORS = ['#10B981', '#F59E0B', '#EF4444'];

  const difficultyData = [
    { name: 'Easy', value: data.difficultyDistribution.easy, color: '#10B981' },
    { name: 'Medium', value: data.difficultyDistribution.medium, color: '#F59E0B' },
    { name: 'Hard', value: data.difficultyDistribution.hard, color: '#EF4444' }
  ];

  const monthlyData = data.monthlySubmissions.map(item => ({
    month: item.month,
    count: item.count
  }));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center space-x-3">
        <BarChart3 className="w-8 h-8 text-blue-500" />
        <div>
          <h2 className="text-2xl font-bold text-white">Analytics Dashboard</h2>
          <p className="text-gray-400">Comprehensive insights into system performance and usage</p>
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
            <div className="text-2xl font-bold text-white">{data.totalQuestions}</div>
            <p className="text-xs text-gray-400">All time submissions</p>
          </CardContent>
        </Card>

        <Card className="bg-gray-800 border-gray-700">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-400">Approved</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white">{data.approvedQuestions}</div>
            <p className="text-xs text-gray-400">
              {((data.approvedQuestions / data.totalQuestions) * 100).toFixed(1)}% approval rate
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gray-800 border-gray-700">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-400">Pending</CardTitle>
            <Clock className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white">{data.pendingQuestions}</div>
            <p className="text-xs text-gray-400">Awaiting review</p>
          </CardContent>
        </Card>

        <Card className="bg-gray-800 border-gray-700">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-400">Rejected</CardTitle>
            <XCircle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white">{data.rejectedQuestions}</div>
            <p className="text-xs text-gray-400">
              {((data.rejectedQuestions / data.totalQuestions) * 100).toFixed(1)}% rejection rate
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly Submissions Line Chart */}
        <Card className="bg-gray-800 border-gray-700">
          <CardHeader>
            <CardTitle className="text-white">Monthly Submissions</CardTitle>
            <CardDescription className="text-gray-400">
              Question submission trends over time
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={monthlyData}>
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
                <Line 
                  type="monotone" 
                  dataKey="count" 
                  stroke="#3B82F6" 
                  strokeWidth={2}
                  dot={{ fill: '#3B82F6', strokeWidth: 2, r: 4 }}
                  activeDot={{ r: 6, stroke: '#3B82F6', strokeWidth: 2 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Difficulty Distribution Pie Chart */}
        <Card className="bg-gray-800 border-gray-700">
          <CardHeader>
            <CardTitle className="text-white">Difficulty Distribution</CardTitle>
            <CardDescription className="text-gray-400">
              Breakdown of questions by difficulty level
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
            Questions distribution across different subjects
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={data.subjectCoverage}>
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
            Detailed breakdown of questions by subject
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
                {data.subjectCoverage.map((subject, index) => (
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

export default AnalyticsDashboard;
