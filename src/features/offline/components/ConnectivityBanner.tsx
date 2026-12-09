import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../../theme/colors';
import { useNetworkStatus } from '../context/NetworkContext';

interface ConnectivityBannerProps {
  onRetry?: () => void;
  hasCachedData?: boolean;
  cachedAt?: number | null;
  statusNotice?: string | null;
}

const formatCachedTimestamp = (timestamp: number | null | undefined): string | null => {
  if (!timestamp) return null;
  try {
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } catch {
    return null;
  }
};

export const ConnectivityBanner: React.FC<ConnectivityBannerProps> = ({
  onRetry,
  hasCachedData = false,
  cachedAt = null,
  statusNotice = null,
}) => {
  const { isOffline, justReconnected, refreshNetworkStatus } = useNetworkStatus();

  if (!isOffline && !justReconnected && !statusNotice) {
    return null;
  }

  if (justReconnected) {
    return (
      <View style={[styles.banner, styles.onlineBanner]} accessibilityRole="alert">
        <View style={styles.leftRow}>
          <Ionicons name="cloud-done-outline" size={18} color={colors.success} />
          <View style={styles.textGroup}>
            <Text style={[styles.title, styles.onlineText]}>Back Online</Text>
            <Text style={styles.subtitle}>
              Internet connection restored. Telemetry is ready to sync.
            </Text>
          </View>
        </View>
      </View>
    );
  }

  const formattedTime = formatCachedTimestamp(cachedAt);

  const handlePressRetry = async () => {
    await refreshNetworkStatus();
    onRetry?.();
  };

  return (
    <View
      style={[styles.banner, isOffline ? styles.offlineBanner : styles.noticeBanner]}
      accessibilityRole="alert"
    >
      <View style={styles.leftRow}>
        <Ionicons
          name={isOffline ? 'cloud-offline-outline' : 'information-circle-outline'}
          size={18}
          color={colors.warning}
        />
        <View style={styles.textGroup}>
          <Text style={[styles.title, styles.offlineText]}>
            {isOffline ? 'Offline Mode Active' : 'Using Saved Telemetry'}
          </Text>
          <Text style={styles.subtitle}>
            {statusNotice ||
              (hasCachedData
                ? `Showing cached APOD${formattedTime ? ` (saved ${formattedTime})` : ''}.`
                : 'No internet connection. Saved favourites and offline modules remain available.')}
          </Text>
        </View>
      </View>

      {onRetry && (
        <TouchableOpacity
          style={styles.retryButton}
          onPress={handlePressRetry}
          activeOpacity={0.75}
        >
          <Text style={styles.retryText}>Retry</Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 14,
  },
  offlineBanner: {
    backgroundColor: colors.warningBg,
    borderColor: 'rgba(245, 158, 11, 0.35)',
  },
  noticeBanner: {
    backgroundColor: 'rgba(56, 189, 248, 0.1)',
    borderColor: 'rgba(56, 189, 248, 0.3)',
  },
  onlineBanner: {
    backgroundColor: colors.successBg,
    borderColor: 'rgba(16, 185, 129, 0.35)',
  },
  leftRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  textGroup: {
    flex: 1,
  },
  title: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.4,
    marginBottom: 1,
  },
  offlineText: {
    color: colors.warning,
  },
  onlineText: {
    color: colors.success,
  },
  subtitle: {
    fontSize: 11,
    color: colors.textSecondary,
    lineHeight: 15,
  },
  retryButton: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: 'rgba(245, 158, 11, 0.2)',
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.45)',
  },
  retryText: {
    color: colors.warning,
    fontSize: 11,
    fontWeight: '800',
  },
});
