import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { 
  FileText, 
  Search, 
  Filter, 
  Eye,
  Edit,
  Trash2,
  Download,
  Users,
  Calendar,
  BarChart3,
  CheckCircle,
  XCircle,
  Clock
} from 'lucide-react';
import { QuestionPaper } from '../../types';
import PaperList from '../papers/PaperList';

interface PaperManagementProps {
  papers: QuestionPaper[];
  onViewPaper: (paper: QuestionPaper) => void;
  onEditPaper: (paper: QuestionPaper) => void;
  onDeletePaper: (paper: QuestionPaper) => Promise<void>;
  onDistributePaper: (paper: QuestionPaper) => Promise<void>;
  onDownloadPaper: (paper: QuestionPaper) => Promise<void>;
}

const PaperManagement: React.FC<PaperManagementProps> = ({
  papers,
  onViewPaper,
  onEditPaper,
  onDeletePaper,
  onDistributePaper,
  onDownloadPaper
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [subjectFilter, setSubjectFilter] = useState<string>('all');

  const filteredPapers = papers.filter(paper => {
    const matchesSearch = paper.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         paper.subjectId.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || 
                         (statusFilter === 'released' && paper.isReleased) ||
                         (statusFilter === 'draft' && !paper.isReleased);
    const matchesSubject = subjectFilter === 'all' || paper.subjectId === subjectFilter;
    
    return matchesSearch && matchesStatus && matchesSubject;
  });

  const getSubjectOptions = () => {
    const subjects = Array.from(new Set(papers.map(p => p.subjectId)));
    return subjects.map(subject => (
      <option key={subject} value={subject}>{subject}</option>
    ));
  };

  const getStats = () => {
    const total = papers.length;
    const released = papers.filter(p => p.isReleased).length;
    const drafts = papers.filter(p => !p.isReleased).length;
    const totalQuestions = papers.reduce((sum, p) => sum + p.questions.length, 0);
    
    return { total, released, drafts, totalQuestions };
  };

  const stats = getStats();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center space-x-3">
        <FileText className="w-8 h-8 text-blue-500" />
        <div>
          <h2 className="text-2xl font-bold text-white">Question Paper Management</h2>
          <p className="text-gray-400">Create, edit, and manage question papers</p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-gray-800 border-gray-700">
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <FileText className="w-5 h-5 text-blue-500" />
              <span className="text-sm text-gray-400">Total Papers</span>
            </div>
            <div className="text-2xl font-bold text-white mt-2">{stats.total}</div>
          </CardContent>
        </Card>

        <Card className="bg-gray-800 border-gray-700">
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <CheckCircle className="w-5 h-5 text-green-500" />
              <span className="text-sm text-gray-400">Released</span>
            </div>
            <div className="text-2xl font-bold text-white mt-2">{stats.released}</div>
          </CardContent>
        </Card>

        <Card className="bg-gray-800 border-gray-700">
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Clock className="w-5 h-5 text-yellow-500" />
              <span className="text-sm text-gray-400">Drafts</span>
            </div>
            <div className="text-2xl font-bold text-white mt-2">{stats.drafts}</div>
          </CardContent>
        </Card>

        <Card className="bg-gray-800 border-gray-700">
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <BarChart3 className="w-5 h-5 text-purple-500" />
              <span className="text-sm text-gray-400">Total Questions</span>
            </div>
            <div className="text-2xl font-bold text-white mt-2">{stats.totalQuestions}</div>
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
                  placeholder="Search papers..."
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
                <option value="released">Released</option>
                <option value="draft">Drafts</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-300">Subject</label>
              <select
                value={subjectFilter}
                onChange={(e) => setSubjectFilter(e.target.value)}
                className="w-full bg-gray-700 border border-gray-600 text-white px-3 py-2 rounded-md"
              >
                <option value="all">All Subjects</option>
                {getSubjectOptions()}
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

      {/* Papers List */}
      <PaperList
        papers={filteredPapers}
        onView={onViewPaper}
        onEdit={onEditPaper}
        onDelete={onDeletePaper}
        onDownload={onDownloadPaper}
        onDistribute={onDistributePaper}
        showActions={true}
        userRole="admin"
      />

      {/* Quick Actions */}
      <Card className="bg-gray-800 border-gray-700">
        <CardHeader>
          <CardTitle className="text-white">Quick Actions</CardTitle>
          <CardDescription className="text-gray-400">
            Common administrative tasks
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-3">
            <Button className="bg-blue-600 hover:bg-blue-700 text-white">
              <FileText className="w-4 h-4 mr-2" />
              Create New Paper
            </Button>
            
            <Button variant="outline" className="border-green-600 text-green-400 hover:bg-green-600 hover:text-white">
              <Download className="w-4 h-4 mr-2" />
              Export All Papers
            </Button>
            
            <Button variant="outline" className="border-purple-600 text-purple-400 hover:bg-purple-600 hover:text-white">
              <Users className="w-4 h-4 mr-2" />
              Manage Assignments
            </Button>
            
            <Button variant="outline" className="border-yellow-600 text-yellow-400 hover:bg-yellow-600 hover:text-white">
              <BarChart3 className="w-4 h-4 mr-2" />
              View Analytics
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default PaperManagement;


