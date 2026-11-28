import type { LearningSession } from '../types/mentor';

export type MilestoneIconKey =
  | 'compass'
  | 'layers'
  | 'award'
  | 'brain'
  | 'target'
  | 'check'
  | 'zap'
  | 'book';

export interface MasteryMilestone {
  id: string;
  title: string;
  category: 'Topic Completion' | 'Reasoning Tier' | 'Cognitive Edge';
  description: string;
  unlocked: boolean;
  progressLabel: string;
  progressPercent: number;
  iconKey: MilestoneIconKey;
}

export function computeMasteryMilestones(sessions: LearningSession[]): MasteryMilestone[] {
  const completedSessions = sessions.filter((s) => s.analysis !== null);
  const completedCount = completedSessions.length;

  const uniqueTopics = new Set(
    completedSessions.map((s) => s.topic.trim().toLowerCase()).filter(Boolean)
  ).size;

  const maxLevel = completedSessions.reduce(
    (max, s) => Math.max(max, s.reasoningLevel),
    0
  );

  const hasAnalytical = completedSessions.some(
    (s) =>
      s.reasoningTier === 'Analytical' ||
      s.reasoningTier === 'Abstract Mastery' ||
      s.reasoningLevel >= 4
  );

  const hasAbstractMastery = completedSessions.some(
    (s) => s.reasoningTier === 'Abstract Mastery' || s.reasoningLevel >= 8
  );

  const totalConceptsStudied = sessions.reduce((sum, s) => {
    const mentorCards = (s.chatMessages ?? []).filter((m) => m.role === 'mentor').length;
    return sum + Math.max(s.lessonSteps.length, mentorCards);
  }, 0);

  const totalCheckInsAnswered = sessions.reduce((sum, s) => {
    const stepChecks = s.lessonSteps.filter((step) => Boolean(step.userAnswer)).length;
    const inlineQuizChecks = (s.chatMessages ?? []).filter(
      (m) => m.knowledgeQuiz && typeof m.knowledgeQuiz.selectedIndex === 'number'
    ).length;
    return sum + stepChecks + inlineQuizChecks;
  }, 0);

  const maxLogicScore = completedSessions.reduce(
    (max, s) => Math.max(max, s.analysis?.logicScore ?? 0),
    0
  );

  const maxPatternScore = completedSessions.reduce(
    (max, s) => Math.max(max, s.analysis?.patternRecognitionScore ?? 0),
    0
  );

  return [
    {
      id: 'first-calibration',
      title: 'First Calibration',
      category: 'Topic Completion',
      description: 'Complete your first diagnostic quiz on any topic.',
      unlocked: completedCount >= 1,
      progressLabel: `${Math.min(completedCount, 1)} / 1 topic`,
      progressPercent: completedCount >= 1 ? 100 : 0,
      iconKey: 'compass',
    },
    {
      id: 'multi-domain-explorer',
      title: 'Multi-Domain Explorer',
      category: 'Topic Completion',
      description: 'Complete diagnostics across 3 distinct subjects.',
      unlocked: uniqueTopics >= 3,
      progressLabel: `${Math.min(uniqueTopics, 3)} / 3 topics`,
      progressPercent: Math.min(100, Math.round((uniqueTopics / 3) * 100)),
      iconKey: 'layers',
    },
    {
      id: 'polymath-scholar',
      title: 'Polymath Scholar',
      category: 'Topic Completion',
      description: 'Complete diagnostics across 5 distinct subjects.',
      unlocked: uniqueTopics >= 5,
      progressLabel: `${Math.min(uniqueTopics, 5)} / 5 topics`,
      progressPercent: Math.min(100, Math.round((uniqueTopics / 5) * 100)),
      iconKey: 'award',
    },
    {
      id: 'analytical-thinker',
      title: 'Analytical Thinker',
      category: 'Reasoning Tier',
      description: 'Reach the Analytical reasoning tier (Level 4+).',
      unlocked: hasAnalytical,
      progressLabel: hasAnalytical ? 'Reached' : `Level ${maxLevel} / 4`,
      progressPercent: hasAnalytical ? 100 : Math.min(95, Math.round((maxLevel / 4) * 100)),
      iconKey: 'brain',
    },
    {
      id: 'abstract-master',
      title: 'Abstract Master',
      category: 'Reasoning Tier',
      description: 'Reach the Abstract Mastery reasoning tier (Level 8+).',
      unlocked: hasAbstractMastery,
      progressLabel: hasAbstractMastery ? 'Reached' : `Level ${maxLevel} / 8`,
      progressPercent: hasAbstractMastery
        ? 100
        : Math.min(95, Math.round((maxLevel / 8) * 100)),
      iconKey: 'zap',
    },
    {
      id: 'active-learner',
      title: 'Active Builder',
      category: 'Topic Completion',
      description: 'Study 5 structured flashcards across topics.',
      unlocked: totalConceptsStudied >= 5,
      progressLabel: `${Math.min(totalConceptsStudied, 5)} / 5 cards`,
      progressPercent: Math.min(100, Math.round((totalConceptsStudied / 5) * 100)),
      iconKey: 'book',
    },
    {
      id: 'socratic-responder',
      title: 'Socratic Precision',
      category: 'Cognitive Edge',
      description: 'Answer 3 knowledge checks or lesson prompts.',
      unlocked: totalCheckInsAnswered >= 3,
      progressLabel: `${Math.min(totalCheckInsAnswered, 3)} / 3 checks`,
      progressPercent: Math.min(100, Math.round((totalCheckInsAnswered / 3) * 100)),
      iconKey: 'check',
    },
    {
      id: 'logic-peak',
      title: 'Logic Vanguard',
      category: 'Cognitive Edge',
      description: 'Score 80% or higher in Logic on any topic.',
      unlocked: maxLogicScore >= 80,
      progressLabel: `${Math.min(maxLogicScore, 80)}% / 80%`,
      progressPercent: Math.min(100, Math.round((maxLogicScore / 80) * 100)),
      iconKey: 'target',
    },
    {
      id: 'pattern-peak',
      title: 'Pattern Architect',
      category: 'Cognitive Edge',
      description: 'Score 80% or higher in Pattern Recognition.',
      unlocked: maxPatternScore >= 80,
      progressLabel: `${Math.min(maxPatternScore, 80)}% / 80%`,
      progressPercent: Math.min(100, Math.round((maxPatternScore / 80) * 100)),
      iconKey: 'layers',
    },
  ];
}
