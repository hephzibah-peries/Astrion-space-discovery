import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { colors } from '../../../theme/colors';
import { QUIZ_DIFFICULTIES, QuizDifficultyFilter } from '../types/quiz.types';

interface DifficultySelectorProps {
  selectedDifficulty: QuizDifficultyFilter;
  onSelect: (difficulty: QuizDifficultyFilter) => void;
}

const OPTIONS: QuizDifficultyFilter[] = ['All Levels', ...QUIZ_DIFFICULTIES];

const getAccentColor = (option: QuizDifficultyFilter): string => {
  switch (option) {
    case 'Easy':
      return colors.success;
    case 'Medium':
      return colors.primary;
    case 'Hard':
      return colors.warning;
    default:
      return colors.accentPurple;
  }
};

export const DifficultySelector: React.FC<DifficultySelectorProps> = ({
  selectedDifficulty,
  onSelect,
}) => {
  return (
    <View style={styles.row}>
      {OPTIONS.map((option) => {
        const isSelected = option === selectedDifficulty;
        const accent = getAccentColor(option);
        return (
          <TouchableOpacity
            key={option}
            style={[
              styles.chip,
              isSelected && {
                borderColor: accent,
                backgroundColor: 'rgba(56, 189, 248, 0.12)',
              },
            ]}
            onPress={() => onSelect(option)}
            activeOpacity={0.75}
            accessibilityRole="button"
            accessibilityLabel={`Difficulty ${option}`}
            accessibilityState={{ selected: isSelected }}
          >
            <Text style={[styles.chipText, isSelected && { color: accent }]}>{option}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 18,
  },
  chip: {
    flexGrow: 1,
    minWidth: '22%',
    paddingVertical: 11,
    paddingHorizontal: 10,
    borderRadius: 12,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 44,
  },
  chipText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textSecondary,
  },
});
