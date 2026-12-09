import { useCallback, useMemo, useReducer } from 'react';
import {
  DEFAULT_QUIZ_LENGTH,
  QuizCategoryFilter,
  QuizDifficultyFilter,
  QuizQuestion,
  QuizSessionState,
} from '../types/quiz.types';
import {
  buildQuizResultSummary,
  calculateQuizProgress,
  selectQuizQuestions,
} from '../utils/quizUtils';

export type QuizAction =
  | { type: 'SELECT_OPTION'; option: string }
  | { type: 'SUBMIT_ANSWER' }
  | { type: 'NEXT_QUESTION' }
  | {
      type: 'RESTART_QUIZ';
      category: QuizCategoryFilter;
      difficulty: QuizDifficultyFilter;
      questions?: QuizQuestion[];
    };

export const createInitialQuizState = (
  category: QuizCategoryFilter,
  difficulty: QuizDifficultyFilter,
  questionsOverride?: QuizQuestion[]
): QuizSessionState => {
  const questions =
    questionsOverride ?? selectQuizQuestions(category, difficulty, DEFAULT_QUIZ_LENGTH);

  return {
    questions,
    currentIndex: 0,
    selectedOption: null,
    isSubmitted: false,
    score: 0,
    answers: [],
    isCompleted: questions.length === 0,
    category,
    difficulty,
  };
};

export const quizReducer = (
  state: QuizSessionState,
  action: QuizAction
): QuizSessionState => {
  switch (action.type) {
    case 'SELECT_OPTION': {
      // Lock options after submission or completion
      if (state.isSubmitted || state.isCompleted) {
        return state;
      }
      const currentQuestion = state.questions[state.currentIndex];
      if (!currentQuestion || !currentQuestion.options.includes(action.option)) {
        return state;
      }
      return {
        ...state,
        selectedOption: action.option,
      };
    }

    case 'SUBMIT_ANSWER': {
      if (state.isSubmitted || state.isCompleted || state.selectedOption === null) {
        return state;
      }
      const currentQuestion = state.questions[state.currentIndex];
      if (!currentQuestion) {
        return state;
      }
      // Extra guard: never score the same question twice
      if (state.answers.some((entry) => entry.questionId === currentQuestion.id)) {
        return state;
      }

      const isCorrect = state.selectedOption === currentQuestion.correctAnswer;
      return {
        ...state,
        isSubmitted: true,
        score: isCorrect ? state.score + 1 : state.score,
        answers: [
          ...state.answers,
          {
            questionId: currentQuestion.id,
            selectedOption: state.selectedOption,
            isCorrect,
          },
        ],
      };
    }

    case 'NEXT_QUESTION': {
      // Prevent skipping unanswered questions or navigating out of bounds
      if (!state.isSubmitted || state.isCompleted) {
        return state;
      }
      const isLast = state.currentIndex >= state.questions.length - 1;
      if (isLast) {
        return {
          ...state,
          isCompleted: true,
        };
      }
      return {
        ...state,
        currentIndex: state.currentIndex + 1,
        selectedOption: null,
        isSubmitted: false,
      };
    }

    case 'RESTART_QUIZ': {
      return createInitialQuizState(action.category, action.difficulty, action.questions);
    }

    default:
      return state;
  }
};

export const useQuiz = (
  category: QuizCategoryFilter,
  difficulty: QuizDifficultyFilter
) => {
  const [state, dispatch] = useReducer(
    quizReducer,
    undefined,
    () => createInitialQuizState(category, difficulty)
  );

  const currentQuestion = state.questions[state.currentIndex] || null;
  const totalQuestions = state.questions.length;
  const isLastQuestion = totalQuestions > 0 && state.currentIndex >= totalQuestions - 1;

  const progress = useMemo(
    () => calculateQuizProgress(state.currentIndex, totalQuestions),
    [state.currentIndex, totalQuestions]
  );

  const resultSummary = useMemo(
    () =>
      buildQuizResultSummary({
        category: state.category,
        difficulty: state.difficulty,
        score: state.score,
        totalQuestions,
      }),
    [state.category, state.difficulty, state.score, totalQuestions]
  );

  const selectOption = useCallback((option: string) => {
    dispatch({ type: 'SELECT_OPTION', option });
  }, []);

  const submitAnswer = useCallback(() => {
    dispatch({ type: 'SUBMIT_ANSWER' });
  }, []);

  const nextQuestion = useCallback(() => {
    dispatch({ type: 'NEXT_QUESTION' });
  }, []);

  const restartQuiz = useCallback(
    (nextCategory = category, nextDifficulty = difficulty) => {
      dispatch({
        type: 'RESTART_QUIZ',
        category: nextCategory,
        difficulty: nextDifficulty,
      });
    },
    [category, difficulty]
  );

  return {
    state,
    currentQuestion,
    totalQuestions,
    isLastQuestion,
    progress,
    resultSummary,
    selectOption,
    submitAnswer,
    nextQuestion,
    restartQuiz,
  };
};
