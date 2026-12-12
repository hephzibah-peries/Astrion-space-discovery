import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { colors } from '../theme/colors';
import { MainStackScreenProps } from '../navigation/navigation.types';
import { ConnectivityBanner } from '../features/offline/components/ConnectivityBanner';
import { QuizResultCard } from '../features/quiz/components/QuizResultCard';

export const QuizResultsScreen: React.FC<MainStackScreenProps<'QuizResults'>> = ({
  route,
  navigation,
}) => {
  const { result } = route.params;

  const handleRestartQuiz = () => {
    navigation.replace('QuizGameplay', {
      category: result.category,
      difficulty: result.difficulty,
      sessionId: Date.now(),
    });
  };

  const handleReturnQuizHome = () => {
    navigation.navigate('MainTabs', { screen: 'Quiz' });
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        <ConnectivityBanner />

        <View style={styles.header}>
          <Text style={styles.badge}>✦ MISSION DEBRIEF</Text>
          <Text style={styles.title}>Quiz Results</Text>
          <Text style={styles.subtitle}>
            Review your offline space science performance summary
          </Text>
        </View>

        <QuizResultCard result={result} />

        <TouchableOpacity
          style={styles.restartButton}
          onPress={handleRestartQuiz}
          activeOpacity={0.8}
          accessibilityRole="button"
          accessibilityLabel="Restart Quiz"
        >
          <Feather name="refresh-cw" size={18} color={colors.background} />
          <Text style={styles.restartButtonText}>Restart Quiz</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.homeButton}
          onPress={handleReturnQuizHome}
          activeOpacity={0.8}
          accessibilityRole="button"
          accessibilityLabel="Return to Quiz Home"
        >
          <Text style={styles.homeButtonText}>Return to Quiz Home</Text>
        </TouchableOpacity>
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
    paddingTop: 16,
    paddingBottom: 36,
  },
  header: {
    marginBottom: 18,
  },
  badge: {
    color: colors.primary,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.2,
    marginBottom: 4,
  },
  title: {
    fontSize: 28,
    fontWeight: '900',
    color: colors.textPrimary,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  restartButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: colors.primary,
    borderRadius: 14,
    paddingVertical: 14,
    minHeight: 48,
    marginBottom: 12,
  },
  restartButtonText: {
    color: colors.background,
    fontSize: 15,
    fontWeight: '800',
  },
  homeButton: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
  },
  homeButtonText: {
    color: colors.textPrimary,
    fontSize: 14,
    fontWeight: '700',
  },
});
