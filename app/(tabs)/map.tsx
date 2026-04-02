import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Spacing, BorderRadius } from '../../src/constants/theme';
import { useTheme } from '../../src/contexts/ThemeContext';
import { useApp } from '../../src/contexts/AppContext';
import { SPORTS } from '../../src/data/mockData';
import SportIcon from '../../src/components/SportIcon';
import ThemeToggle from '../../src/components/ThemeToggle';
import AccessibleText from '../../src/components/AccessibleText';
import AccessibleButton from '../../src/components/AccessibleButton';
import StatusBadge from '../../src/components/StatusBadge';
import type { SportType, Facility } from '../../src/types';

const { width, height } = Dimensions.get('window');

const SPORT_NAMES: Record<string, string> = {
  running: 'Footing', football: 'Match de foot', basketball: 'Basket',
  tennis: 'Tennis', cycling: 'Sortie vélo', volleyball: 'Volley',
};

export default function MapScreen() {
  const { colors } = useTheme();
  const { facilities, sessions, joinSession, leaveSession, isUserInSession } = useApp();
  const [selectedSport, setSelectedSport] = useState<SportType | null>(null);
  const [selectedFacility, setSelectedFacility] = useState<Facility | null>(null);

  const filtered = selectedSport ? facilities.filter((f) => f.type.includes(selectedSport)) : facilities;
  const freeCount = filtered.filter((f) => f.isAvailable).length;

  const facilitySessionsFor = (facilityId: string) =>
    sessions.filter((s) => s.facility.id === facilityId && s.status === 'open');

  const handleMarkerPress = (facility: Facility) => {
    setSelectedFacility((prev) => (prev?.id === facility.id ? null : facility));
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>

      {/* ── Header : search + filters (proper flow, no overlap) ── */}
      <View style={[styles.header, { backgroundColor: colors.background, borderBottomColor: colors.border }]}>
        {/* Search bar */}
        <View style={[styles.searchBar, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <MaterialCommunityIcons name="magnify" size={20} color={colors.textTertiary} />
          <AccessibleText size="md" color={colors.textTertiary} style={{ flex: 1 }}>
            Rechercher un terrain, un lieu...
          </AccessibleText>
          <ThemeToggle size={18} />
        </View>

        {/* Sport filters */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.filterRow}
          contentContainerStyle={{ paddingHorizontal: Spacing.xl, paddingVertical: Spacing.xs }}
          accessible={true}
          accessibilityRole="tablist"
          accessibilityLabel="Filtrer par sport"
        >
          <AccessibleButton
            accessibilityLabel={`Tous les terrains : ${facilities.length}`}
            accessibilityRole="tab"
            haptic="light"
            style={[
              styles.filterChip,
              { backgroundColor: colors.surface, borderColor: colors.border },
              !selectedSport && { backgroundColor: colors.primaryMuted, borderColor: colors.primary },
            ]}
            onPress={() => setSelectedSport(null)}
          >
            <AccessibleText size="sm" weight="600" color={!selectedSport ? colors.primary : colors.textSecondary}>
              Tous ({facilities.length})
            </AccessibleText>
          </AccessibleButton>
          {SPORTS.map((sport) => {
            const count = facilities.filter((f) => f.type.includes(sport.id)).length;
            return (
              <AccessibleButton
                key={sport.id}
                accessibilityLabel={`${sport.name} : ${count} terrains`}
                accessibilityRole="tab"
                haptic="light"
                style={[
                  styles.filterChip,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                  selectedSport === sport.id && { backgroundColor: sport.color + '20', borderColor: sport.color },
                ]}
                onPress={() => setSelectedSport(selectedSport === sport.id ? null : sport.id)}
              >
                <SportIcon sport={sport.id} size={12} showBackground={false} />
                <AccessibleText size="sm" weight="600" color={selectedSport === sport.id ? sport.color : colors.textSecondary}>
                  {sport.name} ({count})
                </AccessibleText>
              </AccessibleButton>
            );
          })}
        </ScrollView>
      </View>

      {/* ── Map area ── */}
      <View style={styles.mapWrapper}>
        <View style={[styles.mapPlaceholder, { backgroundColor: colors.surfaceLight }]}>
          <MaterialCommunityIcons name="map" size={40} color={colors.textTertiary} />
          <AccessibleText size="md" weight="600" color={colors.textSecondary} style={{ marginTop: Spacing.sm }}>
            Carte interactive
          </AccessibleText>
          <AccessibleText size="sm" color={colors.textTertiary} style={{ marginTop: Spacing.xs }}>
            Terrains et partenaires à proximité
          </AccessibleText>

          {filtered.map((facility, i) => {
            const sessionsAtFacility = facilitySessionsFor(facility.id);
            return (
              <AccessibleButton
                key={facility.id}
                accessibilityLabel={`${facility.name}, ${facility.isAvailable ? 'libre' : 'occupé'}, ${facility.distance}${sessionsAtFacility.length > 0 ? `, ${sessionsAtFacility.length} session${sessionsAtFacility.length > 1 ? 's' : ''} prévue${sessionsAtFacility.length > 1 ? 's' : ''}` : ''}`}
                accessibilityHint="Afficher les détails et les sessions"
                haptic="light"
                onPress={() => handleMarkerPress(facility)}
                style={[
                  styles.marker,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                  { top: 30 + (i * 70) % 180, left: 30 + (i * 90) % (width - 110) },
                  selectedFacility?.id === facility.id && { borderColor: colors.primary, backgroundColor: colors.primaryMuted },
                ]}
              >
                <MaterialCommunityIcons
                  name={facility.isAvailable ? 'check-circle' : 'close-circle'}
                  size={12}
                  color={facility.isAvailable ? colors.success : colors.error}
                />
                <AccessibleText size="xs" weight="600" color={colors.textPrimary}>
                  {facility.name.split(' ').slice(-1)[0]}
                </AccessibleText>
                {sessionsAtFacility.length > 0 && (
                  <View style={[styles.sessionDot, { backgroundColor: colors.accent }]}>
                    <AccessibleText rawSize={9} weight="700" color="#FFFFFF">
                      {sessionsAtFacility.length}
                    </AccessibleText>
                  </View>
                )}
              </AccessibleButton>
            );
          })}
        </View>
      </View>

      {/* ── Bottom sheet ── */}
      {selectedFacility ? (
        /* Selected facility detail + sessions */
        <View style={[styles.bottomSheet, { backgroundColor: colors.background, borderTopColor: colors.border }]}>
          <View style={[styles.handle, { backgroundColor: colors.border }]} />

          {/* Facility header */}
          <View style={styles.facilityHeader}>
            <View style={styles.facilityTitleRow}>
              <View style={{ flex: 1 }}>
                <AccessibleText size="lg" weight="700" color={colors.textPrimary}>{selectedFacility.name}</AccessibleText>
                <View style={styles.facilityMeta}>
                  <MaterialCommunityIcons name="map-marker" size={13} color={colors.textTertiary} />
                  <AccessibleText size="sm" color={colors.textTertiary}>{selectedFacility.distance}</AccessibleText>
                  {selectedFacility.isPublic && (
                    <>
                      <AccessibleText size="sm" color={colors.textTertiary}>·</AccessibleText>
                      <AccessibleText size="sm" color={colors.textTertiary}>Public</AccessibleText>
                    </>
                  )}
                </View>
              </View>
              <View style={styles.facilityRight}>
                <StatusBadge
                  status={selectedFacility.isAvailable ? 'available' : 'unavailable'}
                  label={selectedFacility.isAvailable
                    ? selectedFacility.availableUntil ? `Libre jusqu'à ${selectedFacility.availableUntil}` : 'Libre'
                    : 'Occupé'}
                />
                <AccessibleButton
                  accessibilityLabel="Fermer le panneau"
                  haptic="light"
                  onPress={() => setSelectedFacility(null)}
                  style={[styles.closeBtn, { backgroundColor: colors.surfaceLight }]}
                >
                  <MaterialCommunityIcons name="close" size={16} color={colors.textSecondary} />
                </AccessibleButton>
              </View>
            </View>

            {/* Sports at this facility */}
            <View style={styles.facilityTypes}>
              {selectedFacility.type.map((sport) => (
                <SportIcon key={sport} sport={sport} size={14} />
              ))}
            </View>
          </View>

          {/* Sessions at this facility */}
          {(() => {
            const fSessions = facilitySessionsFor(selectedFacility.id);
            return (
              <ScrollView showsVerticalScrollIndicator={false}>
                {fSessions.length === 0 ? (
                  <View style={[styles.noSessions, { backgroundColor: colors.surfaceLight }]}>
                    <MaterialCommunityIcons name="calendar-blank" size={24} color={colors.textTertiary} />
                    <AccessibleText size="sm" color={colors.textTertiary} align="center">
                      Aucune session prévue ici.{'\n'}Sois le premier à en créer une !
                    </AccessibleText>
                  </View>
                ) : (
                  <>
                    <AccessibleText size="sm" weight="700" color={colors.textSecondary} style={{ marginBottom: Spacing.md }}>
                      {fSessions.length} SESSION{fSessions.length > 1 ? 'S' : ''} PRÉVUE{fSessions.length > 1 ? 'S' : ''}
                    </AccessibleText>
                    {fSessions.map((session) => {
                      const isIn = isUserInSession(session.id);
                      const spotsLeft = session.maxParticipants - session.participants.length;
                      const sportName = SPORT_NAMES[session.sport] || session.sport;
                      return (
                        <AccessibleButton
                          key={session.id}
                          accessibilityLabel={`${sportName} ${session.date} à ${session.time}, ${session.level}, ${isIn ? 'tu participes' : `${spotsLeft} places`}`}
                          accessibilityHint="Appuyer pour voir les détails"
                          haptic="light"
                          onPress={() => router.push(`/session/${session.id}`)}
                          style={[
                            styles.sessionRow,
                            { backgroundColor: colors.surface, borderColor: isIn ? colors.primary + '50' : colors.border },
                          ]}
                        >
                          <SportIcon sport={session.sport} size={18} />
                          <View style={styles.sessionInfo}>
                            <AccessibleText size="md" weight="600" color={colors.textPrimary}>{sportName}</AccessibleText>
                            <View style={styles.sessionMeta}>
                              <MaterialCommunityIcons name="clock-outline" size={12} color={colors.textTertiary} />
                              <AccessibleText size="xs" color={colors.textTertiary}>
                                {session.date} · {session.time} · {session.duration}
                              </AccessibleText>
                            </View>
                          </View>
                          <View style={styles.sessionRight}>
                            {isIn ? (
                              <StatusBadge status="open" label="Inscrit" />
                            ) : (
                              <StatusBadge status={spotsLeft > 0 ? 'open' : 'full'} label={spotsLeft > 0 ? `${spotsLeft} place${spotsLeft > 1 ? 's' : ''}` : 'Complet'} />
                            )}
                            <View style={styles.sessionParticipants}>
                              {session.participants.slice(0, 3).map((p, idx) => (
                                <View
                                  key={p.id}
                                  style={[styles.miniAvatar, { backgroundColor: colors.surfaceLight, borderColor: colors.surface, marginLeft: idx > 0 ? -6 : 0 }]}
                                >
                                  <AccessibleText rawSize={10}>{p.avatar}</AccessibleText>
                                </View>
                              ))}
                            </View>
                          </View>
                        </AccessibleButton>
                      );
                    })}
                  </>
                )}
                <View style={{ height: 16 }} />
              </ScrollView>
            );
          })()}
        </View>
      ) : (
        /* Default: facility list */
        <View style={[styles.bottomSheet, { backgroundColor: colors.background, borderTopColor: colors.border }]}>
          <View style={[styles.handle, { backgroundColor: colors.border }]} />
          <View style={styles.sheetHeader} accessible={true} accessibilityRole="header">
            <AccessibleText size="xl" weight="700" color={colors.textPrimary}>
              {freeCount} terrain{freeCount > 1 ? 's' : ''} libre{freeCount > 1 ? 's' : ''}
            </AccessibleText>
            <AccessibleText size="sm" color={colors.textSecondary}> autour de vous</AccessibleText>
          </View>
          <ScrollView showsVerticalScrollIndicator={false}>
            {filtered.map((facility) => {
              const sessCount = facilitySessionsFor(facility.id).length;
              return (
                <AccessibleButton
                  key={facility.id}
                  accessibilityLabel={`${facility.name}, ${facility.isAvailable ? 'libre' : 'occupé'}, ${facility.distance}${sessCount > 0 ? `, ${sessCount} session${sessCount > 1 ? 's' : ''} prévue${sessCount > 1 ? 's' : ''}` : ''}`}
                  accessibilityHint="Voir les détails et les sessions"
                  haptic="light"
                  onPress={() => handleMarkerPress(facility)}
                  style={[styles.facilityRow, { backgroundColor: colors.surface, borderColor: colors.border }]}
                >
                  <View style={{ flex: 1 }}>
                    <View style={styles.facilityRowHeader}>
                      <AccessibleText size="md" weight="600" color={colors.textPrimary} style={{ flex: 1 }}>
                        {facility.name}
                      </AccessibleText>
                      <StatusBadge status={facility.isAvailable ? 'available' : 'unavailable'} compact />
                    </View>
                    <View style={styles.facilityRowMeta}>
                      <MaterialCommunityIcons name="map-marker" size={12} color={colors.textTertiary} />
                      <AccessibleText size="xs" color={colors.textTertiary}>{facility.distance}</AccessibleText>
                      {sessCount > 0 && (
                        <>
                          <AccessibleText size="xs" color={colors.textTertiary}>·</AccessibleText>
                          <MaterialCommunityIcons name="calendar-clock" size={12} color={colors.accent} />
                          <AccessibleText size="xs" weight="600" color={colors.accent}>
                            {sessCount} session{sessCount > 1 ? 's' : ''}
                          </AccessibleText>
                        </>
                      )}
                    </View>
                  </View>
                  <View style={styles.facilityRowSports}>
                    {facility.type.map((sport) => (
                      <SportIcon key={sport} sport={sport} size={12} showBackground={false} />
                    ))}
                  </View>
                </AccessibleButton>
              );
            })}
            <View style={{ height: 16 }} />
          </ScrollView>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },

  // Header (search + filters, no overlap)
  header: { borderBottomWidth: 1, paddingTop: Spacing.md },
  searchBar: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.sm,
    marginHorizontal: Spacing.xl, borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.lg, paddingVertical: Spacing.sm + 2,
    borderWidth: 1, minHeight: 46,
  },
  filterRow: { marginTop: Spacing.sm },

  filterChip: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.xs,
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full, marginRight: Spacing.sm, borderWidth: 1, minHeight: 34,
  },

  // Map
  mapWrapper: { flex: 1 },
  mapPlaceholder: { flex: 1, alignItems: 'center', justifyContent: 'center', position: 'relative', overflow: 'hidden' },
  marker: {
    position: 'absolute', borderRadius: BorderRadius.sm, paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs, flexDirection: 'row', alignItems: 'center', gap: 4,
    borderWidth: 1, shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3, shadowRadius: 4, elevation: 4, minHeight: 32,
  },
  sessionDot: {
    width: 16, height: 16, borderRadius: 8,
    alignItems: 'center', justifyContent: 'center',
    position: 'absolute', top: -6, right: -6,
  },

  // Bottom sheet
  bottomSheet: {
    borderTopLeftRadius: BorderRadius.xxl, borderTopRightRadius: BorderRadius.xxl,
    paddingHorizontal: Spacing.xl, paddingTop: Spacing.md,
    maxHeight: height * 0.42, borderTopWidth: 1,
  },
  handle: { width: 36, height: 4, borderRadius: 2, alignSelf: 'center', marginBottom: Spacing.md },
  sheetHeader: { flexDirection: 'row', alignItems: 'baseline', gap: Spacing.sm, marginBottom: Spacing.lg },

  // Facility list row
  facilityRow: {
    flexDirection: 'row', alignItems: 'center', borderRadius: BorderRadius.lg,
    padding: Spacing.md, marginBottom: Spacing.sm, borderWidth: 1, minHeight: 56,
  },
  facilityRowHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 4 },
  facilityRowMeta: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  facilityRowSports: { flexDirection: 'row', gap: 4, marginLeft: Spacing.sm },

  // Selected facility panel
  facilityHeader: { marginBottom: Spacing.md },
  facilityTitleRow: { flexDirection: 'row', alignItems: 'flex-start', gap: Spacing.md, marginBottom: Spacing.sm },
  facilityMeta: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
  facilityRight: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  facilityTypes: { flexDirection: 'row', gap: Spacing.sm },
  closeBtn: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  noSessions: {
    borderRadius: BorderRadius.lg, padding: Spacing.xl,
    alignItems: 'center', gap: Spacing.md,
  },

  // Session rows inside facility panel
  sessionRow: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.md,
    borderRadius: BorderRadius.lg, padding: Spacing.md,
    marginBottom: Spacing.sm, borderWidth: 1, minHeight: 60,
  },
  sessionInfo: { flex: 1 },
  sessionMeta: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
  sessionRight: { alignItems: 'flex-end', gap: Spacing.xs },
  sessionParticipants: { flexDirection: 'row', alignItems: 'center' },
  miniAvatar: {
    width: 20, height: 20, borderRadius: 10,
    alignItems: 'center', justifyContent: 'center', borderWidth: 1.5,
  },
});
