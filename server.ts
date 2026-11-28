import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import type {
  DiagnosticQuestion,
  FlashcardIconType,
  QuizAnalysisResult,
  ReasoningTier,
  TeachingStep,
} from './src/types/mentor.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const MODEL_NAME = 'gemini-4-hydrogen';

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error(
      'GEMINI_API_KEY is not configured. Please add your Gemini API key in Settings > Secrets.'
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function generateWithRetry<T>(fn: () => Promise<T>, retries = 2): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      if (attempt < retries) {
        await new Promise((resolve) => setTimeout(resolve, 400 * (attempt + 1)));
      }
    }
  }
  throw lastError;
}

const DIAGNOSTIC_QUIZ_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    questions: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          dimension: {
            type: Type.STRING,
            enum: ['Logic', 'Pattern Recognition', 'Depth'],
          },
          difficultyWeight: { type: Type.INTEGER },
          question: { type: Type.STRING },
          options: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
          correctIndex: { type: Type.INTEGER },
          explanation: { type: Type.STRING },
        },
        required: [
          'id',
          'dimension',
          'difficultyWeight',
          'question',
          'options',
          'correctIndex',
          'explanation',
        ],
      },
    },
  },
  required: ['questions'],
};

const QUIZ_ANALYSIS_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    logicScore: { type: Type.INTEGER },
    patternRecognitionScore: { type: Type.INTEGER },
    depthScore: { type: Type.INTEGER },
    reasoningLevel: {
      type: Type.INTEGER,
      description: 'Calibrated overall reasoning level from 1 to 10.',
    },
    reasoningTier: {
      type: Type.STRING,
      enum: ['Beginner', 'Analytical', 'Abstract Mastery'],
    },
    summaryInsight: {
      type: Type.STRING,
      description: 'Crisp 2-sentence summary of strengths and learning edge.',
    },
    recommendedFocus: {
      type: Type.STRING,
      description: 'Short 1-sentence focus for Lesson Step 1.',
    },
  },
  required: [
    'logicScore',
    'patternRecognitionScore',
    'depthScore',
    'reasoningLevel',
    'reasoningTier',
    'summaryInsight',
    'recommendedFocus',
  ],
};

const TEACH_STEP_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    lessonHeadline: {
      type: Type.STRING,
      description:
        'Large bold ChatGPT-style lesson headline, e.g., "Python Variables — Beginner Lesson" or "Newtonian Inertia — Analytical Lesson".',
    },
    subheading: {
      type: Type.STRING,
      description:
        'Numbered subheading for this single step, e.g., "1. Creating a Variable" or "2. Reassigning a Value".',
    },
    explanation: {
      type: Type.STRING,
      description:
        'Anti-brain-rot explanation: STRICTLY 2 to 3 crisp, crystal-clear sentences max focused on ONE small idea.',
    },
    visualConceptCard: {
      type: Type.OBJECT,
      properties: {
        title: {
          type: Type.STRING,
          description: 'Short visual diagram title, e.g., "Memory Box View" or "Cause & Effect Flow".',
        },
        nodes: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              label: {
                type: Type.STRING,
                description: 'Left or node label, e.g., "age" or "Input Mass".',
              },
              value: {
                type: Type.STRING,
                description: 'Stored/output value, e.g., "19" or "2x Force".',
              },
              role: {
                type: Type.STRING,
                description: 'Optional short tag like "Stored value" or "Output".',
              },
            },
            required: ['label', 'value'],
          },
          description: '2 to 4 visual boxes connected sequentially with arrows.',
        },
        caption: {
          type: Type.STRING,
          description: 'Short 1-sentence takeaway below the visual diagram.',
        },
      },
      required: ['title', 'nodes', 'caption'],
    },
    codeExample: {
      type: Type.OBJECT,
      properties: {
        language: {
          type: Type.STRING,
          description: 'Language or notation name, e.g., "python", "cpp", "math", "physics".',
        },
        title: {
          type: Type.STRING,
          description: 'Short snippet label, e.g., "Example" or "Worked Step".',
        },
        code: {
          type: Type.STRING,
          description: 'Clean, minimal 2–6 line code example or worked formula snippet.',
        },
      },
      required: ['language', 'title', 'code'],
    },
    checkInQuestion: {
      type: Type.STRING,
      description: 'Single crisp check-in question to verify understanding of this one idea.',
    },
  },
  required: [
    'lessonHeadline',
    'subheading',
    'explanation',
    'visualConceptCard',
    'codeExample',
    'checkInQuestion',
  ],
};

const CHECKIN_FEEDBACK_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    mentorFeedback: {
      type: Type.STRING,
      description: 'Crisp 2-sentence encouraging feedback on the student check-in answer.',
    },
    updatedReasoningLevel: { type: Type.INTEGER },
    updatedTier: {
      type: Type.STRING,
      enum: ['Beginner', 'Analytical', 'Abstract Mastery'],
    },
  },
  required: ['mentorFeedback', 'updatedReasoningLevel', 'updatedTier'],
};

function formatApiError(err: unknown): { status: number; message: string } {
  const message =
    err instanceof Error ? err.message : 'Unexpected server error calling Gemini API.';
  if (message.includes('GEMINI_API_KEY')) {
    return { status: 400, message };
  }
  if (message.includes('PERMISSION_DENIED') || message.includes('403')) {
    return {
      status: 403,
      message:
        'Gemini API permission denied. Please verify your API key in Settings > Secrets.',
    };
  }
  if (message.includes('RESOURCE_EXHAUSTED') || message.includes('429')) {
    return {
      status: 429,
      message:
        'Rate limit or quota reached on the Gemini API. Please wait a moment and try again.',
    };
  }
  if (message.includes('API_KEY_INVALID')) {
    return {
      status: 400,
      message: 'Invalid Gemini API key. Please check your key in Settings > Secrets.',
    };
  }
  return { status: 500, message };
}

const INTERNSHIP_CHAT_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    headline: {
      type: Type.STRING,
      description: 'Bold concise flashcard headline, e.g., "Sliding Window Optimization".',
    },
    subheading: {
      type: Type.STRING,
      description: 'Short numbered or scoped subheading, e.g., "1. Dynamic Window Shrink".',
    },
    text: {
      type: Type.STRING,
      description:
        'Crisp 2-sentence explanation or Socratic interview prompt. Never exceed 2-3 sentences.',
    },
    iconType: {
      type: Type.STRING,
      enum: ['algorithm', 'architecture', 'interview', 'code', 'resume'],
    },
    visualConceptCard: {
      type: Type.OBJECT,
      properties: {
        title: { type: Type.STRING },
        nodes: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              label: { type: Type.STRING },
              value: { type: Type.STRING },
              role: { type: Type.STRING },
            },
            required: ['label', 'value'],
          },
        },
        caption: { type: Type.STRING },
      },
      required: ['title', 'nodes', 'caption'],
    },
    codeExample: {
      type: Type.OBJECT,
      properties: {
        language: { type: Type.STRING },
        title: { type: Type.STRING },
        code: { type: Type.STRING },
      },
      required: ['language', 'title', 'code'],
    },
    knowledgeQuiz: {
      type: Type.OBJECT,
      properties: {
        question: { type: Type.STRING },
        options: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
        correctIndex: { type: Type.INTEGER },
        explanation: { type: Type.STRING },
      },
      required: ['question', 'options', 'correctIndex', 'explanation'],
    },
    followUpPills: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: '2 to 3 crisp pill button prompts for the student next action.',
    },
    readinessDelta: {
      type: Type.INTEGER,
      description: 'Readiness adjustment from -2 to 4 based on student progress.',
    },
  },
  required: ['headline', 'subheading', 'text', 'iconType', 'followUpPills', 'readinessDelta'],
};

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '6mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  // Step 2: Diagnostic MCQs (4–5 questions)
  app.post('/api/mentor/diagnostic-quiz', async (req, res) => {
    try {
      const { topic } = req.body as { topic?: string };
      const cleanTopic = (topic ?? '').trim();
      if (!cleanTopic) {
        res.status(400).json({ error: 'Please enter a topic to start.' });
        return;
      }

      const ai = getAiClient();
      const response = await generateWithRetry(() =>
        ai.models.generateContent({
          model: MODEL_NAME,
          contents: `Create a crisp 5-question diagnostic multiple-choice quiz for the topic: "${cleanTopic}".

Requirements:
- Q1: Foundational intuition (difficultyWeight 2-3, dimension "Depth")
- Q2: Logical deduction (difficultyWeight 4, dimension "Logic")
- Q3: Pattern recognition (difficultyWeight 5-6, dimension "Pattern Recognition")
- Q4: Causal mechanism (difficultyWeight 7, dimension "Depth" or "Logic")
- Q5: Higher-order reasoning / edge case (difficultyWeight 8-9, dimension "Pattern Recognition" or "Logic")
- Keep questions concise and clear (1–2 sentences), with 4 plausible options and 1 unambiguous correctIndex (0–3).`,
          config: {
            systemInstruction:
              'You are CognitoMentor, designing concise diagnostic multiple-choice questions to assess reasoning level.',
            responseMimeType: 'application/json',
            responseSchema: DIAGNOSTIC_QUIZ_SCHEMA,
            thinkingConfig: { thinkingLevel: ThinkingLevel.MEDIUM },
          },
        })
      );

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        throw new Error('Empty response received while generating diagnostic quiz.');
      }
      const parsed = JSON.parse(rawText) as { questions: DiagnosticQuestion[] };

      const normalizedQuestions: DiagnosticQuestion[] = (parsed.questions || [])
        .slice(0, 5)
        .map((q, idx) => ({
          id: q.id || `q-${idx + 1}`,
          dimension: q.dimension || 'Logic',
          difficultyWeight: Math.max(1, Math.min(10, Math.round(q.difficultyWeight || 5))),
          question: String(q.question || ''),
          options: Array.isArray(q.options) ? q.options.slice(0, 4).map(String) : [],
          correctIndex: Math.max(0, Math.min(3, Math.round(q.correctIndex ?? 0))),
          explanation: String(q.explanation || ''),
        }));

      res.json({ questions: normalizedQuestions });
    } catch (err) {
      const formatted = formatApiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // Step 3: Score Graph & Cognitive Analysis
  app.post('/api/mentor/analyze-quiz', async (req, res) => {
    try {
      const { topic, questions, selectedAnswers } = req.body as {
        topic: string;
        questions: DiagnosticQuestion[];
        selectedAnswers: Record<string, number>;
      };

      if (!topic || !Array.isArray(questions) || questions.length === 0) {
        res.status(400).json({ error: 'Invalid diagnostic quiz submission.' });
        return;
      }

      const outcomes = questions.map((q) => {
        const selected = selectedAnswers?.[q.id] ?? -1;
        return {
          questionId: q.id,
          dimension: q.dimension,
          difficultyWeight: q.difficultyWeight,
          question: q.question,
          isCorrect: selected === q.correctIndex,
          selectedIndex: selected,
          correctIndex: q.correctIndex,
          explanation: q.explanation,
        };
      });

      const correctCount = outcomes.filter((o) => o.isCorrect).length;

      const ai = getAiClient();
      const response = await generateWithRetry(() =>
        ai.models.generateContent({
          model: MODEL_NAME,
          contents: `Topic: "${topic}"
Score: ${correctCount}/${questions.length}

Question breakdown:
${outcomes
  .map(
    (o, i) =>
      `Q${i + 1} [${o.dimension}, Diff ${o.difficultyWeight}/10]: ${
        o.isCorrect ? 'CORRECT' : 'INCORRECT'
      }`
  )
  .join('\n')}

Compute calibrated scores (20–100) for Logic, Pattern Recognition, and Depth, plus Reasoning Level (1–10) and Reasoning Tier ("Beginner" for 1–3, "Analytical" for 4–7, "Abstract Mastery" for 8–10). Keep summaryInsight to 2 crisp sentences.`,
          config: {
            systemInstruction:
              'You are CognitoMentor, analyzing diagnostic quiz performance cleanly and encouragingly.',
            responseMimeType: 'application/json',
            responseSchema: QUIZ_ANALYSIS_SCHEMA,
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          },
        })
      );

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        throw new Error('Empty response received while analyzing scores.');
      }

      const parsed = JSON.parse(rawText) as Omit<
        QuizAnalysisResult,
        'correctCount' | 'totalQuestions' | 'questionOutcomes'
      >;

      const validTiers: ReasoningTier[] = ['Beginner', 'Analytical', 'Abstract Mastery'];
      const reasoningLevel = Math.max(
        1,
        Math.min(10, Math.round(parsed.reasoningLevel || 5))
      );

      const analysis: QuizAnalysisResult = {
        correctCount,
        totalQuestions: questions.length,
        logicScore: Math.max(15, Math.min(100, Math.round(parsed.logicScore || 55))),
        patternRecognitionScore: Math.max(
          15,
          Math.min(100, Math.round(parsed.patternRecognitionScore || 55))
        ),
        depthScore: Math.max(15, Math.min(100, Math.round(parsed.depthScore || 55))),
        reasoningLevel,
        reasoningTier: validTiers.includes(parsed.reasoningTier)
          ? parsed.reasoningTier
          : reasoningLevel <= 3
            ? 'Beginner'
            : reasoningLevel <= 7
              ? 'Analytical'
              : 'Abstract Mastery',
        summaryInsight: String(parsed.summaryInsight || ''),
        recommendedFocus: String(parsed.recommendedFocus || ''),
        questionOutcomes: outcomes.map((o) => ({
          questionId: o.questionId,
          isCorrect: o.isCorrect,
          selectedIndex: o.selectedIndex,
          correctIndex: o.correctIndex,
          explanation: o.explanation,
        })),
      };

      res.json({ analysis });
    } catch (err) {
      const formatted = formatApiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // Step 4: ChatGPT-Style Structured Step-by-Step Teaching (Anti-Brain-Rot Format)
  app.post('/api/mentor/teach-step', async (req, res) => {
    try {
      const { topic, analysis, completedSteps, userCheckInAnswer, action } = req.body as {
        topic: string;
        analysis: QuizAnalysisResult;
        completedSteps: TeachingStep[];
        userCheckInAnswer?: string;
        action: 'start' | 'check_in' | 'next_step';
      };

      if (!topic || !analysis || !Array.isArray(completedSteps)) {
        res.status(400).json({ error: 'Invalid teaching request.' });
        return;
      }

      const ai = getAiClient();

      if (action === 'check_in') {
        const currentStep = completedSteps[completedSteps.length - 1];
        if (!currentStep || !userCheckInAnswer?.trim()) {
          res.status(400).json({ error: 'Please write a short answer first.' });
          return;
        }

        const response = await generateWithRetry(() =>
          ai.models.generateContent({
            model: MODEL_NAME,
            contents: `Topic: "${topic}" (${analysis.reasoningTier}, Level ${analysis.reasoningLevel}/10)
Concept: ${currentStep.subheading}
Explanation: ${currentStep.explanation}
Check-in question: ${currentStep.checkInQuestion}
Learner answer: "${userCheckInAnswer.trim()}"

Give crisp, encouraging 2-sentence feedback validating what is right and gently clarifying any gap.`,
            config: {
              systemInstruction:
                'You are CognitoMentor, giving concise, warm Socratic feedback.',
              responseMimeType: 'application/json',
              responseSchema: CHECKIN_FEEDBACK_SCHEMA,
              thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            },
          })
        );

        const rawText = (response.text ?? '').trim();
        if (!rawText) {
          throw new Error('Empty response received while checking answer.');
        }
        const parsed = JSON.parse(rawText) as {
          mentorFeedback: string;
          updatedReasoningLevel: number;
          updatedTier: ReasoningTier;
        };

        res.json({
          mentorFeedback: parsed.mentorFeedback,
          updatedReasoningLevel: Math.max(
            1,
            Math.min(10, Math.round(parsed.updatedReasoningLevel || analysis.reasoningLevel))
          ),
          updatedTier: parsed.updatedTier || analysis.reasoningTier,
        });
        return;
      }

      const nextStepNum = completedSteps.length + 1;
      const priorSummary =
        completedSteps.length === 0
          ? 'None yet. Start with the clearest foundational entry concept.'
          : completedSteps
              .map(
                (s) =>
                  `${s.subheading}: ${s.explanation}${
                    s.userAnswer ? ` (Learner answered: "${s.userAnswer}")` : ''
                  }`
              )
              .join('\n');

      const response = await generateWithRetry(() =>
        ai.models.generateContent({
          model: MODEL_NAME,
          contents: `Topic: "${topic}"
Learner Calibration:
- Reasoning Tier: ${analysis.reasoningTier} (Level ${analysis.reasoningLevel}/10)
- Logic: ${analysis.logicScore}/100 | Pattern Recognition: ${analysis.patternRecognitionScore}/100 | Depth: ${analysis.depthScore}/100
- Recommended Start: ${analysis.recommendedFocus}

Steps already covered:
${priorSummary}

Generate Step ${nextStepNum} in strict Anti-Brain-Rot ChatGPT-style lesson format:
1. lessonHeadline: Bold clear title like "${topic} — ${analysis.reasoningTier} Lesson" (keep consistent or cleanly scoped to the module).
2. subheading: Numbered subheading starting with "${nextStepNum}. " (e.g., "${nextStepNum}. Creating a Variable").
3. explanation: STRICTLY 2 crisp, crystal-clear sentences explaining ONE idea only. Never write walls of text!
4. visualConceptCard: A simple visual box diagram (2 to 4 nodes) showing the concept visually—for instance label "age" with value "19" and role "Stored value", or step-by-step memory/process boxes!
5. codeExample: A clean 2–6 line code example (or worked formula/equation snippet for math/science) for the dark syntax-highlighted code block.
6. checkInQuestion: One quick, specific check-in question at the end of the step.`,
          config: {
            systemInstruction:
              'You are CognitoMentor, an ultra-clear educator who avoids walls of text and teaches one crisp visual concept at a time.',
            responseMimeType: 'application/json',
            responseSchema: TEACH_STEP_SCHEMA,
            thinkingConfig: { thinkingLevel: ThinkingLevel.MEDIUM },
          },
        })
      );

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        throw new Error('Empty response received while generating lesson step.');
      }
      const parsed = JSON.parse(rawText) as Omit<TeachingStep, 'stepNumber'>;

      const step: TeachingStep = {
        stepNumber: nextStepNum,
        lessonHeadline: String(
          parsed.lessonHeadline || `${topic} — ${analysis.reasoningTier} Lesson`
        ),
        subheading: String(parsed.subheading || `${nextStepNum}. Core Concept`),
        explanation: String(parsed.explanation || ''),
        visualConceptCard: {
          title: String(parsed.visualConceptCard?.title || 'Visual Concept Diagram'),
          nodes: Array.isArray(parsed.visualConceptCard?.nodes)
            ? parsed.visualConceptCard.nodes.slice(0, 4).map((n) => ({
                label: String(n.label || ''),
                value: String(n.value || ''),
                role: n.role ? String(n.role) : undefined,
              }))
            : [],
          caption: String(parsed.visualConceptCard?.caption || ''),
        },
        codeExample: parsed.codeExample?.code
          ? {
              language: String(parsed.codeExample.language || 'text'),
              title: String(parsed.codeExample.title || 'Example'),
              code: String(parsed.codeExample.code),
            }
          : undefined,
        checkInQuestion: String(parsed.checkInQuestion || ''),
      };

      res.json({ step });
    } catch (err) {
      const formatted = formatApiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // Active Spatial Internship Mentor Chat (Flashcards, Test My Knowledge, Mock Interview Mode, Code & Resume)
  app.post('/api/mentor/internship-chat', async (req, res) => {
    try {
      const {
        topic,
        readinessScore,
        mockInterviewMode,
        message,
        intent,
        codeSnippet,
        resumeAttachment,
        history,
      } = req.body as {
        topic?: string;
        readinessScore?: number;
        mockInterviewMode?: boolean;
        message?: string;
        intent?: 'chat' | 'test_knowledge' | 'edge_cases' | 'next_concept';
        codeSnippet?: { language: string; code: string };
        resumeAttachment?: {
          name: string;
          mimeType: string;
          textContent?: string;
          dataBase64?: string;
        };
        history?: Array<{ role: 'user' | 'mentor'; text: string }>;
      };

      const cleanTopic = (topic ?? 'Software Engineering Internships').trim();
      const userPrompt = (message ?? '').trim();
      if (!userPrompt && !codeSnippet?.code && !resumeAttachment?.name) {
        res.status(400).json({ error: 'Please enter a message, code snippet, or resume.' });
        return;
      }

      const historySummary = Array.isArray(history) && history.length > 0
        ? history
            .slice(-6)
            .map((h) => `${h.role === 'user' ? 'Student' : 'CognitoMentor'}: ${h.text}`)
            .join('\n')
        : 'Starting active session.';

      const modeContext = mockInterviewMode
        ? 'MOCK INTERVIEW MODE IS ACTIVE: Act as a sharp, supportive senior engineer conducting a realistic college internship interview. Evaluate any student answer briefly, probe trade-offs or Big-O complexity, and ask one focused follow-up interview question.'
        : 'MENTOR FLASHCARD MODE: Break down concepts into crisp, bite-sized 2-sentence flashcards with visual box diagrams and clean code examples.';

      const intentDirective =
        intent === 'test_knowledge'
          ? 'MANDATORY: Populate `knowledgeQuiz` with 1 sharp multiple-choice question (4 options, unambiguous correctIndex 0–3, 1-sentence explanation) testing the current concept.'
          : intent === 'edge_cases'
            ? 'Focus specifically on tricky internship interview edge cases and boundary conditions.'
            : intent === 'next_concept'
              ? 'Introduce the natural next bite-sized concept building on the conversation.'
              : 'Respond directly to the student input, code snippet, or resume.';

      const codePart = codeSnippet?.code
        ? `\n\nAttached ${codeSnippet.language || 'code'} snippet:\n\`\`\`${codeSnippet.language || ''}\n${codeSnippet.code}\n\`\`\``
        : '';

      const resumeTextPart = resumeAttachment?.textContent
        ? `\n\nAttached Resume (${resumeAttachment.name}):\n${resumeAttachment.textContent.slice(0, 8000)}`
        : resumeAttachment?.name
          ? `\n\nAttached Resume File: ${resumeAttachment.name}`
          : '';

      const promptText = `Topic: "${cleanTopic}"
Current Internship Readiness: ${readinessScore ?? 72}%
${modeContext}
${intentDirective}

Recent conversation:
${historySummary}

Student input: "${userPrompt || 'Please review my attached material.'}"${codePart}${resumeTextPart}

Output guidelines:
- Keep \`text\` strictly 2 crisp, high-signal sentences (zero walls of text).
- Include \`visualConceptCard\` (2–4 boxes) whenever explaining a mechanism, flow, or resume/interview framework.
- Include \`codeExample\` (2–6 lines) whenever coding/syntax helps.
- Provide 2–3 short \`followUpPills\` like "Test My Knowledge", "Walk Through Edge Cases", or "Next Concept".`;

      const parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = [];
      if (resumeAttachment?.dataBase64 && resumeAttachment.mimeType === 'application/pdf') {
        parts.push({
          inlineData: {
            mimeType: 'application/pdf',
            data: resumeAttachment.dataBase64,
          },
        });
      }
      parts.push({ text: promptText });

      const ai = getAiClient();
      const response = await generateWithRetry(() =>
        ai.models.generateContent({
          model: MODEL_NAME,
          contents: { parts },
          config: {
            systemInstruction:
              'You are CognitoMentor, an elite AI learning mentor for college students preparing for competitive internships.',
            responseMimeType: 'application/json',
            responseSchema: INTERNSHIP_CHAT_SCHEMA,
            thinkingConfig: { thinkingLevel: ThinkingLevel.MEDIUM },
          },
        })
      );

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        throw new Error('Empty response received from CognitoMentor.');
      }

      const parsed = JSON.parse(rawText) as {
        headline: string;
        subheading: string;
        text: string;
        iconType: FlashcardIconType;
        visualConceptCard?: {
          title: string;
          nodes: Array<{ label: string; value: string; role?: string }>;
          caption: string;
        };
        codeExample?: { language: string; title: string; code: string };
        knowledgeQuiz?: {
          question: string;
          options: string[];
          correctIndex: number;
          explanation: string;
        };
        followUpPills: string[];
        readinessDelta: number;
      };

      const validIcons: FlashcardIconType[] = [
        'algorithm',
        'architecture',
        'interview',
        'code',
        'resume',
      ];

      res.json({
        reply: {
          headline: String(parsed.headline || cleanTopic),
          subheading: String(parsed.subheading || 'Key Insight'),
          text: String(parsed.text || ''),
          iconType: validIcons.includes(parsed.iconType)
            ? parsed.iconType
            : mockInterviewMode
              ? 'interview'
              : 'algorithm',
          visualConceptCard:
            parsed.visualConceptCard && Array.isArray(parsed.visualConceptCard.nodes)
              ? {
                  title: String(parsed.visualConceptCard.title || 'Visual Model'),
                  nodes: parsed.visualConceptCard.nodes.slice(0, 4).map((n) => ({
                    label: String(n.label || ''),
                    value: String(n.value || ''),
                    role: n.role ? String(n.role) : undefined,
                  })),
                  caption: String(parsed.visualConceptCard.caption || ''),
                }
              : undefined,
          codeExample: parsed.codeExample?.code
            ? {
                language: String(parsed.codeExample.language || 'python'),
                title: String(parsed.codeExample.title || 'Example'),
                code: String(parsed.codeExample.code),
              }
            : undefined,
          knowledgeQuiz:
            parsed.knowledgeQuiz && Array.isArray(parsed.knowledgeQuiz.options)
              ? {
                  question: String(parsed.knowledgeQuiz.question || ''),
                  options: parsed.knowledgeQuiz.options.slice(0, 4).map(String),
                  correctIndex: Math.max(
                    0,
                    Math.min(3, Math.round(parsed.knowledgeQuiz.correctIndex ?? 0))
                  ),
                  explanation: String(parsed.knowledgeQuiz.explanation || ''),
                }
              : undefined,
          followUpPills: Array.isArray(parsed.followUpPills)
            ? parsed.followUpPills.slice(0, 3).map(String)
            : ['Test My Knowledge', 'Walk Through Edge Cases', 'Next Concept'],
          readinessDelta: Math.max(-2, Math.min(4, Math.round(parsed.readinessDelta ?? 1))),
        },
      });
    } catch (err) {
      const formatted = formatApiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  const isProduction = process.env.NODE_ENV === 'production';

  if (!isProduction) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('/{*splat}', (_req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`CognitoMentor server listening on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start CognitoMentor server:', err);
  process.exit(1);
});
