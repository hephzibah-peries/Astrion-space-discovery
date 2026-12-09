import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../../theme/colors';
import { CelestialBody } from '../types/solarSystem.types';
import { formatOrderLabel } from '../utils/solarSystemUtils';
import { PlanetSphere } from './PlanetSphere';

interface PlanetPreviewCardProps {
  body: CelestialBody;
  onOpenDetails: (planetId: string) => void;
}

export const PlanetPreviewCard: React.FC<PlanetPreviewCardProps> = ({
  body,
  onOpenDetails,
}) => {
  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <View style={styles.sphereWrapper}>
          <PlanetSphere body={body} size={74} animate />
        </View>

        <View style={styles.headerText}>
          <View style={styles.typePill}>
            <Text style={styles.typePillText}>{formatOrderLabel(body)}</Text>
          </View>
          <Text style={styles.name}>{body.name}</Text>
          <Text style={styles.subtitle}>{body.subtitle}</Text>
          <Text style={styles.planetType}>{body.planetType}</Text>
        </View>
      </View>

      <Text style={styles.description}>{body.overviewDescription}</Text>

      <View style={styles.metricsRow}>
        <View style={styles.metricBox}>
          <Text style={styles.metricLabel}>DIAMETER</Text>
          <Text style={styles.metricValue}>{body.approximateDiameter}</Text>
        </View>
        <View style={styles.metricBox}>
          <Text style={styles.metricLabel}>SOLAR DISTANCE</Text>
          <Text style={styles.metricValue}>{body.averageDistanceFromSun}</Text>
        </View>
        <View style={styles.metricBox}>
          <Text style={styles.metricLabel}>ORBITAL PERIOD</Text>
          <Text style={styles.metricValue}>{body.orbitalPeriod}</Text>
        </View>
        <View style={styles.metricBox}>
          <Text style={styles.metricLabel}>KNOWN MOONS</Text>
          <Text style={styles.metricValue}>{body.knownMoonsLabel}</Text>
        </View>
      </View>

      <TouchableOpacity
        style={styles.exploreButton}
        onPress={() => onOpenDetails(body.id)}
        activeOpacity={0.8}
        accessibilityRole="button"
        accessibilityLabel={`Open full scientific details for ${body.name}`}
      >
        <Text style={styles.exploreButtonText}>Explore {body.name} Details</Text>
        <Ionicons name="arrow-forward" size={17} color={colors.background} />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 18,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: 14,
  },
  sphereWrapper: {
    width: 96,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerText: {
    flex: 1,
  },
  typePill: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(56, 189, 248, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.3)',
    borderRadius: 6,
    paddingVertical: 3,
    paddingHorizontal: 8,
    marginBottom: 6,
  },
  typePillText: {
    color: colors.primary,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  name: {
    fontSize: 22,
    fontWeight: '900',
    color: colors.textPrimary,
    marginBottom: 2,
  },
  subtitle: {
    fontSize: 12,
    color: colors.textSecondary,
    marginBottom: 3,
  },
  planetType: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.accentPurple,
  },
  description: {
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 20,
    marginBottom: 16,
  },
  metricsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 16,
  },
  metricBox: {
    flex: 1,
    minWidth: '46%',
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderRadius: 12,
    padding: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.06)',
  },
  metricLabel: {
    fontSize: 9,
    fontWeight: '800',
    color: colors.textMuted,
    letterSpacing: 0.7,
    marginBottom: 3,
  },
  metricValue: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  exploreButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: colors.primary,
    borderRadius: 12,
    paddingVertical: 13,
    paddingHorizontal: 16,
    minHeight: 46,
  },
  exploreButtonText: {
    color: colors.background,
    fontSize: 14,
    fontWeight: '800',
  },
});
