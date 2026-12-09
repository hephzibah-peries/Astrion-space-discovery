import React, { useMemo, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme/colors';
import { TabScreenProps } from '../navigation/navigation.types';
import { ConnectivityBanner } from '../features/offline/components/ConnectivityBanner';
import {
  QuizCategoryFilter,
  QuizDifficultyFilter,
} from '../features/quiz/types/quiz.types';
import {
  filterQuizQuestions,
  getSessionQuestionCount,
} from '../features/quiz/utils/quizUtils';
import { QuizCategoryCard } from '../features/quiz/components/QuizCategoryCard';
import { DifficultySelector } from '../features/quiz/components/DifficultySelector';

const CATEGORY_METADATA: Array<{
  category: QuizCategoryFilter;
  description: string;
  iconName: keyof typeof Ionicons.glyphMap;
}> = [
  {
    category: 'All Categories',
    description: 'Mixed challenge across every space science domain',
    iconName: 'sparkles-outline',
  },
  {
    category: 'Solar System',
    description: 'The Sun, Kuiper Belt, asteroid belt, and orbital structure',
    iconName: 'sunny-outline',
  },
  {
    category: 'Planets',
    description: 'Terrestrial worlds, gas giants, ice giants, and major moons',
    iconName: 'planet-outline',
  },
  {
    category: 'Space Exploration',
    description: 'Historic missions, rovers, telescopes, and deep-space probes',
    iconName: 'rocket-outline',
  },
  {
    category: 'Astronomy',
    description: 'Stars, galaxies, supernovae, black holes, and cosmology',
    iconName: 'telescope-outline',
  },
  {
    category: 'General Space Science',
    description: 'Gravity, orbital mechanics, light, and astrophysics fundamentals',
    iconName: 'school-outline',
  },
];

export const QuizHomeScreen: React.FC<TabScreenProps<'Quiz'>> = ({ navigation }) => {
  const [selectedCategory, setSelectedCategory] =
    useState<QuizCategoryFilter>('All Categories');
  const [selectedDifficulty, setSelectedDifficulty] =
    useState<QuizDifficultyFilter>('All Levels');

  const sessionQuestionCount = useMemo(
    () => getSessionQuestionCount(selectedCategory, selectedDifficulty),
    [selectedCategory, selectedDifficulty]
  );

  const handleStartQuiz = () => {
    if (sessionQuestionCount <= 0) return;
    navigation.navigate('QuizGameplay', {
      category: selectedCategory,
      difficulty: selectedDifficulty,
      sessionId: Date.now(),
    });
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        <ConnectivityBanner />

        {/* Header */}
        <View style={styles.header}>
          <View style={styles.badge}>
            <Ionicons name="checkmark-circle-outline" size={12} color={colors.success} />
            <Text style={styles.badgeText}>100% OFFLINE KNOWLEDGE CHALLENGE</Text>
          </View>
          <Text style={styles.title}>Space Quiz</Text>
          <Text style={styles.subtitle}>
            Test your astrophysics, planetary science, and space exploration knowledge anytime,
            even without internet access.
          </Text>
        </View>

        {/* Difficulty Selector */}
        <Text style={styles.sectionLabel}>SELECT DIFFICULTY LEVEL</Text>
        <DifficultySelector
          selectedDifficulty={selectedDifficulty}
          onSelect={setSelectedDifficulty}
        />

        {/* Category Selector */}
        <Text style={styles.sectionLabel}>SELECT TOPIC CATEGORY</Text>
        <View style={styles.categoryList}>
          {CATEGORY_METADATA.map((item) => {
            const count = filterQuizQuestions(item.category, selectedDifficulty).length;
            return (
              <QuizCategoryCard
                key={item.category}
                category={item.category}
                description={item.description}
                iconName={item.iconName}
                questionCount={count}
                isSelected={selectedCategory === item.category}
                onSelect={setSelectedCategory}
              />
            );
          })}
        </View>

        {/* Session Summary & Start CTA */}
        <View style={styles.summaryCard}>
          <View style={styles.summaryGrid}>
            <View style={styles.summaryCell}>
              <Text style={styles.summaryLabel}>CATEGORY</Text>
              <Text style={styles.summaryValue} numberOfLines={1}>
                {selectedCategory}
              </Text>
            </View>
            <View style={styles.summaryCell}>
              <Text style={styles.summaryLabel}>DIFFICULTY</Text>
              <Text style={styles.summaryValue}>{selectedDifficulty}</Text>
            </View>
            <View style={styles.summaryCell}>
              <Text style={styles.summaryLabel}>QUESTIONS</Text>
              <Text style={styles.summaryValueHighlight}>
                {sessionQuestionCount} {sessionQuestionCount === 1 ? 'Question' : 'Questions'}
              </Text>
            </View>
          </View>

          <TouchableOpacity
            style={[
              styles.startButton,
              sessionQuestionCount <= 0 && styles.startButtonDisabled,
            ]}
            onPress={handleStartQuiz}
            disabled={sessionQuestionCount <= 0}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel={`Start Space Quiz with ${sessionQuestionCount} questions`}
          >
            <Text style={styles.startButtonText}>Start Quiz Mission</Text>
            <Ionicons name="rocket" size={18} color={colors.background} />
          </TouchableOpacity>
        </View>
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
    marginBottom: 20,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    alignSelf: 'flex-start',
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 12,
    backgroundColor: colors.successBg,
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.3)',
    marginBottom: 8,
  },
  badgeText: {
    color: colors.success,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.9,
  },
  title: {
    fontSize: 28,
    fontWeight: '900',
    color: colors.textPrimary,
    letterSpacing: 0.8,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 19,
  },
  sectionLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: colors.textMuted,
    letterSpacing: 1,
    marginBottom: 10,
  },
  categoryList: {
    marginBottom: 12,
  },
  summaryCard: {
    backgroundColor: colors.surface,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  summaryGrid: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 14,
  },
  summaryCell: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderRadius: 12,
    padding: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.06)',
  },
  summaryLabel: {
    fontSize: 9,
    fontWeight: '800',
    color: colors.textMuted,
    letterSpacing: 0.6,
    marginBottom: 3,
  },
  summaryValue: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  summaryValueHighlight: {
    fontSize: 12,
    fontWeight: '800',
    color: colors.primary,
  },
  startButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: colors.primary,
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 18,
    minHeight: 48,
  },
  startButtonDisabled: {
    opacity: 0.45,
  },
  startButtonText: {
    color: colors.background,
    fontSize: 15,
    fontWeight: '800',
  },
});
