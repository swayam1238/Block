import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { 
  AlertTriangle, 
  Search, 
  Filter, 
  Eye,
  CheckCircle,
  XCircle,
  Clock,
  FileText,
  User,
  MessageSquare
} from 'lucide-react';

interface ErrorReport {
  id: string;
  questionPaperId: string;
  questionId?: string;
  reportedBy: string;
  reporterRole: string;
  description: string;
  status: 'pending' | 'investigating' | 'resolved' | 'dismissed';
  priority: 'low' | 'medium' | 'high' | 'critical';
  createdAt: Date;
  updatedAt: Date;
  adminNotes?: string;
}

interface ErrorReportManagementProps {
  errorReports: ErrorReport[];
  onViewReport: (report: ErrorReport) => void;
  onUpdateStatus: (reportId: string, status: ErrorReport['status']) => Promise<void>;
  onAddNotes: (reportId: string, notes: string) => Promise<void>;
  onAssignPriority: (reportId: string, priority: ErrorReport['priority']) => Promise<void>;
}

const ErrorReportManagement: React.FC<ErrorReportManagementProps> = ({
  errorReports,
  onViewReport,
  onUpdateStatus,
  onAddNotes,
  onAssignPriority
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');

  const filteredReports = errorReports.filter(report => {
    const matchesSearch = report.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         report.reportedBy.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || report.status === statusFilter;
    const matchesPriority = priorityFilter === 'all' || report.priority === priorityFilter;
    
    return matchesSearch && matchesStatus && matchesPriority;
  });

  const getStatusBadge = (status: ErrorReport['status']) => {
    switch (status) {
      case 'pending':
        return <Badge className="bg-yellow-600 text-white">Pending</Badge>;
      case 'investigating':
        return <Badge className="bg-blue-600 text-white">Investigating</Badge>;
      case 'resolved':
        return <Badge className="bg-green-600 text-white">Resolved</Badge>;
      case 'dismissed':
        return <Badge className="bg-red-600 text-white">Dismissed</Badge>;
      default:
        return <Badge className="bg-gray-600 text-white">Unknown</Badge>;
    }
  };

  const getPriorityBadge = (priority: ErrorReport['priority']) => {
    switch (priority) {
      case 'low':
        return <Badge className="bg-green-600 text-white">Low</Badge>;
      case 'medium':
        return <Badge className="bg-yellow-600 text-white">Medium</Badge>;
      case 'high':
        return <Badge className="bg-orange-600 text-white">High</Badge>;
      case 'critical':
        return <Badge className="bg-red-600 text-white">Critical</Badge>;
      default:
        return <Badge className="bg-gray-600 text-white">Unknown</Badge>;
    }
  };

  const getPriorityColor = (priority: ErrorReport['priority']) => {
    switch (priority) {
      case 'low':
        return 'text-green-400';
      case 'medium':
        return 'text-yellow-400';
      case 'high':
        return 'text-orange-400';
      case 'critical':
        return 'text-red-400';
      default:
        return 'text-gray-400';
    }
  };

  const getStats = () => {
    const total = errorReports.length;
    const pending = errorReports.filter(r => r.status === 'pending').length;
    const investigating = errorReports.filter(r => r.status === 'investigating').length;
    const resolved = errorReports.filter(r => r.status === 'resolved').length;
    const critical = errorReports.filter(r => r.priority === 'critical').length;
    
    return { total, pending, investigating, resolved, critical };
  };

  const stats = getStats();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center space-x-3">
        <AlertTriangle className="w-8 h-8 text-red-500" />
        <div>
          <h2 className="text-2xl font-bold text-white">Error Report Management</h2>
          <p className="text-gray-400">Review and manage error reports from users</p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <Card className="bg-gray-800 border-gray-700">
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <AlertTriangle className="w-5 h-5 text-red-500" />
              <span className="text-sm text-gray-400">Total Reports</span>
            </div>
            <div className="text-2xl font-bold text-white mt-2">{stats.total}</div>
          </CardContent>
        </Card>

        <Card className="bg-gray-800 border-gray-700">
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Clock className="w-5 h-5 text-yellow-500" />
              <span className="text-sm text-gray-400">Pending</span>
            </div>
            <div className="text-2xl font-bold text-white mt-2">{stats.pending}</div>
          </CardContent>
        </Card>

        <Card className="bg-gray-800 border-gray-700">
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <MessageSquare className="w-5 h-5 text-blue-500" />
              <span className="text-sm text-gray-400">Investigating</span>
            </div>
            <div className="text-2xl font-bold text-white mt-2">{stats.investigating}</div>
          </CardContent>
        </Card>

        <Card className="bg-gray-800 border-gray-700">
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <CheckCircle className="w-5 h-5 text-green-500" />
              <span className="text-sm text-gray-400">Resolved</span>
            </div>
            <div className="text-2xl font-bold text-white mt-2">{stats.resolved}</div>
          </CardContent>
        </Card>

        <Card className="bg-gray-800 border-gray-700">
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <AlertTriangle className="w-5 h-5 text-red-500" />
              <span className="text-sm text-gray-400">Critical</span>
            </div>
            <div className="text-2xl font-bold text-white mt-2">{stats.critical}</div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card className="bg-gray-800 border-gray-700">
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-300">Search</label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search reports..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 bg-gray-700 border border-gray-600 text-white px-3 py-2 rounded-md"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-300">Status</label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full bg-gray-700 border border-gray-600 text-white px-3 py-2 rounded-md"
              >
                <option value="all">All Status</option>
                <option value="pending">Pending</option>
                <option value="investigating">Investigating</option>
                <option value="resolved">Resolved</option>
                <option value="dismissed">Dismissed</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-300">Priority</label>
              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                className="w-full bg-gray-700 border border-gray-600 text-white px-3 py-2 rounded-md"
              >
                <option value="all">All Priorities</option>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="critical">Critical</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-300">Actions</label>
              <Button
                variant="outline"
                className="w-full border-gray-600 text-gray-300 hover:bg-gray-700"
              >
                <Filter className="w-4 h-4 mr-2" />
                Apply Filters
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Reports List */}
      <div className="space-y-4">
        {filteredReports.map((report) => (
          <Card key={report.id} className="bg-gray-800 border-gray-700">
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div className="flex-1 space-y-3">
                  {/* Report Header */}
                  <div className="flex items-center space-x-3">
                    <AlertTriangle className="w-5 h-5 text-red-500" />
                    <div className="flex items-center space-x-2">
                      {getStatusBadge(report.status)}
                      {getPriorityBadge(report.priority)}
                      <span className="text-blue-400 text-sm">#{report.id}</span>
                    </div>
                  </div>

                  {/* Report Details */}
                  <div>
                    <h3 className="text-white font-medium">Error Report</h3>
                    <p className="text-gray-400 text-sm mt-1">{report.description}</p>
                  </div>

                  {/* Metadata */}
                  <div className="flex items-center space-x-4 text-sm text-gray-400">
                    <span className="flex items-center space-x-1">
                      <FileText className="w-4 h-4" />
                      <span>Paper: {report.questionPaperId}</span>
                    </span>
                    {report.questionId && (
                      <span className="flex items-center space-x-1">
                        <span>❓</span>
                        <span>Question: {report.questionId}</span>
                      </span>
                    )}
                    <span className="flex items-center space-x-1">
                      <User className="w-4 h-4" />
                      <span>{report.reportedBy}</span>
                    </span>
                    <span className="flex items-center space-x-1">
                      <Clock className="w-4 h-4" />
                      <span>{new Date(report.createdAt).toLocaleDateString()}</span>
                    </span>
                  </div>

                  {/* Admin Notes */}
                  {report.adminNotes && (
                    <div className="bg-gray-700 p-3 rounded-lg">
                      <p className="text-sm text-gray-300 font-medium mb-1">Admin Notes:</p>
                      <p className="text-sm text-gray-400">{report.adminNotes}</p>
                    </div>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col space-y-2 ml-4">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => onViewReport(report)}
                    className="text-blue-400 border-blue-600 hover:bg-blue-600 hover:text-white"
                  >
                    <Eye className="w-4 h-4" />
                  </Button>

                  {report.status === 'pending' && (
                    <>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => onUpdateStatus(report.id, 'investigating')}
                        className="text-blue-400 border-blue-600 hover:bg-blue-600 hover:text-white"
                      >
                        <MessageSquare className="w-4 h-4" />
                      </Button>
                      
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => onUpdateStatus(report.id, 'resolved')}
                        className="text-green-400 border-green-600 hover:bg-green-600 hover:text-white"
                      >
                        <CheckCircle className="w-4 h-4" />
                      </Button>
                      
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => onUpdateStatus(report.id, 'dismissed')}
                        className="text-red-400 border-red-600 hover:bg-red-600 hover:text-white"
                      >
                        <XCircle className="w-4 h-4" />
                      </Button>
                    </>
                  )}

                  {report.status === 'investigating' && (
                    <>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => onUpdateStatus(report.id, 'resolved')}
                        className="text-green-400 border-green-600 hover:bg-green-600 hover:text-white"
                      >
                        <CheckCircle className="w-4 h-4" />
                      </Button>
                      
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => onUpdateStatus(report.id, 'dismissed')}
                        className="text-red-400 border-red-600 hover:bg-red-600 hover:text-white"
                      >
                        <XCircle className="w-4 h-4" />
                      </Button>
                    </>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}

        {filteredReports.length === 0 && (
          <Card className="bg-gray-800 border-gray-700">
            <CardContent className="p-8 text-center">
              <AlertTriangle className="w-12 h-12 text-gray-500 mx-auto mb-4" />
              <p className="text-gray-400 text-lg">No error reports found</p>
              <p className="text-gray-500 text-sm">
                {searchTerm || statusFilter !== 'all' || priorityFilter !== 'all'
                  ? 'Try adjusting your filters'
                  : 'No error reports have been submitted yet'}
              </p>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Quick Actions */}
      <Card className="bg-gray-800 border-gray-700">
        <CardHeader>
          <CardTitle className="text-white">Quick Actions</CardTitle>
          <CardDescription className="text-gray-400">
            Common administrative tasks for error reports
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-3">
            <Button className="bg-blue-600 hover:bg-blue-700 text-white">
              <AlertTriangle className="w-4 h-4 mr-2" />
              View All Critical Reports
            </Button>
            
            <Button variant="outline" className="border-green-600 text-green-400 hover:bg-green-600 hover:text-white">
              <CheckCircle className="w-4 h-4 mr-2" />
              Mark All Pending as Investigating
            </Button>
            
            <Button variant="outline" className="border-yellow-600 text-yellow-400 hover:bg-yellow-600 hover:text-white">
              <Clock className="w-4 h-4 mr-2" />
              View Old Reports
            </Button>
            
            <Button variant="outline" className="border-purple-600 text-purple-400 hover:bg-purple-600 hover:text-white">
              <MessageSquare className="w-4 h-4 mr-2" />
              Generate Report Summary
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ErrorReportManagement;


