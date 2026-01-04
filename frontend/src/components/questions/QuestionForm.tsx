import React, { useState } from 'react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Textarea } from '../ui/textarea';
import { Alert, AlertDescription } from '../ui/alert';
import { Loader2, FileText } from 'lucide-react';
import { QuestionType, DifficultyLevel } from '../../types';

interface QuestionFormProps {
  onSubmit: (questionData: any) => Promise<void>;
}

const QuestionForm: React.FC<QuestionFormProps> = ({ onSubmit }) => {
  const [formData, setFormData] = useState({
    content: '',
    type: QuestionType.MCQ,
    difficulty: DifficultyLevel.MEDIUM,
    marks: 1,
    subject: '',
    module: '',
    topic: '',
    options: ['', '', '', ''],
    correctAnswer: 0,
    explanation: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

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

  const handleOptionChange = (index: number, value: string) => {
    const newOptions = [...formData.options];
    newOptions[index] = value;
    setFormData({
      ...formData,
      options: newOptions
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError('');
    setSuccess('');

    try {
      await onSubmit(formData);
      setSuccess('Question submitted successfully!');
      setFormData({
        content: '',
        type: QuestionType.MCQ,
        difficulty: DifficultyLevel.MEDIUM,
        marks: 1,
        subject: '',
        module: '',
        topic: '',
        options: ['', '', '', ''],
        correctAnswer: 0,
        explanation: ''
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit question');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card className="bg-gray-800 border-gray-700">
      <CardHeader>
        <CardTitle className="text-white">Submit New Question</CardTitle>
        <CardDescription className="text-gray-400">
          Create a new question for the question bank
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Question Content */}
          <div className="space-y-2">
            <Label htmlFor="content" className="text-white">Question Content</Label>
            <Textarea
              id="content"
              name="content"
              value={formData.content}
              onChange={handleInputChange}
              required
              className="bg-gray-700 border-gray-600 text-white placeholder-gray-400 min-h-[100px]"
              placeholder="Enter your question here..."
            />
          </div>

          {/* Question Type and Difficulty */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="type" className="text-white">Question Type</Label>
              <Select value={formData.type} onValueChange={(value) => handleSelectChange('type', value)}>
                <SelectTrigger className="bg-gray-700 border-gray-600 text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-gray-700 border-gray-600">
                  <SelectItem value={QuestionType.MCQ}>Multiple Choice</SelectItem>
                  <SelectItem value={QuestionType.SHORT_ANSWER}>Short Answer</SelectItem>
                  <SelectItem value={QuestionType.LONG_ANSWER}>Long Answer</SelectItem>
                  <SelectItem value={QuestionType.FILL_BLANKS}>Fill in the Blanks</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="difficulty" className="text-white">Difficulty Level</Label>
              <Select value={formData.difficulty} onValueChange={(value) => handleSelectChange('difficulty', value)}>
                <SelectTrigger className="bg-gray-700 border-gray-600 text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-gray-700 border-gray-600">
                  <SelectItem value={DifficultyLevel.EASY}>Easy</SelectItem>
                  <SelectItem value={DifficultyLevel.MEDIUM}>Medium</SelectItem>
                  <SelectItem value={DifficultyLevel.HARD}>Hard</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Marks and Subject */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="marks" className="text-white">Marks</Label>
              <Input
                id="marks"
                name="marks"
                type="number"
                min="1"
                value={formData.marks}
                onChange={handleInputChange}
                required
                className="bg-gray-700 border-gray-600 text-white placeholder-gray-400"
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

          {/* Module and Topic */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="module" className="text-white">Module</Label>
              <Input
                id="module"
                name="module"
                value={formData.module}
                onChange={handleInputChange}
                required
                className="bg-gray-700 border-gray-600 text-white placeholder-gray-400"
                placeholder="e.g., Calculus"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="topic" className="text-white">Topic</Label>
              <Input
                id="topic"
                name="topic"
                value={formData.topic}
                onChange={handleInputChange}
                required
                className="bg-gray-700 border-gray-600 text-white placeholder-gray-400"
                placeholder="e.g., Derivatives"
              />
            </div>
          </div>

          {/* MCQ Options (only show for MCQ type) */}
          {formData.type === QuestionType.MCQ && (
            <div className="space-y-4">
              <Label className="text-white">Answer Options</Label>
              {formData.options.map((option, index) => (
                <div key={index} className="flex items-center space-x-3">
                  <input
                    type="radio"
                    name="correctAnswer"
                    value={index}
                    checked={formData.correctAnswer === index}
                    onChange={(e) => setFormData({ ...formData, correctAnswer: parseInt(e.target.value) })}
                    className="text-blue-600"
                  />
                  <Input
                    value={option}
                    onChange={(e) => handleOptionChange(index, e.target.value)}
                    placeholder={`Option ${index + 1}`}
                    required
                    className="bg-gray-700 border-gray-600 text-white placeholder-gray-400"
                  />
                </div>
              ))}
            </div>
          )}

          {/* Explanation */}
          <div className="space-y-2">
            <Label htmlFor="explanation" className="text-white">Explanation (Optional)</Label>
            <Textarea
              id="explanation"
              name="explanation"
              value={formData.explanation}
              onChange={handleInputChange}
              className="bg-gray-700 border-gray-600 text-white placeholder-gray-400"
              placeholder="Provide an explanation for the answer..."
            />
          </div>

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
            disabled={isSubmitting}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
                Submitting...
              </>
            ) : (
              <>
                <FileText className="w-4 h-4 mr-2" />
                Submit Question
              </>
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};

export default QuestionForm;
