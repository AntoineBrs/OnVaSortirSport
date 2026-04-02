import React from 'react';
import { View, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '../contexts/ThemeContext';
import { useAccessibility } from '../contexts/AccessibilityContext';
import { BorderRadius } from '../constants/theme';
import AccessibleButton from './AccessibleButton';
import AccessibleText from './AccessibleText';

export default function FontScaleButton() {
  const { colors } = useTheme();
  const { cycleFontScale, scaleLabel, fontScale } = useAccessibility();

  const icon = fontScale === 'default' ? 'format-size' :
               fontScale === 'large' ? 'format-font-size-increase' :
               'format-font-size-increase';

  return (
    <AccessibleButton
      onPress={cycleFontScale}
      accessibilityLabel={`Taille du texte : ${scaleLabel}. Appuyer pour changer.`}
      accessibilityHint="Cycle entre les tailles de texte : normal, grand, très grand"
      haptic="light"
      style={[styles.button, { backgroundColor: colors.surfaceLight, borderColor: colors.border }]}
    >
      <MaterialCommunityIcons name={icon} size={20} color={colors.textPrimary} />
      {fontScale !== 'default' && (
        <View style={[styles.indicator, { backgroundColor: colors.primary }]}>
          <AccessibleText size="xs" weight="700" color={colors.textInverse}>
            {fontScale === 'large' ? 'A+' : 'A++'}
          </AccessibleText>
        </View>
      )}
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
    position: 'relative',
  },
  indicator: {
    position: 'absolute',
    top: -4,
    right: -4,
    borderRadius: 8,
    paddingHorizontal: 4,
    paddingVertical: 1,
    minWidth: 20,
    alignItems: 'center',
  },
});
