import React, { useState } from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { colors } from '../../../theme/colors';
import { MissionStatus, SpaceMission } from '../types/missions.types';

interface MissionCardProps {
  mission: SpaceMission;
  isFeatured?: boolean;
  isFavourite?: boolean;
  onPress: (missionId: string) => void;
  onToggleFavourite?: (missionId: string) => void;
}

const getStatusStyle = (status: MissionStatus) => {
  switch (status) {
    case 'Active':
      return { bg: colors.successBg, border: 'rgba(16, 185, 129, 0.35)', text: colors.success };
    case 'Completed':
      return { bg: 'rgba(56, 189, 248, 0.12)', border: 'rgba(56, 189, 248, 0.35)', text: colors.primary };
    case 'Planned':
      return { bg: 'rgba(129, 140, 248, 0.14)', border: 'rgba(129, 140, 248, 0.38)', text: colors.accentPurple };
  }
};

export const MissionCard: React.FC<MissionCardProps> = ({
  mission,
  isFeatured = false,
  isFavourite = false,
  onPress,
  onToggleFavourite,
}) => {
  const [failedImageUrl, setFailedImageUrl] = useState<string | null>(null);
  const statusColors = getStatusStyle(mission.status);
  const imageError = Boolean(mission.imageUrl && failedImageUrl === mission.imageUrl);

  return (
    <TouchableOpacity
      style={[styles.card, isFeatured && styles.featuredCard]}
      onPress={() => onPress(mission.id)}
      activeOpacity={0.84}
      accessibilityRole="button"
      accessibilityLabel={`Open details for ${mission.name}, ${mission.status} mission`}
    >
      <View style={styles.mediaBox}>
        {!imageError && mission.imageUrl ? (
          <Image
            source={{ uri: mission.imageUrl }}
            style={styles.image}
            resizeMode="cover"
            onError={() => setFailedImageUrl(mission.imageUrl || null)}
          />
        ) : (
          <View style={styles.fallbackBox}>
            <Text style={styles.fallbackEmoji}>{mission.fallbackIcon}</Text>
            <Text style={styles.fallbackLabel}>{mission.category}</Text>
          </View>
        )}

        <View style={styles.topOverlay}>
          <View
            style={[
              styles.statusPill,
              { backgroundColor: statusColors.bg, borderColor: statusColors.border },
            ]}
          >
            <Text style={[styles.statusText, { color: statusColors.text }]}>
              {mission.status.toUpperCase()}
            </Text>
          </View>

          {onToggleFavourite && (
            <TouchableOpacity
              style={[styles.starButton, isFavourite && styles.starButtonActive]}
              onPress={() => onToggleFavourite(mission.id)}
              activeOpacity={0.75}
              hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
              accessibilityRole="button"
              accessibilityLabel={
                isFavourite
                  ? `Remove ${mission.name} from saved missions`
                  : `Save ${mission.name} to missions`
              }
              accessibilityState={{ selected: isFavourite }}
            >
              <Feather
                name="star"
                size={20}
                color={isFavourite ? '#FBBF24' : '#94A3B8'}
              />
            </TouchableOpacity>
          )}
        </View>
      </View>

      <View style={styles.body}>
        <View style={styles.metaRow}>
          <Text style={styles.categoryText}>{mission.category}</Text>
          <Text style={styles.agencyText}>{mission.agency}</Text>
        </View>

        <Text style={styles.title}>{mission.name}</Text>

        <View style={styles.destinationRow}>
          <Feather name="navigation" size={14} color={colors.accentCyan} />
          <Text style={styles.destinationText} numberOfLines={1}>
            {mission.destination}
          </Text>
        </View>

        <Text style={styles.summary} numberOfLines={2}>
          {mission.shortSummary}
        </Text>

        <View style={styles.footer}>
          <Text style={styles.launchText}>Launch: {mission.launchDate}</Text>
          <Text style={styles.inspectText}>Details  →</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
    marginBottom: 16,
  },
  featuredCard: {
    borderColor: 'rgba(56, 189, 248, 0.45)',
  },
  mediaBox: {
    width: '100%',
    height: 168,
    backgroundColor: '#07090F',
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  fallbackBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
  },
  fallbackEmoji: {
    fontSize: 40,
    marginBottom: 6,
  },
  fallbackLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textMuted,
  },
  topOverlay: {
    position: 'absolute',
    top: 12,
    left: 12,
    right: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statusPill: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 8,
    borderWidth: 1,
    backgroundColor: 'rgba(11, 14, 23, 0.88)',
  },
  statusText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.7,
  },
  starButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(11, 14, 23, 0.88)',
    borderWidth: 1.5,
    borderColor: 'rgba(56, 189, 248, 0.55)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  starButtonActive: {
    borderColor: 'rgba(251, 191, 36, 0.85)',
  },
  body: {
    padding: 16,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  categoryText: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.primary,
  },
  agencyText: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.textMuted,
  },
  title: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.textPrimary,
    marginBottom: 6,
  },
  destinationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  destinationText: {
    flex: 1,
    fontSize: 12,
    fontWeight: '600',
    color: colors.accentCyan,
  },
  summary: {
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 19,
    marginBottom: 12,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.06)',
    paddingTop: 10,
  },
  launchText: {
    flex: 1,
    fontSize: 11,
    color: colors.textMuted,
    fontWeight: '600',
  },
  inspectText: {
    fontSize: 13,
    fontWeight: '800',
    color: colors.primary,
  },
});
