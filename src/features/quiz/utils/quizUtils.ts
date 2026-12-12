import { QUIZ_QUESTIONS } from '../data/quizQuestions';
import {
  DEFAULT_QUIZ_LENGTH,
  QUIZ_CATEGORIES,
  QuizCategoryFilter,
  QuizDifficultyFilter,
  QuizQuestion,
  QuizResultSummary,
} from '../types/quiz.types';

/**
 * Filters local quiz questions by category and difficulty level.
 */
export const filterQuizQuestions = (
  category: QuizCategoryFilter,
  difficulty: QuizDifficultyFilter,
  source: QuizQuestion[] = QUIZ_QUESTIONS
): QuizQuestion[] => {
  return source.filter((item) => {
    const matchesCategory = category === 'All Categories' || item.category === category;
    const matchesDifficulty = difficulty === 'All Levels' || item.difficulty === difficulty;
    return matchesCategory && matchesDifficulty;
  });
};

/**
 * Deterministically selects up to `limit` questions for a quiz session.
 * When "All Categories" is active, interleaves categories round-robin for variety
 * while keeping ordering predictable and testable.
 */
export const selectQuizQuestions = (
  category: QuizCategoryFilter,
  difficulty: QuizDifficultyFilter,
  limit = DEFAULT_QUIZ_LENGTH,
  source: QuizQuestion[] = QUIZ_QUESTIONS
): QuizQuestion[] => {
  const filtered = filterQuizQuestions(category, difficulty, source);
  if (limit <= 0 || filtered.length === 0) {
    return [];
  }

  if (category !== 'All Categories') {
    return filtered.slice(0, limit);
  }

  const buckets = new Map<string, QuizQuestion[]>();
  for (const cat of QUIZ_CATEGORIES) {
    buckets.set(cat, []);
  }
  for (const q of filtered) {
    const bucket = buckets.get(q.category);
    if (bucket) {
      bucket.push(q);
    }
  }

  const balanced: QuizQuestion[] = [];
  let round = 0;
  while (balanced.length < limit && balanced.length < filtered.length) {
    let addedInRound = false;
    for (const cat of QUIZ_CATEGORIES) {
      const bucket = buckets.get(cat) || [];
      if (round < bucket.length) {
        balanced.push(bucket[round]);
        addedInRound = true;
        if (balanced.length >= limit) break;
      }
    }
    if (!addedInRound) break;
    round += 1;
  }

  return balanced;
};

/**
 * Returns the number of questions that will be included in a session for a filter pair.
 */
export const getSessionQuestionCount = (
  category: QuizCategoryFilter,
  difficulty: QuizDifficultyFilter,
  limit = DEFAULT_QUIZ_LENGTH
): number => {
  return Math.min(limit, filterQuizQuestions(category, difficulty).length);
};

/**
 * Computes 1-based progress values and percentage (0-100) safely.
 */
export const calculateQuizProgress = (
  currentIndex: number,
  totalQuestions: number
): { currentNumber: number; totalQuestions: number; percentage: number } => {
  if (totalQuestions <= 0) {
    return { currentNumber: 0, totalQuestions: 0, percentage: 0 };
  }

  const clampedIndex = Math.max(0, Math.min(currentIndex, totalQuestions - 1));
  const currentNumber = clampedIndex + 1;
  const percentage = Math.round((currentNumber / totalQuestions) * 100);

  return {
    currentNumber,
    totalQuestions,
    percentage,
  };
};

/**
 * Returns a tailored performance rating and summary message for a quiz score.
 */
export const getPerformanceFeedback = (
  percentage: number
): { performanceTitle: string; performanceMessage: string } => {
  if (percentage >= 90) {
    return {
      performanceTitle: 'Mission Commander',
      performanceMessage:
        'Outstanding astrophysics mastery! You navigated these cosmic challenges with precision.',
    };
  }
  if (percentage >= 70) {
    return {
      performanceTitle: 'Orbital Specialist',
      performanceMessage:
        'Great job! You demonstrated strong space science knowledge across key mission topics.',
    };
  }
  if (percentage >= 50) {
    return {
      performanceTitle: 'Space Cadet',
      performanceMessage:
        'Solid effort! Review the explanations and try another round to sharpen your telemetry.',
    };
  }
  return {
    performanceTitle: 'Launchpad Explorer',
    performanceMessage:
      'Every mission begins with curiosity. Explore the Solar System tab and try again!',
  };
};

/**
 * Builds the final QuizResultSummary payload from session totals.
 */
export const buildQuizResultSummary = (params: {
  category: QuizCategoryFilter;
  difficulty: QuizDifficultyFilter;
  score: number;
  totalQuestions: number;
}): QuizResultSummary => {
  const totalQuestions = Math.max(0, params.totalQuestions);
  const correctCount = Math.max(0, Math.min(params.score, totalQuestions));
  const incorrectCount = Math.max(0, totalQuestions - correctCount);
  const percentage = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;
  const { performanceTitle, performanceMessage } = getPerformanceFeedback(percentage);

  return {
    category: params.category,
    difficulty: params.difficulty,
    score: correctCount,
    totalQuestions,
    correctCount,
    incorrectCount,
    percentage,
    performanceTitle,
    performanceMessage,
  };
};
