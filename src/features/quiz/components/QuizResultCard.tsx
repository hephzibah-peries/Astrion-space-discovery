import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../../theme/colors';
import { QuizResultSummary } from '../types/quiz.types';

interface QuizResultCardProps {
  result: QuizResultSummary;
}

export const QuizResultCard: React.FC<QuizResultCardProps> = ({ result }) => {
  const accentColor =
    result.percentage >= 70
      ? colors.success
      : result.percentage >= 50
        ? colors.primary
        : colors.warning;

  return (
    <View style={styles.card}>
      <View style={[styles.scoreCircle, { borderColor: accentColor }]}>
        <Text style={[styles.percentageText, { color: accentColor }]}>
          {result.percentage}%
        </Text>
        <Text style={styles.scoreSubtext}>
          {result.score} / {result.totalQuestions}
        </Text>
      </View>

      <View style={styles.rankBadge}>
        <Ionicons name="trophy-outline" size={14} color="#FBBF24" />
        <Text style={styles.rankText}>{result.performanceTitle}</Text>
      </View>

      <Text style={styles.metaText}>
        {result.category} • {result.difficulty}
      </Text>
      <Text style={styles.messageText}>{result.performanceMessage}</Text>

      <View style={styles.statsGrid}>
        <View style={styles.statCell}>
          <Text style={styles.statLabel}>FINAL SCORE</Text>
          <Text style={styles.statValue}>
            {result.score} / {result.totalQuestions}
          </Text>
        </View>

        <View style={styles.statCell}>
          <Text style={styles.statLabel}>TOTAL QUESTIONS</Text>
          <Text style={styles.statValue}>{result.totalQuestions}</Text>
        </View>

        <View style={styles.statCell}>
          <Text style={styles.statLabel}>CORRECT</Text>
          <Text style={[styles.statValue, { color: colors.success }]}>
            {result.correctCount}
          </Text>
        </View>

        <View style={styles.statCell}>
          <Text style={styles.statLabel}>INCORRECT</Text>
          <Text style={[styles.statValue, { color: '#FCA5A5' }]}>
            {result.incorrectCount}
          </Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: 22,
    padding: 22,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    marginBottom: 20,
  },
  scoreCircle: {
    width: 126,
    height: 126,
    borderRadius: 63,
    borderWidth: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  percentageText: {
    fontSize: 32,
    fontWeight: '900',
  },
  scoreSubtext: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textSecondary,
    marginTop: 2,
  },
  rankBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 5,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: 'rgba(251, 191, 36, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(251, 191, 36, 0.35)',
    marginBottom: 10,
  },
  rankText: {
    color: '#FCD34D',
    fontSize: 13,
    fontWeight: '800',
  },
  metaText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.primary,
    marginBottom: 8,
  },
  messageText: {
    fontSize: 13,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 18,
  },
  statsGrid: {
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  statCell: {
    flex: 1,
    minWidth: '46%',
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.06)',
  },
  statLabel: {
    fontSize: 9,
    fontWeight: '800',
    color: colors.textMuted,
    letterSpacing: 0.7,
    marginBottom: 4,
  },
  statValue: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.textPrimary,
  },
});
