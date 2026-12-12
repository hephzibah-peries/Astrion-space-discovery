import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Image,
  TouchableOpacity,
  Linking,
  Alert,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { colors } from '../theme/colors';
import { MainStackScreenProps } from '../navigation/navigation.types';
import { ConnectivityBanner } from '../features/offline/components/ConnectivityBanner';
import { useNetworkStatus } from '../features/offline/context/NetworkContext';
import { getMissionById } from '../features/missions/utils/missionsUtils';
import { FavouriteButton } from '../features/favourites/components/FavouriteButton';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { toggleMissionFavouriteThunk } from '../store/slices/missionsSlice';

export const MissionDetailScreen: React.FC<MainStackScreenProps<'MissionDetail'>> = ({
  route,
  navigation,
}) => {
  const { missionId } = route.params;
  const { isOffline } = useNetworkStatus();
  const dispatch = useAppDispatch();
  const favouriteIds = useAppSelector((state) => state.missions.favouriteIds);
  const [failedImageUrl, setFailedImageUrl] = useState<string | null>(null);

  const mission = useMemo(() => getMissionById(missionId), [missionId]);
  const isFavourite = mission ? favouriteIds.includes(mission.id) : false;
  const imageError = Boolean(mission?.imageUrl && failedImageUrl === mission.imageUrl);

  const handleOpenOfficialLink = async () => {
    if (!mission) return;
    if (isOffline) {
      Alert.alert(
        'Offline Mode',
        'An active internet connection is required to open official NASA mission pages.'
      );
      return;
    }
    try {
      const canOpen = await Linking.canOpenURL(mission.officialUrl);
      if (canOpen) {
        await Linking.openURL(mission.officialUrl);
      }
    } catch {
      Alert.alert('Unable to Open Link', 'Could not launch the external NASA link.');
    }
  };

  if (!mission) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorIcon}>🛰️</Text>
          <Text style={styles.errorTitle}>Mission Not Found</Text>
          <Text style={styles.errorSubtitle}>
            No space mission matched identifier &ldquo;{missionId}&rdquo;.
          </Text>
          <TouchableOpacity
            style={styles.returnButton}
            onPress={() => navigation.goBack()}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel="Return to Space Missions"
          >
            <Text style={styles.returnButtonText}>Return to Space Missions</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <ScrollView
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
            accessibilityLabel="Back to Space Missions"
          >
            <Feather name="arrow-left" size={16} color={colors.primary} />
            <Text style={styles.backButtonText}>Space Missions</Text>
          </TouchableOpacity>

          <FavouriteButton
            compact
            isFavourite={isFavourite}
            onPress={() => dispatch(toggleMissionFavouriteThunk(mission.id))}
          />
        </View>

        {/* Media Presentation */}
        <View style={styles.mediaBox}>
          {!imageError && mission.imageUrl ? (
            <Image
              source={{ uri: mission.imageUrl }}
              style={styles.mediaImage}
              resizeMode="cover"
              onError={() => setFailedImageUrl(mission.imageUrl || null)}
            />
          ) : (
            <View style={styles.mediaFallback}>
              <Text style={styles.mediaFallbackIcon}>{mission.fallbackIcon}</Text>
              <Text style={styles.mediaFallbackText}>
                {isOffline ? 'Mission image cached offline unavailable' : mission.category}
              </Text>
            </View>
          )}
        </View>

        {/* Mission Title & Overview */}
        <View style={styles.heroCard}>
          <Text style={styles.categoryLabel}>
            {mission.category} • {mission.agency}
          </Text>
          <Text style={styles.title}>{mission.name}</Text>
          <Text style={styles.description}>{mission.description}</Text>
        </View>

        {/* Mission Telemetry Grid */}
        <View style={styles.telemetryGrid}>
          <View style={styles.gridCell}>
            <Text style={styles.gridLabel}>LAUNCH DATE</Text>
            <Text style={styles.gridValue}>{mission.launchDate}</Text>
          </View>
          <View style={styles.gridCell}>
            <Text style={styles.gridLabel}>MISSION STATUS</Text>
            <Text style={styles.gridValue}>{mission.status}</Text>
          </View>
          <View style={[styles.gridCell, styles.fullWidthCell]}>
            <Text style={styles.gridLabel}>DESTINATION</Text>
            <Text style={styles.gridValue}>{mission.destination}</Text>
          </View>
        </View>

        {/* Main Objectives */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <Feather name="flag" size={17} color={colors.primary} />
            <Text style={styles.sectionTitle}>Main Objectives</Text>
          </View>
          {mission.objectives.map((objective) => (
            <View key={objective} style={styles.bulletRow}>
              <Text style={styles.bulletDot}>•</Text>
              <Text style={styles.bulletText}>{objective}</Text>
            </View>
          ))}
        </View>

        {/* Important Discoveries & Achievements */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <Feather name="star" size={17} color={colors.success} />
            <Text style={styles.sectionTitle}>Discoveries & Achievements</Text>
          </View>
          {mission.discoveries.map((discovery) => (
            <View key={discovery} style={styles.bulletRow}>
              <Text style={[styles.bulletDot, { color: colors.success }]}>✓</Text>
              <Text style={styles.bulletText}>{discovery}</Text>
            </View>
          ))}
        </View>

        {/* Interesting Facts */}
        <View style={styles.factsCard}>
          <View style={styles.sectionHeader}>
            <Feather name="sun" size={17} color="#FBBF24" />
            <Text style={[styles.sectionTitle, { color: '#FCD34D' }]}>
              Interesting Mission Facts
            </Text>
          </View>
          {mission.interestingFacts.map((fact, idx) => (
            <View key={fact} style={styles.factRow}>
              <View style={styles.factBadge}>
                <Text style={styles.factBadgeText}>{idx + 1}</Text>
              </View>
              <Text style={styles.bulletText}>{fact}</Text>
            </View>
          ))}
        </View>

        {/* Official NASA Link */}
        <TouchableOpacity
          style={styles.officialButton}
          onPress={handleOpenOfficialLink}
          activeOpacity={0.8}
          accessibilityRole="button"
          accessibilityLabel={`Open official NASA page for ${mission.name}`}
        >
          <Text style={styles.officialButtonText}>Official NASA Mission Page  ↗</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.returnButton}
          onPress={() => navigation.goBack()}
          activeOpacity={0.8}
          accessibilityRole="button"
          accessibilityLabel="Return to Space Missions"
        >
          <Text style={styles.returnButtonText}>Return to Space Missions</Text>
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
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 10,
    backgroundColor: colors.surfaceSubtle,
    minHeight: 44,
  },
  backButtonText: {
    color: colors.primary,
    fontSize: 13,
    fontWeight: '700',
  },
  statusPill: {
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 8,
    backgroundColor: 'rgba(56, 189, 248, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.35)',
  },
  statusPillText: {
    color: colors.primary,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.7,
  },
  mediaBox: {
    width: '100%',
    height: 220,
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: '#07090F',
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 16,
  },
  mediaImage: {
    width: '100%',
    height: '100%',
  },
  mediaFallback: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
  },
  mediaFallbackIcon: {
    fontSize: 44,
    marginBottom: 6,
  },
  mediaFallbackText: {
    fontSize: 12,
    color: colors.textMuted,
    fontWeight: '600',
  },
  heroCard: {
    backgroundColor: colors.surface,
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 16,
  },
  categoryLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.primary,
    marginBottom: 4,
  },
  title: {
    fontSize: 24,
    fontWeight: '900',
    color: colors.textPrimary,
    marginBottom: 10,
  },
  description: {
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 20,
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
  fullWidthCell: {
    minWidth: '100%',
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
  },
  sectionCard: {
    backgroundColor: colors.surface,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 16,
  },
  factsCard: {
    backgroundColor: 'rgba(251, 191, 36, 0.08)',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(251, 191, 36, 0.28)',
    marginBottom: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    marginBottom: 8,
  },
  bulletDot: {
    color: colors.primary,
    fontSize: 14,
    fontWeight: '800',
    marginTop: 1,
  },
  bulletText: {
    flex: 1,
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 19,
  },
  factRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    marginBottom: 8,
  },
  factBadge: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: 'rgba(251, 191, 36, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  factBadgeText: {
    color: '#FCD34D',
    fontSize: 11,
    fontWeight: '800',
  },
  officialButton: {
    width: '100%',
    paddingVertical: 13,
    borderRadius: 12,
    backgroundColor: 'rgba(56, 189, 248, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.35)',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 46,
    marginBottom: 12,
  },
  officialButtonText: {
    color: colors.primary,
    fontSize: 14,
    fontWeight: '700',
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
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  errorIcon: {
    fontSize: 44,
    marginBottom: 10,
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.textPrimary,
    marginBottom: 6,
  },
  errorSubtitle: {
    fontSize: 13,
    color: colors.textSecondary,
    marginBottom: 20,
    textAlign: 'center',
  },
});
