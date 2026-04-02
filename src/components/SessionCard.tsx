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
import StatusBadge from './StatusBadge';
import AccessibleText from './AccessibleText';
import AccessibleButton from './AccessibleButton';
import type { Session } from '../types';
import type { SportType } from '../types';

const SPORT_SESSION_KEYS: Record<SportType, TranslationKey> = {
  running: 'sport_s_running',
  football: 'sport_s_football',
  basketball: 'sport_s_basketball',
  tennis: 'sport_s_tennis',
  cycling: 'sport_s_cycling',
  volleyball: 'sport_s_volleyball',
};

interface Props {
  session: Session;
}

export default function SessionCard({ session }: Props) {
  const { colors } = useTheme();
  const { joinSession, leaveSession, isUserInSession } = useApp();
  const { t } = useLanguage();

  const isIn = isUserInSession(session.id);
  const spotsLeft = session.maxParticipants - session.participants.length;
  const sportName = t(SPORT_SESSION_KEYS[session.sport] ?? 'sport_s_running');
  const isFull = session.status === 'full' || (spotsLeft <= 0 && !isIn);

  const spotsLabel = spotsLeft === 1
    ? `1 ${t('spot_available')}`
    : `${spotsLeft} ${t('spot_available')}s`;

  return (
    <AccessibleButton
      accessibilityLabel={`${sportName}, ${session.level}, ${session.date}, ${session.facility.name}, ${isIn ? t('you_participate') : spotsLabel}`}
      accessibilityHint={isIn ? undefined : 'Appuyer pour voir les détails'}
      accessibilityRole="button"
      haptic="light"
      onPress={() => router.push(`/session/${session.id}`)}
      style={[styles.card, { backgroundColor: colors.surface, borderColor: isIn ? colors.primary + '60' : colors.border }]}
    >
      <View style={styles.header}>
        <SportIcon sport={session.sport} size={20} />
        <View style={styles.headerText}>
          <AccessibleText size="lg" weight="700" color={colors.textPrimary}>{sportName}</AccessibleText>
          <AccessibleText size="sm" color={colors.textSecondary}>{session.level}</AccessibleText>
        </View>
        {isIn ? (
          <StatusBadge status="open" label={t('you_participate')} />
        ) : isFull ? (
          <StatusBadge status="full" label={t('full')} />
        ) : (
          <StatusBadge status="open" label={spotsLabel} />
        )}
      </View>

      <View style={styles.details} accessibilityElementsHidden={true}>
        <View style={styles.detailRow}>
          <MaterialCommunityIcons name="map-marker" size={14} color={colors.textSecondary} />
          <AccessibleText size="sm" color={colors.textSecondary}>
            {session.facility.name} · {session.facility.distance}
          </AccessibleText>
        </View>
        <View style={styles.detailRow}>
          <MaterialCommunityIcons name="clock-outline" size={14} color={colors.textSecondary} />
          <AccessibleText size="sm" color={colors.textSecondary}>
            {session.date} · {session.time} · {session.duration}
          </AccessibleText>
        </View>
      </View>

      {session.description && (
        <AccessibleText size="sm" color={colors.textTertiary} numberOfLines={2} style={styles.description}>
          {session.description}
        </AccessibleText>
      )}

      <View style={styles.footer}>
        <View style={styles.participants} accessible={true} accessibilityLabel={`${session.participants.length}/${session.maxParticipants}`}>
          {session.participants.map((p, i) => (
            <View
              key={p.id}
              style={[styles.avatarCircle, { backgroundColor: colors.surfaceLight, borderColor: colors.surface }, i > 0 && { marginLeft: -8 }]}
            >
              <AccessibleText rawSize={14}>{p.avatar}</AccessibleText>
            </View>
          ))}
          <AccessibleText size="sm" color={colors.textSecondary} style={{ marginLeft: Spacing.sm }}>
            {session.participants.length}/{session.maxParticipants}
          </AccessibleText>
        </View>
        <AccessibleButton
          accessibilityLabel={isIn ? t('leave') : isFull ? t('full') : t('join')}
          haptic={isIn ? 'light' : isFull ? 'none' : 'success'}
          disabled={isFull && !isIn}
          onPress={() => {
            if (isIn) leaveSession(session.id);
            else if (!isFull) joinSession(session.id);
          }}
          style={[styles.joinButton, { backgroundColor: isIn ? colors.surfaceLight : isFull ? colors.border : colors.primary }]}
        >
          <AccessibleText size="sm" weight="700" color={isIn ? colors.textSecondary : isFull ? colors.textTertiary : colors.textInverse}>
            {isIn ? t('leave') : isFull ? t('full') : t('join')}
          </AccessibleText>
        </AccessibleButton>
      </View>
    </AccessibleButton>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: BorderRadius.xl, padding: Spacing.lg, marginBottom: Spacing.md, borderWidth: 1 },
  header: { flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.md },
  headerText: { flex: 1, marginLeft: Spacing.md },
  details: { marginBottom: Spacing.md, gap: Spacing.xs },
  detailRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  description: { marginBottom: Spacing.md, lineHeight: 20 },
  footer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  participants: { flexDirection: 'row', alignItems: 'center' },
  avatarCircle: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center', borderWidth: 2 },
  joinButton: { paddingHorizontal: Spacing.lg, paddingVertical: Spacing.sm, borderRadius: BorderRadius.full, minHeight: 36 },
});
