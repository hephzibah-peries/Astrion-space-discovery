import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../../theme/colors';

interface AnswerOptionProps {
  labelPrefix: string;
  optionText: string;
  isSelected: boolean;
  isSubmitted: boolean;
  isCorrectAnswer: boolean;
  onSelect: () => void;
}

export const AnswerOption: React.FC<AnswerOptionProps> = ({
  labelPrefix,
  optionText,
  isSelected,
  isSubmitted,
  isCorrectAnswer,
  onSelect,
}) => {
  const showAsCorrect = isSubmitted && isCorrectAnswer;
  const showAsIncorrect = isSubmitted && isSelected && !isCorrectAnswer;
  const isDimmed = isSubmitted && !isCorrectAnswer && !isSelected;

  return (
    <TouchableOpacity
      style={[
        styles.option,
        !isSubmitted && isSelected && styles.selectedOption,
        showAsCorrect && styles.correctOption,
        showAsIncorrect && styles.incorrectOption,
        isDimmed && styles.dimmedOption,
      ]}
      onPress={onSelect}
      disabled={isSubmitted}
      activeOpacity={0.78}
      accessibilityRole="button"
      accessibilityLabel={`Option ${labelPrefix}: ${optionText}`}
      accessibilityState={{ selected: isSelected, disabled: isSubmitted }}
    >
      <View
        style={[
          styles.prefixBadge,
          !isSubmitted && isSelected && styles.prefixBadgeSelected,
          showAsCorrect && styles.prefixBadgeCorrect,
          showAsIncorrect && styles.prefixBadgeIncorrect,
        ]}
      >
        <Text
          style={[
            styles.prefixText,
            !isSubmitted && isSelected && styles.prefixTextSelected,
            showAsCorrect && styles.prefixTextCorrect,
            showAsIncorrect && styles.prefixTextIncorrect,
          ]}
        >
          {labelPrefix}
        </Text>
      </View>

      <Text
        style={[
          styles.optionText,
          showAsCorrect && styles.correctText,
          showAsIncorrect && styles.incorrectText,
        ]}
      >
        {optionText}
      </Text>

      {showAsCorrect && (
        <Ionicons name="checkmark-circle" size={20} color={colors.success} />
      )}
      {showAsIncorrect && (
        <Ionicons name="close-circle" size={20} color={colors.error} />
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.surface,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1.5,
    borderColor: colors.border,
    marginBottom: 10,
    minHeight: 54,
  },
  selectedOption: {
    borderColor: colors.primary,
    backgroundColor: 'rgba(56, 189, 248, 0.12)',
  },
  correctOption: {
    borderColor: colors.success,
    backgroundColor: colors.successBg,
  },
  incorrectOption: {
    borderColor: colors.error,
    backgroundColor: colors.errorBg,
  },
  dimmedOption: {
    opacity: 0.55,
  },
  prefixBadge: {
    width: 30,
    height: 30,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  prefixBadgeSelected: {
    backgroundColor: 'rgba(56, 189, 248, 0.25)',
  },
  prefixBadgeCorrect: {
    backgroundColor: 'rgba(16, 185, 129, 0.25)',
  },
  prefixBadgeIncorrect: {
    backgroundColor: 'rgba(239, 68, 68, 0.25)',
  },
  prefixText: {
    fontSize: 13,
    fontWeight: '800',
    color: colors.textSecondary,
  },
  prefixTextSelected: {
    color: colors.primary,
  },
  prefixTextCorrect: {
    color: colors.success,
  },
  prefixTextIncorrect: {
    color: '#FCA5A5',
  },
  optionText: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
    lineHeight: 20,
  },
  correctText: {
    color: '#A7F3D0',
  },
  incorrectText: {
    color: '#FECACA',
  },
});
