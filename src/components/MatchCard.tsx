import React from 'react';
import { View, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Spacing, BorderRadius } from '../constants/theme';
import { useTheme } from '../contexts/ThemeContext';
import { useApp } from '../contexts/AppContext';
import { useLanguage } from '../contexts/LanguageContext';
import { TranslationKey } from '../i18n/translations';
import SportIcon from './SportIcon';
import AccessibleText from './AccessibleText';
import AccessibleButton from './AccessibleButton';
import type { MatchSuggestion } from '../types';
import type { SportType } from '../types';

const SPORT_LONG_KEYS: Record<SportType, TranslationKey> = {
  running: 'sport_running',
  football: 'sport_football',
  basketball: 'sport_basketball',
  tennis: 'sport_tennis',
  cycling: 'sport_cycling',
  volleyball: 'sport_volleyball',
};

interface Props {
  match: MatchSuggestion;
}

export default function MatchCard({ match }: Props) {
  const { colors } = useTheme();
  const { sendInvite, invitedUserIds } = useApp();
  const { t } = useLanguage();
  const isInvited = invitedUserIds.includes(match.user.id);

  const scoreColor = match.compatibilityScore >= 90 ? colors.primary :
                     match.compatibilityScore >= 80 ? colors.success : colors.warning;
  const sportLabel = t(SPORT_LONG_KEYS[match.sport] ?? 'sport_running');

  return (
    <View
      style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}
      accessible={true}
      accessibilityRole="summary"
      accessibilityLabel={`${match.user.firstName} ${match.user.lastName}, ${sportLabel}, ${match.compatibilityScore}%, ${match.distance}`}
    >
      <View style={styles.topRow}>
        <View style={styles.avatarContainer}>
          <AccessibleText rawSize={36}>{match.user.avatar}</AccessibleText>
          {match.availableNow && (
            <View style={[styles.onlineDot, { backgroundColor: colors.success, borderColor: colors.surface }]}>
              <MaterialCommunityIcons name="check" size={6} color={colors.textInverse} />
            </View>
          )}
        </View>
        <View style={styles.info}>
          <AccessibleText size="lg" weight="700" color={colors.textPrimary}>
            {match.user.firstName} {match.user.lastName}
          </AccessibleText>
          <View style={styles.metaRow} accessibilityElementsHidden={true}>
            <SportIcon sport={match.sport} size={12} showBackground={false} />
            <AccessibleText size="sm" color={colors.textSecondary}>{match.distance}</AccessibleText>
            <MaterialCommunityIcons name="star" size={12} color={colors.warning} />
            <AccessibleText size="sm" color={colors.textSecondary}>{match.user.rating}</AccessibleText>
          </View>
        </View>
        <View style={[styles.scoreBadge, { borderColor: scoreColor }]}>
          <MaterialCommunityIcons
            name={match.compatibilityScore >= 90 ? 'check-decagram' : match.compatibilityScore >= 80 ? 'thumb-up' : 'thumbs-up-down'}
            size={12}
            color={scoreColor}
          />
          <AccessibleText rawSize={14} weight="800" color={scoreColor}>{match.compatibilityScore}%</AccessibleText>
        </View>
      </View>

      <View style={styles.reasons}>
        {match.matchReasons.slice(0, 2).map((reason, i) => (
          <View key={i} style={styles.reasonRow}>
            <MaterialCommunityIcons name="check-circle" size={14} color={colors.primary} />
            <AccessibleText size="sm" color={colors.textSecondary}>{reason}</AccessibleText>
          </View>
        ))}
      </View>

      <View style={styles.actions}>
        <AccessibleButton
          accessibilityLabel={isInvited ? t('invitation_sent') : `${t('invite')} ${match.user.firstName}`}
          haptic={isInvited ? 'light' : 'success'}
          disabled={isInvited}
          onPress={() => { if (!isInvited) sendInvite(match.user.id, match.sport); }}
          style={[styles.inviteButton, { backgroundColor: isInvited ? colors.surfaceLight : colors.primary }]}
        >
          <MaterialCommunityIcons name={isInvited ? 'check' : 'send'} size={16} color={isInvited ? colors.textSecondary : colors.textInverse} />
          <AccessibleText size="md" weight="700" color={isInvited ? colors.textSecondary : colors.textInverse}>
            {isInvited ? t('invite_sent') : t('invite')}
          </AccessibleText>
        </AccessibleButton>
        <AccessibleButton
          accessibilityLabel={`${t('view_profile')} ${match.user.firstName}`}
          haptic="light"
          onPress={() => router.push(`/user/${match.user.id}`)}
          style={[styles.profileButton, { backgroundColor: colors.surfaceLight, borderColor: colors.border }]}
        >
          <AccessibleText size="md" weight="600" color={colors.textPrimary}>{t('view_profile')}</AccessibleText>
        </AccessibleButton>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: BorderRadius.xl, padding: Spacing.lg, marginBottom: Spacing.md, borderWidth: 1 },
  topRow: { flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.md },
  avatarContainer: { position: 'relative' },
  onlineDot: { position: 'absolute', bottom: 0, right: -2, width: 14, height: 14, borderRadius: 7, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  info: { flex: 1, marginLeft: Spacing.md },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs, marginTop: 4 },
  scoreBadge: { borderWidth: 2, borderRadius: BorderRadius.full, width: 52, height: 52, alignItems: 'center', justifyContent: 'center', gap: 2 },
  reasons: { marginBottom: Spacing.md, gap: Spacing.xs },
  reasonRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  actions: { flexDirection: 'row', gap: Spacing.sm },
  inviteButton: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: Spacing.sm, paddingVertical: Spacing.sm + 2, borderRadius: BorderRadius.full },
  profileButton: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: Spacing.sm + 2, borderRadius: BorderRadius.full, borderWidth: 1 },
});
