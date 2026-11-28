export type WorkflowStep = 1 | 2 | 3 | 4;

export type AppView = 'workspace' | 'profile';

export type ReasoningTier = 'Beginner' | 'Analytical' | 'Abstract Mastery';

export type DiagnosticDimension =
  | 'Logic'
  | 'Pattern Recognition'
  | 'Depth';

export type FlashcardIconType =
  | 'algorithm'
  | 'architecture'
  | 'interview'
  | 'code'
  | 'resume';

export type AvatarMood = 'idle' | 'thinking' | 'celebrating' | 'interview';

export interface DiagnosticQuestion {
  id: string;
  dimension: DiagnosticDimension;
  difficultyWeight: number; // 1 to 10
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface QuestionOutcome {
  questionId: string;
  isCorrect: boolean;
  selectedIndex: number;
  correctIndex: number;
  explanation: string;
}

export interface QuizAnalysisResult {
  correctCount: number;
  totalQuestions: number;
  logicScore: number; // 0 to 100
  patternRecognitionScore: number; // 0 to 100
  depthScore: number; // 0 to 100
  reasoningLevel: number; // 1 to 10
  reasoningTier: ReasoningTier;
  summaryInsight: string;
  recommendedFocus: string;
  questionOutcomes: QuestionOutcome[];
}

export interface VisualDiagramNode {
  label: string;
  value: string;
  role?: string;
}

export interface VisualConceptCard {
  title: string;
  nodes: VisualDiagramNode[];
  caption: string;
}

export interface LessonCodeBlock {
  language: string;
  title: string;
  code: string;
}

export interface InlineKnowledgeQuiz {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  selectedIndex?: number;
}

export interface ChatCodeSnippet {
  language: string;
  code: string;
}

export interface ResumeAttachment {
  name: string;
  mimeType: string;
  textContent?: string;
  dataBase64?: string;
}

export interface ChatStreamItem {
  id: string;
  role: 'user' | 'mentor';
  createdAt: string;
  text: string;
  codeSnippet?: ChatCodeSnippet;
  resumeName?: string;
  headline?: string;
  subheading?: string;
  iconType?: FlashcardIconType;
  visualConceptCard?: VisualConceptCard;
  codeExample?: LessonCodeBlock;
  knowledgeQuiz?: InlineKnowledgeQuiz;
  followUpPills?: string[];
  isInterviewPrompt?: boolean;
}

export interface TeachingStep {
  stepNumber: number;
  lessonHeadline: string;
  subheading: string;
  explanation: string;
  visualConceptCard: VisualConceptCard;
  codeExample?: LessonCodeBlock;
  checkInQuestion: string;
  userAnswer?: string;
  mentorFeedback?: string;
}

export interface LearningSession {
  id: string;
  topic: string;
  createdAt: string;
  updatedAt: string;
  activeStep: WorkflowStep;
  maxReachedStep: WorkflowStep;
  readinessScore: number; // 0 to 100
  mockInterviewMode: boolean;
  questions: DiagnosticQuestion[];
  selectedAnswers: Record<string, number>;
  analysis: QuizAnalysisResult | null;
  lessonSteps: TeachingStep[];
  activeLessonIndex: number;
  chatMessages: ChatStreamItem[];
  reasoningLevel: number;
  reasoningTier: ReasoningTier;
}

export const QUICK_PICK_TOPICS = [
  'Sliding Window & Two Pointers',
  'System Design: Rate Limiting',
  'Python',
  'C++ Pointers & Memory',
  'SQL Joins & Indexing',
  'Behavioral STAR Interviews',
];
