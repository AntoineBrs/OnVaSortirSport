import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Spacing, BorderRadius } from '../../src/constants/theme';
import { useTheme } from '../../src/contexts/ThemeContext';
import { useApp } from '../../src/contexts/AppContext';
import { useLanguage } from '../../src/contexts/LanguageContext';
import { TranslationKey } from '../../src/i18n/translations';
import { SPORTS } from '../../src/data/mockData';
import SportIcon from '../../src/components/SportIcon';
import ThemeToggle from '../../src/components/ThemeToggle';
import FontScaleButton from '../../src/components/FontScaleButton';
import LanguageToggle from '../../src/components/LanguageToggle';
import AccessibleText from '../../src/components/AccessibleText';
import AccessibleButton from '../../src/components/AccessibleButton';
import type { SportType, SportProfile } from '../../src/types';

const SPORT_LONG_KEYS: Record<SportType, TranslationKey> = {
  running: 'sport_running', football: 'sport_football', basketball: 'sport_basketball',
  tennis: 'sport_tennis', cycling: 'sport_cycling', volleyball: 'sport_volleyball',
};
const LEVEL_KEYS: Record<SportProfile['level'], TranslationKey> = {
  beginner: 'level_beginner', intermediate: 'level_intermediate', advanced: 'level_advanced', expert: 'level_expert',
};
const LEVELS: SportProfile['level'][] = ['beginner', 'intermediate', 'advanced', 'expert'];

export default function ProfileScreen() {
  const { colors } = useTheme();
  const { currentUser, groups, updateBio, addSport, removeSport, updateSportLevel, toggleConnectedApp } = useApp();
  const { t } = useLanguage();

  const [editingBio, setEditingBio] = useState(false);
  const [bioText, setBioText] = useState(currentUser.bio);
  const [showAddSport, setShowAddSport] = useState(false);

  const existingSportIds = new Set(currentUser.sports.map((s) => s.sport));
  const availableSports = SPORTS.filter((s) => !existingSportIds.has(s.id));

  const handleSaveBio = () => { updateBio(bioText); setEditingBio(false); };
  const handleCycleSportLevel = (sportId: SportType, current: SportProfile['level']) => {
    updateSportLevel(sportId, LEVELS[(LEVELS.indexOf(current) + 1) % LEVELS.length]);
  };
  const handleAddSport = (sportId: SportType) => {
    addSport({ sport: sportId, level: 'beginner', stats: {}, frequency: 'Occasionnel' });
    setShowAddSport(false);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header} accessible={true} accessibilityRole="header">
          <AccessibleText size="xxxl" weight="800" color={colors.textPrimary}>{t('profile_title')}</AccessibleText>
          <View style={styles.headerRight}>
            <FontScaleButton />
            <LanguageToggle />
            <ThemeToggle />
            <AccessibleButton
              accessibilityLabel={t('settings')}
              haptic="light"
              style={[styles.settingsButton, { backgroundColor: colors.surface }]}
            >
              <MaterialCommunityIcons name="cog" size={22} color={colors.textSecondary} />
            </AccessibleButton>
          </View>
        </View>

        {/* Profile card */}
        <View style={[styles.profileCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={styles.avatarSection}>
            <View style={[styles.avatarLarge, { backgroundColor: colors.surfaceLight, borderColor: colors.primary }]}>
              <AccessibleText rawSize={36}>{currentUser.avatar}</AccessibleText>
            </View>
            <View style={styles.profileInfo}>
              <AccessibleText size="xl" weight="700" color={colors.textPrimary}>
                {currentUser.firstName} {currentUser.lastName}
              </AccessibleText>
              {editingBio ? (
                <View style={styles.bioEditRow}>
                  <TextInput
                    style={[styles.bioInput, { color: colors.textPrimary, borderColor: colors.primary, backgroundColor: colors.surfaceLight }]}
                    value={bioText}
                    onChangeText={setBioText}
                    multiline
                    autoFocus
                    accessible={true}
                    accessibilityLabel="Bio"
                  />
                  <View style={styles.bioActions}>
                    <AccessibleButton accessibilityLabel={t('save')} haptic="success" onPress={handleSaveBio} style={[styles.bioBtn, { backgroundColor: colors.primary }]}>
                      <MaterialCommunityIcons name="check" size={16} color={colors.textInverse} />
                    </AccessibleButton>
                    <AccessibleButton accessibilityLabel={t('cancel')} haptic="light" onPress={() => { setBioText(currentUser.bio); setEditingBio(false); }} style={[styles.bioBtn, { backgroundColor: colors.surfaceLight }]}>
                      <MaterialCommunityIcons name="close" size={16} color={colors.textSecondary} />
                    </AccessibleButton>
                  </View>
                </View>
              ) : (
                <AccessibleButton
                  accessibilityLabel={`Bio : ${currentUser.bio}. ${t('edit')}`}
                  haptic="light"
                  onPress={() => { setBioText(currentUser.bio); setEditingBio(true); }}
                  style={styles.bioRow}
                >
                  <AccessibleText size="sm" color={colors.textSecondary} style={{ flex: 1, lineHeight: 18 }}>{currentUser.bio}</AccessibleText>
                  <MaterialCommunityIcons name="pencil" size={14} color={colors.textTertiary} />
                </AccessibleButton>
              )}
              <View style={styles.locationRow}>
                <MaterialCommunityIcons name="map-marker" size={14} color={colors.textTertiary} />
                <AccessibleText size="sm" color={colors.textTertiary}>{currentUser.location.city}, {currentUser.location.district}</AccessibleText>
              </View>
            </View>
          </View>

          <View style={[styles.statsRow, { backgroundColor: colors.surfaceLight }]}>
            <View style={styles.stat}>
              <AccessibleText size="xl" weight="800" color={colors.textPrimary}>{currentUser.sessionsCount}</AccessibleText>
              <AccessibleText size="xs" color={colors.textTertiary} style={{ marginTop: 4 }}>{t('sessions_label')}</AccessibleText>
            </View>
            <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
            <View style={styles.stat}>
              <View style={styles.ratingRow}>
                <AccessibleText size="xl" weight="800" color={colors.textPrimary}>{currentUser.rating}</AccessibleText>
                <MaterialCommunityIcons name="star" size={16} color={colors.warning} />
              </View>
              <AccessibleText size="xs" color={colors.textTertiary} style={{ marginTop: 4 }}>{t('rating_label')}</AccessibleText>
            </View>
            <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
            <View style={styles.stat}>
              <AccessibleText size="xl" weight="800" color={colors.textPrimary}>{currentUser.reliability}%</AccessibleText>
              <AccessibleText size="xs" color={colors.textTertiary} style={{ marginTop: 4 }}>{t('reliability_label')}</AccessibleText>
            </View>
          </View>
        </View>

        {/* Connected apps */}
        <View style={styles.section}>
          <AccessibleText size="xl" weight="700" color={colors.textPrimary} style={{ marginBottom: Spacing.lg }}>{t('profile_connected_apps')}</AccessibleText>
          <View style={styles.connectedApps}>
            {(['strava', 'garmin', 'apple_health'] as const).map((app) => {
              const isConnected = currentUser.connectedApps.includes(app);
              const label = app === 'strava' ? 'Strava' : app === 'garmin' ? 'Garmin' : 'Apple Health';
              const icon = app === 'strava' ? 'run' : app === 'garmin' ? 'watch' : 'heart-pulse';
              const appColor = app === 'strava' ? '#FC4C02' : app === 'garmin' ? '#007DC3' : '#FF2D55';
              return (
                <AccessibleButton
                  key={app}
                  accessibilityLabel={`${label} : ${isConnected ? t('profile_connected') : t('profile_connect')}`}
                  haptic="light"
                  onPress={() => toggleConnectedApp(app)}
                  style={[styles.appCard, { backgroundColor: colors.surface, borderColor: isConnected ? colors.success + '40' : colors.border }]}
                >
                  <View style={[styles.appIcon, { backgroundColor: appColor + '20' }]}>
                    <MaterialCommunityIcons name={icon as any} size={20} color={appColor} />
                  </View>
                  <AccessibleText size="md" weight="600" color={colors.textPrimary} style={{ flex: 1, marginLeft: Spacing.md }}>{label}</AccessibleText>
                  <View style={[styles.appStatus, { backgroundColor: isConnected ? colors.success + '20' : colors.surfaceLight }]}>
                    <MaterialCommunityIcons name={isConnected ? 'check-circle' : 'plus-circle-outline'} size={14} color={isConnected ? colors.success : colors.textSecondary} />
                    <AccessibleText size="sm" weight="600" color={isConnected ? colors.success : colors.textSecondary}>
                      {isConnected ? t('profile_connected') : t('profile_connect')}
                    </AccessibleText>
                  </View>
                </AccessibleButton>
              );
            })}
          </View>
        </View>

        {/* Sports */}
        <View style={styles.section}>
          <AccessibleText size="xl" weight="700" color={colors.textPrimary} style={{ marginBottom: Spacing.lg }}>{t('profile_my_sports')}</AccessibleText>
          {currentUser.sports.map((sp) => (
            <View key={sp.sport} style={[styles.sportCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <SportIcon sport={sp.sport} size={20} />
              <View style={styles.sportInfo}>
                <AccessibleText size="md" weight="600" color={colors.textPrimary}>{t(SPORT_LONG_KEYS[sp.sport])}</AccessibleText>
                <View style={styles.sportMeta}>
                  <AccessibleButton
                    accessibilityLabel={`${t(LEVEL_KEYS[sp.level])}, ${t('edit')}`}
                    haptic="light"
                    onPress={() => handleCycleSportLevel(sp.sport, sp.level)}
                    style={[styles.levelBadge, { backgroundColor: colors.primaryMuted }]}
                  >
                    <AccessibleText size="xs" weight="600" color={colors.primary}>{t(LEVEL_KEYS[sp.level])}</AccessibleText>
                  </AccessibleButton>
                  <AccessibleText size="xs" color={colors.textTertiary}>{sp.frequency}</AccessibleText>
                </View>
              </View>
              {Object.keys(sp.stats).length > 0 && (
                <AccessibleText size="md" weight="700" color={colors.textPrimary}>{String(Object.values(sp.stats)[0])}</AccessibleText>
              )}
              <AccessibleButton
                accessibilityLabel={`${t('close')} ${t(SPORT_LONG_KEYS[sp.sport])}`}
                haptic="warning"
                onPress={() => removeSport(sp.sport)}
                style={[styles.removeBtn, { backgroundColor: colors.error + '15' }]}
              >
                <MaterialCommunityIcons name="close" size={14} color={colors.error} />
              </AccessibleButton>
            </View>
          ))}
          {availableSports.length > 0 && (
            <>
              <AccessibleButton
                accessibilityLabel={showAddSport ? t('close_add_sport') : t('add_sport')}
                haptic="light"
                onPress={() => setShowAddSport(!showAddSport)}
                style={[styles.addSportButton, { backgroundColor: colors.primaryMuted, borderColor: colors.primary + '30' }]}
              >
                <MaterialCommunityIcons name={showAddSport ? 'minus' : 'plus'} size={20} color={colors.primary} />
                <AccessibleText size="md" weight="600" color={colors.primary}>{showAddSport ? t('close_add_sport') : t('add_sport')}</AccessibleText>
              </AccessibleButton>
              {showAddSport && (
                <View style={[styles.addSportList, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                  {availableSports.map((sport) => (
                    <AccessibleButton key={sport.id} accessibilityLabel={`${t('add_sport')} ${t(SPORT_LONG_KEYS[sport.id])}`} haptic="success" onPress={() => handleAddSport(sport.id)} style={styles.addSportItem}>
                      <SportIcon sport={sport.id} size={18} />
                      <AccessibleText size="md" weight="600" color={colors.textPrimary} style={{ flex: 1, marginLeft: Spacing.md }}>{t(SPORT_LONG_KEYS[sport.id])}</AccessibleText>
                      <MaterialCommunityIcons name="plus-circle" size={20} color={colors.primary} />
                    </AccessibleButton>
                  ))}
                </View>
              )}
            </>
          )}
        </View>

        {/* Availability */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <AccessibleText size="xl" weight="700" color={colors.textPrimary}>{t('profile_availability')}</AccessibleText>
            <AccessibleButton accessibilityLabel={t('edit')} haptic="light" onPress={() => router.push('/edit-availability')} style={styles.editLink}>
              <MaterialCommunityIcons name="pencil" size={16} color={colors.primary} />
              <AccessibleText size="sm" weight="600" color={colors.primary}>{t('edit')}</AccessibleText>
            </AccessibleButton>
          </View>
          <View style={styles.availabilityGrid}>
            {currentUser.availability.map((avail) => (
              <View key={avail.day} style={[styles.availDay, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                <AccessibleText size="md" weight="600" color={colors.textPrimary} style={{ width: 80 }}>
                  {t(`day_${avail.day}` as any)}
                </AccessibleText>
                <View style={styles.availSlots}>
                  {avail.timeSlots.map((slot, i) => (
                    <View key={i} style={[styles.availSlot, { backgroundColor: colors.primaryMuted }]}>
                      <MaterialCommunityIcons name="clock-outline" size={10} color={colors.primary} />
                      <AccessibleText size="xs" weight="500" color={colors.primary}>{slot}</AccessibleText>
                    </View>
                  ))}
                </View>
              </View>
            ))}
          </View>
        </View>

        {/* Crews */}
        <View style={styles.section}>
          <AccessibleText size="xl" weight="700" color={colors.textPrimary} style={{ marginBottom: Spacing.lg }}>{t('profile_my_crews')}</AccessibleText>
          {groups.map((group) => (
            <AccessibleButton
              key={group.id}
              accessibilityLabel={`${group.name}, ${group.members.length} membres`}
              haptic="light"
              onPress={() => group.nextSession ? router.push(`/session/${group.nextSession.id}`) : undefined}
              style={[styles.crewCard, { backgroundColor: colors.surface, borderColor: colors.border }]}
            >
              <SportIcon sport={group.sport} size={18} />
              <View style={styles.crewInfo}>
                <AccessibleText size="md" weight="600" color={colors.textPrimary}>{group.name}</AccessibleText>
                <AccessibleText size="sm" color={colors.textSecondary} style={{ marginTop: 2 }}>
                  {group.members.length} membres · {group.sessionsCount} {t('sessions_label')}
                </AccessibleText>
              </View>
              <MaterialCommunityIcons name="chevron-right" size={20} color={colors.textTertiary} />
            </AccessibleButton>
          ))}
        </View>

        <View style={styles.memberSince}>
          <MaterialCommunityIcons name="calendar" size={14} color={colors.textTertiary} />
          <AccessibleText size="sm" color={colors.textTertiary}>{t('member_since')}</AccessibleText>
        </View>
        <View style={{ height: 30 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: Spacing.xl, paddingTop: Spacing.lg, paddingBottom: Spacing.md },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  settingsButton: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  profileCard: { marginHorizontal: Spacing.xl, borderRadius: BorderRadius.xl, padding: Spacing.xl, borderWidth: 1 },
  avatarSection: { flexDirection: 'row', marginBottom: Spacing.xl },
  avatarLarge: { width: 72, height: 72, borderRadius: 24, alignItems: 'center', justifyContent: 'center', borderWidth: 2 },
  profileInfo: { flex: 1, marginLeft: Spacing.lg },
  bioRow: { flexDirection: 'row', alignItems: 'flex-start', gap: Spacing.sm, marginTop: Spacing.xs },
  bioEditRow: { marginTop: Spacing.sm },
  bioInput: { borderWidth: 1, borderRadius: BorderRadius.md, padding: Spacing.sm, fontSize: 14, lineHeight: 20, minHeight: 60 },
  bioActions: { flexDirection: 'row', gap: Spacing.sm, marginTop: Spacing.sm, justifyContent: 'flex-end' },
  bioBtn: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  locationRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: Spacing.sm },
  statsRow: { flexDirection: 'row', borderRadius: BorderRadius.lg, padding: Spacing.lg },
  stat: { flex: 1, alignItems: 'center' },
  statDivider: { width: 1, marginVertical: Spacing.xs },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  section: { paddingHorizontal: Spacing.xl, marginTop: Spacing.xxl },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.lg },
  editLink: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingVertical: Spacing.xs },
  connectedApps: { gap: Spacing.sm },
  appCard: { flexDirection: 'row', alignItems: 'center', borderRadius: BorderRadius.lg, padding: Spacing.lg, borderWidth: 1, minHeight: 64 },
  appIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  appStatus: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: Spacing.md, paddingVertical: Spacing.xs, borderRadius: BorderRadius.full },
  sportCard: { flexDirection: 'row', alignItems: 'center', borderRadius: BorderRadius.lg, padding: Spacing.lg, marginBottom: Spacing.sm, borderWidth: 1, minHeight: 64 },
  sportInfo: { flex: 1, marginLeft: Spacing.md },
  sportMeta: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, marginTop: Spacing.xs },
  levelBadge: { paddingHorizontal: Spacing.sm, paddingVertical: 4, borderRadius: BorderRadius.sm },
  removeBtn: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginLeft: Spacing.sm },
  addSportButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: Spacing.sm, borderRadius: BorderRadius.lg, padding: Spacing.md, borderWidth: 1, borderStyle: 'dashed', minHeight: 48 },
  addSportList: { marginTop: Spacing.sm, borderRadius: BorderRadius.lg, borderWidth: 1, overflow: 'hidden' },
  addSportItem: { flexDirection: 'row', alignItems: 'center', padding: Spacing.lg, minHeight: 56 },
  availabilityGrid: { gap: Spacing.sm },
  availDay: { flexDirection: 'row', alignItems: 'center', borderRadius: BorderRadius.md, padding: Spacing.md, borderWidth: 1 },
  availSlots: { flexDirection: 'row', flex: 1, gap: Spacing.sm, flexWrap: 'wrap' },
  availSlot: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: Spacing.sm, paddingVertical: Spacing.xs, borderRadius: BorderRadius.sm },
  crewCard: { flexDirection: 'row', alignItems: 'center', borderRadius: BorderRadius.lg, padding: Spacing.lg, marginBottom: Spacing.sm, borderWidth: 1, minHeight: 64 },
  crewInfo: { flex: 1, marginLeft: Spacing.md },
  memberSince: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: Spacing.sm, marginTop: Spacing.xxxl },
});
