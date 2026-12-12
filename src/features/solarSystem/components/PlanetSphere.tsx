import React, { useEffect, useState } from 'react';
import { View, Animated, Easing, StyleSheet } from 'react-native';
import { CelestialBody } from '../types/solarSystem.types';

interface PlanetSphereProps {
  body: CelestialBody;
  size?: number;
  isSelected?: boolean;
  animate?: boolean;
}

export const PlanetSphere: React.FC<PlanetSphereProps> = ({
  body,
  size,
  isSelected = false,
  animate = false,
}) => {
  const diameter = size ?? body.visual.illustrativeDiameterDp;
  const [pulseAnim] = useState(() => new Animated.Value(1));

  useEffect(() => {
    if (!animate && !isSelected) {
      pulseAnim.setValue(1);
      return;
    }

    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.07,
          duration: 1600,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1600,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    );

    loop.start();
    return () => {
      loop.stop();
    };
  }, [animate, isSelected, pulseAnim]);

  const outerSize = diameter + (body.visual.hasRing ? Math.round(diameter * 0.55) : 14);
  const ringWidth = Math.round(diameter * 1.5);
  const ringHeight = Math.max(10, Math.round(diameter * 0.34));

  return (
    <View style={[styles.wrapper, { width: outerSize, height: diameter + 14 }]}>
      <Animated.View
        style={[
          styles.glowHalo,
          {
            width: diameter + 14,
            height: diameter + 14,
            borderRadius: (diameter + 14) / 2,
            backgroundColor: body.visual.glowColor,
            transform: [{ scale: pulseAnim }],
          },
        ]}
      />

      <View
        style={[
          styles.sphere,
          {
            width: diameter,
            height: diameter,
            borderRadius: diameter / 2,
            backgroundColor: body.visual.primaryColor,
          },
        ]}
      >
        {/* Specular / sunlit highlight */}
        <View
          style={[
            styles.highlight,
            {
              width: diameter * 0.52,
              height: diameter * 0.52,
              borderRadius: (diameter * 0.52) / 2,
              backgroundColor: body.visual.secondaryColor,
              top: diameter * 0.1,
              left: diameter * 0.1,
            },
          ]}
        />

        {/* Atmospheric / surface band */}
        {body.visual.bandColor && (
          <View
            style={[
              styles.band,
              {
                width: diameter * 0.92,
                height: Math.max(4, diameter * 0.14),
                borderRadius: diameter * 0.1,
                backgroundColor: body.visual.bandColor,
                top: diameter * 0.52,
              },
            ]}
          />
        )}
      </View>

      {/* Illustrative planetary ring (Saturn / Uranus) */}
      {body.visual.hasRing && (
        <View
          pointerEvents="none"
          style={[
            styles.ring,
            {
              width: ringWidth,
              height: ringHeight,
              borderRadius: ringWidth / 2,
              borderColor: body.visual.ringColor || 'rgba(253, 224, 71, 0.5)',
              borderWidth: Math.max(2, Math.round(diameter * 0.06)),
            },
          ]}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  glowHalo: {
    position: 'absolute',
  },
  sphere: {
    overflow: 'hidden',
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.4,
    shadowRadius: 6,
    elevation: 4,
  },
  highlight: {
    position: 'absolute',
    opacity: 0.55,
  },
  band: {
    position: 'absolute',
    opacity: 0.55,
  },
  ring: {
    position: 'absolute',
    transform: [{ rotate: '-18deg' }],
  },
});
