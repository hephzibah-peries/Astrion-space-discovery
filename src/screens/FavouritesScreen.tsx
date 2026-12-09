import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../theme/colors';
import { TabScreenProps } from '../navigation/navigation.types';
import { ConnectivityBanner } from '../features/offline/components/ConnectivityBanner';
import { useFavourites } from '../features/favourites/context/FavouritesContext';
import { FavouriteApodCard } from '../features/favourites/components/FavouriteApodCard';
import { FavouriteApodItem } from '../features/favourites/types/favourites.types';

export const FavouritesScreen: React.FC<TabScreenProps<'Favourites'>> = ({ navigation }) => {
  const { items, isLoading, error, removeFavourite, refreshFavourites } = useFavourites();
  const [refreshing, setRefreshing] = useState(false);

  const handleOpenDetails = (itemId: string) => {
    navigation.navigate('Details', { itemId });
  };

  const handleRemove = async (itemId: string) => {
    await removeFavourite(itemId);
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await refreshFavourites();
    setRefreshing(false);
  };

  const renderHeader = () => (
    <View>
      <ConnectivityBanner />

      <View style={styles.header}>
        <View style={styles.headerTopRow}>
          <Text style={styles.badgeText}>✦ ARCHIVE REPOSITORY</Text>
          {items.length > 0 && (
            <View style={styles.countBadge}>
              <Text style={styles.countBadgeText}>{items.length} Saved</Text>
            </View>
          )}
        </View>
        <Text style={styles.title}>Cosmic Favourites</Text>
        <Text style={styles.subtitle}>
          Saved astronomical discoveries available anytime, including offline
        </Text>
      </View>

      {error && (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}
    </View>
  );

  const renderEmptyState = () => {
    if (isLoading) {
      return (
        <View style={styles.emptyCard}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.loadingText}>Restoring saved discoveries from storage...</Text>
        </View>
      );
    }

    return (
      <View style={styles.emptyCard}>
        <View style={styles.iconCircle}>
          <Text style={styles.emptyIcon}>🔭</Text>
        </View>
        <Text style={styles.emptyTitle}>No Cosmic Favourites Yet</Text>
        <Text style={styles.emptyDescription}>
          Save NASA Astronomy Picture of the Day discoveries from Home or Details to view them
          here anytime, even without an internet connection.
        </Text>

        <TouchableOpacity
          style={styles.browseButton}
          onPress={() => navigation.navigate('Home')}
          activeOpacity={0.8}
        >
          <Text style={styles.browseButtonText}>Explore Today's Discovery  →</Text>
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <FlatList<FavouriteApodItem>
        data={items}
        keyExtractor={(item) => item.date}
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={renderEmptyState}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }
        renderItem={({ item }) => (
          <FavouriteApodCard
            item={item}
            onOpenDetails={handleOpenDetails}
            onRemove={handleRemove}
          />
        )}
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
    flexGrow: 1,
  },
  header: {
    marginBottom: 24,
  },
  headerTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  badgeText: {
    color: colors.primary,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.2,
  },
  countBadge: {
    backgroundColor: 'rgba(56, 189, 248, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.35)',
    borderRadius: 10,
    paddingVertical: 3,
    paddingHorizontal: 9,
  },
  countBadgeText: {
    color: colors.primary,
    fontSize: 11,
    fontWeight: '700',
  },
  title: {
    fontSize: 28,
    fontWeight: '900',
    color: colors.textPrimary,
    letterSpacing: 1,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 18,
  },
  errorBox: {
    backgroundColor: colors.errorBg,
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.35)',
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
  },
  errorText: {
    color: '#FCA5A5',
    fontSize: 12,
    fontWeight: '600',
  },
  emptyCard: {
    backgroundColor: colors.surface,
    borderRadius: 20,
    padding: 28,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 6,
  },
  loadingText: {
    marginTop: 14,
    fontSize: 13,
    color: colors.textSecondary,
  },
  iconCircle: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: 'rgba(56, 189, 248, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.25)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  emptyIcon: {
    fontSize: 40,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 8,
    textAlign: 'center',
  },
  emptyDescription: {
    fontSize: 13,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 24,
  },
  browseButton: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 12,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  browseButtonText: {
    fontSize: 13,
    color: colors.background,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
});
