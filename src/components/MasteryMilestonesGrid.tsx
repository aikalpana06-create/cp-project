import React, { useState } from 'react';
import {
  Award,
  BookOpen,
  Brain,
  CheckCircle2,
  Compass,
  Layers,
  Lock,
  Target,
  Zap,
} from 'lucide-react';
import type { MasteryMilestone, MilestoneIconKey } from '../utils/milestones';

interface MasteryMilestonesGridProps {
  milestones: MasteryMilestone[];
}

type MilestoneFilter = 'all' | 'unlocked' | 'locked';

function renderMilestoneIcon(iconKey: MilestoneIconKey, unlocked: boolean) {
  const iconClass = 'w-4.5 h-4.5';
  if (!unlocked) {
    return <Lock className="w-4 h-4" aria-hidden="true" />;
  }
  switch (iconKey) {
    case 'compass':
      return <Compass className={iconClass} aria-hidden="true" />;
    case 'layers':
      return <Layers className={iconClass} aria-hidden="true" />;
    case 'award':
      return <Award className={iconClass} aria-hidden="true" />;
    case 'brain':
      return <Brain className={iconClass} aria-hidden="true" />;
    case 'target':
      return <Target className={iconClass} aria-hidden="true" />;
    case 'check':
      return <CheckCircle2 className={iconClass} aria-hidden="true" />;
    case 'zap':
      return <Zap className={iconClass} aria-hidden="true" />;
    case 'book':
      return <BookOpen className={iconClass} aria-hidden="true" />;
  }
}

export const MasteryMilestonesGrid: React.FC<MasteryMilestonesGridProps> = ({
  milestones,
}) => {
  const [filter, setFilter] = useState<MilestoneFilter>('all');

  const unlockedCount = milestones.filter((m) => m.unlocked).length;
  const filteredMilestones = milestones.filter((m) => {
    if (filter === 'unlocked') return m.unlocked;
    if (filter === 'locked') return !m.unlocked;
    return true;
  });

  return (
    <div className="tactile-card rounded-3xl p-5 sm:p-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-4 border-b border-[#E2E8F0]">
        <div>
          <p className="text-xs font-mono uppercase tracking-wider text-[#4F46E5]">
            Achievements
          </p>
          <h2 className="mt-1 font-display text-lg sm:text-xl font-bold text-[#0F172A]">
            Mastery Milestones
          </h2>
          <p className="mt-0.5 text-xs sm:text-sm text-[#64748B]">
            Unlock badges as you advance reasoning tiers and complete internship topics.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <span className="text-xs sm:text-sm font-mono tabular-nums font-medium text-[#475569]">
            {unlockedCount} of {milestones.length} unlocked
          </span>

          <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#F1F5F9] border border-[#E2E8F0]">
            {(
              [
                { key: 'all', label: 'All' },
                { key: 'unlocked', label: 'Earned' },
                { key: 'locked', label: 'Locked' },
              ] as { key: MilestoneFilter; label: string }[]
            ).map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setFilter(tab.key)}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  filter === tab.key
                    ? 'bg-white text-[#0F172A] shadow-2xs'
                    : 'text-[#64748B] hover:text-[#0F172A]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {filteredMilestones.length === 0 ? (
        <div className="py-8 text-center text-sm text-[#64748B]">
          {filter === 'unlocked'
            ? 'No milestones unlocked yet. Complete your first diagnostic quiz or knowledge check.'
            : 'Every milestone has been unlocked.'}
        </div>
      ) : (
        <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {filteredMilestones.map((badge) => (
            <div
              key={badge.id}
              className={`rounded-2xl border p-4 flex flex-col justify-between transition-colors min-w-0 ${
                badge.unlocked
                  ? 'bg-gradient-to-br from-white to-[#EEF2FF]/70 border-[#4F46E5]/35 shadow-[0_10px_24px_-16px_rgba(79,70,229,0.35)]'
                  : 'bg-[#F8FAFC] border-[#E2E8F0]'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                      badge.unlocked
                        ? 'bg-[#4F46E5] text-white shadow-[0_6px_14px_-4px_rgba(79,70,229,0.55)]'
                        : 'bg-[#E2E8F0] text-[#64748B]'
                    }`}
                  >
                    {renderMilestoneIcon(badge.iconKey, badge.unlocked)}
                  </div>

                  <span
                    className={`text-[11px] font-mono uppercase tracking-wide ${
                      badge.unlocked ? 'text-[#10B981] font-semibold' : 'text-[#94A3B8]'
                    }`}
                  >
                    {badge.unlocked ? 'Earned' : 'Locked'}
                  </span>
                </div>

                <div className="mt-3">
                  <div className="text-[11px] font-mono text-[#64748B]">
                    {badge.category}
                  </div>
                  <h3
                    className={`mt-0.5 text-sm sm:text-[15px] font-bold ${
                      badge.unlocked ? 'text-[#0F172A]' : 'text-[#475569]'
                    }`}
                  >
                    {badge.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#64748B]">
                    {badge.description}
                  </p>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-[#E2E8F0]">
                <div className="flex items-center justify-between text-[11px] font-mono tabular-nums mb-1.5">
                  <span className="text-[#64748B]">Progress</span>
                  <span
                    className={
                      badge.unlocked
                        ? 'text-[#10B981] font-semibold'
                        : 'text-[#475569]'
                    }
                  >
                    {badge.progressLabel}
                  </span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-[#E2E8F0] overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      badge.unlocked ? 'bg-[#10B981]' : 'bg-[#4F46E5]/70'
                    }`}
                    style={{
                      width: `${Math.max(badge.progressPercent > 0 ? 6 : 0, badge.progressPercent)}%`,
                    }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
