import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../../theme/colors';
import { AstronomyEvent } from '../types/events.types';

interface EventCardProps {
  event: AstronomyEvent;
  isUpcoming: boolean;
  isSaved?: boolean;
  hasReminder?: boolean;
  onPress: (eventId: string) => void;
}

const getIoniconName = (iconName: string): keyof typeof Ionicons.glyphMap => {
  switch (iconName) {
    case 'moon':
      return 'moon';
    case 'sunny':
      return 'sunny';
    case 'planet':
      return 'planet';
    case 'ellipse-outline':
      return 'ellipse-outline';
    default:
      return 'sparkles';
  }
};

export const EventCard: React.FC<EventCardProps> = ({
  event,
  isUpcoming,
  isSaved = false,
  hasReminder = false,
  onPress,
}) => {
  return (
    <TouchableOpacity
      style={[styles.card, !isUpcoming && styles.pastCard]}
      onPress={() => onPress(event.id)}
      activeOpacity={0.82}
      accessibilityRole="button"
      accessibilityLabel={`Open details for ${event.name} on ${event.displayDate}`}
    >
      <View style={styles.topRow}>
        <View
          style={[
            styles.iconCircle,
            { borderColor: event.accentColor, backgroundColor: 'rgba(255,255,255,0.04)' },
          ]}
        >
          <Ionicons name={getIoniconName(event.iconName)} size={20} color={event.accentColor} />
        </View>

        <View style={styles.headerMeta}>
          <View style={styles.pillRow}>
            <View
              style={[
                styles.timelinePill,
                isUpcoming ? styles.upcomingPill : styles.pastPill,
              ]}
            >
              <Text
                style={[
                  styles.timelineText,
                  isUpcoming ? styles.upcomingText : styles.pastText,
                ]}
              >
                {isUpcoming ? 'UPCOMING' : 'PAST'}
              </Text>
            </View>

            <View style={styles.categoryPill}>
              <Text style={styles.categoryText}>{event.category}</Text>
            </View>
          </View>

          <Text style={styles.dateText}>{event.displayDate}</Text>
        </View>

        <View style={styles.statusIcons}>
          {hasReminder && (
            <Ionicons name="notifications" size={16} color={colors.success} />
          )}
          {isSaved && <Ionicons name="bookmark" size={16} color="#FBBF24" />}
        </View>
      </View>

      <Text style={styles.title}>{event.name}</Text>
      <Text style={styles.description} numberOfLines={2}>
        {event.shortDescription}
      </Text>

      <View style={styles.footer}>
        <Text style={styles.yearBadge}>Year {event.year}</Text>
        <Text style={styles.inspectText}>View Observation Guide  →</Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 12,
  },
  pastCard: {
    opacity: 0.85,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 10,
  },
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerMeta: {
    flex: 1,
  },
  pillRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 4,
  },
  timelinePill: {
    paddingVertical: 2,
    paddingHorizontal: 7,
    borderRadius: 6,
    borderWidth: 1,
  },
  upcomingPill: {
    backgroundColor: colors.successBg,
    borderColor: 'rgba(16, 185, 129, 0.35)',
  },
  pastPill: {
    backgroundColor: 'rgba(100, 116, 139, 0.16)',
    borderColor: 'rgba(100, 116, 139, 0.35)',
  },
  timelineText: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  upcomingText: {
    color: colors.success,
  },
  pastText: {
    color: colors.textSecondary,
  },
  categoryPill: {
    paddingVertical: 2,
    paddingHorizontal: 8,
    borderRadius: 6,
    backgroundColor: 'rgba(56, 189, 248, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.3)',
  },
  categoryText: {
    color: colors.primary,
    fontSize: 10,
    fontWeight: '700',
  },
  dateText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.accentPurple,
  },
  statusIcons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  title: {
    fontSize: 17,
    fontWeight: '800',
    color: colors.textPrimary,
    marginBottom: 5,
  },
  description: {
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
  yearBadge: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.textMuted,
  },
  inspectText: {
    fontSize: 12,
    fontWeight: '800',
    color: colors.primary,
  },
});
