import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Code2,
  FileText,
  Loader2,
  Mic,
  MicOff,
  Send,
  Sparkles,
  X,
  XCircle,
} from 'lucide-react';
import type {
  ChatCodeSnippet,
  ChatStreamItem,
  ReasoningTier,
  ResumeAttachment,
} from '../types/mentor';
import { CodeExampleBlock } from './CodeExampleBlock';
import { FlashcardIcon3D } from './FlashcardIcon3D';
import { FormattedProse } from './FormattedProse';
import { ReadinessRing3D } from './ReadinessRing3D';
import { VisualConceptCardView } from './VisualConceptCardView';

interface ActiveMentorWorkspaceProps {
  topic: string;
  readinessScore: number;
  reasoningTier: ReasoningTier;
  reasoningLevel: number;
  mockInterviewMode: boolean;
  messages: ChatStreamItem[];
  isSending: boolean;
  error: string | null;
  onToggleMockInterview: () => void;
  onStartCalibration: () => void;
  onSendMessage: (payload: {
    message: string;
    intent?: 'chat' | 'test_knowledge' | 'edge_cases' | 'next_concept';
    codeSnippet?: ChatCodeSnippet;
    resumeAttachment?: ResumeAttachment;
  }) => void;
  onAnswerInlineQuiz: (messageId: string, optionIndex: number) => void;
}

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionInstanceLike {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionConstructorLike = new () => SpeechRecognitionInstanceLike;

export const ActiveMentorWorkspace: React.FC<ActiveMentorWorkspaceProps> = ({
  topic,
  readinessScore,
  reasoningTier,
  reasoningLevel,
  mockInterviewMode,
  messages,
  isSending,
  error,
  onToggleMockInterview,
  onStartCalibration,
  onSendMessage,
  onAnswerInlineQuiz,
}) => {
  const [draft, setDraft] = useState('');
  const [showCodeDrawer, setShowCodeDrawer] = useState(false);
  const [codeLang, setCodeLang] = useState('python');
  const [codeDraft, setCodeDraft] = useState('');
  const [attachedCode, setAttachedCode] = useState<ChatCodeSnippet | undefined>(undefined);
  const [attachedResume, setAttachedResume] = useState<ResumeAttachment | undefined>(
    undefined
  );
  const [isListening, setIsListening] = useState(false);
  const [voiceNotice, setVoiceNotice] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const recognitionRef = useRef<SpeechRecognitionInstanceLike | null>(null);
  const bottomAnchorRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomAnchorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages.length, isSending]);

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
    };
  }, []);

  const handleToggleVoice = () => {
    setVoiceNotice(null);
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    const win = window as unknown as {
      SpeechRecognition?: SpeechRecognitionConstructorLike;
      webkitSpeechRecognition?: SpeechRecognitionConstructorLike;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!SpeechRec) {
      setVoiceNotice('Voice dictation is unavailable in this browser. Type or paste below.');
      return;
    }

    try {
      const recognition = new SpeechRec();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'en-US';
      recognition.onresult = (event) => {
        const transcript = event.results?.[0]?.[0]?.transcript ?? '';
        if (transcript) {
          setDraft((prev) => (prev ? `${prev.trim()} ${transcript}` : transcript));
        }
      };
      recognition.onerror = () => {
        setIsListening(false);
        setVoiceNotice('Could not capture microphone audio. Check permissions or type below.');
      };
      recognition.onend = () => {
        setIsListening(false);
      };
      recognitionRef.current = recognition;
      recognition.start();
      setIsListening(true);
    } catch {
      setIsListening(false);
      setVoiceNotice('Voice dictation could not start in this browser.');
    }
  };

  const handleResumeUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';

    if (file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')) {
      const reader = new FileReader();
      reader.onload = () => {
        const result = typeof reader.result === 'string' ? reader.result : '';
        const base64 = result.includes(',') ? result.split(',')[1] : result;
        setAttachedResume({
          name: file.name,
          mimeType: 'application/pdf',
          dataBase64: base64,
        });
      };
      reader.readAsDataURL(file);
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const textContent = typeof reader.result === 'string' ? reader.result : '';
      setAttachedResume({
        name: file.name,
        mimeType: file.type || 'text/plain',
        textContent,
      });
    };
    reader.readAsText(file);
  };

  const handleAttachCode = () => {
    const trimmed = codeDraft.trim();
    if (!trimmed) return;
    setAttachedCode({ language: codeLang, code: trimmed });
    setShowCodeDrawer(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isSending) return;
    const trimmed = draft.trim();
    if (!trimmed && !attachedCode && !attachedResume) return;

    onSendMessage({
      message:
        trimmed ||
        (attachedResume
          ? `Review my attached resume (${attachedResume.name}) for software engineering internships.`
          : 'Review my attached code snippet.'),
      intent: 'chat',
      codeSnippet: attachedCode,
      resumeAttachment: attachedResume,
    });

    setDraft('');
    setAttachedCode(undefined);
    setAttachedResume(undefined);
    setCodeDraft('');
  };

  const handlePillClick = (pillText: string) => {
    if (isSending) return;
    const lower = pillText.toLowerCase();
    const intent = lower.includes('test') || lower.includes('quiz')
      ? 'test_knowledge'
      : lower.includes('edge')
        ? 'edge_cases'
        : lower.includes('next')
          ? 'next_concept'
          : 'chat';

    onSendMessage({
      message: pillText,
      intent,
    });
  };

  return (
    <section className="w-full max-w-4xl mx-auto px-3 sm:px-6 pt-4 pb-6 flex flex-col gap-5 min-w-0">
      {/* 1. Top floating Internship Readiness 3D progress ring */}
      <ReadinessRing3D
        readinessScore={readinessScore}
        topic={topic}
        reasoningTier={reasoningTier}
        reasoningLevel={reasoningLevel}
        mockInterviewMode={mockInterviewMode}
        onToggleMockInterview={onToggleMockInterview}
        onStartCalibration={onStartCalibration}
      />

      {/* 2. Clean Spatial Chat Stream with Bite-Sized Flashcards & 3D Icons */}
      <div className="space-y-5 min-w-0">
        {messages.map((item) => {
          if (item.role === 'user') {
            return (
              <div key={item.id} className="flex justify-end">
                <div className="max-w-[88%] sm:max-w-[75%] rounded-2xl rounded-br-md bg-[#4F46E5] text-white px-4 py-3 shadow-[0_10px_26px_-10px_rgba(79,70,229,0.55)] space-y-2">
                  {item.resumeName && (
                    <div className="inline-flex items-center gap-1.5 text-[11px] font-mono bg-white/15 px-2.5 py-1 rounded-lg">
                      <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                      <span className="truncate max-w-[200px]">{item.resumeName}</span>
                    </div>
                  )}
                  <p className="text-sm sm:text-[15px] leading-relaxed break-words">
                    {item.text}
                  </p>
                  {item.codeSnippet && (
                    <pre className="rounded-xl bg-[#0F172A]/85 p-3 text-xs font-mono text-[#E2E8F0] overflow-x-auto workspace-scroll">
                      <code>{item.codeSnippet.code}</code>
                    </pre>
                  )}
                </div>
              </div>
            );
          }

          const quiz = item.knowledgeQuiz;
          const hasAnsweredQuiz = typeof quiz?.selectedIndex === 'number';
          const isQuizCorrect =
            hasAnsweredQuiz && quiz?.selectedIndex === quiz?.correctIndex;

          const pills =
            item.followUpPills && item.followUpPills.length > 0
              ? item.followUpPills
              : ['Test My Knowledge', 'Walk Through Edge Cases', 'Next Concept'];

          return (
            <article
              key={item.id}
              className="tactile-card rounded-2xl p-5 sm:p-6 space-y-5 min-w-0"
            >
              {/* Flashcard Header with 3D Icon */}
              <div className="flex items-start gap-3.5">
                <FlashcardIcon3D type={item.iconType} />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono uppercase tracking-wider text-[#4F46E5]">
                    <span>
                      {item.isInterviewPrompt ? 'Mock Interview Prompt' : 'Concept Flashcard'}
                    </span>
                    {item.subheading && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#10B981] font-semibold">{item.subheading}</span>
                      </>
                    )}
                  </div>
                  <h3 className="mt-0.5 font-display text-lg sm:text-xl font-bold text-[#0F172A] balance-text">
                    {item.headline || topic}
                  </h3>
                </div>
              </div>

              <FormattedProse text={item.text} />

              {item.visualConceptCard && (
                <VisualConceptCardView card={item.visualConceptCard} />
              )}

              {item.codeExample && <CodeExampleBlock block={item.codeExample} />}

              {/* Inline Knowledge Check MCQ */}
              {quiz && (
                <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-4 space-y-3">
                  <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#4F46E5]">
                    <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Knowledge Check</span>
                  </div>
                  <p className="text-sm sm:text-[15px] font-semibold text-[#0F172A]">
                    {quiz.question}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {quiz.options.map((opt, optIdx) => {
                      const isChosen = quiz.selectedIndex === optIdx;
                      const isRightOption = optIdx === quiz.correctIndex;

                      let btnStyle =
                        'bg-white border-[#E2E8F0] text-[#0F172A] hover:border-[#4F46E5]/60';
                      if (hasAnsweredQuiz) {
                        if (isRightOption) {
                          btnStyle =
                            'bg-[#ECFDF5] border-[#10B981] text-[#065F46] font-semibold';
                        } else if (isChosen) {
                          btnStyle =
                            'bg-[#FEF2F2] border-[#EF4444] text-[#991B1B]';
                        } else {
                          btnStyle =
                            'bg-white/60 border-[#E2E8F0] text-[#64748B]';
                        }
                      }

                      return (
                        <button
                          key={optIdx}
                          type="button"
                          disabled={hasAnsweredQuiz}
                          onClick={() => onAnswerInlineQuiz(item.id, optIdx)}
                          className={`text-left px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm transition-colors cursor-pointer disabled:cursor-default ${btnStyle}`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>

                  {hasAnsweredQuiz && (
                    <div
                      className={`rounded-xl px-3.5 py-2.5 flex items-start gap-2 text-xs sm:text-sm ${
                        isQuizCorrect
                          ? 'bg-[#ECFDF5] text-[#065F46] border border-[#A7F3D0]'
                          : 'bg-[#FEF2F2] text-[#991B1B] border border-[#FECACA]'
                      }`}
                    >
                      {isQuizCorrect ? (
                        <CheckCircle2 className="w-4 h-4 text-[#10B981] shrink-0 mt-0.5" />
                      ) : (
                        <XCircle className="w-4 h-4 text-[#EF4444] shrink-0 mt-0.5" />
                      )}
                      <span>{quiz.explanation}</span>
                    </div>
                  )}
                </div>
              )}

              {/* 3. Interactive 'Test My Knowledge' Pill Buttons */}
              <div className="pt-1 flex flex-wrap items-center gap-2">
                {pills.map((pill) => {
                  const isKnowledgePill =
                    pill.toLowerCase().includes('test') ||
                    pill.toLowerCase().includes('quiz');
                  return (
                    <button
                      key={pill}
                      type="button"
                      disabled={isSending}
                      onClick={() => handlePillClick(pill)}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all whitespace-nowrap cursor-pointer disabled:opacity-50 ${
                        isKnowledgePill
                          ? 'bg-[#4F46E5] text-white hover:bg-[#4338CA] shadow-[0_6px_16px_-6px_rgba(79,70,229,0.5)]'
                          : 'bg-[#F1F5F9] text-[#0F172A] hover:bg-[#E0E7FF] hover:text-[#3730A3] border border-[#E2E8F0]'
                      }`}
                    >
                      {isKnowledgePill && (
                        <Sparkles className="w-3 h-3" aria-hidden="true" />
                      )}
                      <span>{pill}</span>
                    </button>
                  );
                })}
              </div>
            </article>
          );
        })}

        {isSending && (
          <div className="tactile-card rounded-2xl p-5 flex items-center gap-3 text-sm text-[#475569]">
            <Loader2 className="w-4 h-4 animate-spin text-[#4F46E5]" aria-hidden="true" />
            <span>
              {mockInterviewMode
                ? 'Evaluating your interview response...'
                : 'Synthesizing bite-sized flashcard...'}
            </span>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="rounded-2xl bg-[#FEF2F2] border border-[#FECACA] px-4 py-3 text-sm text-[#991B1B]"
          >
            {error}
          </div>
        )}

        <div ref={bottomAnchorRef} />
      </div>

      {/* 4. Floating Glassmorphic Input Bar with Voice, Code-Snippet, and Resume-Upload Icons */}
      <div className="sticky bottom-3 z-20 pt-2">
        {showCodeDrawer && (
          <div className="mb-2.5 glass-surface rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Code2 className="w-4 h-4 text-[#4F46E5]" aria-hidden="true" />
                <span className="text-xs font-semibold text-[#0F172A]">
                  Attach Code Snippet
                </span>
                <select
                  value={codeLang}
                  onChange={(e) => setCodeLang(e.target.value)}
                  aria-label="Code language"
                  className="text-xs font-mono bg-white border border-[#CBD5E1] rounded-lg px-2 py-1 text-[#0F172A]"
                >
                  <option value="python">Python</option>
                  <option value="cpp">C++</option>
                  <option value="javascript">JavaScript</option>
                  <option value="typescript">TypeScript</option>
                  <option value="java">Java</option>
                  <option value="sql">SQL</option>
                </select>
              </div>
              <button
                type="button"
                onClick={() => setShowCodeDrawer(false)}
                aria-label="Close code editor"
                className="text-[#64748B] hover:text-[#0F172A] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <textarea
              rows={4}
              value={codeDraft}
              onChange={(e) => setCodeDraft(e.target.value)}
              placeholder="Paste your function or solution to review time complexity and edge cases..."
              className="w-full rounded-xl bg-[#0F172A] text-[#F8FAFC] placeholder-[#64748B] p-3 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-[#4F46E5]"
            />
            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleAttachCode}
                disabled={!codeDraft.trim()}
                className="px-3.5 py-1.5 rounded-lg bg-[#4F46E5] hover:bg-[#4338CA] disabled:bg-[#CBD5E1] text-white text-xs font-semibold transition-colors cursor-pointer"
              >
                Attach Snippet
              </button>
            </div>
          </div>
        )}

        <div className="glass-surface rounded-2xl p-2 sm:p-2.5">
          {(attachedCode || attachedResume || voiceNotice) && (
            <div className="px-2 pb-2 flex flex-wrap items-center gap-2">
              {attachedCode && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#EEF2FF] border border-[#C7D2FE] text-xs font-mono text-[#3730A3]">
                  <Code2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{attachedCode.language} snippet</span>
                  <button
                    type="button"
                    onClick={() => setAttachedCode(undefined)}
                    aria-label="Remove code snippet"
                    className="hover:text-[#0F172A] cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}
              {attachedResume && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#ECFDF5] border border-[#A7F3D0] text-xs font-mono text-[#065F46]">
                  <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                  <span className="truncate max-w-[180px]">{attachedResume.name}</span>
                  <button
                    type="button"
                    onClick={() => setAttachedResume(undefined)}
                    aria-label="Remove attached resume"
                    className="hover:text-[#0F172A] cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}
              {voiceNotice && (
                <span className="text-xs text-[#64748B]">{voiceNotice}</span>
              )}
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex items-center gap-1.5 sm:gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.txt,.md,.doc,.docx"
              onChange={handleResumeUpload}
              className="hidden"
            />

            <button
              type="button"
              onClick={handleToggleVoice}
              title={isListening ? 'Stop voice input' : 'Voice input'}
              aria-label={isListening ? 'Stop voice input' : 'Voice input'}
              className={`w-9 h-9 rounded-xl flex items-center justify-center transition-colors shrink-0 cursor-pointer ${
                isListening
                  ? 'bg-[#EF4444] text-white'
                  : 'bg-[#F1F5F9] hover:bg-[#E0E7FF] text-[#475569] hover:text-[#4F46E5]'
              }`}
            >
              {isListening ? (
                <MicOff className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Mic className="w-4 h-4" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setShowCodeDrawer((prev) => !prev)}
              title="Attach code snippet"
              aria-label="Attach code snippet"
              className={`w-9 h-9 rounded-xl flex items-center justify-center transition-colors shrink-0 cursor-pointer ${
                showCodeDrawer || attachedCode
                  ? 'bg-[#4F46E5] text-white'
                  : 'bg-[#F1F5F9] hover:bg-[#E0E7FF] text-[#475569] hover:text-[#4F46E5]'
              }`}
            >
              <Code2 className="w-4 h-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              title="Upload resume (.pdf or .txt)"
              aria-label="Upload resume"
              className={`w-9 h-9 rounded-xl flex items-center justify-center transition-colors shrink-0 cursor-pointer ${
                attachedResume
                  ? 'bg-[#10B981] text-white'
                  : 'bg-[#F1F5F9] hover:bg-[#ECFDF5] text-[#475569] hover:text-[#10B981]'
              }`}
            >
              <FileText className="w-4 h-4" aria-hidden="true" />
            </button>

            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={
                mockInterviewMode
                  ? 'Answer your mock interviewer or ask for a hint...'
                  : 'Ask a question, test your code, or upload your resume...'
              }
              disabled={isSending}
              className="flex-1 min-w-0 bg-transparent px-2.5 py-2 text-sm text-[#0F172A] placeholder-[#94A3B8] focus:outline-none"
            />

            <button
              type="submit"
              disabled={
                isSending || (!draft.trim() && !attachedCode && !attachedResume)
              }
              aria-label="Send message"
              className="inline-flex items-center justify-center gap-1.5 px-4 h-9 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] disabled:bg-[#CBD5E1] text-white text-xs sm:text-sm font-semibold transition-colors shrink-0 cursor-pointer disabled:cursor-not-allowed"
            >
              {isSending ? (
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              ) : (
                <>
                  <span className="hidden sm:inline">Send</span>
                  <Send className="w-3.5 h-3.5" aria-hidden="true" />
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
};
