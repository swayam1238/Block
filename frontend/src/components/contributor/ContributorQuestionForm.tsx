import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Badge } from '../ui/badge';
import { 
  FileText, 
  Plus, 
  Save, 
  Eye, 
  Send,
  AlertCircle,
  CheckCircle,
  Clock
} from 'lucide-react';

interface QuestionFormData {
  title: string;
  subject: string;
  difficulty: 'easy' | 'medium' | 'hard';
  questionType: 'multiple_choice' | 'short_answer' | 'essay' | 'problem_solving';
  content: string;
  solution?: string;
  tags: string[];
  syllabusTopics: string[];
  estimatedTime: number;
  marks: number;
}

const ContributorQuestionForm: React.FC = () => {
  const [formData, setFormData] = useState<QuestionFormData>({
    title: '',
    subject: '',
    difficulty: 'medium',
    questionType: 'problem_solving',
    content: '',
    solution: '',
    tags: [],
    syllabusTopics: [],
    estimatedTime: 15,
    marks: 5
  });

  const [currentTag, setCurrentTag] = useState('');
  const [currentTopic, setCurrentTopic] = useState('');
  const [isPreview, setIsPreview] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const subjects = ['Mathematics', 'Physics', 'Chemistry', 'Computer Science', 'English', 'Biology', 'History', 'Economics'];
  const difficulties = ['easy', 'medium', 'hard'];
  const questionTypes = ['multiple_choice', 'short_answer', 'essay', 'problem_solving'];
  const timeOptions = [5, 10, 15, 20, 30, 45, 60];
  const markOptions = [1, 2, 3, 5, 10, 15, 20];

  const handleAddTag = () => {
    if (currentTag.trim() && !formData.tags.includes(currentTag.trim())) {
      setFormData({
        ...formData,
        tags: [...formData.tags, currentTag.trim()]
      });
      setCurrentTag('');
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setFormData({
      ...formData,
      tags: formData.tags.filter(tag => tag !== tagToRemove)
    });
  };

  const handleAddTopic = () => {
    if (currentTopic.trim() && !formData.syllabusTopics.includes(currentTopic.trim())) {
      setFormData({
        ...formData,
        syllabusTopics: [...formData.syllabusTopics, currentTopic.trim()]
      });
      setCurrentTopic('');
    }
  };

  const handleRemoveTopic = (topicToRemove: string) => {
    setFormData({
      ...formData,
      syllabusTopics: formData.syllabusTopics.filter(topic => topic !== topicToRemove)
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
                  // Implement question submission to backend/blockchain (placeholder implementation)
            // In production, this would call a smart contract function to submit the question
            console.log('Submitting question:', formData);
            await new Promise(resolve => setTimeout(resolve, 2000)); // Simulate API call
            console.log('Question submitted successfully');
      
      // Reset form
      setFormData({
        title: '',
        subject: '',
        difficulty: 'medium',
        questionType: 'problem_solving',
        content: '',
        solution: '',
        tags: [],
        syllabusTopics: [],
        estimatedTime: 15,
        marks: 5
      });
      
      alert('Question submitted successfully! It will be reviewed by our admin team.');
    } catch (error) {
      console.error('Error submitting question:', error);
      alert('Error submitting question. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

            const handleSaveDraft = () => {
            // Implement draft saving (placeholder implementation)
            // In production, this would save to local storage or backend
            console.log('Saving draft:', formData);
            localStorage.setItem('questionDraft', JSON.stringify(formData));
            alert('Draft saved successfully!');
          };

  const getQuestionTypeLabel = (type: string) => {
    switch (type) {
      case 'multiple_choice': return 'Multiple Choice';
      case 'short_answer': return 'Short Answer';
      case 'essay': return 'Essay';
      case 'problem_solving': return 'Problem Solving';
      default: return type;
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

  if (isPreview) {
    return (
      <div className="p-6 bg-gray-900 min-h-screen">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Question Preview</h1>
          <p className="text-gray-400">Review your question before submission</p>
        </div>

        <Card className="bg-gray-800 border-gray-700 mb-6">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-white">{formData.title}</CardTitle>
                <CardDescription className="text-gray-400">
                  {formData.subject} • {getQuestionTypeLabel(formData.questionType)}
                </CardDescription>
              </div>
              <div className="flex items-center space-x-2">
                <Badge variant="outline" className={`${getDifficultyColor(formData.difficulty)} border-current`}>
                  {formData.difficulty.charAt(0).toUpperCase() + formData.difficulty.slice(1)}
                </Badge>
                <Badge variant="outline">{formData.marks} marks</Badge>
                <Badge variant="outline">{formData.estimatedTime} min</Badge>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <h3 className="text-lg font-medium text-white mb-2">Question Content</h3>
              <div className="p-4 bg-gray-700 rounded-lg">
                <p className="text-white whitespace-pre-wrap">{formData.content}</p>
              </div>
            </div>

            {formData.solution && (
              <div>
                <h3 className="text-lg font-medium text-white mb-2">Solution</h3>
                <div className="p-4 bg-gray-700 rounded-lg">
                  <p className="text-white whitespace-pre-wrap">{formData.solution}</p>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="text-lg font-medium text-white mb-2">Tags</h3>
                <div className="flex flex-wrap gap-2">
                  {formData.tags.map((tag, index) => (
                    <Badge key={index} variant="secondary">{tag}</Badge>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-lg font-medium text-white mb-2">Syllabus Topics</h3>
                <div className="flex flex-wrap gap-2">
                  {formData.syllabusTopics.map((topic, index) => (
                    <Badge key={index} variant="outline">{topic}</Badge>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex space-x-3 pt-4 border-t border-gray-700">
              <Button
                variant="outline"
                onClick={() => setIsPreview(false)}
                className="flex-1"
              >
                <Eye className="h-4 w-4 mr-2" />
                Back to Edit
              </Button>
              <Button
                onClick={handleSubmit}
                disabled={isSubmitting}
                className="flex-1 bg-blue-600 hover:bg-blue-700"
              >
                {isSubmitting ? (
                  <>
                    <Clock className="h-4 w-4 mr-2 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4 mr-2" />
                    Submit Question
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-6 bg-gray-900 min-h-screen">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">Submit New Question</h1>
        <p className="text-gray-400">Create and submit a new question for review</p>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Form */}
          <div className="lg:col-span-2 space-y-6">
            {/* Basic Information */}
            <Card className="bg-gray-800 border-gray-700">
              <CardHeader>
                <CardTitle className="text-white">Basic Information</CardTitle>
                <CardDescription className="text-gray-400">Question title and classification</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="title" className="text-gray-400">Question Title *</Label>
                  <Input
                    id="title"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="Enter a clear, descriptive title"
                    className="mt-1 bg-gray-700 border-gray-600 text-white"
                    required
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="subject" className="text-gray-400">Subject *</Label>
                    <Select value={formData.subject} onValueChange={(value) => setFormData({ ...formData, subject: value })}>
                      <SelectTrigger className="mt-1 bg-gray-700 border-gray-600 text-white">
                        <SelectValue placeholder="Select subject" />
                      </SelectTrigger>
                      <SelectContent className="bg-gray-700 border-gray-600">
                        {subjects.map(subject => (
                          <SelectItem key={subject} value={subject} className="text-white">
                            {subject}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="difficulty" className="text-gray-400">Difficulty *</Label>
                    <Select value={formData.difficulty} onValueChange={(value: any) => setFormData({ ...formData, difficulty: value })}>
                      <SelectTrigger className="mt-1 bg-gray-700 border-gray-600 text-white">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-gray-700 border-gray-600">
                        {difficulties.map(difficulty => (
                          <SelectItem key={difficulty} value={difficulty} className="text-white">
                            {difficulty.charAt(0).toUpperCase() + difficulty.slice(1)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="questionType" className="text-gray-400">Question Type *</Label>
                    <Select value={formData.questionType} onValueChange={(value: any) => setFormData({ ...formData, questionType: value })}>
                      <SelectTrigger className="mt-1 bg-gray-700 border-gray-600 text-white">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-gray-700 border-gray-600">
                        {questionTypes.map(type => (
                          <SelectItem key={type} value={type} className="text-white">
                            {getQuestionTypeLabel(type)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="estimatedTime" className="text-gray-400">Estimated Time (minutes)</Label>
                    <Select value={formData.estimatedTime.toString()} onValueChange={(value) => setFormData({ ...formData, estimatedTime: parseInt(value) })}>
                      <SelectTrigger className="mt-1 bg-gray-700 border-gray-600 text-white">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-gray-700 border-gray-600">
                        {timeOptions.map(time => (
                          <SelectItem key={time} value={time.toString()} className="text-white">
                            {time} minutes
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="marks" className="text-gray-400">Marks</Label>
                    <Select value={formData.marks.toString()} onValueChange={(value) => setFormData({ ...formData, marks: parseInt(value) })}>
                      <SelectTrigger className="mt-1 bg-gray-700 border-gray-600 text-white">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-gray-700 border-gray-600">
                        {markOptions.map(mark => (
                          <SelectItem key={mark} value={mark.toString()} className="text-white">
                            {mark} marks
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Question Content */}
            <Card className="bg-gray-800 border-gray-700">
              <CardHeader>
                <CardTitle className="text-white">Question Content</CardTitle>
                <CardDescription className="text-gray-400">The main question text and any supporting materials</CardDescription>
              </CardHeader>
              <CardContent>
                <div>
                  <Label htmlFor="content" className="text-gray-400">Question Text *</Label>
                  <Textarea
                    id="content"
                    value={formData.content}
                    onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                    placeholder="Enter your question here. Be clear and specific..."
                    className="mt-1 bg-gray-700 border-gray-600 text-white min-h-[200px]"
                    required
                  />
                </div>
              </CardContent>
            </Card>

            {/* Solution */}
            <Card className="bg-gray-800 border-gray-700">
              <CardHeader>
                <CardTitle className="text-white">Solution (Optional)</CardTitle>
                <CardDescription className="text-gray-400">Provide a detailed solution or answer key</CardDescription>
              </CardHeader>
              <CardContent>
                <div>
                  <Label htmlFor="solution" className="text-gray-400">Solution</Label>
                  <Textarea
                    id="solution"
                    value={formData.solution}
                    onChange={(e) => setFormData({ ...formData, solution: e.target.value })}
                    placeholder="Enter the solution or answer key..."
                    className="mt-1 bg-gray-700 border-gray-600 text-white min-h-[150px]"
                  />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Tags */}
            <Card className="bg-gray-800 border-gray-700">
              <CardHeader>
                <CardTitle className="text-white">Tags</CardTitle>
                <CardDescription className="text-gray-400">Add relevant tags for better categorization</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex space-x-2">
                  <Input
                    value={currentTag}
                    onChange={(e) => setCurrentTag(e.target.value)}
                    placeholder="Add a tag"
                    className="flex-1 bg-gray-700 border-gray-600 text-white"
                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddTag())}
                  />
                  <Button type="button" onClick={handleAddTag} size="sm">
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {formData.tags.map((tag, index) => (
                    <Badge key={index} variant="secondary" className="cursor-pointer hover:bg-red-600" onClick={() => handleRemoveTag(tag)}>
                      {tag} ×
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Syllabus Topics */}
            <Card className="bg-gray-800 border-gray-700">
              <CardHeader>
                <CardTitle className="text-white">Syllabus Topics</CardTitle>
                <CardDescription className="text-gray-400">Link to specific curriculum topics</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex space-x-2">
                  <Input
                    value={currentTopic}
                    onChange={(e) => setCurrentTopic(e.target.value)}
                    placeholder="Add a topic"
                    className="flex-1 bg-gray-700 border-gray-600 text-white"
                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddTopic())}
                  />
                  <Button type="button" onClick={handleAddTopic} size="sm">
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {formData.syllabusTopics.map((topic, index) => (
                    <Badge key={index} variant="outline" className="cursor-pointer hover:bg-red-600 hover:text-white" onClick={() => handleRemoveTopic(topic)}>
                      {topic} ×
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Actions */}
            <Card className="bg-gray-800 border-gray-700">
              <CardHeader>
                <CardTitle className="text-white">Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleSaveDraft}
                  className="w-full"
                >
                  <Save className="h-4 w-4 mr-2" />
                  Save Draft
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsPreview(true)}
                  className="w-full"
                >
                  <Eye className="h-4 w-4 mr-2" />
                  Preview
                </Button>
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-blue-600 hover:bg-blue-700"
                >
                  {isSubmitting ? (
                    <>
                      <Clock className="h-4 w-4 mr-2 animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4 mr-2" />
                      Submit Question
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>

            {/* Guidelines */}
            <Card className="bg-gray-800 border-gray-700">
              <CardHeader>
                <CardTitle className="text-white">Submission Guidelines</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm text-gray-400">
                <div className="flex items-start space-x-2">
                  <CheckCircle className="h-4 w-4 text-green-400 mt-0.5 flex-shrink-0" />
                  <span>Ensure questions are clear and unambiguous</span>
                </div>
                <div className="flex items-start space-x-2">
                  <CheckCircle className="h-4 w-4 text-green-400 mt-0.5 flex-shrink-0" />
                  <span>Follow the syllabus guidelines for your subject</span>
                </div>
                <div className="flex items-start space-x-2">
                  <CheckCircle className="h-4 w-4 text-green-400 mt-0.5 flex-shrink-0" />
                  <span>Provide appropriate difficulty level</span>
                </div>
                <div className="flex items-start space-x-2">
                  <CheckCircle className="h-4 w-4 text-green-400 mt-0.5 flex-shrink-0" />
                  <span>Include relevant tags and topics</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </form>
    </div>
  );
};

export default ContributorQuestionForm;
