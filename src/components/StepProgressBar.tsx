import React from 'react';
import { Check } from 'lucide-react';
import type { WorkflowStep } from '../types/mentor';

interface StepProgressBarProps {
  activeStep: WorkflowStep;
  maxReachedStep: WorkflowStep;
  onSelectStep: (step: WorkflowStep) => void;
}

const STEPS: { step: WorkflowStep; shortLabel: string; fullLabel: string }[] = [
  { step: 1, shortLabel: 'Topic', fullLabel: '1. Topic' },
  { step: 2, shortLabel: 'Quiz', fullLabel: '2. Diagnostic' },
  { step: 3, shortLabel: 'Scores', fullLabel: '3. Scores' },
  { step: 4, shortLabel: 'Studio', fullLabel: '4. Mentor Chat' },
];

export const StepProgressBar: React.FC<StepProgressBarProps> = ({
  activeStep,
  maxReachedStep,
  onSelectStep,
}) => {
  return (
    <div className="w-full max-w-4xl mx-auto px-3 sm:px-6 pt-4 pb-1">
      <ol className="grid grid-cols-4 gap-2 sm:gap-3">
        {STEPS.map((item) => {
          const isCurrent = activeStep === item.step;
          const isCompleted = item.step < activeStep;
          const isReachable = item.step <= maxReachedStep;

          return (
            <li key={item.step} className="min-w-0">
              <button
                type="button"
                disabled={!isReachable}
                onClick={() => isReachable && onSelectStep(item.step)}
                className={`w-full flex items-center justify-center sm:justify-start gap-2 px-2.5 py-2 rounded-xl border text-xs sm:text-[13px] font-medium transition-all min-w-0 ${
                  isCurrent
                    ? 'bg-white border-[#4F46E5] text-[#0F172A] shadow-[0_8px_18px_-10px_rgba(79,70,229,0.35)]'
                    : isCompleted
                      ? 'bg-[#EEF2FF]/70 border-[#C7D2FE] text-[#3730A3] hover:border-[#4F46E5] cursor-pointer'
                      : isReachable
                        ? 'bg-white/80 border-[#E2E8F0] text-[#475569] hover:border-[#CBD5E1] cursor-pointer'
                        : 'bg-[#F1F5F9]/70 border-[#E2E8F0] text-[#94A3B8] cursor-not-allowed'
                }`}
              >
                <span
                  className={`w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-mono tabular-nums shrink-0 ${
                    isCurrent
                      ? 'bg-[#4F46E5] text-white font-semibold'
                      : isCompleted
                        ? 'bg-[#10B981] text-white'
                        : 'bg-[#E2E8F0] text-[#64748B]'
                  }`}
                >
                  {isCompleted ? <Check className="w-3 h-3" /> : item.step}
                </span>
                <span className="truncate hidden sm:inline">
                  {item.fullLabel.replace(/^\d+\.\s*/, '')}
                </span>
                <span className="truncate sm:hidden">{item.shortLabel}</span>
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
};
