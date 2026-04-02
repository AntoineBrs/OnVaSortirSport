import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Spacing, BorderRadius } from '../../src/constants/theme';
import { useTheme } from '../../src/contexts/ThemeContext';
import { useApp } from '../../src/contexts/AppContext';
import { useLanguage } from '../../src/contexts/LanguageContext';
import { SPORTS } from '../../src/data/mockData';
import MatchCard from '../../src/components/MatchCard';
import SessionCard from '../../src/components/SessionCard';
import SportIcon from '../../src/components/SportIcon';
import ThemeToggle from '../../src/components/ThemeToggle';
import FontScaleButton from '../../src/components/FontScaleButton';
import LanguageToggle from '../../src/components/LanguageToggle';
import AccessibleText from '../../src/components/AccessibleText';
import AccessibleButton from '../../src/components/AccessibleButton';
import type { SportType } from '../../src/types';

export default function MatchScreen() {
  const { colors } = useTheme();
  const { matchSuggestions, sessions } = useApp();
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState<'partners' | 'sessions'>('partners');
  const [selectedSport, setSelectedSport] = useState<SportType | null>(null);
  const [searching, setSearching] = useState(false);

  const filteredMatches = selectedSport ? matchSuggestions.filter((m) => m.sport === selectedSport) : matchSuggestions;
  const openSessions = (selectedSport ? sessions.filter((s) => s.sport === selectedSport) : sessions).filter((s) => s.status === 'open');

  const handleQuickMatch = () => {
    setSearching(true);
    setTimeout(() => { setSearching(false); setActiveTab('partners'); }, 1500);
  };

  const matchCountLabel = filteredMatches.length === 1 ? t('match_compat_one') : t('match_compat_many', { n: filteredMatches.length });
  const sessionCountLabel = openSessions.length === 1 ? t('sessions_open_one') : t('sessions_open_many', { n: openSessions.length });

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View>
            <AccessibleText size="xxxl" weight="800" color={colors.textPrimary}>{t('match_title')}</AccessibleText>
            <AccessibleText size="md" color={colors.textSecondary} style={{ marginTop: 4 }}>{t('match_subtitle')}</AccessibleText>
          </View>
          <View style={styles.headerRight}>
            <FontScaleButton />
            <LanguageToggle />
            <ThemeToggle />
          </View>
        </View>

        {/* Quick match */}
        <AccessibleButton
          accessibilityLabel={t('match_instant')}
          haptic="medium"
          onPress={handleQuickMatch}
          style={[styles.quickMatch, { backgroundColor: colors.surface, borderColor: colors.primary + '40' }]}
        >
          <View style={[styles.quickMatchIcon, { backgroundColor: colors.primaryMuted }]}>
            {searching ? <ActivityIndicator size="small" color={colors.primary} /> : <MaterialCommunityIcons name="lightning-bolt" size={28} color={colors.primary} />}
          </View>
          <View style={styles.quickMatchContent}>
            <AccessibleText size="lg" weight="700" color={colors.textPrimary}>
              {searching ? t('searching') : t('match_instant')}
            </AccessibleText>
            <AccessibleText size="sm" color={colors.textSecondary} style={{ marginTop: 2 }}>
              {searching ? t('searching_sub') : t('match_instant_sub')}
            </AccessibleText>
          </View>
          {!searching && <MaterialCommunityIcons name="chevron-right" size={24} color={colors.textSecondary} />}
        </AccessibleButton>

        {/* Tab switcher */}
        <View style={[styles.tabs, { backgroundColor: colors.surface }]} accessible={true} accessibilityRole="tablist">
          {(['partners', 'sessions'] as const).map((tab) => (
            <AccessibleButton
              key={tab}
              accessibilityLabel={tab === 'partners' ? t('match_partners') : t('match_sessions')}
              accessibilityRole="tab"
              haptic="light"
              style={[styles.tab, activeTab === tab && { backgroundColor: colors.surfaceLight }]}
              onPress={() => setActiveTab(tab)}
            >
              <MaterialCommunityIcons
                name={tab === 'partners' ? 'account-multiple' : 'calendar-clock'}
                size={18}
                color={activeTab === tab ? colors.primary : colors.textTertiary}
              />
              <AccessibleText size="md" weight="600" color={activeTab === tab ? colors.primary : colors.textTertiary}>
                {tab === 'partners' ? t('match_partners') : t('match_sessions')}
              </AccessibleText>
            </AccessibleButton>
          ))}
        </View>

        {/* Sport filter */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.sportFilter}>
          <AccessibleButton
            accessibilityLabel={t('all_filter')}
            accessibilityRole="tab"
            haptic="light"
            style={[styles.sportChip, { backgroundColor: colors.surfaceLight, borderColor: colors.border }, !selectedSport && { backgroundColor: colors.primaryMuted, borderColor: colors.primary }]}
            onPress={() => setSelectedSport(null)}
          >
            <AccessibleText size="sm" weight="600" color={!selectedSport ? colors.primary : colors.textSecondary}>{t('all_filter')}</AccessibleText>
          </AccessibleButton>
          {SPORTS.map((sport) => (
            <AccessibleButton
              key={sport.id}
              accessibilityLabel={sport.name}
              accessibilityRole="tab"
              haptic="light"
              style={[styles.sportChip, { backgroundColor: colors.surfaceLight, borderColor: colors.border }, selectedSport === sport.id && { backgroundColor: sport.color + '20', borderColor: sport.color }]}
              onPress={() => setSelectedSport(selectedSport === sport.id ? null : sport.id)}
            >
              <SportIcon sport={sport.id} size={12} showBackground={false} />
              <AccessibleText size="sm" weight="600" color={selectedSport === sport.id ? sport.color : colors.textSecondary}>{sport.name}</AccessibleText>
            </AccessibleButton>
          ))}
        </ScrollView>

        {/* Content */}
        <View style={styles.content}>
          {activeTab === 'partners' ? (
            <>
              <View style={styles.resultHeader}>
                <AccessibleText size="sm" color={colors.textSecondary}>{matchCountLabel}</AccessibleText>
              </View>
              {filteredMatches.map((match, i) => <MatchCard key={i} match={match} />)}
            </>
          ) : (
            <>
              <View style={styles.resultHeader}>
                <AccessibleText size="sm" color={colors.textSecondary}>{sessionCountLabel}</AccessibleText>
              </View>
              {openSessions.map((session) => <SessionCard key={session.id} session={session} />)}
            </>
          )}
        </View>

        {/* How it works */}
        <View style={styles.infoSection}>
          <AccessibleText size="lg" weight="700" color={colors.textPrimary} style={{ marginBottom: Spacing.lg }}>
            {t('match_how')}
          </AccessibleText>
          <View style={styles.infoCards}>
            {([
              { color: colors.running, titleKey: 'match_level_title', descKey: 'match_level_desc', icon: 'watch' },
              { color: colors.football, titleKey: 'match_proximity_title', descKey: 'match_proximity_desc', icon: 'map-marker-check' },
              { color: colors.basketball, titleKey: 'match_reliability_title', descKey: 'match_reliability_desc', icon: 'shield-check' },
            ] as const).map((item, i) => (
              <View key={i} style={[styles.infoCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                <View style={[styles.infoIcon, { backgroundColor: item.color + '20' }]}>
                  <MaterialCommunityIcons name={item.icon as any} size={20} color={item.color} />
                </View>
                <AccessibleText size="sm" weight="700" color={colors.textPrimary} style={{ marginBottom: 4 }}>{t(item.titleKey)}</AccessibleText>
                <AccessibleText size="xs" color={colors.textTertiary} style={{ lineHeight: 16 }}>{t(item.descKey)}</AccessibleText>
              </View>
            ))}
          </View>
        </View>

        <View style={{ height: 20 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', paddingHorizontal: Spacing.xl, paddingTop: Spacing.lg, paddingBottom: Spacing.md },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  quickMatch: { flexDirection: 'row', alignItems: 'center', marginHorizontal: Spacing.xl, marginBottom: Spacing.xl, borderRadius: BorderRadius.xl, padding: Spacing.lg, borderWidth: 1, minHeight: 72 },
  quickMatchIcon: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  quickMatchContent: { flex: 1, marginLeft: Spacing.md },
  tabs: { flexDirection: 'row', marginHorizontal: Spacing.xl, borderRadius: BorderRadius.lg, padding: 4, marginBottom: Spacing.lg },
  tab: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: Spacing.sm, paddingVertical: Spacing.md, borderRadius: BorderRadius.md, minHeight: 48 },
  sportFilter: { paddingHorizontal: Spacing.xl, marginBottom: Spacing.lg },
  sportChip: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, borderRadius: BorderRadius.full, marginRight: Spacing.sm, borderWidth: 1, minHeight: 40 },
  content: { paddingHorizontal: Spacing.xl },
  resultHeader: { marginBottom: Spacing.lg },
  infoSection: { paddingHorizontal: Spacing.xl, marginTop: Spacing.xl },
  infoCards: { flexDirection: 'row', gap: Spacing.sm },
  infoCard: { flex: 1, borderRadius: BorderRadius.lg, padding: Spacing.md, borderWidth: 1 },
  infoIcon: { width: 36, height: 36, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginBottom: Spacing.sm },
});
