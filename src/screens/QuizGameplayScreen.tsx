import React, { useEffect, useRef } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme/colors';
import { MainStackScreenProps } from '../navigation/navigation.types';
import { ConnectivityBanner } from '../features/offline/components/ConnectivityBanner';
import { useQuiz } from '../features/quiz/hooks/useQuiz';
import { QuizProgress } from '../features/quiz/components/QuizProgress';
import { QuestionCard } from '../features/quiz/components/QuestionCard';
import { AnswerOption } from '../features/quiz/components/AnswerOption';

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

export const QuizGameplayScreen: React.FC<MainStackScreenProps<'QuizGameplay'>> = ({
  route,
  navigation,
}) => {
  const { category, difficulty } = route.params;
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);

  const {
    state,
    currentQuestion,
    totalQuestions,
    isLastQuestion,
    progress,
    resultSummary,
    selectOption,
    submitAnswer,
    nextQuestion,
  } = useQuiz(category, difficulty);

  useEffect(() => {
    if (state.isCompleted && totalQuestions > 0) {
      navigation.replace('QuizResults', { result: resultSummary });
    }
  }, [navigation, resultSummary, state.isCompleted, totalQuestions]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ y: 0, animated: true });
  }, [state.currentIndex]);

  const handleExitQuiz = () => {
    Alert.alert(
      'Exit Space Quiz?',
      'Your current quiz progress and score for this session will be lost.',
      [
        { text: 'Continue Quiz', style: 'cancel' },
        {
          text: 'Exit Quiz',
          style: 'destructive',
          onPress: () => navigation.goBack(),
        },
      ]
    );
  };

  if (!currentQuestion) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
        <View style={styles.emptyWrapper}>
          <Text style={styles.emptyTitle}>No Questions Available</Text>
          <Text style={styles.emptySubtitle}>
            No quiz questions matched the selected filter.
          </Text>
          <TouchableOpacity style={styles.primaryButton} onPress={() => navigation.goBack()}>
            <Text style={styles.primaryButtonText}>Return to Quiz Home</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const isSelectedCorrect =
    state.isSubmitted && state.selectedOption === currentQuestion.correctAnswer;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <ScrollView
        ref={scrollRef}
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        <ConnectivityBanner />

        {/* Top Bar */}
        <View style={styles.topBar}>
          <TouchableOpacity
            style={styles.exitButton}
            onPress={handleExitQuiz}
            activeOpacity={0.75}
            accessibilityRole="button"
            accessibilityLabel="Exit quiz"
          >
            <Ionicons name="close" size={16} color="#FCA5A5" />
            <Text style={styles.exitButtonText}>Exit Quiz</Text>
          </TouchableOpacity>

          <Text style={styles.filterBadge} numberOfLines={1}>
            {category} • {difficulty}
          </Text>
        </View>

        {/* Progress & Score */}
        <QuizProgress
          currentNumber={progress.currentNumber}
          totalQuestions={progress.totalQuestions}
          percentage={progress.percentage}
          score={state.score}
        />

        {/* Active Question */}
        <QuestionCard question={currentQuestion} />

        {/* Multiple-Choice Options */}
        <View style={styles.optionsList}>
          {currentQuestion.options.map((option, index) => (
            <AnswerOption
              key={`${currentQuestion.id}-${option}`}
              labelPrefix={OPTION_LETTERS[index] || String(index + 1)}
              optionText={option}
              isSelected={state.selectedOption === option}
              isSubmitted={state.isSubmitted}
              isCorrectAnswer={option === currentQuestion.correctAnswer}
              onSelect={() => selectOption(option)}
            />
          ))}
        </View>

        {/* Immediate Feedback & Explanation after submission */}
        {state.isSubmitted && (
          <View
            style={[
              styles.feedbackCard,
              isSelectedCorrect ? styles.feedbackCorrect : styles.feedbackIncorrect,
            ]}
          >
            <View style={styles.feedbackHeader}>
              <Ionicons
                name={isSelectedCorrect ? 'checkmark-circle' : 'alert-circle'}
                size={20}
                color={isSelectedCorrect ? colors.success : colors.error}
              />
              <Text
                style={[
                  styles.feedbackTitle,
                  { color: isSelectedCorrect ? colors.success : '#FCA5A5' },
                ]}
              >
                {isSelectedCorrect ? 'Correct Answer!' : 'Incorrect Answer'}
              </Text>
            </View>
            {!isSelectedCorrect && (
              <Text style={styles.correctAnswerNote}>
                Correct answer: <Text style={styles.boldText}>{currentQuestion.correctAnswer}</Text>
              </Text>
            )}
            <Text style={styles.explanationText}>{currentQuestion.explanation}</Text>
          </View>
        )}

        {/* Submit or Next Action */}
        {!state.isSubmitted ? (
          <TouchableOpacity
            style={[
              styles.primaryButton,
              state.selectedOption === null && styles.primaryButtonDisabled,
            ]}
            onPress={submitAnswer}
            disabled={state.selectedOption === null}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel="Submit selected answer"
          >
            <Text style={styles.primaryButtonText}>Submit Answer</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={styles.primaryButton}
            onPress={nextQuestion}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel={isLastQuestion ? 'Finish quiz and view results' : 'Go to next question'}
          >
            <Text style={styles.primaryButtonText}>
              {isLastQuestion ? 'Finish & View Results  →' : 'Next Question  →'}
            </Text>
          </TouchableOpacity>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  container: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 36,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 14,
  },
  exitButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingVertical: 7,
    paddingHorizontal: 11,
    borderRadius: 10,
    backgroundColor: 'rgba(239, 68, 68, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.3)',
    minHeight: 40,
  },
  exitButtonText: {
    color: '#FCA5A5',
    fontSize: 12,
    fontWeight: '700',
  },
  filterBadge: {
    flexShrink: 1,
    fontSize: 11,
    fontWeight: '700',
    color: colors.textSecondary,
  },
  optionsList: {
    marginBottom: 8,
  },
  feedbackCard: {
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    marginBottom: 16,
  },
  feedbackCorrect: {
    backgroundColor: colors.successBg,
    borderColor: 'rgba(16, 185, 129, 0.35)',
  },
  feedbackIncorrect: {
    backgroundColor: colors.errorBg,
    borderColor: 'rgba(239, 68, 68, 0.35)',
  },
  feedbackHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
  },
  feedbackTitle: {
    fontSize: 15,
    fontWeight: '800',
  },
  correctAnswerNote: {
    fontSize: 12,
    color: colors.textPrimary,
    marginBottom: 6,
  },
  boldText: {
    fontWeight: '800',
    color: colors.success,
  },
  explanationText: {
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 19,
  },
  primaryButton: {
    width: '100%',
    paddingVertical: 14,
    borderRadius: 14,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
  },
  primaryButtonDisabled: {
    opacity: 0.45,
  },
  primaryButtonText: {
    color: colors.background,
    fontSize: 15,
    fontWeight: '800',
  },
  emptyWrapper: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.textPrimary,
    marginBottom: 6,
  },
  emptySubtitle: {
    fontSize: 13,
    color: colors.textSecondary,
    marginBottom: 20,
    textAlign: 'center',
  },
});
