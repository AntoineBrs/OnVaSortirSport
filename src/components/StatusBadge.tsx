import React from 'react';
import { View, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Spacing, BorderRadius } from '../constants/theme';
import { useTheme } from '../contexts/ThemeContext';
import AccessibleText from './AccessibleText';

interface Props {
  /** 'available' | 'unavailable' | 'live' | 'open' | 'full' */
  status: 'available' | 'unavailable' | 'live' | 'open' | 'full';
  label?: string;
  compact?: boolean;
}

const STATUS_CONFIG = {
  available: { icon: 'check-circle-outline' as const, labelFr: 'Libre' },
  unavailable: { icon: 'close-circle-outline' as const, labelFr: 'Occupé' },
  live: { icon: 'broadcast' as const, labelFr: 'En direct' },
  open: { icon: 'account-plus-outline' as const, labelFr: 'Places dispo' },
  full: { icon: 'account-check' as const, labelFr: 'Complet' },
};

export default function StatusBadge({ status, label, compact = false }: Props) {
  const { colors } = useTheme();

  const config = STATUS_CONFIG[status];
  const displayLabel = label || config.labelFr;

  const isPositive = status === 'available' || status === 'live' || status === 'open';
  const bgColor = isPositive ? colors.success + '20' : colors.error + '20';
  const fgColor = isPositive ? colors.success : colors.error;

  if (status === 'live') {
    return (
      <View
        style={[styles.badge, { backgroundColor: colors.primaryMuted }]}
        accessible={true}
        accessibilityLabel={displayLabel}
        accessibilityRole="text"
      >
        <MaterialCommunityIcons name={config.icon} size={compact ? 10 : 14} color={colors.primary} />
        <AccessibleText size="xs" weight="600" color={colors.primary}>
          {displayLabel}
        </AccessibleText>
      </View>
    );
  }

  return (
    <View
      style={[styles.badge, { backgroundColor: bgColor }]}
      accessible={true}
      accessibilityLabel={`Statut : ${displayLabel}`}
      accessibilityRole="text"
    >
      <MaterialCommunityIcons name={config.icon} size={compact ? 10 : 14} color={fgColor} />
      {!compact && (
        <AccessibleText size="xs" weight="600" color={fgColor}>
          {displayLabel}
        </AccessibleText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
    gap: 4,
  },
});
