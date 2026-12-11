import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../../theme/colors';
import { User } from '../../auth/types/auth.types';

interface HomeHeaderProps {
  user: User | null;
  isOffline?: boolean;
  onLogout?: () => void;
  isLoggingOut?: boolean;
}

export const HomeHeader: React.FC<HomeHeaderProps> = ({
  user,
  isOffline = false,
  onLogout,
  isLoggingOut = false,
}) => {
  return (
    <View style={styles.header}>
      {/* Top Status & Quick Logout Row */}
      <View style={styles.topRow}>
        <View style={[styles.statusRow, isOffline && styles.statusRowOffline]}>
          <View style={[styles.liveDot, isOffline && styles.offlineDot]} />
          <Text
            numberOfLines={1}
            ellipsizeMode="tail"
            style={[styles.statusText, isOffline && styles.statusTextOffline]}
          >
            {isOffline ? '✦ OFFLINE ARCHIVE' : '✦ MISSION CONTROL ONLINE'}
          </Text>
        </View>

        {onLogout && (
          <TouchableOpacity
            style={[styles.logoutPill, isLoggingOut && styles.logoutPillDisabled]}
            onPress={onLogout}
            disabled={isLoggingOut}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel="Log out of ASTRION"
            accessibilityHint="Prompts for confirmation before signing out of your account"
          >
            <Ionicons name="log-out-outline" size={16} color="#FCA5A5" />
            <Text style={styles.logoutPillText}>
              {isLoggingOut ? 'Signing Out...' : 'Log Out'}
            </Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Brand Title & Tagline */}
      <Text style={styles.brandTitle}>🪐 ASTRION</Text>
      <Text style={styles.tagline}>Explore the Universe, Discover Science.</Text>

      {/* Welcoming Greeting */}
      <View style={styles.greetingBox}>
        <Text style={styles.greetingLabel}>COMMANDER ON DECK</Text>
        <Text style={styles.userName}>
          {user ? `${user.firstName} ${user.lastName}` : 'Cadet Explorer'}
        </Text>
        <Text style={styles.userHandle}>
          @{user?.username || 'explorer'} • {user?.email || 'astrion.space'}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    marginBottom: 20,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 10,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 14,
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.25)',
    flexShrink: 1,
  },
  logoutPill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: 'rgba(239, 68, 68, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.35)',
    minHeight: 44,
    flexShrink: 0,
  },
  logoutPillDisabled: {
    opacity: 0.6,
  },
  logoutPillText: {
    color: '#FCA5A5',
    fontSize: 12,
    fontWeight: '700',
  },
  statusRowOffline: {
    backgroundColor: colors.warningBg,
    borderColor: 'rgba(245, 158, 11, 0.35)',
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.success,
  },
  offlineDot: {
    backgroundColor: colors.warning,
  },
  statusText: {
    color: colors.success,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1.2,
  },
  statusTextOffline: {
    color: colors.warning,
  },
  brandTitle: {
    fontSize: 30,
    fontWeight: '900',
    color: colors.textPrimary,
    letterSpacing: 3,
    marginBottom: 2,
  },
  tagline: {
    fontSize: 13,
    color: colors.textSecondary,
    marginBottom: 14,
    letterSpacing: 0.3,
  },
  greetingBox: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.border,
  },
  greetingLabel: {
    fontSize: 9,
    fontWeight: '700',
    color: colors.primary,
    letterSpacing: 1,
    marginBottom: 2,
  },
  userName: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.textPrimary,
    marginBottom: 2,
  },
  userHandle: {
    fontSize: 11,
    color: colors.textMuted,
  },
});
