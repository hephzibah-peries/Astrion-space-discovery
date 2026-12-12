import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { colors, radii, spacing, touchTargets, typography } from '../../../theme';

interface ApodEmptyStateProps {
  onRefresh: () => void;
  isOffline?: boolean;
}

export const ApodEmptyState: React.FC<ApodEmptyStateProps> = ({
  onRefresh,
  isOffline = false,
}) => {
  return (
    <View style={styles.card} accessibilityRole="summary">
      <View style={styles.iconCircle}>
        <Feather name="compass" size={28} color={colors.primary} />
      </View>

      <Text style={styles.title}>No Discovery Available Yet</Text>
      <Text style={styles.subtitle}>
        {isOffline
          ? 'No cached Astronomy Picture of the Day was found on this device. Connect to the internet and refresh to download NASA discoveries.'
          : 'No NASA Astronomy Picture of the Day record is currently loaded. Tap below to fetch the latest observation.'}
      </Text>

      <TouchableOpacity
        style={styles.refreshButton}
        onPress={onRefresh}
        activeOpacity={0.8}
        accessibilityRole="button"
        accessibilityLabel="Fetch NASA Astronomy Picture of the Day"
      >
        <Feather name="refresh-cw" size={16} color={colors.background} />
        <Text style={styles.refreshButtonText}>Refresh Discoveries</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    padding: spacing.xl,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    marginBottom: spacing.xxl,
  },
  iconCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(56, 189, 248, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.35)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  title: {
    ...typography.cardTitle,
    color: colors.textPrimary,
    marginBottom: spacing.sm,
    textAlign: 'center',
  },
  subtitle: {
    ...typography.caption,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: spacing.lg,
  },
  refreshButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    backgroundColor: colors.primary,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xl,
    borderRadius: radii.md,
    minHeight: touchTargets.recommendedHeight,
    width: '100%',
  },
  refreshButtonText: {
    ...typography.button,
    color: colors.background,
    fontWeight: '800',
  },
});
