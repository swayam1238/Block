import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { 
  Eye, 
  Download, 
  Edit, 
  Trash2, 
  Clock,
  FileText,
  Calendar,
  Users,
  BarChart3
} from 'lucide-react';
import { QuestionPaper } from '../../types';

interface PaperListProps {
  papers: QuestionPaper[];
  onView: (paper: QuestionPaper) => void;
  onEdit?: (paper: QuestionPaper) => void;
  onDelete?: (paper: QuestionPaper) => void;
  onDownload?: (paper: QuestionPaper) => void;
  onDistribute?: (paper: QuestionPaper) => void;
  showActions?: boolean;
  userRole?: string;
}

const PaperList: React.FC<PaperListProps> = ({
  papers,
  onView,
  onEdit,
  onDelete,
  onDownload,
  onDistribute,
  showActions = true,
  userRole
}) => {
  const [selectedStatus, setSelectedStatus] = useState<string>('all');

  const filteredPapers = selectedStatus === 'all' 
    ? papers 
    : papers.filter(p => p.isReleased === (selectedStatus === 'released'));

  const getStatusBadge = (isReleased: boolean) => {
    if (isReleased) {
      return <Badge className="bg-green-600 text-white">Released</Badge>;
    } else {
      return <Badge className="bg-yellow-600 text-white">Draft</Badge>;
    }
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString();
  };

  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours > 0) {
      return `${hours}h ${mins}m`;
    }
    return `${mins}m`;
  };

  const canDownload = (paper: QuestionPaper) => {
    if (userRole === 'college_rep') {
      return paper.isReleased && paper.assignedColleges.includes(userRole);
    }
    return paper.isReleased;
  };

  return (
    <div className="space-y-6">
      {/* Filter Controls */}
      <div className="flex items-center space-x-4">
        <h3 className="text-lg font-semibold text-white">Question Papers</h3>
        <select
          value={selectedStatus}
          onChange={(e) => setSelectedStatus(e.target.value)}
          className="bg-gray-700 border border-gray-600 text-white px-3 py-1 rounded-md"
        >
          <option value="all">All Papers</option>
          <option value="draft">Drafts</option>
          <option value="released">Released</option>
        </select>
        <span className="text-gray-400 text-sm">
          {filteredPapers.length} of {papers.length} papers
        </span>
      </div>

      {/* Papers List */}
      <div className="space-y-4">
        {filteredPapers.map((paper) => (
          <Card key={paper.id} className="bg-gray-800 border-gray-700">
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div className="flex-1 space-y-3">
                  {/* Paper Header */}
                  <div className="flex items-center space-x-3">
                    <FileText className="w-5 h-5 text-blue-500" />
                    <div className="flex items-center space-x-2">
                      {getStatusBadge(paper.isReleased)}
                      <span className="text-blue-400 text-sm">{paper.totalMarks} marks</span>
                      <span className="text-green-400 text-sm">{formatDuration(paper.duration)}</span>
                    </div>
                  </div>

                  {/* Paper Title and Subject */}
                  <div>
                    <h3 className="text-white font-medium text-lg">{paper.title}</h3>
                    <p className="text-gray-400 text-sm">{paper.subjectId}</p>
                  </div>

                  {/* Paper Metadata */}
                  <div className="flex items-center space-x-4 text-sm text-gray-400">
                    <span className="flex items-center space-x-1">
                      <Calendar className="w-4 h-4" />
                      <span>Release: {formatDate(paper.releaseDate)}</span>
                    </span>
                    <span className="flex items-center space-x-1">
                      <BarChart3 className="w-4 h-4" />
                      <span>{paper.questions.length} questions</span>
                    </span>
                    <span className="flex items-center space-x-1">
                      <Users className="w-4 h-4" />
                      <span>{paper.assignedColleges.length} colleges</span>
                    </span>
                  </div>

                  {/* Assigned Colleges */}
                  {paper.assignedColleges.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {paper.assignedColleges.map((college, index) => (
                        <Badge key={index} className="bg-gray-600 text-white text-xs">
                          {college}
                        </Badge>
                      ))}
                    </div>
                  )}

                  {/* Blockchain Info */}
                  <div className="text-xs text-gray-500 space-y-1">
                    <p>IPFS Hash: {paper.ipfsHash}</p>
                    <p>Transaction: {paper.blockchainTxHash}</p>
                  </div>
                </div>

                {/* Action Buttons */}
                {showActions && (
                  <div className="flex flex-col space-y-2 ml-4">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => onView(paper)}
                      className="text-blue-400 border-blue-600 hover:bg-blue-600 hover:text-white"
                    >
                      <Eye className="w-4 h-4" />
                    </Button>

                    {onEdit && !paper.isReleased && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => onEdit(paper)}
                        className="text-green-400 border-green-600 hover:bg-green-600 hover:text-white"
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                    )}

                    {onDelete && !paper.isReleased && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => onDelete(paper)}
                        className="text-red-400 border-red-600 hover:bg-red-600 hover:text-white"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    )}

                    {/* Download Button */}
                    {onDownload && canDownload(paper) && (
                      <Button
                        size="sm"
                        className="bg-green-600 hover:bg-green-700 text-white"
                        onClick={() => onDownload(paper)}
                      >
                        <Download className="w-4 h-4" />
                      </Button>
                    )}

                    {/* Distribute Button (Admin only) */}
                    {onDistribute && userRole === 'admin' && !paper.isReleased && (
                      <Button
                        size="sm"
                        className="bg-purple-600 hover:bg-purple-700 text-white"
                        onClick={() => onDistribute(paper)}
                      >
                        <Users className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        ))}

        {filteredPapers.length === 0 && (
          <Card className="bg-gray-800 border-gray-700">
            <CardContent className="p-8 text-center">
              <FileText className="w-12 h-12 text-gray-500 mx-auto mb-4" />
              <p className="text-gray-400 text-lg">No question papers found</p>
              <p className="text-gray-500 text-sm">
                {selectedStatus === 'all' 
                  ? 'No question papers have been created yet.' 
                  : `No papers with status "${selectedStatus}" found.`}
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default PaperList;


