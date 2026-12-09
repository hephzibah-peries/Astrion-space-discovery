import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../../theme/colors';
import { QuizCategoryFilter } from '../types/quiz.types';

interface QuizCategoryCardProps {
  category: QuizCategoryFilter;
  description: string;
  iconName: keyof typeof Ionicons.glyphMap;
  questionCount: number;
  isSelected: boolean;
  onSelect: (category: QuizCategoryFilter) => void;
}

export const QuizCategoryCard: React.FC<QuizCategoryCardProps> = ({
  category,
  description,
  iconName,
  questionCount,
  isSelected,
  onSelect,
}) => {
  return (
    <TouchableOpacity
      style={[styles.card, isSelected && styles.cardSelected]}
      onPress={() => onSelect(category)}
      activeOpacity={0.78}
      accessibilityRole="button"
      accessibilityLabel={`Select category ${category}, ${questionCount} questions`}
      accessibilityState={{ selected: isSelected }}
    >
      <View style={[styles.iconBox, isSelected && styles.iconBoxSelected]}>
        <Ionicons
          name={iconName}
          size={20}
          color={isSelected ? colors.primary : colors.textSecondary}
        />
      </View>

      <View style={styles.textGroup}>
        <Text style={[styles.title, isSelected && styles.titleSelected]}>{category}</Text>
        <Text style={styles.description} numberOfLines={2}>
          {description}
        </Text>
      </View>

      <View style={[styles.countPill, isSelected && styles.countPillSelected]}>
        <Text style={[styles.countText, isSelected && styles.countTextSelected]}>
          {questionCount}Q
        </Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 10,
    minHeight: 68,
  },
  cardSelected: {
    borderColor: colors.primary,
    backgroundColor: 'rgba(56, 189, 248, 0.1)',
  },
  iconBox: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBoxSelected: {
    backgroundColor: 'rgba(56, 189, 248, 0.16)',
  },
  textGroup: {
    flex: 1,
  },
  title: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.textPrimary,
    marginBottom: 2,
  },
  titleSelected: {
    color: colors.primary,
  },
  description: {
    fontSize: 12,
    color: colors.textSecondary,
    lineHeight: 16,
  },
  countPill: {
    paddingVertical: 4,
    paddingHorizontal: 9,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  countPillSelected: {
    backgroundColor: 'rgba(56, 189, 248, 0.2)',
  },
  countText: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.textMuted,
  },
  countTextSelected: {
    color: colors.primary,
  },
});
