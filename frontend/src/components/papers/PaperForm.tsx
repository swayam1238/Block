import React, { useState } from 'react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Textarea } from '../ui/textarea';
import { Alert, AlertDescription } from '../ui/alert';
import { Loader2, FileText, Plus, Trash2 } from 'lucide-react';
import { Question, QuestionType, DifficultyLevel } from '../../types';

interface PaperFormProps {
  onSubmit: (paperData: any) => Promise<void>;
  availableQuestions?: Question[];
}

const PaperForm: React.FC<PaperFormProps> = ({ onSubmit, availableQuestions = [] }) => {
  const [formData, setFormData] = useState({
    title: '',
    subject: '',
    totalMarks: 100,
    duration: 180, // minutes
    releaseDate: '',
    assignedColleges: [] as string[],
    questions: [] as string[],
    questionMarks: {} as Record<string, number>
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [selectedQuestions, setSelectedQuestions] = useState<Question[]>([]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSelectChange = (name: string, value: string) => {
    setFormData({
      ...formData,
      [name]: value
    });
  };

  const handleQuestionSelection = (questionId: string, isSelected: boolean) => {
    if (isSelected) {
      setFormData(prev => ({
        ...prev,
        questions: [...prev.questions, questionId],
        questionMarks: { ...prev.questionMarks, [questionId]: 1 }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        questions: prev.questions.filter(id => id !== questionId),
        questionMarks: { ...prev.questionMarks }
      }));
      delete formData.questionMarks[questionId];
    }
  };

  const handleQuestionMarksChange = (questionId: string, marks: number) => {
    setFormData(prev => ({
      ...prev,
      questionMarks: { ...prev.questionMarks, [questionId]: marks }
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.questions.length === 0) {
      setError('Please select at least one question for the paper');
      return;
    }

    setIsSubmitting(true);
    setError('');
    setSuccess('');

    try {
      const paperData = {
        ...formData,
        totalMarks: Object.values(formData.questionMarks).reduce((sum, marks) => sum + marks, 0)
      };
      
      await onSubmit(paperData);
      setSuccess('Question paper created successfully!');
      setFormData({
        title: '',
        subject: '',
        totalMarks: 100,
        duration: 180,
        releaseDate: '',
        assignedColleges: [],
        questions: [],
        questionMarks: {}
      });
      setSelectedQuestions([]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create question paper');
    } finally {
      setIsSubmitting(false);
    }
  };

  const getFilteredQuestions = () => {
    return availableQuestions.filter(q => q.status === 'approved');
  };

  const getQuestionTypeIcon = (type: QuestionType) => {
    switch (type) {
      case QuestionType.MCQ:
        return '📝';
      case QuestionType.SHORT_ANSWER:
        return '✏️';
      case QuestionType.LONG_ANSWER:
        return '📄';
      case QuestionType.FILL_BLANKS:
        return '🔤';
      default:
        return '❓';
    }
  };

  const getDifficultyColor = (difficulty: DifficultyLevel) => {
    switch (difficulty) {
      case DifficultyLevel.EASY:
        return 'text-green-400';
      case DifficultyLevel.MEDIUM:
        return 'text-yellow-400';
      case DifficultyLevel.HARD:
        return 'text-red-400';
      default:
        return 'text-gray-400';
    }
  };

  return (
    <Card className="bg-gray-800 border-gray-700">
      <CardHeader>
        <CardTitle className="text-white">Create Question Paper</CardTitle>
        <CardDescription className="text-gray-400">
          Design a new question paper by selecting questions and setting parameters
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="title" className="text-white">Paper Title</Label>
              <Input
                id="title"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                required
                className="bg-gray-700 border-gray-600 text-white placeholder-gray-400"
                placeholder="e.g., Advanced Calculus Final Exam"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="subject" className="text-white">Subject</Label>
              <Input
                id="subject"
                name="subject"
                value={formData.subject}
                onChange={handleInputChange}
                required
                className="bg-gray-700 border-gray-600 text-white placeholder-gray-400"
                placeholder="e.g., Mathematics"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="totalMarks" className="text-white">Total Marks</Label>
              <Input
                id="totalMarks"
                name="totalMarks"
                type="number"
                min="1"
                value={formData.totalMarks}
                onChange={handleInputChange}
                required
                className="bg-gray-700 border-gray-600 text-white placeholder-gray-400"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="duration" className="text-white">Duration (minutes)</Label>
              <Input
                id="duration"
                name="duration"
                type="number"
                min="30"
                step="30"
                value={formData.duration}
                onChange={handleInputChange}
                required
                className="bg-gray-700 border-gray-600 text-white placeholder-gray-400"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="releaseDate" className="text-white">Release Date</Label>
              <Input
                id="releaseDate"
                name="releaseDate"
                type="date"
                value={formData.releaseDate}
                onChange={handleInputChange}
                required
                className="bg-gray-700 border-gray-600 text-white placeholder-gray-400"
              />
            </div>
          </div>

          {/* Question Selection */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Label className="text-white text-lg">Select Questions</Label>
              <span className="text-sm text-gray-400">
                {formData.questions.length} questions selected
              </span>
            </div>

            {availableQuestions.length === 0 ? (
              <div className="text-center py-8 text-gray-400">
                <FileText className="w-12 h-12 mx-auto mb-4" />
                <p>No approved questions available</p>
                <p className="text-sm">Questions need to be approved by admin before they can be used in papers</p>
              </div>
            ) : (
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {getFilteredQuestions().map((question) => {
                  const isSelected = formData.questions.includes(question.id);
                  return (
                    <div
                      key={question.id}
                      className={`p-4 rounded-lg border-2 transition-colors ${
                        isSelected
                          ? 'border-blue-500 bg-blue-900/20'
                          : 'border-gray-600 bg-gray-700 hover:border-gray-500'
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1 space-y-2">
                          <div className="flex items-center space-x-3">
                            <input
                              type="checkbox"
                              checked={isSelected}
                              onChange={(e) => handleQuestionSelection(question.id, e.target.checked)}
                              className="text-blue-600 rounded"
                            />
                            <span className="text-lg">{getQuestionTypeIcon(question.type)}</span>
                            <span className={`px-2 py-1 rounded-full text-xs ${getDifficultyColor(question.difficulty)}`}>
                              {question.difficulty}
                            </span>
                            <span className="text-blue-400 text-sm">{question.marks} marks</span>
                          </div>
                          
                          <p className="text-white text-sm line-clamp-2">
                            {question.content}
                          </p>
                          
                          <div className="flex items-center space-x-4 text-xs text-gray-400">
                            <span>Subject: {question.subjectId}</span>
                            <span>Module: {question.moduleId}</span>
                            <span>Topic: {question.topicId}</span>
                          </div>
                        </div>

                        {isSelected && (
                          <div className="ml-4">
                            <Label htmlFor={`marks-${question.id}`} className="text-white text-sm">
                              Marks
                            </Label>
                            <Input
                              id={`marks-${question.id}`}
                              type="number"
                              min="1"
                              value={formData.questionMarks[question.id] || question.marks}
                              onChange={(e) => handleQuestionMarksChange(question.id, parseInt(e.target.value))}
                              className="w-20 bg-gray-700 border-gray-600 text-white text-sm"
                            />
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* College Assignment */}
          <div className="space-y-2">
            <Label htmlFor="colleges" className="text-white">Assigned Colleges (Optional)</Label>
            <Textarea
              id="colleges"
              name="colleges"
              value={formData.assignedColleges.join(', ')}
              onChange={(e) => setFormData(prev => ({
                ...prev,
                assignedColleges: e.target.value.split(',').map(c => c.trim()).filter(c => c)
              }))}
              className="bg-gray-700 border-gray-600 text-white placeholder-gray-400"
              placeholder="Enter college names separated by commas"
            />
          </div>

          {/* Summary */}
          {formData.questions.length > 0 && (
            <Card className="bg-blue-900/20 border-blue-700">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-white font-medium">Paper Summary</h4>
                    <p className="text-blue-300 text-sm">
                      {formData.questions.length} questions • 
                      Total Marks: {Object.values(formData.questionMarks).reduce((sum, marks) => sum + marks, 0)} • 
                      Duration: {formData.duration} minutes
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-white font-medium">Release Date</p>
                    <p className="text-blue-300 text-sm">{formData.releaseDate}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Error and Success Messages */}
          {error && (
            <Alert className="bg-red-900/20 border-red-700 text-red-400">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {success && (
            <Alert className="bg-green-900/20 border-green-700 text-green-400">
              <AlertDescription>{success}</AlertDescription>
            </Alert>
          )}

          {/* Submit Button */}
          <Button
            type="submit"
            disabled={isSubmitting || formData.questions.length === 0}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
                Creating Paper...
              </>
            ) : (
              <>
                <Plus className="w-4 h-4 mr-2" />
                Create Question Paper
              </>
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};

export default PaperForm;
