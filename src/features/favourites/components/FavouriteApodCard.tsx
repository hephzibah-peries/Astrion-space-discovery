import React, { useState } from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../../theme/colors';
import { FavouriteApodItem } from '../types/favourites.types';

interface FavouriteApodCardProps {
  item: FavouriteApodItem;
  onOpenDetails: (itemId: string) => void;
  onRemove: (itemId: string) => void;
}

export const FavouriteApodCard: React.FC<FavouriteApodCardProps> = ({
  item,
  onOpenDetails,
  onRemove,
}) => {
  const [imageError, setImageError] = useState(false);

  const isVideo = item.media_type === 'video';
  const displayImageUri = isVideo ? item.thumbnail_url : item.url || item.hdurl;

  return (
    <View style={styles.card}>
      <TouchableOpacity
        style={styles.cardTouchable}
        onPress={() => onOpenDetails(item.date)}
        activeOpacity={0.85}
        accessibilityRole="button"
        accessibilityLabel={`Open details for ${item.title}`}
      >
        <View style={styles.mediaWrapper}>
          {displayImageUri && !imageError ? (
            <Image
              source={{ uri: displayImageUri }}
              style={styles.image}
              resizeMode="cover"
              onError={() => setImageError(true)}
            />
          ) : (
            <View style={styles.imageFallback}>
              <Text style={styles.fallbackEmoji}>{isVideo ? '🎬' : '🪐'}</Text>
              <Text style={styles.fallbackText}>Saved Offline Archive</Text>
            </View>
          )}

          <View style={styles.badgeOverlay}>
            <View style={styles.datePill}>
              <Text style={styles.datePillText}>{item.date}</Text>
            </View>
            <View style={styles.savedPill}>
              <Ionicons name="star" size={11} color="#FBBF24" />
              <Text style={styles.savedPillText}>SAVED</Text>
            </View>
          </View>
        </View>

        <View style={styles.content}>
          <Text style={styles.title} numberOfLines={2}>
            {item.title}
          </Text>
          <Text style={styles.attribution} numberOfLines={1}>
            {item.copyright ? `© ${item.copyright}` : 'Public Domain • NASA APOD'}
          </Text>
          <Text style={styles.description} numberOfLines={3}>
            {item.explanation}
          </Text>
        </View>
      </TouchableOpacity>

      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.detailsAction}
          onPress={() => onOpenDetails(item.date)}
          activeOpacity={0.75}
        >
          <Text style={styles.detailsActionText}>Inspect Telemetry  →</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.removeButton}
          onPress={() => onRemove(item.date)}
          activeOpacity={0.75}
          accessibilityRole="button"
          accessibilityLabel={`Remove ${item.title} from favourites`}
        >
          <Ionicons name="trash-outline" size={15} color="#FCA5A5" />
          <Text style={styles.removeText}>Remove</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
    marginBottom: 16,
  },
  cardTouchable: {
    width: '100%',
  },
  mediaWrapper: {
    width: '100%',
    height: 170,
    backgroundColor: '#07090F',
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  imageFallback: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
  },
  fallbackEmoji: {
    fontSize: 34,
    marginBottom: 6,
  },
  fallbackText: {
    fontSize: 11,
    color: colors.textMuted,
    fontWeight: '600',
  },
  badgeOverlay: {
    position: 'absolute',
    top: 12,
    left: 12,
    right: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  datePill: {
    backgroundColor: 'rgba(11, 14, 23, 0.85)',
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
  },
  datePillText: {
    color: colors.textSecondary,
    fontSize: 11,
    fontWeight: '700',
  },
  savedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(11, 14, 23, 0.85)',
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'rgba(251, 191, 36, 0.4)',
  },
  savedPillText: {
    color: '#FCD34D',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  content: {
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 12,
  },
  title: {
    fontSize: 17,
    fontWeight: '800',
    color: colors.textPrimary,
    marginBottom: 4,
    lineHeight: 22,
  },
  attribution: {
    fontSize: 11,
    color: colors.accentPurple,
    fontWeight: '600',
    marginBottom: 8,
  },
  description: {
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 19,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.06)',
  },
  detailsAction: {
    paddingVertical: 6,
    paddingRight: 10,
  },
  detailsActionText: {
    color: colors.primary,
    fontSize: 13,
    fontWeight: '700',
  },
  removeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingVertical: 7,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: 'rgba(239, 68, 68, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.3)',
    minHeight: 36,
  },
  removeText: {
    color: '#FCA5A5',
    fontSize: 12,
    fontWeight: '700',
  },
});
