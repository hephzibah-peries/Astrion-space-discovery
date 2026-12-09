import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../../theme/colors';

interface FavouriteButtonProps {
  isFavourite: boolean;
  onPress: () => void;
  compact?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
}

export const FavouriteButton: React.FC<FavouriteButtonProps> = ({
  isFavourite,
  onPress,
  compact = false,
  disabled = false,
  style,
}) => {
  return (
    <TouchableOpacity
      style={[
        styles.button,
        compact ? styles.compactButton : styles.fullButton,
        isFavourite ? styles.activeButton : styles.inactiveButton,
        style,
      ]}
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.75}
      accessibilityRole="button"
      accessibilityLabel={isFavourite ? 'Remove from favourites' : 'Save to favourites'}
      accessibilityState={{ selected: isFavourite }}
    >
      <Ionicons
        name={isFavourite ? 'star' : 'star-outline'}
        size={compact ? 17 : 18}
        color={isFavourite ? '#FBBF24' : colors.primary}
      />
      <Text
        style={[
          styles.label,
          compact && styles.compactLabel,
          isFavourite ? styles.activeLabel : styles.inactiveLabel,
        ]}
      >
        {isFavourite ? 'Saved' : compact ? 'Save' : 'Save to Favourites'}
      </Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderRadius: 10,
    borderWidth: 1,
    minHeight: 40,
  },
  compactButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  fullButton: {
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  activeButton: {
    backgroundColor: 'rgba(251, 191, 36, 0.14)',
    borderColor: 'rgba(251, 191, 36, 0.45)',
  },
  inactiveButton: {
    backgroundColor: 'rgba(56, 189, 248, 0.1)',
    borderColor: 'rgba(56, 189, 248, 0.3)',
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
  },
  compactLabel: {
    fontSize: 12,
  },
  activeLabel: {
    color: '#FCD34D',
  },
  inactiveLabel: {
    color: colors.primary,
  },
});
