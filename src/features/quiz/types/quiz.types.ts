export type QuizCategory =
  | 'Solar System'
  | 'Planets'
  | 'Space Exploration'
  | 'Astronomy'
  | 'General Space Science';

export type QuizCategoryFilter = QuizCategory | 'All Categories';

export type QuizDifficulty = 'Easy' | 'Medium' | 'Hard';

export type QuizDifficultyFilter = QuizDifficulty | 'All Levels';

export const QUIZ_CATEGORIES: QuizCategory[] = [
  'Solar System',
  'Planets',
  'Space Exploration',
  'Astronomy',
  'General Space Science',
];

export const QUIZ_DIFFICULTIES: QuizDifficulty[] = ['Easy', 'Medium', 'Hard'];

export const DEFAULT_QUIZ_LENGTH = 10;

export interface QuizQuestion {
  id: string;
  question: string;
  options: [string, string, string, string];
  correctAnswer: string;
  explanation: string;
  category: QuizCategory;
  difficulty: QuizDifficulty;
}

export interface QuizAnswerRecord {
  questionId: string;
  selectedOption: string;
  isCorrect: boolean;
}

export interface QuizSessionState {
  questions: QuizQuestion[];
  currentIndex: number;
  selectedOption: string | null;
  isSubmitted: boolean;
  score: number;
  answers: QuizAnswerRecord[];
  isCompleted: boolean;
  category: QuizCategoryFilter;
  difficulty: QuizDifficultyFilter;
}

export interface QuizResultSummary {
  category: QuizCategoryFilter;
  difficulty: QuizDifficultyFilter;
  score: number;
  totalQuestions: number;
  correctCount: number;
  incorrectCount: number;
  percentage: number;
  performanceTitle: string;
  performanceMessage: string;
}
