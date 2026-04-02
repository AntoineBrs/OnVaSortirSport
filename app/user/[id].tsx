import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useLocalSearchParams, router } from 'expo-router';
import { Spacing, BorderRadius } from '../../src/constants/theme';
import { useTheme } from '../../src/contexts/ThemeContext';
import { useApp } from '../../src/contexts/AppContext';
import SportIcon from '../../src/components/SportIcon';
import AccessibleText from '../../src/components/AccessibleText';
import AccessibleButton from '../../src/components/AccessibleButton';

const SPORT_NAMES: Record<string, string> = {
  running: 'Course à pied', football: 'Football', basketball: 'Basketball',
  tennis: 'Tennis', cycling: 'Vélo', volleyball: 'Volleyball',
};

const LEVEL_NAMES: Record<string, string> = {
  beginner: 'Débutant', intermediate: 'Intermédiaire', advanced: 'Avancé', expert: 'Expert',
};

export default function UserProfileScreen() {
  const { colors } = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getUserById, sendInvite, invitedUserIds, currentUser } = useApp();

  const user = getUserById(id);

  if (!user) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
        <View style={styles.errorState}>
          <AccessibleText size="lg" color={colors.textSecondary}>Profil introuvable</AccessibleText>
          <AccessibleButton
            accessibilityLabel="Retour"
            haptic="light"
            onPress={() => router.back()}
            style={[styles.pill, { backgroundColor: colors.surface }]}
          >
            <AccessibleText size="md" weight="600" color={colors.primary}>Retour</AccessibleText>
          </AccessibleButton>
        </View>
      </SafeAreaView>
    );
  }

  const isOwnProfile = user.id === currentUser.id || user.id === 'me';
  const isInvited = invitedUserIds.includes(user.id);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <AccessibleButton
          accessibilityLabel="Fermer"
          haptic="light"
          onPress={() => router.back()}
          style={[styles.closeButton, { backgroundColor: colors.surface }]}
        >
          <MaterialCommunityIcons name="close" size={22} color={colors.textPrimary} />
        </AccessibleButton>
        <AccessibleText size="md" weight="700" color={colors.textPrimary}>Profil</AccessibleText>
        <View style={{ width: 44 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        <View
          style={[styles.profileCard, { backgroundColor: colors.surface, borderColor: colors.border }]}
          accessible={true}
          accessibilityLabel={`Profil de ${user.firstName} ${user.lastName}, ${user.sessionsCount} sessions, note ${user.rating} sur 5, fiabilité ${user.reliability} pourcent`}
        >
          <View style={styles.avatarSection}>
            <View style={[styles.avatarLarge, { backgroundColor: colors.surfaceLight, borderColor: colors.primary }]}>
              <AccessibleText rawSize={40}>{user.avatar}</AccessibleText>
            </View>
            <View style={styles.userInfo}>
              <AccessibleText size="xl" weight="700" color={colors.textPrimary}>
                {user.firstName} {user.lastName}
              </AccessibleText>
              <View style={styles.locationRow}>
                <MaterialCommunityIcons name="map-marker" size={14} color={colors.textTertiary} />
                <AccessibleText size="sm" color={colors.textTertiary}>
                  {user.location.city}, {user.location.district}
                </AccessibleText>
              </View>
              <AccessibleText size="sm" color={colors.textSecondary} style={{ marginTop: Spacing.sm, lineHeight: 20 }}>
                {user.bio}
              </AccessibleText>
            </View>
          </View>

          <View style={[styles.statsRow, { backgroundColor: colors.surfaceLight }]}>
            <View style={styles.stat} accessible={true} accessibilityLabel={`${user.sessionsCount} sessions effectuées`}>
              <AccessibleText size="xl" weight="800" color={colors.textPrimary}>{user.sessionsCount}</AccessibleText>
              <AccessibleText size="xs" color={colors.textTertiary} style={{ marginTop: 4 }}>Sessions</AccessibleText>
            </View>
            <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
            <View style={styles.stat} accessible={true} accessibilityLabel={`Note ${user.rating} étoiles sur 5`}>
              <View style={styles.ratingRow}>
                <AccessibleText size="xl" weight="800" color={colors.textPrimary}>{user.rating}</AccessibleText>
                <MaterialCommunityIcons name="star" size={16} color={colors.warning} />
              </View>
              <AccessibleText size="xs" color={colors.textTertiary} style={{ marginTop: 4 }}>Note</AccessibleText>
            </View>
            <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
            <View style={styles.stat} accessible={true} accessibilityLabel={`Fiabilité ${user.reliability} pourcent`}>
              <AccessibleText size="xl" weight="800" color={colors.textPrimary}>{user.reliability}%</AccessibleText>
              <AccessibleText size="xs" color={colors.textTertiary} style={{ marginTop: 4 }}>Fiabilité</AccessibleText>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <AccessibleText size="xl" weight="700" color={colors.textPrimary} style={{ marginBottom: Spacing.lg }}>
            Sports
          </AccessibleText>
          {user.sports.map((sp) => (
            <View
              key={sp.sport}
              style={[styles.sportCard, { backgroundColor: colors.surface, borderColor: colors.border }]}
              accessible={true}
              accessibilityLabel={`${SPORT_NAMES[sp.sport] || sp.sport}, ${LEVEL_NAMES[sp.level] || sp.level}, ${sp.frequency}`}
            >
              <SportIcon sport={sp.sport} size={20} />
              <View style={styles.sportInfo}>
                <AccessibleText size="md" weight="600" color={colors.textPrimary}>
                  {SPORT_NAMES[sp.sport] || sp.sport}
                </AccessibleText>
                <View style={styles.sportMeta}>
                  <View style={[styles.levelBadge, { backgroundColor: colors.primaryMuted }]}>
                    <AccessibleText size="xs" weight="600" color={colors.primary}>
                      {LEVEL_NAMES[sp.level] || sp.level}
                    </AccessibleText>
                  </View>
                  <AccessibleText size="xs" color={colors.textTertiary}>{sp.frequency}</AccessibleText>
                </View>
              </View>
              {Object.keys(sp.stats).length > 0 && (
                <AccessibleText size="md" weight="700" color={colors.textPrimary}>
                  {String(Object.values(sp.stats)[0])}
                </AccessibleText>
              )}
            </View>
          ))}
        </View>

        <View style={styles.section}>
          <AccessibleText size="xl" weight="700" color={colors.textPrimary} style={{ marginBottom: Spacing.lg }}>
            Disponibilités
          </AccessibleText>
          <View style={styles.availabilityGrid}>
            {user.availability.map((avail) => (
              <View
                key={avail.day}
                style={[styles.availDay, { backgroundColor: colors.surface, borderColor: colors.border }]}
                accessible={true}
                accessibilityLabel={`${avail.day} : ${avail.timeSlots.join(', ')}`}
              >
                <AccessibleText size="sm" weight="600" color={colors.textPrimary} style={{ width: 72 }}>
                  {avail.day}
                </AccessibleText>
                <View style={styles.availSlots}>
                  {avail.timeSlots.map((slot, i) => (
                    <View key={i} style={[styles.availSlot, { backgroundColor: colors.primaryMuted }]}>
                      <AccessibleText size="xs" weight="500" color={colors.primary}>{slot}</AccessibleText>
                    </View>
                  ))}
                </View>
              </View>
            ))}
          </View>
        </View>

        <View style={{ height: 120 }} />
      </ScrollView>

      {!isOwnProfile && (
        <View style={[styles.bottomBar, { backgroundColor: colors.surface, borderTopColor: colors.border }]}>
          <AccessibleButton
            accessibilityLabel={isInvited ? `Invitation envoyée à ${user.firstName}` : `Inviter ${user.firstName} pour une session`}
            haptic={isInvited ? 'light' : 'success'}
            onPress={() => { if (!isInvited) sendInvite(user.id, user.sports[0]?.sport ?? 'running'); }}
            style={[
              styles.inviteButton,
              { backgroundColor: isInvited ? colors.surfaceLight : colors.primary },
            ]}
          >
            <MaterialCommunityIcons
              name={isInvited ? 'check' : 'send'}
              size={20}
              color={isInvited ? colors.textSecondary : colors.textInverse}
            />
            <AccessibleText size="md" weight="700" color={isInvited ? colors.textSecondary : colors.textInverse}>
              {isInvited ? 'Invitation envoyée' : 'Inviter'}
            </AccessibleText>
          </AccessibleButton>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  errorState: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: Spacing.lg },
  pill: { paddingHorizontal: Spacing.xl, paddingVertical: Spacing.md, borderRadius: BorderRadius.full },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: Spacing.xl, paddingVertical: Spacing.md, borderBottomWidth: 1,
  },
  closeButton: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  profileCard: { marginHorizontal: Spacing.xl, marginTop: Spacing.xl, borderRadius: BorderRadius.xl, padding: Spacing.xl, borderWidth: 1 },
  avatarSection: { flexDirection: 'row', marginBottom: Spacing.xl },
  avatarLarge: { width: 72, height: 72, borderRadius: 24, alignItems: 'center', justifyContent: 'center', borderWidth: 2 },
  userInfo: { flex: 1, marginLeft: Spacing.lg },
  locationRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: Spacing.xs },
  statsRow: { flexDirection: 'row', borderRadius: BorderRadius.lg, padding: Spacing.lg },
  stat: { flex: 1, alignItems: 'center' },
  statDivider: { width: 1, marginVertical: Spacing.xs },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  section: { paddingHorizontal: Spacing.xl, marginTop: Spacing.xxl },
  sportCard: {
    flexDirection: 'row', alignItems: 'center', borderRadius: BorderRadius.lg,
    padding: Spacing.lg, marginBottom: Spacing.sm, borderWidth: 1, minHeight: 64,
  },
  sportInfo: { flex: 1, marginLeft: Spacing.md },
  sportMeta: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, marginTop: Spacing.xs },
  levelBadge: { paddingHorizontal: Spacing.sm, paddingVertical: 2, borderRadius: BorderRadius.sm },
  availabilityGrid: { gap: Spacing.sm },
  availDay: {
    flexDirection: 'row', alignItems: 'center', borderRadius: BorderRadius.md,
    padding: Spacing.md, borderWidth: 1,
  },
  availSlots: { flexDirection: 'row', flex: 1, gap: Spacing.sm, flexWrap: 'wrap' },
  availSlot: { paddingHorizontal: Spacing.sm, paddingVertical: Spacing.xs, borderRadius: BorderRadius.sm },
  bottomBar: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    padding: Spacing.lg, paddingBottom: Spacing.xxxl, borderTopWidth: 1,
  },
  inviteButton: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: Spacing.sm, paddingVertical: Spacing.md, borderRadius: BorderRadius.full, minHeight: 52,
  },
});
