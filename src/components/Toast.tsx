import React from 'react';
import { View, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useApp } from '../contexts/AppContext';
import { useTheme } from '../contexts/ThemeContext';
import AccessibleText from './AccessibleText';
import AccessibleButton from './AccessibleButton';
import { Spacing, BorderRadius } from '../constants/theme';

export default function ToastOverlay() {
  const { toasts, dismissToast } = useApp();
  const { colors } = useTheme();

  if (toasts.length === 0) return null;

  return (
    <View style={styles.container} pointerEvents="box-none">
      {toasts.map((toast) => {
        const bgColor =
          toast.type === 'error' ? colors.error :
          toast.type === 'info' ? '#3B82F6' :
          colors.success;
        const iconName =
          toast.type === 'error' ? 'alert-circle' :
          toast.type === 'info' ? 'information' :
          'check-circle';
        return (
          <AccessibleButton
            key={toast.id}
            accessibilityLabel={toast.message}
            haptic="light"
            onPress={() => dismissToast(toast.id)}
            style={[styles.toast, { backgroundColor: bgColor }]}
          >
            <MaterialCommunityIcons name={iconName} size={18} color="#FFFFFF" />
            <AccessibleText size="sm" weight="600" color="#FFFFFF" style={{ flex: 1 }}>
              {toast.message}
            </AccessibleText>
          </AccessibleButton>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 100,
    left: 0,
    right: 0,
    alignItems: 'center',
    gap: 8,
    zIndex: 9999,
  },
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.full,
    maxWidth: 320,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 8,
  },
});
