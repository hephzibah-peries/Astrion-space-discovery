import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors } from '../../../theme/colors';
import { CelestialBody } from '../types/solarSystem.types';
import { getEarthComparisonMetrics } from '../utils/solarSystemUtils';

interface PlanetComparisonCardProps {
  body: CelestialBody;
}

export const PlanetComparisonCard: React.FC<PlanetComparisonCardProps> = ({ body }) => {
  const metrics = getEarthComparisonMetrics(body);

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.badge}>✦ PLANETARY COMPARISON</Text>
        <Text style={styles.title}>{body.name} vs Earth</Text>
      </View>

      <View style={styles.rows}>
        {metrics.map((metric) => (
          <View key={metric.label} style={styles.row}>
            <View style={styles.rowTop}>
              <Text style={styles.metricLabel}>{metric.label}</Text>
              <Text style={styles.summaryPill}>{metric.comparisonSummary}</Text>
            </View>
            <Text style={styles.valueText}>
              {body.name}: <Text style={styles.valueHighlight}>{metric.selectedValue}</Text>
            </Text>
            <Text style={styles.earthText}>Earth: {metric.earthValue}</Text>
          </View>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 18,
  },
  header: {
    marginBottom: 12,
  },
  badge: {
    fontSize: 9,
    fontWeight: '800',
    color: colors.accentPurple,
    letterSpacing: 1,
    marginBottom: 3,
  },
  title: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  rows: {
    gap: 10,
  },
  row: {
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderRadius: 12,
    padding: 11,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.06)',
  },
  rowTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  metricLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.primary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  summaryPill: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.accentCyan,
  },
  valueText: {
    fontSize: 12,
    color: colors.textSecondary,
    marginBottom: 2,
  },
  valueHighlight: {
    color: colors.textPrimary,
    fontWeight: '700',
  },
  earthText: {
    fontSize: 11,
    color: colors.textMuted,
  },
});
