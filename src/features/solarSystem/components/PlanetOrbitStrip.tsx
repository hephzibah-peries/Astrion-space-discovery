import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { colors } from '../../../theme/colors';
import { CelestialBody } from '../types/solarSystem.types';
import { PlanetSphere } from './PlanetSphere';

interface PlanetOrbitStripProps {
  bodies: CelestialBody[];
  selectedId: string;
  onSelect: (planetId: string) => void;
}

export const PlanetOrbitStrip: React.FC<PlanetOrbitStripProps> = ({
  bodies,
  selectedId,
  onSelect,
}) => {
  return (
    <View style={styles.container}>
      <View style={styles.orbitLine} />
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {bodies.map((body) => {
          const isSelected = body.id === selectedId;
          return (
            <TouchableOpacity
              key={body.id}
              style={[styles.itemCard, isSelected && styles.itemCardSelected]}
              onPress={() => onSelect(body.id)}
              activeOpacity={0.75}
              accessibilityRole="button"
              accessibilityLabel={`Select ${body.name}, ${body.orderFromSun === 0 ? 'Central Star' : `planet ${body.orderFromSun} from the Sun`}`}
              accessibilityState={{ selected: isSelected }}
            >
              <View style={[styles.orderBadge, isSelected && styles.orderBadgeSelected]}>
                <Text style={[styles.orderText, isSelected && styles.orderTextSelected]}>
                  {body.orderFromSun === 0 ? 'STAR' : `#${body.orderFromSun}`}
                </Text>
              </View>

              <View style={styles.sphereBox}>
                <PlanetSphere body={body} isSelected={isSelected} />
              </View>

              <Text
                style={[styles.name, isSelected && styles.nameSelected]}
                numberOfLines={1}
              >
                {body.id === 'sun' ? 'Sun' : body.name}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    marginBottom: 18,
  },
  orbitLine: {
    position: 'absolute',
    left: 16,
    right: 16,
    top: 66,
    height: 1,
    backgroundColor: 'rgba(56, 189, 248, 0.2)',
  },
  scrollContent: {
    paddingVertical: 4,
    paddingHorizontal: 2,
    gap: 10,
  },
  itemCard: {
    width: 86,
    minHeight: 118,
    borderRadius: 16,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: 10,
    paddingHorizontal: 6,
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  itemCardSelected: {
    borderColor: colors.primary,
    backgroundColor: 'rgba(56, 189, 248, 0.12)',
  },
  orderBadge: {
    paddingVertical: 2,
    paddingHorizontal: 7,
    borderRadius: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  orderBadgeSelected: {
    backgroundColor: 'rgba(56, 189, 248, 0.22)',
  },
  orderText: {
    fontSize: 9,
    fontWeight: '800',
    color: colors.textMuted,
    letterSpacing: 0.6,
  },
  orderTextSelected: {
    color: colors.primary,
  },
  sphereBox: {
    height: 68,
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textSecondary,
  },
  nameSelected: {
    color: colors.textPrimary,
  },
});
