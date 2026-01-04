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
  Download, 
  FileText, 
  AlertTriangle, 
  TrendingUp, 
  Users,
  Calendar,
  Clock
} from 'lucide-react';

const CollegeRepAnalytics: React.FC = () => {
  // Mock data for charts
  const downloadTrends = [
    { month: 'Jan', downloads: 45, papers: 12 },
    { month: 'Feb', downloads: 52, papers: 15 },
    { month: 'Mar', downloads: 38, papers: 10 },
    { month: 'Apr', downloads: 67, papers: 18 },
    { month: 'May', downloads: 73, papers: 20 },
    { month: 'Jun', downloads: 89, papers: 25 }
  ];

  const subjectDistribution = [
    { name: 'Mathematics', value: 35, color: '#3B82F6' },
    { name: 'Physics', value: 25, color: '#10B981' },
    { name: 'Chemistry', value: 20, color: '#F59E0B' },
    { name: 'Computer Science', value: 15, color: '#8B5CF6' },
    { name: 'English', value: 5, color: '#EF4444' }
  ];

  const errorReportTrends = [
    { month: 'Jan', reports: 3, resolved: 2 },
    { month: 'Feb', reports: 5, resolved: 4 },
    { month: 'Mar', reports: 2, resolved: 2 },
    { month: 'Apr', reports: 7, resolved: 5 },
    { month: 'May', reports: 4, resolved: 3 },
    { month: 'Jun', reports: 6, resolved: 4 }
  ];

  const topPapers = [
    { title: 'Advanced Calculus Final', downloads: 89, subject: 'Mathematics' },
    { title: 'Quantum Mechanics Midterm', downloads: 67, subject: 'Physics' },
    { title: 'Organic Chemistry Lab Test', downloads: 54, subject: 'Chemistry' },
    { title: 'Data Structures & Algorithms', downloads: 43, subject: 'Computer Science' },
    { title: 'English Literature Analysis', downloads: 32, subject: 'English' }
  ];

  const recentActivity = [
    { action: 'Downloaded Mathematics Final', time: '2 minutes ago', type: 'download' },
    { action: 'Reported error in Physics paper', time: '1 hour ago', type: 'error' },
    { action: 'Joined discussion on Chemistry', time: '3 hours ago', type: 'discussion' },
    { action: 'Shared paper with faculty', time: '1 day ago', type: 'share' }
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
        <p className="text-gray-400">Track your college's usage patterns and insights</p>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card className="bg-gray-800 border-gray-700">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-400">Total Downloads</p>
                <p className="text-2xl font-bold text-white">364</p>
                <p className="text-sm text-green-400">+12% from last month</p>
              </div>
              <div className="p-3 rounded-full bg-blue-500/20">
                <Download className="h-6 w-6 text-blue-500" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gray-800 border-gray-700">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-400">Papers Accessed</p>
                <p className="text-2xl font-bold text-white">25</p>
                <p className="text-sm text-green-400">+3 new this month</p>
              </div>
              <div className="p-3 rounded-full bg-green-500/20">
                <FileText className="h-6 w-6 text-green-500" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gray-800 border-gray-700">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-400">Error Reports</p>
                <p className="text-2xl font-bold text-white">8</p>
                <p className="text-sm text-yellow-400">3 pending resolution</p>
              </div>
              <div className="p-3 rounded-full bg-yellow-500/20">
                <AlertTriangle className="h-6 w-6 text-yellow-500" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gray-800 border-gray-700">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-400">Active Users</p>
                <p className="text-2xl font-bold text-white">12</p>
                <p className="text-sm text-blue-400">+2 this week</p>
              </div>
              <div className="p-3 rounded-full bg-purple-500/20">
                <Users className="h-6 w-6 text-purple-500" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Download Trends */}
        <Card className="bg-gray-800 border-gray-700">
          <CardHeader>
            <CardTitle className="text-white">Download Trends</CardTitle>
            <CardDescription className="text-gray-400">Monthly download patterns</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={downloadTrends}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey="month" stroke="#9CA3AF" />
                <YAxis stroke="#9CA3AF" />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="downloads" fill="#3B82F6" name="Downloads" />
                <Bar dataKey="papers" fill="#10B981" name="Papers" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Subject Distribution */}
        <Card className="bg-gray-800 border-gray-700">
          <CardHeader>
            <CardTitle className="text-white">Subject Distribution</CardTitle>
            <CardDescription className="text-gray-400">Downloads by subject area</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={subjectDistribution}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                >
                  {subjectDistribution.map((entry, index) => (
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
        {/* Error Report Trends */}
        <Card className="bg-gray-800 border-gray-700">
          <CardHeader>
            <CardTitle className="text-white">Error Report Trends</CardTitle>
            <CardDescription className="text-gray-400">Monthly error reports and resolutions</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={errorReportTrends}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey="month" stroke="#9CA3AF" />
                <YAxis stroke="#9CA3AF" />
                <Tooltip content={<CustomTooltip />} />
                <Line type="monotone" dataKey="reports" stroke="#EF4444" name="Reports" strokeWidth={2} />
                <Line type="monotone" dataKey="resolved" stroke="#10B981" name="Resolved" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Top Papers */}
        <Card className="bg-gray-800 border-gray-700">
          <CardHeader>
            <CardTitle className="text-white">Top Papers</CardTitle>
            <CardDescription className="text-gray-400">Most downloaded papers</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {topPapers.map((paper, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-700 rounded-lg">
                  <div className="flex-1">
                    <h4 className="text-white font-medium text-sm truncate">{paper.title}</h4>
                    <div className="flex items-center space-x-2 mt-1">
                      <Badge variant="secondary" className="text-xs">{paper.subject}</Badge>
                      <span className="text-gray-400 text-xs">{paper.downloads} downloads</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-bold text-blue-400">{paper.downloads}</div>
                    <div className="text-xs text-gray-400">downloads</div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <Card className="bg-gray-800 border-gray-700">
        <CardHeader>
          <CardTitle className="text-white">Recent Activity</CardTitle>
          <CardDescription className="text-gray-400">Latest actions and interactions</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {recentActivity.map((activity, index) => (
              <div key={index} className="flex items-center space-x-3 p-3 rounded-lg bg-gray-700">
                <div className={`p-2 rounded-full ${
                  activity.type === 'download' ? 'bg-green-500' :
                  activity.type === 'error' ? 'bg-red-500' :
                  activity.type === 'discussion' ? 'bg-blue-500' : 'bg-purple-500'
                }`}>
                  {activity.type === 'download' && <Download className="h-3 w-3 text-white" />}
                  {activity.type === 'error' && <AlertTriangle className="h-3 w-3 text-white" />}
                  {activity.type === 'discussion' && <FileText className="h-3 w-3 text-white" />}
                  {activity.type === 'share' && <Users className="h-3 w-3 text-white" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-white truncate">{activity.action}</p>
                  <p className="text-xs text-gray-400">{activity.time}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default CollegeRepAnalytics;


