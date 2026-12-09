import React, { useMemo, useRef } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme/colors';
import { MainStackScreenProps } from '../navigation/navigation.types';
import { ConnectivityBanner } from '../features/offline/components/ConnectivityBanner';
import {
  formatOrderLabel,
  getAdjacentCelestialBodies,
  getAllCelestialBodies,
  getCelestialBodyById,
} from '../features/solarSystem/utils/solarSystemUtils';
import { PlanetSphere } from '../features/solarSystem/components/PlanetSphere';
import { PlanetComparisonCard } from '../features/solarSystem/components/PlanetComparisonCard';

export const PlanetDetailScreen: React.FC<MainStackScreenProps<'PlanetDetail'>> = ({
  route,
  navigation,
}) => {
  const { planetId } = route.params;
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);

  const body = useMemo(
    () => getCelestialBodyById(planetId) || getAllCelestialBodies()[0],
    [planetId]
  );
  const adjacent = useMemo(() => getAdjacentCelestialBodies(body.id), [body.id]);

  const handleNavigatePlanet = (targetId: string) => {
    navigation.setParams({ planetId: targetId });
    scrollRef.current?.scrollTo({ y: 0, animated: true });
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <ScrollView
        ref={scrollRef}
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        <ConnectivityBanner />

        {/* Top Bar */}
        <View style={styles.topBar}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
            activeOpacity={0.75}
            accessibilityRole="button"
            accessibilityLabel="Return to Solar System overview"
          >
            <Ionicons name="arrow-back" size={16} color={colors.primary} />
            <Text style={styles.backButtonText}>Solar System</Text>
          </TouchableOpacity>

          <View style={styles.indexPill}>
            <Text style={styles.indexPillText}>
              {adjacent.currentIndex + 1} / {adjacent.totalCount}
            </Text>
          </View>
        </View>

        {/* Previous / Next Celestial Body Controls */}
        <View style={styles.pagerRow}>
          <TouchableOpacity
            style={[styles.pagerButton, !adjacent.previous && styles.pagerButtonDisabled]}
            disabled={!adjacent.previous}
            onPress={() => adjacent.previous && handleNavigatePlanet(adjacent.previous.id)}
            activeOpacity={0.75}
            accessibilityRole="button"
            accessibilityLabel={
              adjacent.previous
                ? `Previous celestial body: ${adjacent.previous.name}`
                : 'No previous celestial body'
            }
          >
            <Ionicons
              name="chevron-back"
              size={16}
              color={adjacent.previous ? colors.primary : colors.textMuted}
            />
            <Text style={[styles.pagerText, !adjacent.previous && styles.pagerTextDisabled]}>
              {adjacent.previous ? adjacent.previous.name : 'Start'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.pagerButton,
              styles.pagerButtonRight,
              !adjacent.next && styles.pagerButtonDisabled,
            ]}
            disabled={!adjacent.next}
            onPress={() => adjacent.next && handleNavigatePlanet(adjacent.next.id)}
            activeOpacity={0.75}
            accessibilityRole="button"
            accessibilityLabel={
              adjacent.next
                ? `Next celestial body: ${adjacent.next.name}`
                : 'No next celestial body'
            }
          >
            <Text style={[styles.pagerText, !adjacent.next && styles.pagerTextDisabled]}>
              {adjacent.next ? adjacent.next.name : 'End'}
            </Text>
            <Ionicons
              name="chevron-forward"
              size={16}
              color={adjacent.next ? colors.primary : colors.textMuted}
            />
          </TouchableOpacity>
        </View>

        {/* Hero Visual & Classification */}
        <View style={styles.heroCard}>
          <View style={styles.heroSphereBox}>
            <PlanetSphere body={body} size={116} animate />
          </View>

          <View style={styles.orderPill}>
            <Text style={styles.orderPillText}>{formatOrderLabel(body)}</Text>
          </View>

          <Text style={styles.title}>{body.name}</Text>
          <Text style={styles.subtitle}>{body.subtitle}</Text>
          <Text style={styles.planetType}>{body.planetType}</Text>
          <Text style={styles.overview}>{body.overviewDescription}</Text>
          <Text style={styles.visualNote}>
            Illustrative planet rendering (not to scale).
          </Text>
        </View>

        {/* Scientific Telemetry Grid */}
        <View style={styles.telemetryGrid}>
          <View style={styles.gridCell}>
            <Text style={styles.gridLabel}>ORDER FROM SUN</Text>
            <Text style={styles.gridValue}>
              {body.orderFromSun === 0 ? '0 (Central Star)' : `#${body.orderFromSun} of 8`}
            </Text>
          </View>

          <View style={styles.gridCell}>
            <Text style={styles.gridLabel}>PLANET TYPE</Text>
            <Text style={styles.gridValue}>{body.planetType}</Text>
          </View>

          <View style={styles.gridCell}>
            <Text style={styles.gridLabel}>APPROX. DIAMETER</Text>
            <Text style={styles.gridValue}>{body.approximateDiameter}</Text>
          </View>

          <View style={styles.gridCell}>
            <Text style={styles.gridLabel}>AVG. DISTANCE FROM SUN</Text>
            <Text style={styles.gridValue}>{body.averageDistanceFromSun}</Text>
          </View>

          <View style={styles.gridCell}>
            <Text style={styles.gridLabel}>ORBITAL PERIOD</Text>
            <Text style={styles.gridValue}>{body.orbitalPeriod}</Text>
          </View>

          <View style={styles.gridCell}>
            <Text style={styles.gridLabel}>ROTATION PERIOD</Text>
            <Text style={styles.gridValue}>{body.rotationPeriod}</Text>
          </View>
        </View>

        {/* Known Moons Card with Dynamic Count Disclaimer */}
        <View style={styles.infoCard}>
          <View style={styles.cardTitleRow}>
            <Ionicons name="moon-outline" size={17} color={colors.primary} />
            <Text style={styles.cardTitle}>Known Moons</Text>
          </View>
          <Text style={styles.moonsCount}>{body.knownMoonsLabel}</Text>
          <Text style={styles.moonsDisclaimer}>{body.moonsCountNote}</Text>
        </View>

        {/* Surface & Atmospheric Characteristics */}
        <View style={styles.infoCard}>
          <View style={styles.cardTitleRow}>
            <Ionicons name="layers-outline" size={17} color={colors.accentCyan} />
            <Text style={styles.cardTitle}>Surface & Atmospheric Characteristics</Text>
          </View>
          <Text style={styles.cardBody}>{body.surfaceAndAtmosphere}</Text>
        </View>

        {/* Dedicated "Did You Know?" Section */}
        <View style={styles.didYouKnowCard}>
          <View style={styles.cardTitleRow}>
            <Ionicons name="bulb-outline" size={18} color="#FBBF24" />
            <Text style={styles.didYouKnowTitle}>Did You Know?</Text>
          </View>
          <View style={styles.factsList}>
            {body.didYouKnow.map((fact, index) => (
              <View key={fact} style={styles.factItem}>
                <View style={styles.factBullet}>
                  <Text style={styles.factBulletText}>{index + 1}</Text>
                </View>
                <Text style={styles.factText}>{fact}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Earth Comparison */}
        <PlanetComparisonCard body={body} />

        {/* Return to Overview Action */}
        <TouchableOpacity
          style={styles.returnButton}
          onPress={() => navigation.goBack()}
          activeOpacity={0.8}
          accessibilityRole="button"
          accessibilityLabel="Return to Solar System Overview"
        >
          <Text style={styles.returnButtonText}>Return to Solar System Overview</Text>
        </TouchableOpacity>
      </ScrollView>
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
    paddingTop: 12,
    paddingBottom: 36,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 10,
    backgroundColor: colors.surfaceSubtle,
    minHeight: 40,
  },
  backButtonText: {
    color: colors.primary,
    fontSize: 13,
    fontWeight: '700',
  },
  indexPill: {
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 8,
    backgroundColor: 'rgba(56, 189, 248, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.3)',
  },
  indexPillText: {
    color: colors.primary,
    fontSize: 11,
    fontWeight: '800',
  },
  pagerRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 16,
  },
  pagerButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
    gap: 6,
    backgroundColor: colors.surface,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: colors.border,
    minHeight: 44,
  },
  pagerButtonRight: {
    justifyContent: 'flex-end',
  },
  pagerButtonDisabled: {
    opacity: 0.45,
  },
  pagerText: {
    color: colors.primary,
    fontSize: 13,
    fontWeight: '700',
  },
  pagerTextDisabled: {
    color: colors.textMuted,
  },
  heroCard: {
    backgroundColor: colors.surface,
    borderRadius: 22,
    padding: 20,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    marginBottom: 16,
  },
  heroSphereBox: {
    height: 146,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  orderPill: {
    backgroundColor: 'rgba(56, 189, 248, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.3)',
    borderRadius: 8,
    paddingVertical: 4,
    paddingHorizontal: 10,
    marginBottom: 8,
  },
  orderPillText: {
    color: colors.primary,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  title: {
    fontSize: 28,
    fontWeight: '900',
    color: colors.textPrimary,
    textAlign: 'center',
    marginBottom: 2,
  },
  subtitle: {
    fontSize: 13,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: 4,
  },
  planetType: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.accentPurple,
    marginBottom: 10,
  },
  overview: {
    fontSize: 13,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 8,
  },
  visualNote: {
    fontSize: 10,
    color: colors.textMuted,
    fontStyle: 'italic',
  },
  telemetryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 16,
  },
  gridCell: {
    flex: 1,
    minWidth: '46%',
    backgroundColor: colors.surface,
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  gridLabel: {
    fontSize: 9,
    fontWeight: '800',
    color: colors.textMuted,
    letterSpacing: 0.7,
    marginBottom: 4,
  },
  gridValue: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textPrimary,
    lineHeight: 18,
  },
  infoCard: {
    backgroundColor: colors.surface,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 16,
  },
  cardTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  moonsCount: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.primary,
    marginBottom: 4,
  },
  moonsDisclaimer: {
    fontSize: 12,
    color: colors.textSecondary,
    lineHeight: 18,
  },
  cardBody: {
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 20,
  },
  didYouKnowCard: {
    backgroundColor: 'rgba(251, 191, 36, 0.08)',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(251, 191, 36, 0.28)',
    marginBottom: 16,
  },
  didYouKnowTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#FCD34D',
  },
  factsList: {
    gap: 10,
  },
  factItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  factBullet: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: 'rgba(251, 191, 36, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  factBulletText: {
    color: '#FCD34D',
    fontSize: 11,
    fontWeight: '800',
  },
  factText: {
    flex: 1,
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 19,
  },
  returnButton: {
    width: '100%',
    paddingVertical: 14,
    borderRadius: 14,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
  },
  returnButtonText: {
    color: colors.background,
    fontSize: 14,
    fontWeight: '800',
  },
});
