import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Badge } from '../ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { 
  Search, 
  Filter, 
  Download, 
  Eye, 
  Calendar, 
  FileText,
  Clock,
  Trash2,
  Share2,
  BookOpen
} from 'lucide-react';

interface DownloadRecord {
  id: string;
  paperId: string;
  paperTitle: string;
  subject: string;
  downloadDate: string;
  downloadTime: string;
  fileSize: string;
  status: 'completed' | 'failed' | 'in_progress';
  ipAddress: string;
  deviceInfo: string;
}

const Downloads: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('all');

  // Mock data
  const downloads: DownloadRecord[] = [
    {
      id: '1',
      paperId: '1',
      paperTitle: 'Advanced Calculus Final Examination',
      subject: 'Mathematics',
      downloadDate: '2024-01-15',
      downloadTime: '14:30',
      fileSize: '2.4 MB',
      status: 'completed',
      ipAddress: '192.168.1.100',
      deviceInfo: 'Windows 10 - Chrome'
    },
    {
      id: '2',
      paperId: '3',
      paperTitle: 'Organic Chemistry Lab Test',
      subject: 'Chemistry',
      downloadDate: '2024-01-14',
      downloadTime: '09:15',
      fileSize: '1.8 MB',
      status: 'completed',
      ipAddress: '192.168.1.100',
      deviceInfo: 'Windows 10 - Chrome'
    },
    {
      id: '3',
      paperId: '4',
      paperTitle: 'Data Structures and Algorithms',
      subject: 'Computer Science',
      downloadDate: '2024-01-13',
      downloadTime: '16:45',
      fileSize: '3.1 MB',
      status: 'completed',
      ipAddress: '192.168.1.100',
      deviceInfo: 'Windows 10 - Chrome'
    },
    {
      id: '4',
      paperId: '5',
      paperTitle: 'English Literature Analysis',
      subject: 'English',
      downloadDate: '2024-01-12',
      downloadTime: '11:20',
      fileSize: '1.2 MB',
      status: 'completed',
      ipAddress: '192.168.1.100',
      deviceInfo: 'Windows 10 - Chrome'
    },
    {
      id: '5',
      paperId: '6',
      paperTitle: 'Physics Mechanics Quiz',
      subject: 'Physics',
      downloadDate: '2024-01-11',
      downloadTime: '13:10',
      fileSize: '2.7 MB',
      status: 'failed',
      ipAddress: '192.168.1.100',
      deviceInfo: 'Windows 10 - Chrome'
    }
  ];

  const subjects = ['all', 'Mathematics', 'Physics', 'Chemistry', 'Computer Science', 'English'];
  const statuses = ['all', 'completed', 'failed', 'in_progress'];
  const dateRanges = [
    'all',
    'today',
    'yesterday',
    'last_week',
    'last_month'
  ];

  const filteredDownloads = downloads.filter(download => {
    const matchesSearch = download.paperTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         download.subject.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSubject = subjectFilter === 'all' || download.subject === subjectFilter;
    const matchesStatus = statusFilter === 'all' || download.status === statusFilter;
    
    let matchesDate = true;
    if (dateFilter !== 'all') {
      const downloadDate = new Date(download.downloadDate);
      const today = new Date();
      
      switch (dateFilter) {
        case 'today':
          matchesDate = downloadDate.toDateString() === today.toDateString();
          break;
        case 'yesterday':
          const yesterday = new Date(today);
          yesterday.setDate(yesterday.getDate() - 1);
          matchesDate = downloadDate.toDateString() === yesterday.toDateString();
          break;
        case 'last_week':
          const lastWeek = new Date(today);
          lastWeek.setDate(lastWeek.getDate() - 7);
          matchesDate = downloadDate >= lastWeek;
          break;
        case 'last_month':
          const lastMonth = new Date(today);
          lastMonth.setMonth(lastMonth.getMonth() - 1);
          matchesDate = downloadDate >= lastMonth;
          break;
      }
    }
    
    return matchesSearch && matchesSubject && matchesStatus && matchesDate;
  });

  const handleRedownload = (downloadId: string) => {
    // Implement redownload logic (placeholder implementation)
    // In production, this would trigger a new download from the source
    console.log(`Redownloading ${downloadId}`);
    // Example: window.open(`/api/downloads/${downloadId}/redownload`, '_blank');
  };

  const handleView = (downloadId: string) => {
    // Implement view logic (placeholder implementation)
    // In production, this would open a preview or navigate to a view page
    console.log(`Viewing download ${downloadId}`);
    // Example: navigate(`/college-rep/downloads/${downloadId}/view`);
  };

  const handleShare = (downloadId: string) => {
    // Implement share logic (placeholder implementation)
    // In production, this would generate a shareable link or send via email
    console.log(`Sharing download ${downloadId}`);
    // Example: navigator.share({ title: 'Question Paper', url: `/papers/${downloadId}` });
  };

  const handleDelete = (downloadId: string) => {
    // Implement delete logic (placeholder implementation)
    // In production, this would remove the download record from the database
    if (window.confirm('Are you sure you want to delete this download record?')) {
      console.log(`Deleting download ${downloadId}`);
      // Example: await deleteDownloadRecord(downloadId);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-500';
      case 'failed': return 'bg-red-500';
      case 'in_progress': return 'bg-yellow-500';
      default: return 'bg-gray-500';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'completed': return 'Completed';
      case 'failed': return 'Failed';
      case 'in_progress': return 'In Progress';
      default: return 'Unknown';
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
        <h1 className="text-3xl font-bold text-white mb-2">Download History</h1>
        <p className="text-gray-400">View and manage your downloaded question papers</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
        <Card className="bg-gray-800 border-gray-700">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-400">Total Downloads</p>
                <p className="text-2xl font-bold text-white">{downloads.length}</p>
              </div>
              <Download className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
        
        <Card className="bg-gray-800 border-gray-700">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-400">Successful</p>
                <p className="text-2xl font-bold text-green-400">
                  {downloads.filter(d => d.status === 'completed').length}
                </p>
              </div>
              <FileText className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
        
        <Card className="bg-gray-800 border-gray-700">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-400">Failed</p>
                <p className="text-2xl font-bold text-red-400">
                  {downloads.filter(d => d.status === 'failed').length}
                </p>
              </div>
              <Clock className="h-8 w-8 text-red-500" />
            </div>
          </CardContent>
        </Card>
        
        <Card className="bg-gray-800 border-gray-700">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-400">Total Size</p>
                <p className="text-2xl font-bold text-purple-400">
                  {downloads
                    .filter(d => d.status === 'completed')
                    .reduce((acc, d) => acc + parseFloat(d.fileSize), 0)
                    .toFixed(1)} MB
                </p>
              </div>
              <BookOpen className="h-8 w-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>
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
                  placeholder="Search downloads..."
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
                      {status === 'all' ? 'All Statuses' : getStatusText(status)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <label className="text-sm font-medium text-gray-400 mb-2 block">Date Range</label>
              <Select value={dateFilter} onValueChange={setDateFilter}>
                <SelectTrigger className="bg-gray-700 border-gray-600 text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-gray-700 border-gray-600">
                  {dateRanges.map(range => (
                    <SelectItem key={range} value={range} className="text-white">
                      {range === 'all' ? 'All Time' : 
                       range === 'today' ? 'Today' :
                       range === 'yesterday' ? 'Yesterday' :
                       range === 'last_week' ? 'Last Week' :
                       range === 'last_month' ? 'Last Month' : range}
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
          Showing {filteredDownloads.length} of {downloads.length} downloads
        </p>
      </div>

      {/* Downloads List */}
      <div className="space-y-4">
        {filteredDownloads.map((download) => (
          <Card key={download.id} className="bg-gray-800 border-gray-700">
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <h3 className="text-lg font-medium text-white">{download.paperTitle}</h3>
                    <div className={`w-3 h-3 rounded-full ${getStatusColor(download.status)}`} />
                  </div>
                  
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <span className="text-gray-400">Subject:</span>
                      <span className="text-white ml-2">{download.subject}</span>
                    </div>
                    <div>
                      <span className="text-gray-400">Download Date:</span>
                      <span className="text-white ml-2">{formatDate(download.downloadDate)}</span>
                    </div>
                    <div>
                      <span className="text-gray-400">Time:</span>
                      <span className="text-white ml-2">{download.downloadTime}</span>
                    </div>
                    <div>
                      <span className="text-gray-400">File Size:</span>
                      <span className="text-white ml-2">{download.fileSize}</span>
                    </div>
                    <div>
                      <span className="text-gray-400">Status:</span>
                      <Badge 
                        variant="outline" 
                        className={`ml-2 text-xs ${getStatusColor(download.status)} border-current`}
                      >
                        {getStatusText(download.status)}
                      </Badge>
                    </div>
                    <div>
                      <span className="text-gray-400">IP Address:</span>
                      <span className="text-white ml-2">{download.ipAddress}</span>
                    </div>
                    <div>
                      <span className="text-gray-400">Device:</span>
                      <span className="text-white ml-2">{download.deviceInfo}</span>
                    </div>
                  </div>
                </div>
                
                <div className="flex flex-col space-y-2 ml-4">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleView(download.id)}
                  >
                    <Eye className="h-4 w-4 mr-2" />
                    View
                  </Button>
                  
                  {download.status === 'completed' && (
                    <>
                      <Button
                        size="sm"
                        onClick={() => handleRedownload(download.id)}
                      >
                        <Download className="h-4 w-4 mr-2" />
                        Download
                      </Button>
                      
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleShare(download.id)}
                      >
                        <Share2 className="h-4 w-4 mr-2" />
                        Share
                      </Button>
                    </>
                  )}
                  
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-red-400 hover:text-red-300 hover:bg-red-900/20"
                    onClick={() => handleDelete(download.id)}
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

      {filteredDownloads.length === 0 && (
        <div className="text-center py-12">
          <Download className="h-12 w-12 text-gray-500 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-400 mb-2">No downloads found</h3>
          <p className="text-gray-500">Try adjusting your filters or search terms</p>
        </div>
      )}
    </div>
  );
};

export default Downloads;
