import React, { createContext, useContext, useState, useCallback } from 'react';
import { PixelRatio } from 'react-native';
import { FontSize } from '../constants/theme';

type FontScaleLevel = 'default' | 'large' | 'xlarge';

const SCALE_FACTORS: Record<FontScaleLevel, number> = {
  default: 1,
  large: 1.2,
  xlarge: 1.4,
};

const SCALE_LABELS: Record<FontScaleLevel, string> = {
  default: 'Normal',
  large: 'Grand',
  xlarge: 'Très grand',
};

interface AccessibilityContextType {
  fontScale: FontScaleLevel;
  scaleFactor: number;
  scaleLabel: string;
  cycleFontScale: () => void;
  scaled: (size: number) => number;
  /** All font sizes pre-scaled */
  fonts: typeof FontSize;
}

const AccessibilityContext = createContext<AccessibilityContextType>({
  fontScale: 'default',
  scaleFactor: 1,
  scaleLabel: 'Normal',
  cycleFontScale: () => {},
  scaled: (s) => s,
  fonts: FontSize,
});

export function AccessibilityProvider({ children }: { children: React.ReactNode }) {
  const [fontScale, setFontScale] = useState<FontScaleLevel>('default');

  const cycleFontScale = useCallback(() => {
    setFontScale(prev => {
      if (prev === 'default') return 'large';
      if (prev === 'large') return 'xlarge';
      return 'default';
    });
  }, []);

  const scaleFactor = SCALE_FACTORS[fontScale];

  const scaled = useCallback(
    (size: number) => Math.round(size * scaleFactor * PixelRatio.getFontScale()),
    [scaleFactor],
  );

  // Pre-compute all font sizes
  const fonts = {
    xs: scaled(FontSize.xs),
    sm: scaled(FontSize.sm),
    md: scaled(FontSize.md),
    lg: scaled(FontSize.lg),
    xl: scaled(FontSize.xl),
    xxl: scaled(FontSize.xxl),
    xxxl: scaled(FontSize.xxxl),
    hero: scaled(FontSize.hero),
  };

  return (
    <AccessibilityContext.Provider
      value={{
        fontScale,
        scaleFactor,
        scaleLabel: SCALE_LABELS[fontScale],
        cycleFontScale,
        scaled,
        fonts,
      }}
    >
      {children}
    </AccessibilityContext.Provider>
  );
}

export function useAccessibility() {
  return useContext(AccessibilityContext);
}
