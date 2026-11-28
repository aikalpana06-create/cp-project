import { useEffect, useState } from 'react';
import { ActiveMentorWorkspace } from './components/ActiveMentorWorkspace';
import { ChatHistorySidebar } from './components/ChatHistorySidebar';
import { Step1TopicInput } from './components/Step1TopicInput';
import { Step2DiagnosticQuiz } from './components/Step2DiagnosticQuiz';
import { Step3ScoreAndReadiness } from './components/Step3ScoreAndReadiness';
import { StepProgressBar } from './components/StepProgressBar';
import { StudentProfileView } from './components/StudentProfileView';
import { TopBar } from './components/TopBar';
import type {
  AppView,
  AvatarMood,
  ChatCodeSnippet,
  ChatStreamItem,
  DiagnosticQuestion,
  LearningSession,
  QuizAnalysisResult,
  ReasoningTier,
  ResumeAttachment,
  TeachingStep,
  WorkflowStep,
} from './types/mentor';

const STORAGE_KEY = 'cognitomentor_sessions_v2';

function createSessionId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `session-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function buildStarterSession(): LearningSession {
  const now = new Date().toISOString();
  return {
    id: 'swe-sliding-window-starter',
    topic: 'Sliding Window & Two Pointers',
    createdAt: now,
    updatedAt: now,
    activeStep: 4,
    maxReachedStep: 4,
    readinessScore: 72,
    mockInterviewMode: false,
    questions: [],
    selectedAnswers: {},
    analysis: {
      correctCount: 4,
      totalQuestions: 5,
      logicScore: 78,
      patternRecognitionScore: 74,
      depthScore: 68,
      reasoningLevel: 7,
      reasoningTier: 'Analytical',
      summaryInsight:
        'Strong pattern intuition on linear arrays with room to sharpen edge-case boundary shrinking.',
      recommendedFocus: 'Dynamic window contraction and O(n) amortized pointer invariants.',
      questionOutcomes: [],
    },
    lessonSteps: [],
    activeLessonIndex: 0,
    reasoningLevel: 7,
    reasoningTier: 'Analytical',
    chatMessages: [
      {
        id: 'starter-card-1',
        role: 'mentor',
        createdAt: now,
        headline: 'Sliding Window — O(n) Subarray Mastery',
        subheading: '1. Expand Right, Shrink Left',
        iconType: 'algorithm',
        text: 'Instead of re-scanning every subarray in O(n²), keep a running window between `left` and `right` pointers and update the state incrementally. Whenever the window breaks the problem constraint, advance `left` until the invariant holds again.',
        visualConceptCard: {
          title: 'Pointer Window State Flow',
          nodes: [
            { label: 'Expand', value: 'right += 1', role: 'Add element' },
            { label: 'Invariant', value: 'sum <= target', role: 'Check state' },
            { label: 'Shrink', value: 'left += 1', role: 'Restore O(n)' },
          ],
          caption:
            'Each element enters and leaves the window at most once, guaranteeing O(n) linear time.',
        },
        codeExample: {
          language: 'python',
          title: 'Longest Subarray <= K',
          code: `left = curr_sum = best = 0
for right, val in enumerate(nums):
    curr_sum += val
    while curr_sum > k:
        curr_sum -= nums[left]
        left += 1
    best = max(best, right - left + 1)`,
        },
        followUpPills: [
          'Test My Knowledge',
          'Walk Through Edge Cases',
          'Next Concept',
        ],
      },
    ],
  };
}

function loadSavedSessions(): LearningSession[] {
  if (typeof window === 'undefined') return [buildStarterSession()];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [buildStarterSession()];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
    return [buildStarterSession()];
  } catch {
    return [buildStarterSession()];
  }
}

export default function App() {
  const [sessions, setSessions] = useState<LearningSession[]>(() => loadSavedSessions());
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(() => {
    const initial = loadSavedSessions();
    return initial[0]?.id ?? null;
  });
  const [activeView, setActiveView] = useState<AppView>('workspace');
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );

  const initialActive = sessions.find((s) => s.id === currentSessionId) ?? sessions[0];

  const [activeStep, setActiveStep] = useState<WorkflowStep>(
    initialActive?.activeStep ?? 4
  );
  const [maxReachedStep, setMaxReachedStep] = useState<WorkflowStep>(
    initialActive?.maxReachedStep ?? 4
  );
  const [topic, setTopic] = useState<string>(initialActive?.topic ?? '');
  const [readinessScore, setReadinessScore] = useState<number>(
    initialActive?.readinessScore ?? 72
  );
  const [mockInterviewMode, setMockInterviewMode] = useState<boolean>(
    initialActive?.mockInterviewMode ?? false
  );
  const [questions, setQuestions] = useState<DiagnosticQuestion[]>(
    initialActive?.questions ?? []
  );
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>(
    initialActive?.selectedAnswers ?? {}
  );
  const [analysis, setAnalysis] = useState<QuizAnalysisResult | null>(
    initialActive?.analysis ?? null
  );
  const [lessonSteps, setLessonSteps] = useState<TeachingStep[]>(
    initialActive?.lessonSteps ?? []
  );
  const [chatMessages, setChatMessages] = useState<ChatStreamItem[]>(
    initialActive?.chatMessages ?? []
  );
  const [reasoningLevel, setReasoningLevel] = useState<number>(
    initialActive?.reasoningLevel ?? 7
  );
  const [reasoningTier, setReasoningTier] = useState<ReasoningTier>(
    initialActive?.reasoningTier ?? 'Analytical'
  );

  const [isCelebratingAvatar, setIsCelebratingAvatar] = useState(false);
  const [isGeneratingQuiz, setIsGeneratingQuiz] = useState(false);
  const [isAnalyzingQuiz, setIsAnalyzingQuiz] = useState(false);
  const [isStartingLesson, setIsStartingLesson] = useState(false);
  const [isSendingChat, setIsSendingChat] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
    } catch {
      // Ignore storage quota issues gracefully
    }
  }, [sessions]);

  const triggerAvatarCelebration = () => {
    setIsCelebratingAvatar(true);
    setTimeout(() => setIsCelebratingAvatar(false), 2600);
  };

  const avatarMood: AvatarMood =
    isGeneratingQuiz || isAnalyzingQuiz || isStartingLesson || isSendingChat
      ? 'thinking'
      : isCelebratingAvatar
        ? 'celebrating'
        : mockInterviewMode
          ? 'interview'
          : 'idle';

  const updateCurrentSession = (patch: Partial<LearningSession>, targetId?: string) => {
    const idToUpdate = targetId ?? currentSessionId;
    if (!idToUpdate) return;
    const now = new Date().toISOString();
    setSessions((prev) =>
      prev.map((session) =>
        session.id === idToUpdate
          ? {
              ...session,
              ...patch,
              updatedAt: now,
            }
          : session
      )
    );
  };

  const handleNewTopic = () => {
    setActiveView('workspace');
    setCurrentSessionId(null);
    setActiveStep(1);
    setMaxReachedStep(1);
    setTopic('');
    setReadinessScore(72);
    setMockInterviewMode(false);
    setQuestions([]);
    setSelectedAnswers({});
    setAnalysis(null);
    setLessonSteps([]);
    setChatMessages([]);
    setReasoningLevel(5);
    setReasoningTier('Analytical');
    setError(null);
  };

  const handleSelectSession = (sessionId: string) => {
    const target = sessions.find((s) => s.id === sessionId);
    if (!target) return;
    setCurrentSessionId(target.id);
    setTopic(target.topic);
    setReadinessScore(target.readinessScore ?? 72);
    setMockInterviewMode(Boolean(target.mockInterviewMode));
    setQuestions(target.questions ?? []);
    setSelectedAnswers(target.selectedAnswers ?? {});
    setAnalysis(target.analysis ?? null);
    setLessonSteps(target.lessonSteps ?? []);
    setChatMessages(target.chatMessages ?? []);
    setReasoningLevel(target.reasoningLevel ?? 5);
    setReasoningTier(target.reasoningTier ?? 'Analytical');
    setActiveStep(target.activeStep);
    setMaxReachedStep(target.maxReachedStep);
    setActiveView('workspace');
    setError(null);
  };

  const handleDeleteSession = (sessionId: string) => {
    setSessions((prev) => prev.filter((s) => s.id !== sessionId));
    if (currentSessionId === sessionId) {
      handleNewTopic();
    }
  };

  const handleStepChange = (step: WorkflowStep) => {
    setActiveStep(step);
    updateCurrentSession({ activeStep: step });
  };

  const handleStartQuiz = async (chosenTopic: string) => {
    setError(null);
    setIsGeneratingQuiz(true);
    try {
      const response = await fetch('/api/mentor/diagnostic-quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic: chosenTopic }),
      });

      const data = await response.json();
      if (!response.ok || !Array.isArray(data.questions)) {
        throw new Error(data.error || 'Could not generate diagnostic questions.');
      }

      const newId = createSessionId();
      const now = new Date().toISOString();
      const newSession: LearningSession = {
        id: newId,
        topic: chosenTopic,
        createdAt: now,
        updatedAt: now,
        activeStep: 2,
        maxReachedStep: 2,
        readinessScore: 60,
        mockInterviewMode: false,
        questions: data.questions,
        selectedAnswers: {},
        analysis: null,
        lessonSteps: [],
        activeLessonIndex: 0,
        chatMessages: [],
        reasoningLevel: 5,
        reasoningTier: 'Analytical',
      };

      setSessions((prev) => [newSession, ...prev]);
      setCurrentSessionId(newId);
      setTopic(chosenTopic);
      setReadinessScore(60);
      setMockInterviewMode(false);
      setQuestions(data.questions);
      setSelectedAnswers({});
      setAnalysis(null);
      setLessonSteps([]);
      setChatMessages([]);
      setActiveStep(2);
      setMaxReachedStep(2);
      setActiveView('workspace');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to start diagnostic quiz.');
    } finally {
      setIsGeneratingQuiz(false);
    }
  };

  const handleStartDirectChat = async (chosenTopic: string) => {
    setError(null);
    setIsGeneratingQuiz(true);
    try {
      const response = await fetch('/api/mentor/internship-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: chosenTopic,
          readinessScore: 72,
          mockInterviewMode: false,
          intent: 'next_concept',
          message: `Teach me the core foundational concept of ${chosenTopic} for internships.`,
          history: [],
        }),
      });

      const data = await response.json();
      if (!response.ok || !data.reply) {
        throw new Error(data.error || 'Could not open mentor session.');
      }

      const newId = createSessionId();
      const now = new Date().toISOString();
      const firstCard: ChatStreamItem = {
        id: `msg-${Date.now()}`,
        role: 'mentor',
        createdAt: now,
        text: data.reply.text,
        headline: data.reply.headline,
        subheading: data.reply.subheading,
        iconType: data.reply.iconType,
        visualConceptCard: data.reply.visualConceptCard,
        codeExample: data.reply.codeExample,
        knowledgeQuiz: data.reply.knowledgeQuiz,
        followUpPills: data.reply.followUpPills,
      };

      const newSession: LearningSession = {
        id: newId,
        topic: chosenTopic,
        createdAt: now,
        updatedAt: now,
        activeStep: 4,
        maxReachedStep: 4,
        readinessScore: 72,
        mockInterviewMode: false,
        questions: [],
        selectedAnswers: {},
        analysis: null,
        lessonSteps: [],
        activeLessonIndex: 0,
        chatMessages: [firstCard],
        reasoningLevel: 6,
        reasoningTier: 'Analytical',
      };

      setSessions((prev) => [newSession, ...prev]);
      setCurrentSessionId(newId);
      setTopic(chosenTopic);
      setReadinessScore(72);
      setMockInterviewMode(false);
      setQuestions([]);
      setSelectedAnswers({});
      setAnalysis(null);
      setLessonSteps([]);
      setChatMessages([firstCard]);
      setReasoningLevel(6);
      setReasoningTier('Analytical');
      setActiveStep(4);
      setMaxReachedStep(4);
      setActiveView('workspace');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to start mentor chat.');
    } finally {
      setIsGeneratingQuiz(false);
    }
  };

  const handleSelectAnswer = (questionId: string, optionIndex: number) => {
    const updatedAnswers = {
      ...selectedAnswers,
      [questionId]: optionIndex,
    };
    setSelectedAnswers(updatedAnswers);
    updateCurrentSession({ selectedAnswers: updatedAnswers });
  };

  const handleSubmitQuiz = async () => {
    if (questions.length === 0) return;
    setError(null);
    setIsAnalyzingQuiz(true);
    try {
      const response = await fetch('/api/mentor/analyze-quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic, questions, selectedAnswers }),
      });

      const data: { analysis?: QuizAnalysisResult; error?: string } = await response.json();
      if (!response.ok || !data.analysis) {
        throw new Error(data.error || 'Could not analyze diagnostic quiz.');
      }

      const calibratedReadiness = Math.max(
        48,
        Math.min(
          94,
          Math.round(
            (data.analysis.logicScore +
              data.analysis.patternRecognitionScore +
              data.analysis.depthScore) /
              3
          )
        )
      );

      setAnalysis(data.analysis);
      setReasoningLevel(data.analysis.reasoningLevel);
      setReasoningTier(data.analysis.reasoningTier);
      setReadinessScore(calibratedReadiness);
      setActiveStep(3);
      setMaxReachedStep(3);
      triggerAvatarCelebration();

      updateCurrentSession({
        analysis: data.analysis,
        reasoningLevel: data.analysis.reasoningLevel,
        reasoningTier: data.analysis.reasoningTier,
        readinessScore: calibratedReadiness,
        activeStep: 3,
        maxReachedStep: 3,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to analyze diagnostic quiz.');
    } finally {
      setIsAnalyzingQuiz(false);
    }
  };

  const handleStartTeaching = async () => {
    if (!analysis) return;
    setError(null);
    setIsStartingLesson(true);
    try {
      const response = await fetch('/api/mentor/teach-step', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'start',
          topic,
          analysis,
          completedSteps: [],
        }),
      });

      const data = await response.json();
      if (!response.ok || !data.step) {
        throw new Error(data.error || 'Could not start structured lesson.');
      }

      const step: TeachingStep = data.step;
      const firstCard: ChatStreamItem = {
        id: `msg-${Date.now()}`,
        role: 'mentor',
        createdAt: new Date().toISOString(),
        text: step.explanation,
        headline: step.lessonHeadline,
        subheading: step.subheading,
        iconType: 'algorithm',
        visualConceptCard: step.visualConceptCard,
        codeExample: step.codeExample,
        followUpPills: [
          'Test My Knowledge',
          'Walk Through Edge Cases',
          'Next Concept',
        ],
      };

      const initialSteps = [step];
      const initialChat = [firstCard];
      setLessonSteps(initialSteps);
      setChatMessages(initialChat);
      setActiveStep(4);
      setMaxReachedStep(4);

      updateCurrentSession({
        lessonSteps: initialSteps,
        chatMessages: initialChat,
        activeStep: 4,
        maxReachedStep: 4,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to start teaching.');
    } finally {
      setIsStartingLesson(false);
    }
  };

  const handleToggleMockInterview = async () => {
    const nextMode = !mockInterviewMode;
    setMockInterviewMode(nextMode);
    updateCurrentSession({ mockInterviewMode: nextMode });

    if (nextMode) {
      await handleSendChat({
        message: `Start a realistic internship mock interview question on ${topic}.`,
        intent: 'chat',
        overrideInterviewMode: true,
        skipUserBubble: true,
      });
    }
  };

  const handleSendChat = async ({
    message,
    intent = 'chat',
    codeSnippet,
    resumeAttachment,
    overrideInterviewMode,
    skipUserBubble,
  }: {
    message: string;
    intent?: 'chat' | 'test_knowledge' | 'edge_cases' | 'next_concept';
    codeSnippet?: ChatCodeSnippet;
    resumeAttachment?: ResumeAttachment;
    overrideInterviewMode?: boolean;
    skipUserBubble?: boolean;
  }) => {
    setError(null);
    const activeInterview =
      typeof overrideInterviewMode === 'boolean'
        ? overrideInterviewMode
        : mockInterviewMode;

    const now = new Date().toISOString();
    const userItem: ChatStreamItem | null = skipUserBubble
      ? null
      : {
          id: `user-${Date.now()}`,
          role: 'user',
          createdAt: now,
          text: message,
          codeSnippet,
          resumeName: resumeAttachment?.name,
        };

    const nextMessagesWithUser = userItem ? [...chatMessages, userItem] : chatMessages;
    if (userItem) {
      setChatMessages(nextMessagesWithUser);
      updateCurrentSession({ chatMessages: nextMessagesWithUser });
    }

    setIsSendingChat(true);
    try {
      const response = await fetch('/api/mentor/internship-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic,
          readinessScore,
          mockInterviewMode: activeInterview,
          message,
          intent,
          codeSnippet,
          resumeAttachment,
          history: nextMessagesWithUser.slice(-6).map((m) => ({
            role: m.role,
            text: m.headline ? `${m.headline}: ${m.text}` : m.text,
          })),
        }),
      });

      const data = await response.json();
      if (!response.ok || !data.reply) {
        throw new Error(data.error || 'Unable to reach CognitoMentor.');
      }

      const reply = data.reply;
      const mentorItem: ChatStreamItem = {
        id: `mentor-${Date.now()}`,
        role: 'mentor',
        createdAt: new Date().toISOString(),
        text: reply.text,
        headline: reply.headline,
        subheading: reply.subheading,
        iconType: resumeAttachment ? 'resume' : codeSnippet ? 'code' : reply.iconType,
        visualConceptCard: reply.visualConceptCard,
        codeExample: reply.codeExample,
        knowledgeQuiz: reply.knowledgeQuiz,
        followUpPills: reply.followUpPills,
        isInterviewPrompt: activeInterview,
      };

      const delta = typeof reply.readinessDelta === 'number' ? reply.readinessDelta : 1;
      const nextReadiness = Math.max(20, Math.min(100, readinessScore + delta));
      const updatedStream = [...nextMessagesWithUser, mentorItem];

      setChatMessages(updatedStream);
      setReadinessScore(nextReadiness);
      if (delta > 0) {
        triggerAvatarCelebration();
      }

      updateCurrentSession({
        chatMessages: updatedStream,
        readinessScore: nextReadiness,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reach CognitoMentor.');
    } finally {
      setIsSendingChat(false);
    }
  };

  const handleAnswerInlineQuiz = (messageId: string, optionIndex: number) => {
    let wasCorrect = false;
    const updatedMessages = chatMessages.map((msg) => {
      if (msg.id !== messageId || !msg.knowledgeQuiz) return msg;
      if (typeof msg.knowledgeQuiz.selectedIndex === 'number') return msg;
      wasCorrect = optionIndex === msg.knowledgeQuiz.correctIndex;
      return {
        ...msg,
        knowledgeQuiz: {
          ...msg.knowledgeQuiz,
          selectedIndex: optionIndex,
        },
      };
    });

    const nextReadiness = Math.max(
      20,
      Math.min(100, readinessScore + (wasCorrect ? 3 : 0))
    );

    setChatMessages(updatedMessages);
    setReadinessScore(nextReadiness);
    if (wasCorrect) {
      triggerAvatarCelebration();
    }

    updateCurrentSession({
      chatMessages: updatedMessages,
      readinessScore: nextReadiness,
    });
  };

  return (
    <div className="min-h-screen spatial-canvas text-[#0F172A] flex flex-col overflow-x-hidden">
      <TopBar
        activeView={activeView}
        isSidebarOpen={isSidebarOpen}
        avatarMood={avatarMood}
        readinessScore={readinessScore}
        onToggleSidebar={() => setIsSidebarOpen((prev) => !prev)}
        onSelectView={setActiveView}
        onNewTopic={handleNewTopic}
      />

      <div className="flex-1 flex min-w-0">
        <ChatHistorySidebar
          sessions={sessions}
          currentSessionId={currentSessionId}
          activeView={activeView}
          isOpen={isSidebarOpen}
          onCloseMobile={() => {
            if (typeof window !== 'undefined' && window.innerWidth < 1024) {
              setIsSidebarOpen(false);
            }
          }}
          onCollapseDesktop={() => setIsSidebarOpen(false)}
          onNewTopic={handleNewTopic}
          onSelectSession={handleSelectSession}
          onDeleteSession={handleDeleteSession}
          onOpenProfile={() => setActiveView('profile')}
        />

        <main className="flex-1 min-w-0 pb-6">
          {activeView === 'profile' ? (
            <StudentProfileView
              sessions={sessions}
              onResumeSession={handleSelectSession}
              onStartNewTopic={handleNewTopic}
            />
          ) : (
            <>
              {activeStep < 4 && (
                <StepProgressBar
                  activeStep={activeStep}
                  maxReachedStep={maxReachedStep}
                  onSelectStep={handleStepChange}
                />
              )}

              {activeStep === 1 && (
                <Step1TopicInput
                  initialTopic={topic}
                  isLoading={isGeneratingQuiz}
                  error={error}
                  onStartQuiz={handleStartQuiz}
                  onStartDirectChat={handleStartDirectChat}
                />
              )}

              {activeStep === 2 && (
                <Step2DiagnosticQuiz
                  topic={topic}
                  questions={questions}
                  selectedAnswers={selectedAnswers}
                  isSubmitting={isAnalyzingQuiz}
                  error={error}
                  onSelectAnswer={handleSelectAnswer}
                  onSubmitQuiz={handleSubmitQuiz}
                  onBackToTopic={handleNewTopic}
                />
              )}

              {activeStep === 3 && analysis && (
                <Step3ScoreAndReadiness
                  topic={topic}
                  questions={questions}
                  analysis={analysis}
                  isStartingLesson={isStartingLesson}
                  error={error}
                  onStartTeaching={handleStartTeaching}
                />
              )}

              {activeStep === 4 && (
                <ActiveMentorWorkspace
                  topic={topic || 'Internship Prep'}
                  readinessScore={readinessScore}
                  reasoningTier={reasoningTier}
                  reasoningLevel={reasoningLevel}
                  mockInterviewMode={mockInterviewMode}
                  messages={chatMessages}
                  isSending={isSendingChat}
                  error={error}
                  onToggleMockInterview={handleToggleMockInterview}
                  onStartCalibration={() => handleStartQuiz(topic || 'Sliding Window & Two Pointers')}
                  onSendMessage={handleSendChat}
                  onAnswerInlineQuiz={handleAnswerInlineQuiz}
                />
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}
