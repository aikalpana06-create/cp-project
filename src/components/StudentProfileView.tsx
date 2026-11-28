import React, { useState } from 'react';
import { ArrowRight, BookOpen } from 'lucide-react';
import type { LearningSession } from '../types/mentor';
import { computeMasteryMilestones } from '../utils/milestones';
import { MasteryMilestonesGrid } from './MasteryMilestonesGrid';

interface StudentProfileViewProps {
  sessions: LearningSession[];
  onResumeSession: (sessionId: string) => void;
  onStartNewTopic: () => void;
}

interface RadarAxis {
  label: string;
  value: number;
}

const GlobalMasteryRadarChart: React.FC<{
  aggregateAxes: RadarAxis[];
  comparisonAxes?: RadarAxis[] | null;
  comparisonLabel?: string;
}> = ({ aggregateAxes, comparisonAxes, comparisonLabel }) => {
  const size = 290;
  const center = size / 2;
  const maxRadius = 86;
  const rings = [25, 50, 75, 100];
  const stepAngle = 360 / aggregateAxes.length;

  const getPoint = (angleDeg: number, percent: number) => {
    const rad = ((angleDeg - 90) * Math.PI) / 180;
    const r = (percent / 100) * maxRadius;
    return {
      x: center + r * Math.cos(rad),
      y: center + r * Math.sin(rad),
    };
  };

  const aggregatePolygon = aggregateAxes
    .map((axis, idx) => {
      const pt = getPoint(idx * stepAngle, Math.max(8, axis.value));
      return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
    })
    .join(' ');

  const comparisonPolygon = comparisonAxes
    ? comparisonAxes
        .map((axis, idx) => {
          const pt = getPoint(idx * stepAngle, Math.max(8, axis.value));
          return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
        })
        .join(' ')
    : null;

  return (
    <div className="flex flex-col items-center justify-center">
      <svg
        viewBox={`0 0 ${size} ${size}`}
        className="w-full max-w-[280px] h-auto"
        role="img"
        aria-label="Global cognitive mastery radar chart across Logic, Pattern Recognition, and Conceptual Depth"
      >
        {rings.map((ring) => {
          const ringPoints = aggregateAxes
            .map((_, idx) => {
              const pt = getPoint(idx * stepAngle, ring);
              return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
            })
            .join(' ');
          return (
            <polygon
              key={ring}
              points={ringPoints}
              fill="none"
              stroke="#E2E8F0"
              strokeWidth="1"
            />
          );
        })}

        {aggregateAxes.map((_, idx) => {
          const outer = getPoint(idx * stepAngle, 100);
          return (
            <line
              key={idx}
              x1={center}
              y1={center}
              x2={outer.x}
              y2={outer.y}
              stroke="#E2E8F0"
              strokeWidth="1"
            />
          );
        })}

        <polygon
          points={aggregatePolygon}
          fill="rgba(79, 70, 229, 0.16)"
          stroke="#4F46E5"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />

        {comparisonPolygon && (
          <polygon
            points={comparisonPolygon}
            fill="rgba(16, 185, 129, 0.14)"
            stroke="#10B981"
            strokeWidth="2"
            strokeDasharray="4 3"
            strokeLinejoin="round"
          />
        )}

        {aggregateAxes.map((axis, idx) => {
          const pt = getPoint(idx * stepAngle, Math.max(8, axis.value));
          const labelPt = getPoint(idx * stepAngle, 126);
          return (
            <g key={axis.label}>
              <circle
                cx={pt.x}
                cy={pt.y}
                r="4.5"
                fill="#10B981"
                stroke="#FFFFFF"
                strokeWidth="1.6"
              />
              <text
                x={labelPt.x}
                y={labelPt.y}
                textAnchor="middle"
                dominantBaseline="middle"
                className="fill-[#0F172A] text-[11px] font-semibold"
              >
                {axis.label}
              </text>
            </g>
          );
        })}
      </svg>

      <div className="mt-2 flex flex-wrap items-center justify-center gap-4 text-xs text-[#475569]">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-0.5 bg-[#4F46E5] inline-block" aria-hidden="true" />
          <span>Global Average</span>
        </span>
        {comparisonLabel && (
          <span className="inline-flex items-center gap-1.5">
            <span
              className="w-3 h-0.5 border-t-2 border-dashed border-[#10B981] inline-block"
              aria-hidden="true"
            />
            <span className="truncate max-w-[140px]">{comparisonLabel}</span>
          </span>
        )}
      </div>
    </div>
  );
};

export const StudentProfileView: React.FC<StudentProfileViewProps> = ({
  sessions,
  onResumeSession,
  onStartNewTopic,
}) => {
  const completedSessions = sessions.filter((s) => s.analysis !== null);
  const [selectedCompareId, setSelectedCompareId] = useState<string | null>(null);
  const milestones = computeMasteryMilestones(sessions);

  if (completedSessions.length === 0) {
    return (
      <section className="w-full max-w-4xl mx-auto px-3 sm:px-6 py-6 sm:py-10 space-y-6">
        <div className="tactile-card rounded-3xl p-6 sm:p-10 text-center">
          <div className="w-12 h-12 rounded-2xl bg-[#EEF2FF] border border-[#E0E7FF] text-[#4F46E5] flex items-center justify-center mx-auto mb-4">
            <BookOpen className="w-5 h-5" aria-hidden="true" />
          </div>
          <p className="text-xs font-mono uppercase tracking-wider text-[#4F46E5]">
            Student Profile
          </p>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[#0F172A]">
            Your Global Mastery Profile
          </h1>
          <p className="mt-3 text-sm sm:text-[15px] leading-relaxed text-[#475569] max-w-md mx-auto">
            Complete a diagnostic quiz on any topic to populate your global radar chart across Logic, Pattern Recognition, and Conceptual Depth.
          </p>
          <button
            type="button"
            onClick={onStartNewTopic}
            className="mt-6 inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] text-white font-semibold text-sm shadow-[0_10px_24px_-10px_rgba(79,70,229,0.6)] transition-colors cursor-pointer"
          >
            <span>Start Diagnostic Calibration</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <MasteryMilestonesGrid milestones={milestones} />
      </section>
    );
  }

  const count = completedSessions.length;
  const avgLogic = Math.round(
    completedSessions.reduce((sum, s) => sum + (s.analysis?.logicScore ?? 0), 0) / count
  );
  const avgPattern = Math.round(
    completedSessions.reduce((sum, s) => sum + (s.analysis?.patternRecognitionScore ?? 0), 0) /
      count
  );
  const avgDepth = Math.round(
    completedSessions.reduce((sum, s) => sum + (s.analysis?.depthScore ?? 0), 0) / count
  );
  const avgLevel = (
    completedSessions.reduce((sum, s) => sum + s.reasoningLevel, 0) / count
  ).toFixed(1);
  const avgReadiness = Math.round(
    completedSessions.reduce((sum, s) => sum + s.readinessScore, 0) / count
  );

  const strongestAxis = [
    { name: 'Logic', score: avgLogic },
    { name: 'Pattern Recognition', score: avgPattern },
    { name: 'Conceptual Depth', score: avgDepth },
  ].sort((a, b) => b.score - a.score)[0];

  const aggregateAxes: RadarAxis[] = [
    { label: 'Logic', value: avgLogic },
    { label: 'Pattern Recognition', value: avgPattern },
    { label: 'Conceptual Depth', value: avgDepth },
  ];

  const comparedSession = completedSessions.find((s) => s.id === selectedCompareId) ?? null;
  const comparisonAxes: RadarAxis[] | null = comparedSession?.analysis
    ? [
        { label: 'Logic', value: comparedSession.analysis.logicScore },
        {
          label: 'Pattern Recognition',
          value: comparedSession.analysis.patternRecognitionScore,
        },
        { label: 'Conceptual Depth', value: comparedSession.analysis.depthScore },
      ]
    : null;

  return (
    <section className="w-full max-w-4xl mx-auto px-3 sm:px-6 py-6 sm:py-8 space-y-6">
      <div className="tactile-card rounded-3xl p-5 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-5 border-b border-[#E2E8F0]">
          <div>
            <p className="text-xs font-mono uppercase tracking-wider text-[#4F46E5]">
              Student Profile · Aggregate Mastery
            </p>
            <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[#0F172A]">
              Cross-Subject Cognitive Profile
            </h1>
          </div>
          <div className="text-xs sm:text-sm font-mono tabular-nums text-[#475569]">
            {count} {count === 1 ? 'topic' : 'topics'} · {avgReadiness}% avg readiness
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          <div className="md:col-span-5 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] p-4">
            <GlobalMasteryRadarChart
              aggregateAxes={aggregateAxes}
              comparisonAxes={comparisonAxes}
              comparisonLabel={comparedSession?.topic}
            />
          </div>

          <div className="md:col-span-7 space-y-4 min-w-0">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] p-3.5">
                <div className="text-xs text-[#64748B]">Avg Reasoning Level</div>
                <div className="mt-1 font-mono tabular-nums text-xl font-bold text-[#0F172A]">
                  {avgLevel} <span className="text-xs font-normal text-[#94A3B8]">/ 10</span>
                </div>
              </div>
              <div className="rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] p-3.5">
                <div className="text-xs text-[#64748B]">Primary Strength</div>
                <div className="mt-1 text-base sm:text-lg font-bold text-[#4F46E5] truncate">
                  {strongestAxis.name}
                </div>
              </div>
            </div>

            {[
              { label: 'Logic', value: avgLogic, fill: 'bg-[#4F46E5]' },
              {
                label: 'Pattern Recognition',
                value: avgPattern,
                fill: 'bg-[#10B981]',
              },
              {
                label: 'Conceptual Depth',
                value: avgDepth,
                fill: 'bg-[#6366F1]',
              },
            ].map((bar) => (
              <div key={bar.label}>
                <div className="flex items-center justify-between text-sm mb-1.5">
                  <span className="font-medium text-[#0F172A]">{bar.label}</span>
                  <span className="font-mono tabular-nums font-semibold text-[#334155]">
                    {bar.value}%
                  </span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-[#E2E8F0] overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${bar.fill}`}
                    style={{ width: `${Math.max(4, Math.min(100, bar.value))}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <MasteryMilestonesGrid milestones={milestones} />

      <div className="tactile-card rounded-3xl p-5 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-[#E2E8F0]">
          <div>
            <h2 className="font-display text-lg sm:text-xl font-bold text-[#0F172A]">
              Completed Topics Breakdown
            </h2>
            <p className="text-xs sm:text-sm text-[#64748B]">
              Select any topic to overlay it on the global radar chart, or resume its session.
            </p>
          </div>
          {comparedSession && (
            <button
              type="button"
              onClick={() => setSelectedCompareId(null)}
              className="text-xs font-semibold text-[#4F46E5] hover:underline self-start sm:self-auto cursor-pointer"
            >
              Clear radar overlay
            </button>
          )}
        </div>

        <div className="mt-4 divide-y divide-[#E2E8F0]">
          {completedSessions.map((session) => {
            const isOverlay = session.id === selectedCompareId;
            const itemAnalysis = session.analysis;
            if (!itemAnalysis) return null;

            return (
              <div
                key={session.id}
                className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                    <span className="font-semibold text-base text-[#0F172A] truncate">
                      {session.topic}
                    </span>
                    <span className="text-xs font-mono text-[#4F46E5]">
                      {session.reasoningTier} · {session.readinessScore}% Ready
                    </span>
                  </div>
                  <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-mono tabular-nums text-[#64748B]">
                    <span>Logic {itemAnalysis.logicScore}%</span>
                    <span>Patterns {itemAnalysis.patternRecognitionScore}%</span>
                    <span>Depth {itemAnalysis.depthScore}%</span>
                    <span>Level {session.reasoningLevel}/10</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedCompareId(isOverlay ? null : session.id)
                    }
                    className={`px-3 py-1.5 rounded-xl border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      isOverlay
                        ? 'bg-[#ECFDF5] border-[#10B981] text-[#065F46]'
                        : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#475569] hover:border-[#4F46E5]/50'
                    }`}
                  >
                    {isOverlay ? 'Comparing' : 'Compare'}
                  </button>
                  <button
                    type="button"
                    onClick={() => onResumeSession(session.id)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#0F172A] hover:bg-[#1E293B] text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <span>Resume</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
