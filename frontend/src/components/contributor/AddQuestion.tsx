import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { Card, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Badge } from '../ui/badge';
import { 
  Plus, 
  Upload, 
  Mic, 
  CheckCircle, 
  AlertTriangle, 
  FileText,
  X,
  Save
} from 'lucide-react';
import { QuestionType } from '../../types';
import { apiService, aiService } from '../../services/apiService';

interface QuestionForm {
  title: string;
  content: string;
  type: QuestionType;
  subject: string;
  module: string;
  topic: string;
  difficulty: 'easy' | 'medium' | 'hard';
  marks: number;
  options?: string[];
  correctOption?: number;
  answer?: string;
  files: File[];
}

const AddQuestion: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [formData, setFormData] = useState<QuestionForm>({
    title: '',
    content: '',
    type: QuestionType.MCQ,
    subject: '',
    module: '',
    topic: '',
    difficulty: 'medium',
    marks: 1,
    options: ['', '', '', ''],
    correctOption: 0,
    answer: '',
    files: []
  });

  const [isLoading, setIsLoading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [aiSuggestions, setAiSuggestions] = useState<any>(null);
  const [showAiReview, setShowAiReview] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Mock syllabus data - in real app, this would come from backend
  const syllabus = {
    subjects: [
      {
        name: 'Artificial Intelligence & Machine Learning',
        modules: [
          {
            name: 'Module 1: Introduction to AI',
            topics: ['What is AI', 'AI History', 'AI Applications', 'AI Ethics']
          },
          {
            name: 'Module 2: Machine Learning Basics',
            topics: ['Supervised Learning', 'Unsupervised Learning', 'Reinforcement Learning']
          },
          {
            name: 'Module 3: Neural Networks',
            topics: ['Perceptron', 'Backpropagation', 'Deep Learning']
          }
        ]
      }
    ]
  };

  const handleInputChange = (field: keyof QuestionForm, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleOptionChange = (index: number, value: string) => {
    const newOptions = [...(formData.options || [])];
    newOptions[index] = value;
    setFormData(prev => ({ ...prev, options: newOptions }));
  };

  const addOption = () => {
    setFormData(prev => ({
      ...prev,
      options: [...(prev.options || []), '']
    }));
  };

  const removeOption = (index: number) => {
    const newOptions = formData.options?.filter((_, i) => i !== index) || [];
    setFormData(prev => ({ ...prev, options: newOptions }));
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    setFormData(prev => ({ ...prev, files: [...prev.files, ...files] }));
  };

  const removeFile = (index: number) => {
    setFormData(prev => ({
      ...prev,
      files: prev.files.filter((_, i) => i !== index)
    }));
  };

  const startRecording = () => {
    setIsRecording(true);
    // In real app, implement voice recording logic
    setTimeout(() => {
      setIsRecording(false);
      // Mock transcribed text
      setFormData(prev => ({
        ...prev,
        content: 'This is a mock transcribed question from voice input.',
        title: 'Voice Question'
      }));
    }, 3000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.walletAddress) {
      setError('Please connect your wallet first');
      return;
    }

    try {
      setIsLoading(true);
      setError(null);

      // First, run AI/NLP check
      const aiCheck = await aiService.checkQuestionQuality(
        formData.content,
        formData.subject,
        formData.topic
      );

      // Check if AI found any issues (adjust based on actual response structure)
      if (aiCheck && (aiCheck.hasIssues || aiCheck.issues || aiCheck.suggestions)) {
        setAiSuggestions(aiCheck);
        setShowAiReview(true);
        return;
      }

      // If no AI issues, submit directly
      await submitQuestion();

    } catch (error) {
      setError(error instanceof Error ? error.message : 'Failed to submit question');
    } finally {
      setIsLoading(false);
    }
  };

  const submitQuestion = async () => {
    try {
      // Upload files to IPFS first
      const fileHashes = await Promise.all(
        formData.files.map(file => apiService.uploadFile(file, 'question'))
      );

      // Submit question to blockchain
      const questionData = {
        ...formData,
        fileHashes,
        contributorAddress: user?.walletAddress,
        timestamp: Date.now()
      };

      const result = await apiService.submitQuestion(questionData);
      
      // Check if the result indicates success (assuming it returns an object with id or similar)
      if (result && ((result as any).id || (result as any).questionId || (result as any).status === 'success')) {
        navigate('/contributor');
      } else {
        throw new Error('Failed to submit question');
      }

    } catch (error) {
      throw new Error(error instanceof Error ? error.message : 'Failed to submit question');
    }
  };

  const acceptAiChanges = () => {
    if (aiSuggestions) {
      setFormData(prev => ({
        ...prev,
        content: aiSuggestions.suggestedContent || aiSuggestions.content || prev.content,
        title: aiSuggestions.suggestedTitle || aiSuggestions.title || prev.title
      }));
      setShowAiReview(false);
      setAiSuggestions(null);
    }
  };

  const rejectAiChanges = () => {
    setShowAiReview(false);
    setAiSuggestions(null);
    submitQuestion();
  };

  return (
    <div className="min-h-screen bg-gray-900 p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Submit New Question</h1>
          <p className="text-gray-400">Create and submit questions for review with AI assistance</p>
        </div>

        {/* AI Review Modal */}
        {showAiReview && aiSuggestions && (
          <Card className="mb-6 bg-yellow-900/20 border-yellow-600">
            <CardHeader>
              <CardTitle className="text-yellow-400 flex items-center gap-2">
                <AlertTriangle className="w-5 h-5" />
                AI Suggestions Available
              </CardTitle>
              <CardDescription className="text-yellow-300">
                AI has detected some issues and suggests improvements
              </CardDescription>
            </CardHeader>
            <div className="p-6 space-y-4">
                             <div>
                 <Label className="text-yellow-300">Original Title</Label>
                 <p className="text-white">{formData.title}</p>
                 <Label className="text-yellow-300 mt-2">Suggested Title</Label>
                 <p className="text-white">{aiSuggestions.suggestedTitle || aiSuggestions.title || 'No suggestion'}</p>
               </div>
               <div>
                 <Label className="text-yellow-300">Original Content</Label>
                 <p className="text-white">{formData.content}</p>
                 <Label className="text-yellow-300 mt-2">Suggested Content</Label>
                 <p className="text-white">{aiSuggestions.suggestedContent || aiSuggestions.content || 'No suggestion'}</p>
               </div>
              <div className="flex gap-4">
                <Button onClick={acceptAiChanges} className="bg-green-600 hover:bg-green-700">
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Accept AI Changes
                </Button>
                <Button onClick={rejectAiChanges} variant="outline" className="border-red-400 text-red-400 hover:bg-red-400 hover:text-white">
                  <X className="w-4 h-4 mr-2" />
                  Reject & Submit As-Is
                </Button>
              </div>
            </div>
          </Card>
        )}

        {/* Question Form */}
        <Card className="bg-gray-800 border-gray-700">
          <CardHeader>
            <CardTitle className="text-white">Question Details</CardTitle>
            <CardDescription className="text-gray-400">
              Fill in the question information and upload any supporting files
            </CardDescription>
          </CardHeader>
          
          <form onSubmit={handleSubmit} className="p-6 space-y-6">
            {/* Basic Information */}
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="title" className="text-white">Question Title</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => handleInputChange('title', e.target.value)}
                  required
                  className="bg-gray-700 border-gray-600 text-white"
                  placeholder="Enter question title"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="type" className="text-white">Question Type</Label>
                <Select value={formData.type} onValueChange={(value) => handleInputChange('type', value)}>
                  <SelectTrigger className="bg-gray-700 border-gray-600">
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
            </div>

            {/* Question Content */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="content" className="text-white">Question Content</Label>
                <Button
                  type="button"
                  onClick={startRecording}
                  disabled={isRecording}
                  variant="outline"
                  size="sm"
                  className="border-blue-400 text-blue-400 hover:bg-blue-400 hover:text-white"
                >
                  <Mic className="w-4 h-4 mr-2" />
                  {isRecording ? 'Recording...' : 'Voice Input'}
                </Button>
              </div>
              <Textarea
                id="content"
                value={formData.content}
                onChange={(e) => handleInputChange('content', e.target.value)}
                required
                rows={4}
                className="bg-gray-700 border-gray-600 text-white"
                placeholder="Enter your question content..."
              />
            </div>

            {/* Syllabus Selection */}
            <div className="grid md:grid-cols-3 gap-6">
              <div className="space-y-2">
                <Label htmlFor="subject" className="text-white">Subject</Label>
                <Select value={formData.subject} onValueChange={(value) => handleInputChange('subject', value)}>
                  <SelectTrigger className="bg-gray-700 border-gray-600">
                    <SelectValue placeholder="Select subject" />
                  </SelectTrigger>
                  <SelectContent className="bg-gray-700 border-gray-600">
                    {syllabus.subjects.map(subject => (
                      <SelectItem key={subject.name} value={subject.name}>
                        {subject.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="module" className="text-white">Module</Label>
                <Select 
                  value={formData.module} 
                  onValueChange={(value) => handleInputChange('module', value)}
                  disabled={!formData.subject}
                >
                  <SelectTrigger className="bg-gray-700 border-gray-600">
                    <SelectValue placeholder="Select module" />
                  </SelectTrigger>
                  <SelectContent className="bg-gray-700 border-gray-600">
                    {formData.subject && syllabus.subjects
                      .find(s => s.name === formData.subject)
                      ?.modules.map(module => (
                        <SelectItem key={module.name} value={module.name}>
                          {module.name}
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="topic" className="text-white">Topic</Label>
                <Select 
                  value={formData.topic} 
                  onValueChange={(value) => handleInputChange('topic', value)}
                  disabled={!formData.module}
                >
                  <SelectTrigger className="bg-gray-700 border-gray-600">
                    <SelectValue placeholder="Select topic" />
                  </SelectTrigger>
                  <SelectContent className="bg-gray-700 border-gray-600">
                    {formData.module && syllabus.subjects
                      .find(s => s.name === formData.subject)
                      ?.modules.find(m => m.name === formData.module)
                      ?.topics.map(topic => (
                        <SelectItem key={topic} value={topic}>
                          {topic}
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* MCQ Options */}
            {formData.type === QuestionType.MCQ && (
              <div className="space-y-4">
                <Label className="text-white">Multiple Choice Options</Label>
                <div className="space-y-3">
                  {formData.options?.map((option, index) => (
                    <div key={index} className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="correctOption"
                        value={index}
                        checked={formData.correctOption === index}
                        onChange={(e) => handleInputChange('correctOption', parseInt(e.target.value))}
                        className="text-blue-500"
                      />
                      <Input
                        value={option}
                        onChange={(e) => handleOptionChange(index, e.target.value)}
                        placeholder={`Option ${index + 1}`}
                        className="bg-gray-700 border-gray-600 text-white flex-1"
                      />
                      {formData.options && formData.options.length > 2 && (
                        <Button
                          type="button"
                          onClick={() => removeOption(index)}
                          variant="outline"
                          size="sm"
                          className="border-red-400 text-red-400 hover:bg-red-400 hover:text-white"
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                  ))}
                  <Button
                    type="button"
                    onClick={addOption}
                    variant="outline"
                    size="sm"
                    className="border-blue-400 text-blue-400 hover:bg-blue-400 hover:text-white"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Add Option
                  </Button>
                </div>
              </div>
            )}

            {/* Answer */}
            {formData.type !== QuestionType.MCQ && (
              <div className="space-y-2">
                <Label htmlFor="answer" className="text-white">Answer</Label>
                <Textarea
                  id="answer"
                  value={formData.answer}
                  onChange={(e) => handleInputChange('answer', e.target.value)}
                  rows={3}
                  className="bg-gray-700 border-gray-600 text-white"
                  placeholder="Enter the answer..."
                />
              </div>
            )}

            {/* Difficulty and Marks */}
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="difficulty" className="text-white">Difficulty Level</Label>
                <Select value={formData.difficulty} onValueChange={(value) => handleInputChange('difficulty', value)}>
                  <SelectTrigger className="bg-gray-700 border-gray-600">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-gray-700 border-gray-600">
                    <SelectItem value="easy">Easy</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="hard">Hard</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="marks" className="text-white">Marks</Label>
                <Input
                  id="marks"
                  type="number"
                  min="1"
                  value={formData.marks}
                  onChange={(e) => handleInputChange('marks', parseInt(e.target.value))}
                  required
                  className="bg-gray-700 border-gray-600 text-white"
                />
              </div>
            </div>

            {/* File Upload */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label className="text-white">Supporting Files</Label>
                <Button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  variant="outline"
                  size="sm"
                  className="border-green-400 text-green-400 hover:bg-green-400 hover:text-white"
                >
                  <Upload className="w-4 h-4 mr-2" />
                  Upload Files
                </Button>
              </div>
              
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                onChange={handleFileUpload}
                className="hidden"
              />

              {formData.files.length > 0 && (
                <div className="space-y-2">
                  {formData.files.map((file, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-gray-700 rounded">
                      <div className="flex items-center gap-3">
                        <FileText className="w-4 h-4 text-blue-400" />
                        <span className="text-white">{file.name}</span>
                        <Badge variant="secondary" className="text-xs">
                          {(file.size / 1024 / 1024).toFixed(2)} MB
                        </Badge>
                      </div>
                      <Button
                        type="button"
                        onClick={() => removeFile(index)}
                        variant="outline"
                        size="sm"
                        className="border-red-400 text-red-400 hover:bg-red-400 hover:text-white"
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Error Display */}
            {error && (
              <div className="text-red-400 text-sm text-center bg-red-900/20 p-3 rounded">
                {error}
              </div>
            )}

            {/* Submit Button */}
            <div className="flex gap-4">
              <Button
                type="submit"
                disabled={isLoading}
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
              >
                {isLoading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Submitting...
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4 mr-2" />
                    Submit Question
                  </>
                )}
              </Button>
              
              <Button
                type="button"
                onClick={() => navigate('/contributor')}
                variant="outline"
                className="border-gray-400 text-gray-400 hover:bg-gray-400 hover:text-white"
              >
                Cancel
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
};

export default AddQuestion;
