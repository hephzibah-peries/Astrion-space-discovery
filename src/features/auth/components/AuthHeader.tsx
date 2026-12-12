import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { colors, spacing } from '../../../theme';

interface AuthHeaderProps {
  title: string;
  subtitle: string;
  tagline?: string;
}

export const AuthHeader: React.FC<AuthHeaderProps> = ({
  title,
  subtitle,
  tagline = 'Explore the Universe, Discover Science.',
}) => {
  return (
    <View style={styles.container}>
      {/* Minimal Ringed Planet Emblem */}
      <View style={styles.emblemWrapper} accessibilityElementsHidden>
        <View style={styles.orbitRingOuter} />
        <View style={styles.planetCore}>
          <Feather name="compass" size={24} color={colors.textPrimary} />
        </View>
        <View style={styles.orbitSatellite} />
      </View>

      {/* Brand Identity */}
      <Text style={styles.brandTitle}>ASTRION</Text>
      <Text style={styles.tagline}>{tagline}</Text>

      {/* Welcome / Screen Heading & Short Description */}
      <Text style={styles.screenTitle}>{title}</Text>
      <Text style={styles.subtitle}>{subtitle}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  emblemWrapper: {
    width: 84,
    height: 84,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  orbitRingOuter: {
    position: 'absolute',
    width: 80,
    height: 44,
    borderRadius: 40,
    borderWidth: 1.5,
    borderColor: 'rgba(129, 140, 248, 0.55)',
    transform: [{ rotate: '-20deg' }],
  },
  planetCore: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: '#1E2949',
    borderWidth: 1.5,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 6,
  },
  orbitSatellite: {
    position: 'absolute',
    top: 14,
    right: 8,
    width: 9,
    height: 9,
    borderRadius: 4.5,
    backgroundColor: colors.accentPurple,
    borderWidth: 1.5,
    borderColor: colors.background,
  },
  brandTitle: {
    fontSize: 30,
    fontWeight: '900',
    color: colors.textPrimary,
    letterSpacing: 4,
    marginBottom: 4,
  },
  tagline: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.primary,
    letterSpacing: 0.4,
    textAlign: 'center',
    marginBottom: spacing.lg,
  },
  screenTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: colors.textPrimary,
    letterSpacing: 0.2,
    textAlign: 'center',
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    maxWidth: 300,
    lineHeight: 20,
  },
});
