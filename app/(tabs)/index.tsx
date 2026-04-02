import React, { useState } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Spacing, BorderRadius } from '../../src/constants/theme';
import { useTheme } from '../../src/contexts/ThemeContext';
import { useAccessibility } from '../../src/contexts/AccessibilityContext';
import { useApp } from '../../src/contexts/AppContext';
import { useLanguage } from '../../src/contexts/LanguageContext';
import { SPORTS } from '../../src/data/mockData';
import SessionCard from '../../src/components/SessionCard';
import FacilityCard from '../../src/components/FacilityCard';
import SportIcon from '../../src/components/SportIcon';
import ThemeToggle from '../../src/components/ThemeToggle';
import FontScaleButton from '../../src/components/FontScaleButton';
import LanguageToggle from '../../src/components/LanguageToggle';
import AccessibleText from '../../src/components/AccessibleText';
import AccessibleButton from '../../src/components/AccessibleButton';
import type { SportType } from '../../src/types';

export default function HomeScreen() {
  const { colors } = useTheme();
  const { fonts } = useAccessibility();
  const { currentUser, sessions, facilities, groups } = useApp();
  const { t } = useLanguage();
  const [selectedSport, setSelectedSport] = useState<SportType | null>(null);

  const filteredSessions = selectedSport ? sessions.filter((s) => s.sport === selectedSport) : sessions;
  const availableFacilities = facilities.filter((f) => f.isAvailable);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header} accessible={true} accessibilityRole="header">
          <View>
            <AccessibleText size="xxl" weight="800" color={colors.textPrimary}>
              {t('home_greeting', { name: currentUser.firstName })}
            </AccessibleText>
            <AccessibleText size="md" color={colors.textSecondary} style={{ marginTop: 4 }}>
              {t('home_ready')}
            </AccessibleText>
          </View>
          <View style={styles.headerRight}>
            <FontScaleButton />
            <LanguageToggle />
            <ThemeToggle />
            <AccessibleButton
              accessibilityLabel={`${currentUser.location.district}`}
              haptic="light"
              style={[styles.locationBadge, { backgroundColor: colors.primaryMuted }]}
            >
              <MaterialCommunityIcons name="map-marker" size={14} color={colors.primary} />
              <AccessibleText size="sm" weight="600" color={colors.primary}>
                {currentUser.location.district}
              </AccessibleText>
            </AccessibleButton>
          </View>
        </View>

        {/* Sport filter pills */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.sportPills}
          accessible={true}
          accessibilityRole="tablist"
        >
          <AccessibleButton
            accessibilityLabel={t('all')}
            accessibilityRole="tab"
            haptic="light"
            style={[styles.sportPill, { backgroundColor: colors.surfaceLight, borderColor: colors.border }, !selectedSport && { backgroundColor: colors.primaryMuted, borderColor: colors.primary }]}
            onPress={() => setSelectedSport(null)}
          >
            <AccessibleText size="sm" weight="600" color={!selectedSport ? colors.primary : colors.textSecondary}>
              {t('all')}
            </AccessibleText>
          </AccessibleButton>
          {SPORTS.map((sport) => (
            <AccessibleButton
              key={sport.id}
              accessibilityLabel={sport.name}
              accessibilityRole="tab"
              haptic="light"
              style={[
                styles.sportPill,
                { backgroundColor: colors.surfaceLight, borderColor: colors.border },
                selectedSport === sport.id && { backgroundColor: sport.color + '20', borderColor: sport.color },
              ]}
              onPress={() => setSelectedSport(selectedSport === sport.id ? null : sport.id)}
            >
              <SportIcon sport={sport.id} size={14} showBackground={false} />
              <AccessibleText size="sm" weight="600" color={selectedSport === sport.id ? sport.color : colors.textSecondary}>
                {sport.name}
              </AccessibleText>
            </AccessibleButton>
          ))}
        </ScrollView>

        {/* Sessions */}
        <View style={styles.section}>
          <View style={styles.sectionHeader} accessible={true} accessibilityRole="header">
            <AccessibleText size="xl" weight="700" color={colors.textPrimary}>{t('home_open_sessions')}</AccessibleText>
            <AccessibleButton accessibilityLabel={t('see_all')} haptic="light" onPress={() => router.push('/(tabs)/match')}>
              <AccessibleText size="sm" weight="600" color={colors.primary}>{t('see_all')}</AccessibleText>
            </AccessibleButton>
          </View>
          {filteredSessions.length === 0 ? (
            <View style={[styles.emptyState, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <MaterialCommunityIcons name="magnify" size={32} color={colors.textTertiary} />
              <AccessibleText size="md" color={colors.textSecondary} align="center">
                {t('home_no_sessions')}
              </AccessibleText>
            </View>
          ) : (
            filteredSessions.map((session) => <SessionCard key={session.id} session={session} />)
          )}
        </View>

        {/* Facilities */}
        <View style={styles.section}>
          <View style={styles.sectionHeader} accessible={true} accessibilityRole="header">
            <AccessibleText size="xl" weight="700" color={colors.textPrimary}>{t('home_free_courts')}</AccessibleText>
            <AccessibleButton accessibilityLabel={t('map_btn')} haptic="light" onPress={() => router.push('/(tabs)/map')}>
              <AccessibleText size="sm" weight="600" color={colors.primary}>{t('map_btn')}</AccessibleText>
            </AccessibleButton>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {availableFacilities.map((facility) => (
              <FacilityCard key={facility.id} facility={facility} compact />
            ))}
          </ScrollView>
        </View>

        {/* Groups */}
        <View style={styles.section}>
          <View style={styles.sectionHeader} accessible={true} accessibilityRole="header">
            <AccessibleText size="xl" weight="700" color={colors.textPrimary}>{t('home_my_crews')}</AccessibleText>
          </View>
          {groups.map((group) => (
            <AccessibleButton
              key={group.id}
              accessibilityLabel={`${group.name}, ${group.members.length} ${t('members_label') ?? 'membres'}`}
              accessibilityHint="Ouvrir"
              haptic="light"
              onPress={() => group.nextSession ? router.push(`/session/${group.nextSession.id}`) : undefined}
              style={[styles.groupCard, { backgroundColor: colors.surface, borderColor: colors.border }]}
            >
              <SportIcon sport={group.sport} size={18} />
              <View style={styles.groupInfo}>
                <AccessibleText size="md" weight="600" color={colors.textPrimary}>{group.name}</AccessibleText>
                <AccessibleText size="sm" color={colors.textSecondary} style={{ marginTop: 2 }}>
                  {group.members.length} membres · {group.sessionsCount} {t('sessions_label')}
                </AccessibleText>
              </View>
              {group.nextSession && (
                <View style={[styles.nextSessionBadge, { backgroundColor: colors.primaryMuted }]}>
                  <AccessibleText size="xs" weight="600" color={colors.primary}>{group.nextSession.date}</AccessibleText>
                </View>
              )}
            </AccessibleButton>
          ))}
        </View>

        {/* Quick match CTA */}
        <AccessibleButton
          accessibilityLabel={t('home_quick_match')}
          haptic="medium"
          onPress={() => router.push('/(tabs)/match')}
          style={[styles.quickMatchCta, { backgroundColor: colors.accent }]}
        >
          <MaterialCommunityIcons name="lightning-bolt" size={24} color="#FFFFFF" />
          <View style={styles.quickMatchText}>
            <AccessibleText size="lg" weight="700" color="#FFFFFF">{t('home_quick_match')}</AccessibleText>
            <AccessibleText rawSize={14} color="rgba(255,255,255,0.7)">{t('home_quick_match_sub')}</AccessibleText>
          </View>
          <MaterialCommunityIcons name="chevron-right" size={24} color="#FFFFFF" />
        </AccessibleButton>

        <View style={{ height: 20 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start',
    paddingHorizontal: Spacing.xl, paddingTop: Spacing.lg, paddingBottom: Spacing.md,
  },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  locationBadge: {
    flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm, borderRadius: BorderRadius.full, gap: 4,
  },
  sportPills: { paddingHorizontal: Spacing.xl, marginBottom: Spacing.lg },
  sportPill: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.sm,
    paddingHorizontal: Spacing.lg, paddingVertical: Spacing.sm + 2,
    borderRadius: BorderRadius.full, marginRight: Spacing.sm, borderWidth: 1, minHeight: 44,
  },
  section: { paddingHorizontal: Spacing.xl, marginBottom: Spacing.xxl },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.lg },
  emptyState: { borderRadius: BorderRadius.xl, padding: Spacing.xxl, alignItems: 'center', gap: Spacing.md, borderWidth: 1 },
  groupCard: {
    flexDirection: 'row', alignItems: 'center', borderRadius: BorderRadius.lg,
    padding: Spacing.lg, marginBottom: Spacing.sm, borderWidth: 1, minHeight: 56,
  },
  groupInfo: { flex: 1, marginLeft: Spacing.md },
  nextSessionBadge: { paddingHorizontal: Spacing.sm, paddingVertical: Spacing.xs, borderRadius: BorderRadius.sm },
  quickMatchCta: {
    flexDirection: 'row', alignItems: 'center', marginHorizontal: Spacing.xl,
    borderRadius: BorderRadius.xl, padding: Spacing.lg, gap: Spacing.md, minHeight: 64,
  },
  quickMatchText: { flex: 1 },
});
