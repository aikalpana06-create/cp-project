import React, { useEffect, useState } from 'react';
import { ArrowRight, Loader2, MessageSquare, Search } from 'lucide-react';
import { QUICK_PICK_TOPICS } from '../types/mentor';

interface Step1TopicInputProps {
  initialTopic: string;
  isLoading: boolean;
  error: string | null;
  onStartQuiz: (topic: string) => void;
  onStartDirectChat: (topic: string) => void;
}

export const Step1TopicInput: React.FC<Step1TopicInputProps> = ({
  initialTopic,
  isLoading,
  error,
  onStartQuiz,
  onStartDirectChat,
}) => {
  const [topicInput, setTopicInput] = useState(initialTopic);

  useEffect(() => {
    setTopicInput(initialTopic);
  }, [initialTopic]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = topicInput.trim();
    if (!trimmed || isLoading) return;
    onStartQuiz(trimmed);
  };

  const handleQuickPick = (subject: string) => {
    if (isLoading) return;
    setTopicInput(subject);
    onStartQuiz(subject);
  };

  return (
    <section className="w-full max-w-3xl mx-auto px-3 sm:px-6 py-6 sm:py-10">
      <div className="tactile-card rounded-3xl p-6 sm:p-10">
        <p className="text-xs font-mono uppercase tracking-wider text-[#4F46E5] mb-2">
          Step 1 · Internship Prep Topic
        </p>
        <h1 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-[#0F172A] balance-text">
          What do you want to learn today?
        </h1>
        <p className="mt-3 text-[15px] leading-relaxed text-[#475569] max-w-xl">
          Enter any technical or internship prep topic. Take a 5-question diagnostic to calibrate your readiness score, or jump straight into structured 3D flashcards.
        </p>

        <form onSubmit={handleSubmit} className="mt-7 space-y-3">
          <label htmlFor="topic-input" className="sr-only">
            Topic to learn
          </label>
          <div className="relative">
            <Search
              className="w-4 h-4 text-[#94A3B8] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="topic-input"
              type="text"
              value={topicInput}
              onChange={(e) => setTopicInput(e.target.value)}
              placeholder="e.g., Sliding Window, C++ Pointers, System Design, Behavioral STAR..."
              disabled={isLoading}
              className="w-full pl-11 pr-4 py-3.5 rounded-2xl bg-white border border-[#E2E8F0] text-[#0F172A] placeholder-[#94A3B8] text-[15px] shadow-2xs focus:outline-none focus:border-[#4F46E5] focus:ring-3 focus:ring-[#4F46E5]/15 transition-all"
            />
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
            <button
              type="submit"
              disabled={!topicInput.trim() || isLoading}
              className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] disabled:bg-[#CBD5E1] disabled:text-[#64748B] text-white font-semibold text-[15px] shadow-[0_10px_24px_-10px_rgba(79,70,229,0.6)] transition-colors cursor-pointer disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  <span>Preparing Diagnostic...</span>
                </>
              ) : (
                <>
                  <span>Start 5-Question Diagnostic</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </>
              )}
            </button>

            <button
              type="button"
              disabled={!topicInput.trim() || isLoading}
              onClick={() => topicInput.trim() && onStartDirectChat(topicInput.trim())}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-white hover:bg-[#EEF2FF] border border-[#E2E8F0] hover:border-[#4F46E5]/50 disabled:opacity-50 text-[#0F172A] font-semibold text-sm transition-colors cursor-pointer disabled:cursor-not-allowed"
            >
              <MessageSquare className="w-4 h-4 text-[#4F46E5]" aria-hidden="true" />
              <span>Open Mentor Chat</span>
            </button>
          </div>
        </form>

        {error && (
          <div
            role="alert"
            className="mt-4 rounded-xl bg-[#FEF2F2] border border-[#FECACA] px-4 py-3 text-sm text-[#991B1B]"
          >
            {error}
          </div>
        )}

        <div className="mt-7 pt-6 border-t border-[#E2E8F0]">
          <p className="text-xs font-medium uppercase tracking-wider text-[#64748B] mb-3">
            Popular internship tracks
          </p>
          <div className="flex flex-wrap gap-2">
            {QUICK_PICK_TOPICS.map((subject) => (
              <button
                key={subject}
                type="button"
                disabled={isLoading}
                onClick={() => handleQuickPick(subject)}
                className="px-3.5 py-2 rounded-xl bg-[#F8FAFC] hover:bg-[#EEF2FF] border border-[#E2E8F0] hover:border-[#4F46E5]/50 text-xs sm:text-sm font-medium text-[#0F172A] transition-colors cursor-pointer disabled:opacity-50"
              >
                {subject}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
