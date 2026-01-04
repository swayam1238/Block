import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Textarea } from '../ui/textarea';
import { Badge } from '../ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { 
  Search, 
  Filter, 
  AlertTriangle, 
  Plus, 
  Eye, 
  Edit,
  Trash2,
  Clock,
  CheckCircle,
  XCircle,
  FileText,
  MessageSquare
} from 'lucide-react';

interface ErrorReport {
  id: string;
  paperId: string;
  paperTitle: string;
  subject: string;
  errorType: 'typo' | 'grammar' | 'content' | 'formatting' | 'other';
  severity: 'low' | 'medium' | 'high' | 'critical';
  description: string;
  status: 'pending' | 'under_review' | 'resolved' | 'rejected';
  reportedDate: string;
  lastUpdated: string;
  adminResponse?: string;
  priority: 'low' | 'medium' | 'high';
}

const ErrorReporting: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [severityFilter, setSeverityFilter] = useState('all');
  const [showForm, setShowForm] = useState(false);
  const [selectedReport, setSelectedReport] = useState<ErrorReport | null>(null);
  const [isEditing, setIsEditing] = useState(false);

  // Form state
  const [formData, setFormData] = useState({
    paperId: '',
    paperTitle: '',
    subject: '',
    errorType: 'typo' as 'typo' | 'grammar' | 'content' | 'formatting' | 'other',
    severity: 'medium' as 'low' | 'medium' | 'high' | 'critical',
    description: '',
    priority: 'medium' as 'low' | 'medium' | 'high'
  });

  // Mock data
  const errorReports: ErrorReport[] = [
    {
      id: '1',
      paperId: '1',
      paperTitle: 'Advanced Calculus Final Examination',
      subject: 'Mathematics',
      errorType: 'typo',
      severity: 'medium',
      description: 'Question 15 has a typo in the equation: "x^2 + 3x + 2 = 0" should be "x^2 + 3x + 2 = 0"',
      status: 'pending',
      reportedDate: '2024-01-15',
      lastUpdated: '2024-01-15',
      priority: 'medium'
    },
    {
      id: '2',
      paperId: '3',
      paperTitle: 'Organic Chemistry Lab Test',
      subject: 'Chemistry',
      errorType: 'content',
      severity: 'high',
      description: 'Question 8 references a chemical compound that is not covered in the syllabus',
      status: 'under_review',
      reportedDate: '2024-01-14',
      lastUpdated: '2024-01-16',
      adminResponse: 'Under investigation. Will consult with the chemistry department.',
      priority: 'high'
    },
    {
      id: '3',
      paperId: '4',
      paperTitle: 'Data Structures and Algorithms',
      subject: 'Computer Science',
      errorType: 'formatting',
      severity: 'low',
      description: 'Code formatting is inconsistent in questions 12-15',
      status: 'resolved',
      reportedDate: '2024-01-13',
      lastUpdated: '2024-01-17',
      adminResponse: 'Formatting has been corrected and updated.',
      priority: 'low'
    },
    {
      id: '4',
      paperId: '5',
      paperTitle: 'English Literature Analysis',
      subject: 'English',
      errorType: 'grammar',
      severity: 'medium',
      description: 'Multiple grammatical errors in the question text for section B',
      status: 'rejected',
      reportedDate: '2024-01-12',
      lastUpdated: '2024-01-18',
      adminResponse: 'Reviewed by English department. No grammatical errors found.',
      priority: 'medium'
    }
  ];

  const errorTypes = ['typo', 'grammar', 'content', 'formatting', 'other'];
  const severities = ['low', 'medium', 'high', 'critical'];
  const statuses = ['all', 'pending', 'under_review', 'resolved', 'rejected'];
  const priorities = ['low', 'medium', 'high'];

  const filteredReports = errorReports.filter(report => {
    const matchesSearch = report.paperTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         report.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         report.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || report.status === statusFilter;
    const matchesSeverity = severityFilter === 'all' || report.severity === severityFilter;
    
    return matchesSearch && matchesStatus && matchesSeverity;
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Implement error report submission (placeholder implementation)
    // In production, this would call a smart contract function to submit the error report
    console.log('Submitting error report:', formData);
    setShowForm(false);
    setFormData({
      paperId: '',
      paperTitle: '',
      subject: '',
      errorType: 'typo',
      severity: 'medium',
      description: '',
      priority: 'medium'
    });
  };

  const handleEdit = (report: ErrorReport) => {
    setSelectedReport(report);
    setIsEditing(true);
    setFormData({
      paperId: report.paperId,
      paperTitle: report.paperTitle,
      subject: report.subject,
      errorType: report.errorType,
      severity: report.severity,
      description: report.description,
      priority: report.priority
    });
    setShowForm(true);
  };

  const handleDelete = (reportId: string) => {
    // Implement delete logic (placeholder implementation)
    // In production, this would call a smart contract function to delete the error report
    if (window.confirm('Are you sure you want to delete this error report?')) {
      console.log(`Deleting report ${reportId}`);
      // Example: await deleteErrorReport(reportId);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-500';
      case 'under_review': return 'bg-blue-500';
      case 'resolved': return 'bg-green-500';
      case 'rejected': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'low': return 'bg-green-500';
      case 'medium': return 'bg-yellow-500';
      case 'high': return 'bg-orange-500';
      case 'critical': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'low': return 'text-green-400';
      case 'medium': return 'text-yellow-400';
      case 'high': return 'text-red-400';
      default: return 'text-gray-400';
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
        <h1 className="text-3xl font-bold text-white mb-2">Error Reporting</h1>
        <p className="text-gray-400">Report errors in question papers and track their resolution</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
        <Card className="bg-gray-800 border-gray-700">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-400">Total Reports</p>
                <p className="text-2xl font-bold text-white">{errorReports.length}</p>
              </div>
              <AlertTriangle className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
        
        <Card className="bg-gray-800 border-gray-700">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-400">Pending</p>
                <p className="text-2xl font-bold text-yellow-400">
                  {errorReports.filter(r => r.status === 'pending').length}
                </p>
              </div>
              <Clock className="h-8 w-8 text-yellow-500" />
            </div>
          </CardContent>
        </Card>
        
        <Card className="bg-gray-800 border-gray-700">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-400">Resolved</p>
                <p className="text-2xl font-bold text-green-400">
                  {errorReports.filter(r => r.status === 'resolved').length}
                </p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
        
        <Card className="bg-gray-800 border-gray-700">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-400">Critical</p>
                <p className="text-2xl font-bold text-red-400">
                  {errorReports.filter(r => r.severity === 'critical').length}
                </p>
              </div>
              <XCircle className="h-8 w-8 text-red-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Action Bar */}
      <div className="flex justify-between items-center mb-6">
        <Button
          onClick={() => {
            setShowForm(true);
            setIsEditing(false);
            setSelectedReport(null);
            setFormData({
              paperId: '',
              paperTitle: '',
              subject: '',
              errorType: 'typo',
              severity: 'medium',
              description: '',
              priority: 'medium'
            });
          }}
          className="bg-blue-600 hover:bg-blue-700"
        >
          <Plus className="h-4 w-4 mr-2" />
          Report New Error
        </Button>
      </div>

      {/* Error Report Form */}
      {showForm && (
        <Card className="bg-gray-800 border-gray-700 mb-6">
          <CardHeader>
            <CardTitle className="text-white">
              {isEditing ? 'Edit Error Report' : 'Report New Error'}
            </CardTitle>
            <CardDescription className="text-gray-400">
              {isEditing ? 'Update the error report details' : 'Submit a new error report for review'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-400 mb-2 block">Paper Title</label>
                  <Input
                    value={formData.paperTitle}
                    onChange={(e) => setFormData({ ...formData, paperTitle: e.target.value })}
                    placeholder="Enter paper title"
                    className="bg-gray-700 border-gray-600 text-white"
                    required
                  />
                </div>
                
                <div>
                  <label className="text-sm font-medium text-gray-400 mb-2 block">Subject</label>
                  <Input
                    value={formData.subject}
                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                    placeholder="Enter subject"
                    className="bg-gray-700 border-gray-600 text-white"
                    required
                  />
                </div>
                
                <div>
                  <label className="text-sm font-medium text-gray-400 mb-2 block">Error Type</label>
                  <Select value={formData.errorType} onValueChange={(value: any) => setFormData({ ...formData, errorType: value })}>
                    <SelectTrigger className="bg-gray-700 border-gray-600 text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-gray-700 border-gray-600">
                      {errorTypes.map(type => (
                        <SelectItem key={type} value={type} className="text-white">
                          {type.charAt(0).toUpperCase() + type.slice(1)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <label className="text-sm font-medium text-gray-400 mb-2 block">Severity</label>
                  <Select value={formData.severity} onValueChange={(value: any) => setFormData({ ...formData, severity: value })}>
                    <SelectTrigger className="bg-gray-700 border-gray-600 text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-gray-700 border-gray-600">
                      {severities.map(severity => (
                        <SelectItem key={severity} value={severity} className="text-white">
                          {severity.charAt(0).toUpperCase() + severity.slice(1)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <label className="text-sm font-medium text-gray-400 mb-2 block">Priority</label>
                  <Select value={formData.priority} onValueChange={(value: any) => setFormData({ ...formData, priority: value })}>
                    <SelectTrigger className="bg-gray-700 border-gray-600 text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-gray-700 border-gray-600">
                      {priorities.map(priority => (
                        <SelectItem key={priority} value={priority} className="text-white">
                          {priority.charAt(0).toUpperCase() + priority.slice(1)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              <div>
                <label className="text-sm font-medium text-gray-400 mb-2 block">Description</label>
                <Textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Describe the error in detail..."
                  className="bg-gray-700 border-gray-600 text-white min-h-[100px]"
                  required
                />
              </div>
              
              <div className="flex justify-end space-x-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </Button>
                <Button type="submit">
                  {isEditing ? 'Update Report' : 'Submit Report'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Filters */}
      <Card className="bg-gray-800 border-gray-700 mb-6">
        <CardHeader>
          <CardTitle className="text-white flex items-center">
            <Filter className="h-5 w-5 mr-2" />
            Filters
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-400 mb-2 block">Search</label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search reports..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 bg-gray-700 border-gray-600 text-white"
                />
              </div>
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
              <label className="text-sm font-medium text-gray-400 mb-2 block">Severity</label>
              <Select value={severityFilter} onValueChange={setSeverityFilter}>
                <SelectTrigger className="bg-gray-700 border-gray-600 text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-gray-700 border-gray-600">
                  {severities.map(severity => (
                    <SelectItem key={severity} value={severity} className="text-white">
                      {severity === 'all' ? 'All Severities' : severity.charAt(0).toUpperCase() + severity.slice(1)}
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
          Showing {filteredReports.length} of {errorReports.length} reports
        </p>
      </div>

      {/* Error Reports List */}
      <div className="space-y-4">
        {filteredReports.map((report) => (
          <Card key={report.id} className="bg-gray-800 border-gray-700">
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-3">
                    <h3 className="text-lg font-medium text-white">{report.paperTitle}</h3>
                    <div className={`w-3 h-3 rounded-full ${getStatusColor(report.status)}`} />
                    <div className={`w-3 h-3 rounded-full ${getSeverityColor(report.severity)}`} />
                  </div>
                  
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm mb-3">
                    <div>
                      <span className="text-gray-400">Subject:</span>
                      <span className="text-white ml-2">{report.subject}</span>
                    </div>
                    <div>
                      <span className="text-gray-400">Error Type:</span>
                      <span className="text-white ml-2">{report.errorType.charAt(0).toUpperCase() + report.errorType.slice(1)}</span>
                    </div>
                    <div>
                      <span className="text-gray-400">Severity:</span>
                      <Badge 
                        variant="outline" 
                        className={`ml-2 text-xs ${getSeverityColor(report.severity)} border-current`}
                      >
                        {report.severity.charAt(0).toUpperCase() + report.severity.slice(1)}
                      </Badge>
                    </div>
                    <div>
                      <span className="text-gray-400">Priority:</span>
                      <span className={`ml-2 font-medium ${getPriorityColor(report.priority)}`}>
                        {report.priority.charAt(0).toUpperCase() + report.priority.slice(1)}
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-400">Status:</span>
                      <Badge 
                        variant="outline" 
                        className={`ml-2 text-xs ${getStatusColor(report.status)} border-current`}
                      >
                        {report.status.replace('_', ' ').charAt(0).toUpperCase() + report.status.replace('_', ' ').slice(1)}
                      </Badge>
                    </div>
                    <div>
                      <span className="text-gray-400">Reported:</span>
                      <span className="text-white ml-2">{formatDate(report.reportedDate)}</span>
                    </div>
                    <div>
                      <span className="text-gray-400">Last Updated:</span>
                      <span className="text-white ml-2">{formatDate(report.lastUpdated)}</span>
                    </div>
                  </div>
                  
                  <div className="mb-3">
                    <span className="text-gray-400 text-sm">Description:</span>
                    <p className="text-white mt-1">{report.description}</p>
                  </div>
                  
                  {report.adminResponse && (
                    <div className="mb-3 p-3 bg-gray-700 rounded-lg">
                      <span className="text-gray-400 text-sm">Admin Response:</span>
                      <p className="text-white mt-1">{report.adminResponse}</p>
                    </div>
                  )}
                </div>
                
                <div className="flex flex-col space-y-2 ml-4">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleEdit(report)}
                  >
                    <Edit className="h-4 w-4 mr-2" />
                    Edit
                  </Button>
                  
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-red-400 hover:text-red-300 hover:bg-red-900/20"
                    onClick={() => handleDelete(report.id)}
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    Delete
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredReports.length === 0 && (
        <div className="text-center py-12">
          <AlertTriangle className="h-12 w-12 text-gray-500 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-400 mb-2">No error reports found</h3>
          <p className="text-gray-500">Try adjusting your filters or search terms</p>
        </div>
      )}
    </div>
  );
};

export default ErrorReporting;
