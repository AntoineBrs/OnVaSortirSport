import React from 'react';
import { StyleSheet } from 'react-native';
import { useLanguage } from '../contexts/LanguageContext';
import { useTheme } from '../contexts/ThemeContext';
import AccessibleButton from './AccessibleButton';
import AccessibleText from './AccessibleText';

export default function LanguageToggle() {
  const { language, setLanguage } = useLanguage();
  const { colors } = useTheme();

  return (
    <AccessibleButton
      accessibilityLabel={language === 'fr' ? 'Switch to English' : 'Passer en français'}
      haptic="light"
      onPress={() => setLanguage(language === 'fr' ? 'en' : 'fr')}
      style={[styles.button, { backgroundColor: colors.surface, borderColor: colors.border }]}
    >
      <AccessibleText size="sm" weight="700" color={colors.textPrimary}>
        {language === 'fr' ? 'EN' : 'FR'}
      </AccessibleText>
    </AccessibleButton>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
});
