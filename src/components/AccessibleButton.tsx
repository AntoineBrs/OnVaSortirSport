import React, { useCallback } from 'react';
import {
  TouchableOpacity,
  TouchableOpacityProps,
  Platform,
  AccessibilityRole,
} from 'react-native';
import * as Haptics from 'expo-haptics';

interface Props extends TouchableOpacityProps {
  accessibilityLabel: string;
  accessibilityHint?: string;
  accessibilityRole?: AccessibilityRole;
  haptic?: 'light' | 'medium' | 'success' | 'warning' | 'error' | 'none';
  onPress?: () => void;
}

export default function AccessibleButton({
  accessibilityLabel,
  accessibilityHint,
  accessibilityRole = 'button',
  haptic = 'light',
  onPress,
  disabled,
  children,
  ...rest
}: Props) {
  const handlePress = useCallback(() => {
    if (disabled) return;

    // Haptic feedback
    if (haptic !== 'none' && Platform.OS !== 'web') {
      switch (haptic) {
        case 'light':
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          break;
        case 'medium':
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          break;
        case 'success':
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          break;
        case 'warning':
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
          break;
        case 'error':
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
          break;
      }
    }

    onPress?.();
  }, [onPress, haptic, disabled]);

  return (
    <TouchableOpacity
      {...rest}
      onPress={handlePress}
      disabled={disabled}
      accessible={true}
      accessibilityLabel={accessibilityLabel}
      accessibilityHint={accessibilityHint}
      accessibilityRole={accessibilityRole}
      accessibilityState={{ disabled: !!disabled }}
      activeOpacity={0.7}
    >
      {children}
    </TouchableOpacity>
  );
}
