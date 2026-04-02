import React from 'react';
import { View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '../contexts/ThemeContext';
import type { SportType } from '../types';

const SPORT_ICONS: Record<SportType, keyof typeof MaterialCommunityIcons.glyphMap> = {
  running: 'run-fast',
  football: 'soccer',
  basketball: 'basketball',
  tennis: 'tennis',
  cycling: 'bike',
  volleyball: 'volleyball',
};

const SPORT_LABELS: Record<SportType, string> = {
  running: 'Course à pied',
  football: 'Football',
  basketball: 'Basketball',
  tennis: 'Tennis',
  cycling: 'Vélo',
  volleyball: 'Volleyball',
};

interface Props {
  sport: SportType;
  size?: number;
  showBackground?: boolean;
}

export default function SportIcon({ sport, size = 24, showBackground = true }: Props) {
  const { colors } = useTheme();

  const SPORT_COLORS: Record<SportType, string> = {
    running: colors.running,
    football: colors.football,
    basketball: colors.basketball,
    tennis: colors.tennis,
    cycling: colors.cycling,
    volleyball: colors.volleyball,
  };

  const color = SPORT_COLORS[sport];
  const icon = SPORT_ICONS[sport];
  const label = SPORT_LABELS[sport];

  if (!showBackground) {
    return (
      <MaterialCommunityIcons
        name={icon}
        size={size}
        color={color}
        accessible={true}
        accessibilityLabel={label}
      />
    );
  }

  return (
    <View
      style={{
        backgroundColor: color + '20',
        width: size * 2,
        height: size * 2,
        borderRadius: size * 0.6,
        alignItems: 'center',
        justifyContent: 'center',
      }}
      accessible={true}
      accessibilityLabel={label}
      accessibilityRole="image"
    >
      <MaterialCommunityIcons name={icon} size={size} color={color} />
    </View>
  );
}

export { SPORT_LABELS };
