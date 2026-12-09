import React, { useMemo, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme/colors';
import { TabScreenProps } from '../navigation/navigation.types';
import { ConnectivityBanner } from '../features/offline/components/ConnectivityBanner';
import { SOLAR_SYSTEM_SCALE_NOTE } from '../features/solarSystem/data/planetsData';
import {
  formatOrderLabel,
  getAllCelestialBodies,
  getCelestialBodyById,
} from '../features/solarSystem/utils/solarSystemUtils';
import { CelestialBody } from '../features/solarSystem/types/solarSystem.types';
import { PlanetOrbitStrip } from '../features/solarSystem/components/PlanetOrbitStrip';
import { PlanetPreviewCard } from '../features/solarSystem/components/PlanetPreviewCard';
import { PlanetComparisonCard } from '../features/solarSystem/components/PlanetComparisonCard';
import { PlanetSphere } from '../features/solarSystem/components/PlanetSphere';

export const SolarSystemScreen: React.FC<TabScreenProps<'SolarSystem'>> = ({ navigation }) => {
  const bodies = useMemo(() => getAllCelestialBodies(), []);
  const [selectedId, setSelectedId] = useState<string>('sun');

  const selectedBody = useMemo(
    () => getCelestialBodyById(selectedId) || bodies[0],
    [bodies, selectedId]
  );

  const handleOpenDetails = (planetId: string) => {
    setSelectedId(planetId);
    navigation.navigate('PlanetDetail', { planetId });
  };

  const renderHeader = () => (
    <View>
      <ConnectivityBanner />

      <View style={styles.header}>
        <View style={styles.badgeRow}>
          <View style={styles.offlineBadge}>
            <Ionicons name="sparkles" size={11} color={colors.primary} />
            <Text style={styles.badgeText}>OFFLINE PLANETARY ATLAS</Text>
          </View>
        </View>
        <Text style={styles.title}>Solar System Explorer</Text>
        <Text style={styles.subtitle}>
          Explore the Sun and all eight planets orbiting our cosmic neighborhood.
        </Text>
      </View>

      {/* Explicit Not-to-Scale Scientific Disclaimer */}
      <View style={styles.scaleNotice}>
        <Ionicons name="information-circle-outline" size={16} color={colors.accentCyan} />
        <Text style={styles.scaleNoticeText}>{SOLAR_SYSTEM_SCALE_NOTE}</Text>
      </View>

      {/* Interactive Horizontal Orbital Selector */}
      <Text style={styles.sectionLabel}>TAP A CELESTIAL BODY TO SELECT</Text>
      <PlanetOrbitStrip bodies={bodies} selectedId={selectedBody.id} onSelect={setSelectedId} />

      {/* Highlighted Selected Body Preview */}
      <PlanetPreviewCard body={selectedBody} onOpenDetails={handleOpenDetails} />

      {/* Comparison vs Earth */}
      <PlanetComparisonCard body={selectedBody} />

      <View style={styles.directoryHeader}>
        <Text style={styles.directoryTitle}>Complete Solar System Directory</Text>
        <Text style={styles.directorySubtitle}>Tap any world to open its full scientific dossier</Text>
      </View>
    </View>
  );

  const renderBodyRow = ({ item }: { item: CelestialBody }) => {
    const isSelected = item.id === selectedBody.id;
    return (
      <TouchableOpacity
        style={[styles.directoryCard, isSelected && styles.directoryCardSelected]}
        onPress={() => handleOpenDetails(item.id)}
        activeOpacity={0.8}
        accessibilityRole="button"
        accessibilityLabel={`Open ${item.name} details`}
      >
        <View style={styles.rowLeft}>
          <PlanetSphere body={item} size={42} />
          <View style={styles.rowTextGroup}>
            <Text style={styles.rowOrder}>{formatOrderLabel(item)}</Text>
            <Text style={styles.rowName}>{item.name}</Text>
            <Text style={styles.rowMeta} numberOfLines={1}>
              {item.planetType} • {item.approximateDiameter}
            </Text>
          </View>
        </View>

        <Ionicons
          name="chevron-forward"
          size={18}
          color={isSelected ? colors.primary : colors.textMuted}
        />
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <FlatList<CelestialBody>
        data={bodies}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={renderHeader}
        renderItem={renderBodyRow}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  container: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 36,
  },
  header: {
    marginBottom: 14,
  },
  badgeRow: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  offlineBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 12,
    backgroundColor: 'rgba(56, 189, 248, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.3)',
  },
  badgeText: {
    color: colors.primary,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
  },
  title: {
    fontSize: 28,
    fontWeight: '900',
    color: colors.textPrimary,
    letterSpacing: 0.8,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 19,
  },
  scaleNotice: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    backgroundColor: 'rgba(6, 182, 212, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(6, 182, 212, 0.28)',
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
  },
  scaleNoticeText: {
    flex: 1,
    fontSize: 11,
    color: colors.textSecondary,
    lineHeight: 16,
  },
  sectionLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: colors.textMuted,
    letterSpacing: 1,
    marginBottom: 8,
  },
  directoryHeader: {
    marginTop: 4,
    marginBottom: 12,
  },
  directoryTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.textPrimary,
    marginBottom: 2,
  },
  directorySubtitle: {
    fontSize: 12,
    color: colors.textMuted,
  },
  directoryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 10,
    minHeight: 72,
  },
  directoryCardSelected: {
    borderColor: 'rgba(56, 189, 248, 0.45)',
    backgroundColor: 'rgba(56, 189, 248, 0.08)',
  },
  rowLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  rowTextGroup: {
    flex: 1,
  },
  rowOrder: {
    fontSize: 10,
    fontWeight: '800',
    color: colors.primary,
    marginBottom: 2,
  },
  rowName: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.textPrimary,
    marginBottom: 2,
  },
  rowMeta: {
    fontSize: 12,
    color: colors.textSecondary,
  },
});
