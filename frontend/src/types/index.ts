export enum UserRole {
  CONTRIBUTOR = 'contributor',
  ADMIN = 'admin',
  COLLEGE_REP = 'college_rep'
}

export enum QuestionType {
  MCQ = 'mcq',
  SHORT_ANSWER = 'short_answer',
  LONG_ANSWER = 'long_answer',
  FILL_BLANKS = 'fill_blanks',
  FILE_UPLOAD = 'file_upload',
  AUDIO_DICTATION = 'audio_dictation'
}

export enum QuestionStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
  REJECTED = 'rejected'
}

export enum DifficultyLevel {
  EASY = 'easy',
  MEDIUM = 'medium',
  HARD = 'hard'
}

export interface User {
  id: string;
  walletAddress: string;
  address?: string; // Alias for walletAddress for convenience
  role: UserRole;
  name: string;
  email: string;
  college?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface Subject {
  id: string;
  name: string;
  code: string;
  description?: string;
  modules: Module[];
  createdAt: Date;
  updatedAt: Date;
}

export interface Module {
  id: string;
  name: string;
  description?: string;
  topics: Topic[];
  subjectId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Topic {
  id: string;
  name: string;
  description?: string;
  moduleId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Question {
  id: string;
  content: string;
  type: QuestionType;
  difficulty: DifficultyLevel;
  marks: number;
  subjectId: string;
  moduleId: string;
  topicId: string;
  contributorId: string;
  status: QuestionStatus;
  aiSuggestions?: string[];
  aiCorrections?: string[];
  ipfsHash: string;
  blockchainTxHash: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface QuestionPaper {
  id: string;
  title: string;
  subjectId: string;
  totalMarks: number;
  duration: number; // in minutes
  questions: Question[];
  answerKey: AnswerKey;
  releaseDate: Date;
  isReleased: boolean;
  assignedColleges: string[];
  ipfsHash: string;
  blockchainTxHash: string;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface AnswerKey {
  id: string;
  questionPaperId: string;
  answers: Answer[];
  ipfsHash: string;
  blockchainTxHash: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Answer {
  id: string;
  questionId: string;
  content: string;
  explanation?: string;
  marks: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface DiscussionMessage {
  id: string;
  content: string;
  senderId: string;
  senderRole: UserRole;
  ipfsHash: string;
  blockchainTxHash: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ErrorReport {
  id: string;
  questionPaperId: string;
  questionId?: string;
  reportedBy: string;
  description: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  status: 'pending' | 'investigating' | 'resolved' | 'closed';
  adminNotes?: string;
  resolution?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Analytics {
  totalQuestions: number;
  approvedQuestions: number;
  rejectedQuestions: number;
  pendingQuestions: number;
  difficultyDistribution: {
    easy: number;
    medium: number;
    hard: number;
  };
  subjectCoverage: {
    subjectId: string;
    subjectName: string;
    questionCount: number;
    coveragePercentage: number;
  }[];
  monthlySubmissions: {
    month: string;
    count: number;
  }[];
}

export interface AuthState {
  isAuthenticated: boolean;
  user: User | null;
  walletAddress: string | null;
  role: UserRole | null;
  loading: boolean;
  isConnecting: boolean;
  error: string | null;
}

export interface AppState {
  auth: AuthState;
  questions: Question[];
  questionPapers: QuestionPaper[];
  subjects: Subject[];
  discussions: DiscussionMessage[];
  errorReports: ErrorReport[];
  analytics: Analytics | null;
  loading: boolean;
  error: string | null;
}
