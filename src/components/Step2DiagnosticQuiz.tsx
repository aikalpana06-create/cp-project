import React from 'react';
import { ArrowLeft, ArrowRight, Loader2 } from 'lucide-react';
import type { DiagnosticQuestion } from '../types/mentor';

interface Step2DiagnosticQuizProps {
  topic: string;
  questions: DiagnosticQuestion[];
  selectedAnswers: Record<string, number>;
  isSubmitting: boolean;
  error: string | null;
  onSelectAnswer: (questionId: string, optionIndex: number) => void;
  onSubmitQuiz: () => void;
  onBackToTopic: () => void;
}

export const Step2DiagnosticQuiz: React.FC<Step2DiagnosticQuizProps> = ({
  topic,
  questions,
  selectedAnswers,
  isSubmitting,
  error,
  onSelectAnswer,
  onSubmitQuiz,
  onBackToTopic,
}) => {
  const answeredCount = questions.filter((q) => typeof selectedAnswers[q.id] === 'number').length;
  const allAnswered = questions.length > 0 && answeredCount === questions.length;

  return (
    <section className="w-full max-w-3xl mx-auto px-3 sm:px-6 py-5 sm:py-8">
      <div className="tactile-card rounded-3xl p-5 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-5 border-b border-[#E2E8F0]">
          <div className="min-w-0">
            <p className="text-xs font-mono uppercase tracking-wider text-[#4F46E5]">
              Step 2 · Diagnostic Quiz
            </p>
            <h2 className="mt-1 font-display text-xl sm:text-2xl font-bold text-[#0F172A] break-words">
              Baseline Check: {topic}
            </h2>
          </div>
          <div className="text-xs sm:text-sm font-mono tabular-nums text-[#475569] shrink-0">
            {answeredCount} of {questions.length} answered
          </div>
        </div>

        <div className="mt-6 space-y-5">
          {questions.map((question, qIdx) => {
            const chosen = selectedAnswers[question.id];

            return (
              <fieldset
                key={question.id}
                className="rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] p-4 sm:p-5 min-w-0"
              >
                <div className="text-xs font-mono text-[#64748B] tabular-nums mb-2">
                  Q{qIdx + 1} · {question.dimension} · Level {question.difficultyWeight}/10
                </div>
                <legend className="text-[15px] sm:text-base font-semibold text-[#0F172A] leading-snug">
                  {question.question}
                </legend>

                <div className="mt-4 space-y-2.5">
                  {question.options.map((option, optIdx) => {
                    const isSelected = chosen === optIdx;
                    const inputId = `${question.id}-opt-${optIdx}`;

                    return (
                      <label
                        key={inputId}
                        htmlFor={inputId}
                        className={`flex items-start gap-3 p-3 sm:p-3.5 rounded-xl border text-sm sm:text-[15px] leading-snug transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-white border-[#4F46E5] text-[#0F172A] shadow-[0_6px_16px_-10px_rgba(79,70,229,0.35)]'
                            : 'bg-white/80 border-[#E2E8F0] text-[#334155] hover:border-[#4F46E5]/50'
                        }`}
                      >
                        <input
                          id={inputId}
                          type="radio"
                          name={question.id}
                          checked={isSelected}
                          onChange={() => onSelectAnswer(question.id, optIdx)}
                          className="sr-only"
                        />
                        <span
                          aria-hidden="true"
                          className={`mt-0.5 w-4 h-4 rounded-full border flex items-center justify-center shrink-0 transition-colors ${
                            isSelected
                              ? 'border-[#4F46E5] bg-[#4F46E5]'
                              : 'border-[#CBD5E1] bg-white'
                          }`}
                        >
                          {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                        </span>
                        <span className="min-w-0 break-words flex-1">{option}</span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>
            );
          })}
        </div>

        {error && (
          <div
            role="alert"
            className="mt-5 rounded-xl bg-[#FEF2F2] border border-[#FECACA] px-4 py-3 text-sm text-[#991B1B]"
          >
            {error}
          </div>
        )}

        <div className="mt-7 pt-5 border-t border-[#E2E8F0] flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBackToTopic}
            disabled={isSubmitting}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] text-sm font-medium text-[#334155] transition-colors cursor-pointer disabled:opacity-50"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Change Topic</span>
          </button>

          <button
            type="button"
            onClick={onSubmitQuiz}
            disabled={!allAnswered || isSubmitting}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] disabled:bg-[#CBD5E1] disabled:text-[#64748B] text-white font-semibold text-[15px] shadow-[0_10px_24px_-10px_rgba(79,70,229,0.6)] transition-colors cursor-pointer disabled:cursor-not-allowed"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                <span>Analyzing Scores...</span>
              </>
            ) : (
              <>
                <span>Submit Diagnostic Quiz</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </>
            )}
          </button>
        </div>
      </div>
    </section>
  );
};
