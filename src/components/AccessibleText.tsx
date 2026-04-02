import React from 'react';
import { Text, TextProps, StyleSheet } from 'react-native';
import { useAccessibility } from '../contexts/AccessibilityContext';

interface Props extends TextProps {
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'xxl' | 'xxxl' | 'hero';
  /** Override with raw number — will still be scaled */
  rawSize?: number;
  weight?: '400' | '500' | '600' | '700' | '800';
  color?: string;
  align?: 'left' | 'center' | 'right';
}

export default function AccessibleText({
  size = 'md',
  rawSize,
  weight,
  color,
  align,
  style,
  children,
  ...rest
}: Props) {
  const { fonts, scaled } = useAccessibility();

  const fontSize = rawSize ? scaled(rawSize) : fonts[size];

  return (
    <Text
      {...rest}
      maxFontSizeMultiplier={1.5}
      minimumFontScale={0.8}
      allowFontScaling={true}
      style={[
        { fontSize },
        weight && { fontWeight: weight },
        color && { color },
        align && { textAlign: align },
        style,
      ]}
    >
      {children}
    </Text>
  );
}
