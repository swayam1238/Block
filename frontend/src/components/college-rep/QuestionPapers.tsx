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
  BookOpen,
  Clock,
  Users
} from 'lucide-react';

interface QuestionPaper {
  id: string;
  title: string;
  subject: string;
  topic: string;
  totalMarks: number;
  duration: number;
  releaseDate: string;
  status: 'available' | 'upcoming' | 'archived';
  downloads: number;
  difficulty: 'easy' | 'medium' | 'hard';
  contributor: string;
}

const QuestionPapers: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [difficultyFilter, setDifficultyFilter] = useState('all');

  // Mock data
  const papers: QuestionPaper[] = [
    {
      id: '1',
      title: 'Advanced Calculus Final Examination',
      subject: 'Mathematics',
      topic: 'Calculus',
      totalMarks: 100,
      duration: 180,
      releaseDate: '2024-01-15',
      status: 'available',
      downloads: 45,
      difficulty: 'hard',
      contributor: 'Dr. Smith'
    },
    {
      id: '2',
      title: 'Quantum Mechanics Midterm',
      subject: 'Physics',
      topic: 'Quantum Physics',
      totalMarks: 75,
      duration: 120,
      releaseDate: '2024-01-20',
      status: 'upcoming',
      downloads: 0,
      difficulty: 'hard',
      contributor: 'Prof. Johnson'
    },
    {
      id: '3',
      title: 'Organic Chemistry Lab Test',
      subject: 'Chemistry',
      topic: 'Organic Chemistry',
      totalMarks: 50,
      duration: 90,
      releaseDate: '2024-01-10',
      status: 'available',
      downloads: 32,
      difficulty: 'medium',
      contributor: 'Dr. Williams'
    },
    {
      id: '4',
      title: 'Data Structures and Algorithms',
      subject: 'Computer Science',
      topic: 'Algorithms',
      totalMarks: 80,
      duration: 150,
      releaseDate: '2024-01-08',
      status: 'available',
      downloads: 28,
      difficulty: 'medium',
      contributor: 'Prof. Brown'
    },
    {
      id: '5',
      title: 'English Literature Analysis',
      subject: 'English',
      topic: 'Literature',
      totalMarks: 60,
      duration: 120,
      releaseDate: '2024-01-05',
      status: 'available',
      downloads: 19,
      difficulty: 'easy',
      contributor: 'Dr. Davis'
    }
  ];

  const subjects = ['all', 'Mathematics', 'Physics', 'Chemistry', 'Computer Science', 'English'];
  const difficulties = ['all', 'easy', 'medium', 'hard'];
  const statuses = ['all', 'available', 'upcoming', 'archived'];

  const filteredPapers = papers.filter(paper => {
    const matchesSearch = paper.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         paper.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         paper.topic.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSubject = subjectFilter === 'all' || paper.subject === subjectFilter;
    const matchesStatus = statusFilter === 'all' || paper.status === statusFilter;
    const matchesDifficulty = difficultyFilter === 'all' || paper.difficulty === difficultyFilter;
    
    return matchesSearch && matchesSubject && matchesStatus && matchesDifficulty;
  });

            const handleDownload = (paperId: string) => {
            // Implement actual download logic (placeholder implementation)
            // In production, this would download the PDF/document from IPFS or blockchain
            console.log(`Downloading paper ${paperId}`);
            // Example: window.open(`/api/papers/${paperId}/download`, '_blank');
          };

          const handleView = (paperId: string) => {
            // Implement view logic (placeholder implementation)
            // In production, this would open a preview modal or navigate to a view page
            console.log(`Viewing paper ${paperId}`);
            // Example: navigate(`/college-rep/papers/${paperId}/view`);
          };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'available': return 'bg-green-500';
      case 'upcoming': return 'bg-blue-500';
      case 'archived': return 'bg-gray-500';
      default: return 'bg-gray-500';
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'bg-green-500';
      case 'medium': return 'bg-yellow-500';
      case 'hard': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  return (
    <div className="p-6 bg-gray-900 min-h-screen">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">Question Papers</h1>
        <p className="text-gray-400">Browse and download available question papers</p>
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
                  placeholder="Search papers..."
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
                      {status === 'all' ? 'All Statuses' : status.charAt(0).toUpperCase() + status.slice(1)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <label className="text-sm font-medium text-gray-400 mb-2 block">Difficulty</label>
              <Select value={difficultyFilter} onValueChange={setDifficultyFilter}>
                <SelectTrigger className="bg-gray-700 border-gray-600 text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-gray-700 border-gray-600">
                  {difficulties.map(difficulty => (
                    <SelectItem key={difficulty} value={difficulty} className="text-white">
                      {difficulty === 'all' ? 'All Difficulties' : difficulty.charAt(0).toUpperCase() + difficulty.slice(1)}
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
          Showing {filteredPapers.length} of {papers.length} papers
        </p>
      </div>

      {/* Papers Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredPapers.map((paper) => (
          <Card key={paper.id} className="bg-gray-800 border-gray-700 hover:border-gray-600 transition-colors">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <CardTitle className="text-white text-lg mb-2">{paper.title}</CardTitle>
                  <div className="flex items-center space-x-2 mb-2">
                    <Badge variant="secondary" className="text-xs">
                      {paper.subject}
                    </Badge>
                    <Badge variant="secondary" className="text-xs">
                      {paper.topic}
                    </Badge>
                  </div>
                </div>
                <div className={`w-3 h-3 rounded-full ${getStatusColor(paper.status)}`} />
              </div>
            </CardHeader>
            
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-400">Total Marks:</span>
                  <span className="text-white font-medium">{paper.totalMarks}</span>
                </div>
                
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-400">Duration:</span>
                  <span className="text-white font-medium">{paper.duration} min</span>
                </div>
                
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-400">Difficulty:</span>
                  <Badge 
                    variant="outline" 
                    className={`text-xs ${getDifficultyColor(paper.difficulty)} border-current`}
                  >
                    {paper.difficulty.charAt(0).toUpperCase() + paper.difficulty.slice(1)}
                  </Badge>
                </div>
                
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-400">Contributor:</span>
                  <span className="text-white font-medium">{paper.contributor}</span>
                </div>
                
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-400">Downloads:</span>
                  <span className="text-white font-medium">{paper.downloads}</span>
                </div>
                
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-400">Release Date:</span>
                  <span className="text-white font-medium">{paper.releaseDate}</span>
                </div>
              </div>
              
              <div className="flex space-x-2 mt-4">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1"
                  onClick={() => handleView(paper.id)}
                >
                  <Eye className="h-4 w-4 mr-2" />
                  View
                </Button>
                {paper.status === 'available' && (
                  <Button
                    size="sm"
                    className="flex-1"
                    onClick={() => handleDownload(paper.id)}
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Download
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredPapers.length === 0 && (
        <div className="text-center py-12">
          <BookOpen className="h-12 w-12 text-gray-500 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-400 mb-2">No papers found</h3>
          <p className="text-gray-500">Try adjusting your filters or search terms</p>
        </div>
      )}
    </div>
  );
};

export default QuestionPapers;
