import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Spacing, BorderRadius } from '../../src/constants/theme';
import { useTheme } from '../../src/contexts/ThemeContext';
import { useApp } from '../../src/contexts/AppContext';
import { useLanguage } from '../../src/contexts/LanguageContext';
import SportIcon from '../../src/components/SportIcon';
import ThemeToggle from '../../src/components/ThemeToggle';
import FontScaleButton from '../../src/components/FontScaleButton';
import LanguageToggle from '../../src/components/LanguageToggle';
import AccessibleText from '../../src/components/AccessibleText';
import AccessibleButton from '../../src/components/AccessibleButton';
import type { Notification } from '../../src/types';

export default function NotificationsScreen() {
  const { colors } = useTheme();
  const { notifications, markNotificationRead, markAllNotificationsRead, showSmartSuggestion, dismissSmartSuggestion, showToast } = useApp();
  const { t } = useLanguage();

  const unreadCount = notifications.filter((n) => !n.read).length;

  const NOTIF_ICONS: Record<Notification['type'], { icon: keyof typeof MaterialCommunityIcons.glyphMap; color: string; label: string }> = {
    match: { icon: 'lightning-bolt', color: colors.primary, label: t('notif_type_match') },
    session: { icon: 'account-group', color: colors.accent, label: t('notif_type_session') },
    reminder: { icon: 'bell-ring', color: colors.accentBlue, label: t('notif_type_reminder') },
    group: { icon: 'account-multiple', color: colors.accentPurple, label: t('notif_type_group') },
    rating: { icon: 'star', color: colors.warning, label: t('notif_type_rating') },
  };

  const handleNotifPress = (notif: Notification) => {
    markNotificationRead(notif.id);
    switch (notif.type) {
      case 'session': case 'reminder': case 'group': case 'match':
        router.push('/(tabs)/match'); break;
      case 'rating':
        router.push('/(tabs)/profile'); break;
    }
  };

  const unreadLabel = unreadCount === 1 ? t('notifs_unread_one') : t('notifs_unread_many', { n: unreadCount });

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <View style={styles.header} accessible={true} accessibilityRole="header">
        <View>
          <AccessibleText size="xxxl" weight="800" color={colors.textPrimary}>{t('notifs_title')}</AccessibleText>
          {unreadCount > 0 && (
            <AccessibleText size="sm" color={colors.textSecondary} style={{ marginTop: 4 }}>{unreadLabel}</AccessibleText>
          )}
        </View>
        <View style={styles.headerRight}>
          <FontScaleButton />
          <LanguageToggle />
          <ThemeToggle />
          {unreadCount > 0 && (
            <AccessibleButton
              accessibilityLabel={t('mark_all_read')}
              haptic="success"
              onPress={markAllNotificationsRead}
              style={[styles.markAllButton, { backgroundColor: colors.surfaceLight }]}
            >
              <AccessibleText size="sm" weight="600" color={colors.primary}>{t('mark_all_read')}</AccessibleText>
            </AccessibleButton>
          )}
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Smart suggestion */}
        {showSmartSuggestion && (
          <View style={[styles.smartCard, { backgroundColor: colors.surface, borderColor: colors.primary + '30' }]}>
            <View style={styles.smartCardHeader}>
              <MaterialCommunityIcons name="brain" size={20} color={colors.primary} />
              <AccessibleText size="xs" weight="800" color={colors.primary}>{t('notifs_smart_label')}</AccessibleText>
              <AccessibleButton
                accessibilityLabel={t('close')}
                haptic="light"
                onPress={dismissSmartSuggestion}
                style={styles.dismissButton}
              >
                <MaterialCommunityIcons name="close" size={16} color={colors.textTertiary} />
              </AccessibleButton>
            </View>
            <AccessibleText size="xl" weight="700" color={colors.textPrimary} style={{ marginBottom: Spacing.sm }}>
              {t('notifs_smart_title')}
            </AccessibleText>
            <AccessibleText size="md" color={colors.textSecondary} style={{ lineHeight: 22, marginBottom: Spacing.lg }}>
              {t('notifs_smart_body')}
            </AccessibleText>
            <View style={styles.smartCardActions}>
              <AccessibleButton
                accessibilityLabel={t('notifs_im_in')}
                haptic="success"
                onPress={() => {
                  dismissSmartSuggestion();
                  showToast(t('toast_session_created'));
                  router.push('/(tabs)/match');
                }}
                style={[styles.smartCardYes, { backgroundColor: colors.primary }]}
              >
                <MaterialCommunityIcons name="check" size={18} color={colors.textInverse} />
                <AccessibleText size="md" weight="700" color={colors.textInverse}>{t('notifs_im_in')}</AccessibleText>
              </AccessibleButton>
              <AccessibleButton
                accessibilityLabel={t('notifs_not_tonight')}
                haptic="light"
                onPress={dismissSmartSuggestion}
                style={[styles.smartCardNo, { backgroundColor: colors.surfaceLight, borderColor: colors.border }]}
              >
                <AccessibleText size="md" weight="600" color={colors.textSecondary}>{t('notifs_not_tonight')}</AccessibleText>
              </AccessibleButton>
            </View>
          </View>
        )}

        {/* Notification list */}
        <View style={styles.list}>
          {notifications.map((notif) => {
            const { icon, color, label: typeLabel } = NOTIF_ICONS[notif.type];
            return (
              <AccessibleButton
                key={notif.id}
                accessibilityLabel={`${typeLabel} : ${notif.title}. ${notif.time}`}
                accessibilityRole="button"
                haptic="light"
                onPress={() => handleNotifPress(notif)}
                style={[
                  styles.notifItem,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                  !notif.read && { borderColor: colors.primary + '30', backgroundColor: colors.primaryMuted + '30' },
                ]}
              >
                <View style={[styles.notifIcon, { backgroundColor: color + '20' }]}>
                  <MaterialCommunityIcons name={icon} size={20} color={color} />
                </View>
                <View style={styles.notifContent}>
                  <View style={styles.notifHeader}>
                    <AccessibleText size="md" weight="600" color={notif.read ? colors.textSecondary : colors.textPrimary} style={{ flex: 1 }}>
                      {notif.title}
                    </AccessibleText>
                    {notif.sport && <SportIcon sport={notif.sport} size={10} showBackground={false} />}
                  </View>
                  <AccessibleText size="sm" color={colors.textTertiary} numberOfLines={2} style={{ lineHeight: 18, marginBottom: 6 }}>
                    {notif.body}
                  </AccessibleText>
                  <View style={styles.notifFooter}>
                    <MaterialCommunityIcons name="clock-outline" size={12} color={colors.textTertiary} />
                    <AccessibleText size="xs" color={colors.textTertiary}>{notif.time}</AccessibleText>
                  </View>
                </View>
                {!notif.read && (
                  <View style={[styles.unreadIndicator, { backgroundColor: colors.primary }]}>
                    <MaterialCommunityIcons name="circle" size={6} color={colors.textInverse} />
                  </View>
                )}
              </AccessibleButton>
            );
          })}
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
  markAllButton: { paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, borderRadius: BorderRadius.full, minHeight: 36 },
  smartCard: { marginHorizontal: Spacing.xl, marginVertical: Spacing.md, borderRadius: BorderRadius.xl, padding: Spacing.lg, borderWidth: 1 },
  smartCardHeader: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, marginBottom: Spacing.md },
  dismissButton: { marginLeft: 'auto' },
  smartCardActions: { flexDirection: 'row', gap: Spacing.sm },
  smartCardYes: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: Spacing.sm, paddingVertical: Spacing.md, borderRadius: BorderRadius.full, minHeight: 48 },
  smartCardNo: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: Spacing.md, borderRadius: BorderRadius.full, borderWidth: 1, minHeight: 48 },
  list: { paddingHorizontal: Spacing.xl },
  notifItem: { flexDirection: 'row', alignItems: 'flex-start', borderRadius: BorderRadius.lg, padding: Spacing.lg, marginBottom: Spacing.sm, borderWidth: 1, minHeight: 72 },
  notifIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginRight: Spacing.md },
  notifContent: { flex: 1 },
  notifHeader: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, marginBottom: 4 },
  notifFooter: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  unreadIndicator: { width: 16, height: 16, borderRadius: 8, alignItems: 'center', justifyContent: 'center', marginTop: 4, marginLeft: Spacing.sm },
});
