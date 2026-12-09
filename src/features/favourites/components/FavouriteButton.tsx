import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../../theme/colors';

interface FavouriteButtonProps {
  isFavourite: boolean;
  onPress: () => void;
  compact?: boolean;
  iconOnly?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
}

export const FavouriteButton: React.FC<FavouriteButtonProps> = ({
  isFavourite,
  onPress,
  compact = false,
  iconOnly = false,
  disabled = false,
  style,
}) => {
  if (iconOnly) {
    return (
      <TouchableOpacity
        style={[
          styles.iconButton,
          isFavourite ? styles.iconButtonActive : styles.iconButtonInactive,
          style,
        ]}
        onPress={onPress}
        disabled={disabled}
        activeOpacity={0.75}
        hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
        accessibilityRole="button"
        accessibilityLabel={isFavourite ? 'Remove from favourites' : 'Save to favourites'}
        accessibilityState={{ selected: isFavourite }}
      >
        <Ionicons
          name={isFavourite ? 'star' : 'star-outline'}
          size={22}
          color={isFavourite ? '#FBBF24' : '#F8FAFC'}
        />
      </TouchableOpacity>
    );
  }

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
      hitSlop={{ top: 4, bottom: 4, left: 4, right: 4 }}
      accessibilityRole="button"
      accessibilityLabel={isFavourite ? 'Remove from favourites' : 'Save to favourites'}
      accessibilityState={{ selected: isFavourite }}
    >
      <Ionicons
        name={isFavourite ? 'star' : 'star-outline'}
        size={compact ? 18 : 19}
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
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconButtonActive: {
    backgroundColor: 'rgba(11, 14, 23, 0.92)',
    borderColor: 'rgba(251, 191, 36, 0.85)',
  },
  iconButtonInactive: {
    backgroundColor: 'rgba(11, 14, 23, 0.86)',
    borderColor: 'rgba(56, 189, 248, 0.6)',
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderRadius: 10,
    borderWidth: 1,
    minHeight: 44,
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
