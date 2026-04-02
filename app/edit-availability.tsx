import React, { useState } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Spacing, BorderRadius } from '../src/constants/theme';
import { useTheme } from '../src/contexts/ThemeContext';
import { useApp } from '../src/contexts/AppContext';
import AccessibleText from '../src/components/AccessibleText';
import AccessibleButton from '../src/components/AccessibleButton';
import type { Availability } from '../src/types';

const DAYS = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];
const TIME_SLOTS = ['6h-8h', '8h-10h', '12h-14h', '17h-19h', '18h-20h', '19h-21h', '20h-22h'];

export default function EditAvailabilityScreen() {
  const { colors } = useTheme();
  const { currentUser, updateAvailability } = useApp();

  // Build a grid: day → set of active slots
  const [grid, setGrid] = useState<Record<string, Set<string>>>(() => {
    const initial: Record<string, Set<string>> = {};
    DAYS.forEach((day) => {
      const existing = currentUser.availability.find((a) => a.day === day);
      initial[day] = new Set(existing?.timeSlots ?? []);
    });
    return initial;
  });

  const toggle = (day: string, slot: string) => {
    setGrid((prev) => {
      const next = { ...prev, [day]: new Set(prev[day]) };
      if (next[day].has(slot)) {
        next[day].delete(slot);
      } else {
        next[day].add(slot);
      }
      return next;
    });
  };

  const save = () => {
    const availability: Availability[] = DAYS
      .filter((day) => grid[day].size > 0)
      .map((day) => ({ day, timeSlots: Array.from(grid[day]) }));
    updateAvailability(availability);
    router.back();
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <AccessibleButton
          accessibilityLabel="Annuler"
          haptic="light"
          onPress={() => router.back()}
          style={[styles.closeButton, { backgroundColor: colors.surface }]}
        >
          <MaterialCommunityIcons name="close" size={22} color={colors.textPrimary} />
        </AccessibleButton>
        <AccessibleText size="md" weight="700" color={colors.textPrimary}>Disponibilités</AccessibleText>
        <AccessibleButton
          accessibilityLabel="Enregistrer les disponibilités"
          haptic="success"
          onPress={save}
          style={[styles.saveButton, { backgroundColor: colors.primary }]}
        >
          <AccessibleText size="sm" weight="700" color={colors.textInverse}>Enregistrer</AccessibleText>
        </AccessibleButton>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} style={{ padding: Spacing.xl }}>
        <AccessibleText size="sm" color={colors.textSecondary} style={{ marginBottom: Spacing.xl, lineHeight: 20 }}>
          Sélectionne tes créneaux disponibles pour chaque jour de la semaine.
        </AccessibleText>

        {DAYS.map((day) => (
          <View key={day} style={styles.daySection}>
            <AccessibleText size="md" weight="700" color={colors.textPrimary} style={{ marginBottom: Spacing.md }}>
              {day}
            </AccessibleText>
            <View style={styles.slotsRow}>
              {TIME_SLOTS.map((slot) => {
                const active = grid[day].has(slot);
                return (
                  <AccessibleButton
                    key={slot}
                    accessibilityLabel={`${slot} le ${day} : ${active ? 'disponible, appuyer pour retirer' : 'non disponible, appuyer pour ajouter'}`}
                    haptic="light"
                    onPress={() => toggle(day, slot)}
                    style={[
                      styles.slotChip,
                      {
                        backgroundColor: active ? colors.primaryMuted : colors.surface,
                        borderColor: active ? colors.primary : colors.border,
                      },
                    ]}
                  >
                    <AccessibleText size="xs" weight="600" color={active ? colors.primary : colors.textTertiary}>
                      {slot}
                    </AccessibleText>
                  </AccessibleButton>
                );
              })}
            </View>
            <View style={[styles.divider, { backgroundColor: colors.border }]} />
          </View>
        ))}

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: Spacing.xl, paddingVertical: Spacing.md, borderBottomWidth: 1,
  },
  closeButton: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  saveButton: { paddingHorizontal: Spacing.lg, paddingVertical: Spacing.sm, borderRadius: BorderRadius.full, minHeight: 36 },
  daySection: { marginBottom: Spacing.lg },
  slotsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  slotChip: {
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full, borderWidth: 1, minHeight: 36,
  },
  divider: { height: 1, marginTop: Spacing.lg },
});
