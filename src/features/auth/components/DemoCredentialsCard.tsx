import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { colors, radii, spacing, touchTargets } from '../../../theme';

interface DemoCredentialsCardProps {
  onApplyCredentials: (identifier: string, password: string) => void;
}

export const DemoCredentialsCard: React.FC<DemoCredentialsCardProps> = ({
  onApplyCredentials,
}) => {
  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <Feather name="terminal" size={16} color={colors.primary} />
        <Text style={styles.cardTitle}>DummyJSON Demo Credentials</Text>
      </View>
      <Text style={styles.cardDescription}>
        Use official DummyJSON testing credentials to test authenticated access:
      </Text>

      <View style={styles.credsBox}>
        <View style={styles.credRow}>
          <Text style={styles.credLabel}>Username:</Text>
          <Text style={styles.credValue}>emilys</Text>
        </View>
        <View style={styles.credRow}>
          <Text style={styles.credLabel}>Email:</Text>
          <Text style={styles.credValue} numberOfLines={1}>
            emily.johnson@x.dummyjson.com
          </Text>
        </View>
        <View style={styles.credRow}>
          <Text style={styles.credLabel}>Password:</Text>
          <Text style={styles.credValue}>emilyspass</Text>
        </View>
      </View>

      <TouchableOpacity
        style={styles.quickFillButton}
        onPress={() => onApplyCredentials('emilys', 'emilyspass')}
        activeOpacity={0.75}
        accessibilityRole="button"
        accessibilityLabel="Quick fill DummyJSON demo credentials"
      >
        <Feather name="zap" size={14} color={colors.primary} />
        <Text style={styles.quickFillText}>Quick Fill Demo Credentials</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    width: '100%',
    backgroundColor: 'rgba(21, 25, 38, 0.85)',
    borderRadius: radii.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: 'rgba(129, 140, 248, 0.25)',
    marginTop: spacing.xl,
    marginBottom: spacing.md,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
    gap: 8,
  },
  cardTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.primary,
    letterSpacing: 0.3,
  },
  cardDescription: {
    fontSize: 12,
    color: colors.textSecondary,
    marginBottom: 10,
    lineHeight: 17,
  },
  credsBox: {
    backgroundColor: 'rgba(11, 14, 23, 0.78)',
    borderRadius: 10,
    padding: 10,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 3,
  },
  credRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  credLabel: {
    fontSize: 11,
    color: colors.textMuted,
    fontFamily: 'monospace',
  },
  credValue: {
    flexShrink: 1,
    fontSize: 11,
    color: colors.textPrimary,
    fontWeight: '600',
    fontFamily: 'monospace',
    textAlign: 'right',
  },
  quickFillButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: 'rgba(56, 189, 248, 0.12)',
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.3)',
    minHeight: touchTargets.minHeight,
  },
  quickFillText: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: '700',
  },
});
