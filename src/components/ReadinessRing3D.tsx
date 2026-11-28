import React from 'react';
import { Briefcase, Sparkles } from 'lucide-react';
import type { ReasoningTier } from '../types/mentor';

interface ReadinessRing3DProps {
  readinessScore: number;
  topic: string;
  reasoningTier: ReasoningTier;
  reasoningLevel: number;
  mockInterviewMode: boolean;
  onToggleMockInterview: () => void;
  onStartCalibration: () => void;
}

export const ReadinessRing3D: React.FC<ReadinessRing3DProps> = ({
  readinessScore,
  topic,
  reasoningTier,
  reasoningLevel,
  mockInterviewMode,
  onToggleMockInterview,
  onStartCalibration,
}) => {
  const clamped = Math.max(0, Math.min(100, Math.round(readinessScore)));
  const radius = 23;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (clamped / 100) * circumference;

  return (
    <div className="glass-surface rounded-2xl px-4 sm:px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
      <div className="flex items-center gap-3.5 min-w-0">
        {/* Tactile 3D Progress Ring */}
        <div className="relative w-14 h-14 rounded-full bg-gradient-to-br from-white to-[#E2E8F0]/70 p-0.5 shadow-[0_8px_18px_-6px_rgba(79,70,229,0.28),inset_0_2px_4px_rgba(255,255,255,1)] flex items-center justify-center shrink-0">
          <svg viewBox="0 0 60 60" className="w-13 h-13 -rotate-90">
            <defs>
              <linearGradient id="readinessGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#4F46E5" />
                <stop offset="100%" stopColor="#10B981" />
              </linearGradient>
            </defs>
            <circle
              cx="30"
              cy="30"
              r={radius}
              fill="none"
              stroke="#E2E8F0"
              strokeWidth="6"
            />
            <circle
              cx="30"
              cy="30"
              r={radius}
              fill="none"
              stroke="url(#readinessGrad)"
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              className="transition-all duration-500 ease-out"
            />
          </svg>
          <span className="absolute font-display font-bold text-xs text-[#0F172A] tabular-nums">
            {clamped}%
          </span>
        </div>

        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#4F46E5]">
              Internship Readiness
            </span>
            <span className="text-xs font-mono tabular-nums text-[#10B981] font-semibold">
              {clamped}%
            </span>
          </div>
          <h2 className="font-display text-sm sm:text-base font-bold text-[#0F172A] truncate">
            {topic}
          </h2>
          <p className="text-xs font-mono text-[#64748B] tabular-nums truncate">
            {reasoningTier} · Level {reasoningLevel}/10
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2.5 shrink-0">
        <button
          type="button"
          onClick={onStartCalibration}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#E2E8F0] bg-white/90 hover:border-[#4F46E5]/50 hover:text-[#4F46E5] text-xs font-semibold text-[#334155] shadow-2xs transition-colors whitespace-nowrap cursor-pointer"
        >
          <Sparkles className="w-3.5 h-3.5 text-[#4F46E5]" aria-hidden="true" />
          <span>Calibrate Quiz</span>
        </button>

        <button
          type="button"
          role="switch"
          aria-checked={mockInterviewMode}
          onClick={onToggleMockInterview}
          className={`inline-flex items-center gap-2.5 px-3.5 py-2 rounded-xl border text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
            mockInterviewMode
              ? 'bg-[#0F172A] border-[#0F172A] text-white shadow-[0_8px_20px_-8px_rgba(15,23,42,0.45)]'
              : 'bg-white/90 border-[#E2E8F0] text-[#0F172A] hover:border-[#4F46E5]/50'
          }`}
        >
          <Briefcase
            className={`w-3.5 h-3.5 ${
              mockInterviewMode ? 'text-[#10B981]' : 'text-[#4F46E5]'
            }`}
            aria-hidden="true"
          />
          <span>Mock Interview Mode</span>
          <span
            aria-hidden="true"
            className={`w-7 h-4 rounded-full p-0.5 transition-colors flex items-center ${
              mockInterviewMode ? 'bg-[#10B981]' : 'bg-[#CBD5E1]'
            }`}
          >
            <span
              className={`w-3 h-3 rounded-full bg-white shadow-xs transition-transform ${
                mockInterviewMode ? 'translate-x-3' : 'translate-x-0'
              }`}
            />
          </span>
        </button>
      </div>
    </div>
  );
};
