import React from 'react';
import { View, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Spacing, BorderRadius } from '../constants/theme';
import { useTheme } from '../contexts/ThemeContext';
import SportIcon, { SPORT_LABELS } from './SportIcon';
import StatusBadge from './StatusBadge';
import AccessibleText from './AccessibleText';
import AccessibleButton from './AccessibleButton';
import type { Facility } from '../types';

interface Props {
  facility: Facility;
  compact?: boolean;
  onPress?: () => void;
}

export default function FacilityCard({ facility, compact = false, onPress }: Props) {
  const { colors } = useTheme();

  const sportsLabel = facility.type.map(s => SPORT_LABELS[s]).join(', ');
  const a11yLabel = `${facility.name}, ${sportsLabel}, ${facility.distance}, ${facility.isAvailable ? 'libre' : 'occupé'}${facility.isAvailable && facility.availableUntil ? ` jusqu'à ${facility.availableUntil}` : ''}, ${facility.isPublic ? 'terrain public' : 'terrain privé'}`;

  return (
    <AccessibleButton
      accessibilityLabel={a11yLabel}
      accessibilityHint="Afficher les détails du terrain"
      haptic="light"
      onPress={onPress}
      style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }, compact && styles.cardCompact]}
    >
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <AccessibleText size="md" weight="700" color={colors.textPrimary}>
            {facility.name}
          </AccessibleText>
          <View style={styles.metaRow}>
            <MaterialCommunityIcons name="map-marker" size={12} color={colors.textTertiary} />
            <AccessibleText size="xs" color={colors.textTertiary}>{facility.distance}</AccessibleText>
            {facility.isPublic && (
              <>
                <View style={[styles.dot, { backgroundColor: colors.textTertiary }]} />
                <AccessibleText size="xs" color={colors.textTertiary}>Public</AccessibleText>
              </>
            )}
          </View>
        </View>
        <StatusBadge
          status={facility.isAvailable ? 'available' : 'unavailable'}
          compact={compact}
        />
      </View>

      {!compact && (
        <>
          <View style={styles.sports}>
            {facility.type.map((sport) => (
              <SportIcon key={sport} sport={sport} size={14} />
            ))}
          </View>

          {facility.isAvailable && facility.availableUntil && (
            <View style={styles.availableRow}>
              <MaterialCommunityIcons name="clock-outline" size={14} color={colors.primary} />
              <AccessibleText size="sm" weight="500" color={colors.primary}>
                Disponible jusqu'à {facility.availableUntil}
              </AccessibleText>
            </View>
          )}

          <View style={styles.footer}>
            <View style={styles.ratingRow} accessible={true} accessibilityLabel={`Note : ${facility.rating} sur 5`}>
              <MaterialCommunityIcons name="star" size={14} color={colors.warning} />
              <AccessibleText size="sm" color={colors.textSecondary}>{facility.rating}</AccessibleText>
            </View>
            <AccessibleText size="xs" color={colors.textTertiary} numberOfLines={1} style={{ flex: 1 }}>
              {facility.address}
            </AccessibleText>
          </View>
        </>
      )}
    </AccessibleButton>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: BorderRadius.xl, padding: Spacing.lg, marginBottom: Spacing.md, borderWidth: 1 },
  cardCompact: { padding: Spacing.md, width: 200, marginRight: Spacing.md, marginBottom: 0 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  headerLeft: { flex: 1 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
  dot: { width: 3, height: 3, borderRadius: 1.5 },
  sports: { flexDirection: 'row', gap: Spacing.sm, marginTop: Spacing.md },
  availableRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, marginTop: Spacing.md },
  footer: { flexDirection: 'row', alignItems: 'center', marginTop: Spacing.md, gap: Spacing.sm },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 2 },
});
