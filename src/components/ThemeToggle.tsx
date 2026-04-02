import React from 'react';
import { StyleSheet, Platform } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../contexts/ThemeContext';
import { BorderRadius } from '../constants/theme';
import AccessibleButton from './AccessibleButton';

interface Props {
  size?: number;
}

export default function ThemeToggle({ size = 22 }: Props) {
  const { isDark, toggleTheme, colors } = useTheme();

  const handleToggle = () => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    toggleTheme();
  };

  return (
    <AccessibleButton
      onPress={handleToggle}
      accessibilityLabel={isDark ? 'Passer en mode clair' : 'Passer en mode sombre'}
      accessibilityHint="Change le thème visuel de l'application"
      accessibilityRole="switch"
      haptic="none"
      style={[styles.button, { backgroundColor: colors.surfaceLight, borderColor: colors.border }]}
    >
      <MaterialCommunityIcons
        name={isDark ? 'weather-sunny' : 'weather-night'}
        size={size}
        color={isDark ? '#FCD34D' : '#6D28D9'}
      />
    </AccessibleButton>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
});
