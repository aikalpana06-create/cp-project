import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, ChevronDown, ChevronUp, Loader2, XCircle } from 'lucide-react';
import type { DiagnosticQuestion, QuizAnalysisResult } from '../types/mentor';

interface Step3ScoreAndReadinessProps {
  topic: string;
  questions: DiagnosticQuestion[];
  analysis: QuizAnalysisResult;
  isStartingLesson: boolean;
  error: string | null;
  onStartTeaching: () => void;
}

interface RadarAxis {
  label: string;
  value: number;
}

const CognitiveRadarChart: React.FC<{ axes: RadarAxis[] }> = ({ axes }) => {
  const size = 250;
  const center = size / 2;
  const maxRadius = 78;
  const rings = [25, 50, 75, 100];

  const getPoint = (angleDeg: number, percent: number) => {
    const rad = ((angleDeg - 90) * Math.PI) / 180;
    const r = (percent / 100) * maxRadius;
    return {
      x: center + r * Math.cos(rad),
      y: center + r * Math.sin(rad),
    };
  };

  const stepAngle = 360 / axes.length;

  const dataPolygon = axes
    .map((axis, idx) => {
      const pt = getPoint(idx * stepAngle, Math.max(8, axis.value));
      return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <div className="flex flex-col items-center justify-center">
      <svg
        viewBox={`0 0 ${size} ${size}`}
        className="w-full max-w-[240px] h-auto"
        role="img"
        aria-label="Cognitive profile radar chart across Logic, Pattern Recognition, Depth, and Reasoning Level"
      >
        {rings.map((ring) => {
          const ringPoints = axes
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

        {axes.map((_, idx) => {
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
          points={dataPolygon}
          fill="rgba(79, 70, 229, 0.16)"
          stroke="#4F46E5"
          strokeWidth="2.3"
          strokeLinejoin="round"
        />

        {axes.map((axis, idx) => {
          const pt = getPoint(idx * stepAngle, Math.max(8, axis.value));
          const labelPt = getPoint(idx * stepAngle, 124);
          return (
            <g key={axis.label}>
              <circle
                cx={pt.x}
                cy={pt.y}
                r="4"
                fill="#10B981"
                stroke="#FFFFFF"
                strokeWidth="1.6"
              />
              <text
                x={labelPt.x}
                y={labelPt.y}
                textAnchor="middle"
                dominantBaseline="middle"
                className="fill-[#0F172A] text-[10.5px] font-semibold"
              >
                {axis.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};

export const Step3ScoreAndReadiness: React.FC<Step3ScoreAndReadinessProps> = ({
  topic,
  questions,
  analysis,
  isStartingLesson,
  error,
  onStartTeaching,
}) => {
  const [showReview, setShowReview] = useState(false);

  const barMetrics = [
    {
      label: 'Logic',
      displayValue: `${analysis.logicScore}%`,
      percent: analysis.logicScore,
      fill: 'bg-[#4F46E5]',
    },
    {
      label: 'Pattern Recognition',
      displayValue: `${analysis.patternRecognitionScore}%`,
      percent: analysis.patternRecognitionScore,
      fill: 'bg-[#10B981]',
    },
    {
      label: 'Conceptual Depth',
      displayValue: `${analysis.depthScore}%`,
      percent: analysis.depthScore,
      fill: 'bg-[#6366F1]',
    },
    {
      label: 'Reasoning Level',
      displayValue: `${analysis.reasoningLevel} / 10`,
      percent: analysis.reasoningLevel * 10,
      fill: 'bg-[#0F172A]',
    },
  ];

  const radarAxes: RadarAxis[] = [
    { label: 'Logic', value: analysis.logicScore },
    { label: 'Patterns', value: analysis.patternRecognitionScore },
    { label: 'Depth', value: analysis.depthScore },
    { label: 'Level', value: analysis.reasoningLevel * 10 },
  ];

  return (
    <section className="w-full max-w-4xl mx-auto px-3 sm:px-6 py-5 sm:py-8 space-y-5">
      <div className="tactile-card rounded-3xl p-5 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-5 border-b border-[#E2E8F0]">
          <div className="min-w-0">
            <p className="text-xs font-mono uppercase tracking-wider text-[#4F46E5]">
              Step 3 · Cognitive Profile
            </p>
            <h2 className="mt-1 font-display text-xl sm:text-2xl font-bold text-[#0F172A] break-words">
              {topic} Diagnostic Results
            </h2>
          </div>
          <div className="text-xs sm:text-sm font-mono tabular-nums text-[#475569] shrink-0">
            {analysis.correctCount}/{analysis.totalQuestions} correct · {analysis.reasoningTier} · Level{' '}
            {analysis.reasoningLevel}/10
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          <div className="md:col-span-5 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] p-4">
            <CognitiveRadarChart axes={radarAxes} />
          </div>

          <div className="md:col-span-7 space-y-4 min-w-0">
            {barMetrics.map((metric) => (
              <div key={metric.label}>
                <div className="flex items-center justify-between text-sm mb-1.5">
                  <span className="font-medium text-[#0F172A]">{metric.label}</span>
                  <span className="font-mono tabular-nums font-semibold text-[#334155]">
                    {metric.displayValue}
                  </span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-[#E2E8F0] overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${metric.fill}`}
                    style={{ width: `${Math.max(4, Math.min(100, metric.percent))}%` }}
                  />
                </div>
              </div>
            ))}

            <div className="pt-2 space-y-1.5">
              <p className="text-sm leading-relaxed text-[#334155]">{analysis.summaryInsight}</p>
              <p className="text-xs font-semibold text-[#4F46E5]">
                Starting focus: {analysis.recommendedFocus}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-6 pt-5 border-t border-[#E2E8F0]">
          <button
            type="button"
            onClick={() => setShowReview((prev) => !prev)}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#475569] hover:text-[#0F172A] transition-colors cursor-pointer"
          >
            {showReview ? (
              <ChevronUp className="w-4 h-4" aria-hidden="true" />
            ) : (
              <ChevronDown className="w-4 h-4" aria-hidden="true" />
            )}
            <span>{showReview ? 'Hide diagnostic breakdown' : 'Review diagnostic answers'}</span>
          </button>

          {showReview && (
            <div className="mt-4 space-y-3">
              {questions.map((q, idx) => {
                const outcome = analysis.questionOutcomes.find((o) => o.questionId === q.id);
                const isCorrect = outcome?.isCorrect ?? false;

                return (
                  <div
                    key={q.id}
                    className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-4 text-sm"
                  >
                    <div className="flex items-start gap-2.5">
                      {isCorrect ? (
                        <CheckCircle2
                          className="w-4 h-4 text-[#10B981] shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                      ) : (
                        <XCircle
                          className="w-4 h-4 text-[#EF4444] shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="font-medium text-[#0F172A]">
                          Q{idx + 1}. {q.question}
                        </p>
                        {!isCorrect && (
                          <p className="mt-1 text-xs text-[#64748B]">
                            Correct answer:{' '}
                            <span className="font-medium text-[#0F172A]">
                              {q.options[q.correctIndex]}
                            </span>
                          </p>
                        )}
                        <p className="mt-1 text-xs leading-relaxed text-[#475569]">
                          {outcome?.explanation || q.explanation}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <div className="glass-surface rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="font-display text-xl sm:text-2xl font-bold text-[#0F172A]">
            Are you ready to learn now?
          </h3>
          <p className="mt-1 text-sm text-[#475569]">
            Your mentor studio is calibrated to{' '}
            <span className="font-semibold text-[#0F172A]">{analysis.reasoningTier}</span> (Level{' '}
            <span className="font-mono tabular-nums">{analysis.reasoningLevel}/10</span>) with 3D flashcards and knowledge checks.
          </p>
        </div>

        <button
          type="button"
          onClick={onStartTeaching}
          disabled={isStartingLesson}
          className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] disabled:bg-[#CBD5E1] text-white font-semibold text-[15px] shadow-[0_10px_24px_-10px_rgba(79,70,229,0.65)] transition-colors shrink-0 cursor-pointer disabled:cursor-not-allowed"
        >
          {isStartingLesson ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              <span>Building Flashcards...</span>
            </>
          ) : (
            <>
              <span>Yes, Start Teaching</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </>
          )}
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl bg-[#FEF2F2] border border-[#FECACA] px-4 py-3 text-sm text-[#991B1B]"
        >
          {error}
        </div>
      )}
    </section>
  );
};
