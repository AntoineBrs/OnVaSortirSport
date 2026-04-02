import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useLocalSearchParams, router } from 'expo-router';
import { Spacing, BorderRadius } from '../../src/constants/theme';
import { useTheme } from '../../src/contexts/ThemeContext';
import { useApp } from '../../src/contexts/AppContext';
import SportIcon from '../../src/components/SportIcon';
import StatusBadge from '../../src/components/StatusBadge';
import AccessibleText from '../../src/components/AccessibleText';
import AccessibleButton from '../../src/components/AccessibleButton';

const SPORT_NAMES: Record<string, string> = {
  running: 'Footing', football: 'Match de foot', basketball: 'Basket',
  tennis: 'Tennis', cycling: 'Sortie vélo', volleyball: 'Volley',
};

export default function SessionDetailScreen() {
  const { colors } = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const {
    getSessionById,
    joinSession,
    leaveSession,
    isUserInSession,
    sessionMessages,
    sendMessage,
    currentUser,
  } = useApp();

  const [message, setMessage] = useState('');
  const session = getSessionById(id);

  if (!session) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
        <View style={styles.errorState}>
          <AccessibleText size="lg" color={colors.textSecondary}>Session introuvable</AccessibleText>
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

  const isIn = isUserInSession(session.id);
  const spotsLeft = session.maxParticipants - session.participants.length;
  const sportName = SPORT_NAMES[session.sport] || session.sport;
  const isFull = session.status === 'full' || (spotsLeft <= 0 && !isIn);
  const messages = sessionMessages[session.id] || [];

  const handleSend = () => {
    if (!message.trim()) return;
    sendMessage(session.id, message.trim());
    setMessage('');
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: colors.border }]} accessible={true} accessibilityRole="header">
        <AccessibleButton
          accessibilityLabel="Retour"
          haptic="light"
          onPress={() => router.back()}
          style={[styles.backButton, { backgroundColor: colors.surface }]}
        >
          <MaterialCommunityIcons name="arrow-left" size={24} color={colors.textPrimary} />
        </AccessibleButton>
        <View style={styles.headerCenter}>
          <SportIcon sport={session.sport} size={16} showBackground={false} />
          <AccessibleText size="md" weight="600" color={colors.textPrimary}>{session.facility.name}</AccessibleText>
        </View>
        <AccessibleButton
          accessibilityLabel="Partager cette session"
          haptic="light"
          style={[styles.shareButton, { backgroundColor: colors.surface }]}
        >
          <MaterialCommunityIcons name="share-variant" size={20} color={colors.textSecondary} />
        </AccessibleButton>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Session info */}
        <View
          style={[styles.infoCard, { backgroundColor: colors.surface, borderColor: colors.border }]}
          accessible={true}
          accessibilityLabel={`${sportName}, ${session.level}, ${session.date} à ${session.time}, durée ${session.duration}, lieu ${session.facility.name} à ${session.facility.distance}, ${isIn ? 'tu participes' : `${spotsLeft} places restantes`}`}
        >
          <View style={styles.infoHeader} accessibilityElementsHidden={true}>
            <View style={styles.sportBadge}>
              <SportIcon sport={session.sport} size={22} />
              <View>
                <AccessibleText size="xl" weight="700" color={colors.textPrimary}>{sportName}</AccessibleText>
                <AccessibleText size="sm" color={colors.textSecondary} style={{ marginTop: 2 }}>{session.level}</AccessibleText>
              </View>
            </View>
            {isIn ? (
              <StatusBadge status="open" label="Tu participes" />
            ) : (
              <StatusBadge status={isFull ? 'full' : 'open'} label={isFull ? 'Complet' : `${spotsLeft} place${spotsLeft > 1 ? 's' : ''}`} />
            )}
          </View>

          <View style={styles.detailsGrid} accessibilityElementsHidden={true}>
            {[
              { icon: 'calendar' as const, label: 'Date', value: session.date },
              { icon: 'clock-outline' as const, label: 'Heure', value: `${session.time} · ${session.duration}` },
              { icon: 'map-marker' as const, label: 'Lieu', value: session.facility.name },
              { icon: 'walk' as const, label: 'Distance', value: session.facility.distance },
            ].map((item, i) => (
              <View key={i} style={[styles.detailItem, { backgroundColor: colors.surfaceLight }]}>
                <MaterialCommunityIcons name={item.icon} size={18} color={colors.primary} />
                <View>
                  <AccessibleText size="xs" color={colors.textTertiary}>{item.label}</AccessibleText>
                  <AccessibleText size="sm" weight="600" color={colors.textPrimary}>{item.value}</AccessibleText>
                </View>
              </View>
            ))}
          </View>

          {session.description && (
            <View style={[styles.descriptionBox, { backgroundColor: colors.surfaceLight }]}>
              <AccessibleText size="md" color={colors.textSecondary} style={{ lineHeight: 22 }}>
                {session.description}
              </AccessibleText>
            </View>
          )}
        </View>

        {/* Participants */}
        <View style={styles.section}>
          <AccessibleText size="lg" weight="700" color={colors.textPrimary} style={{ marginBottom: Spacing.lg }}>
            Participants ({session.participants.length}/{session.maxParticipants})
          </AccessibleText>
          {session.participants.map((participant) => (
            <AccessibleButton
              key={participant.id}
              accessibilityLabel={`${participant.firstName} ${participant.lastName}${participant.id === session.host.id ? ', organisateur' : ''}, note ${participant.rating}, ${participant.sessionsCount} sessions. Appuyer pour voir le profil`}
              haptic="light"
              onPress={() => router.push(`/user/${participant.id}`)}
              style={[styles.participantRow, { backgroundColor: colors.surface, borderColor: colors.border }]}
            >
              <View style={[styles.participantAvatar, { backgroundColor: colors.surfaceLight }]}>
                <AccessibleText rawSize={22}>{participant.avatar}</AccessibleText>
              </View>
              <View style={styles.participantInfo}>
                <View style={styles.participantNameRow}>
                  <AccessibleText size="md" weight="600" color={colors.textPrimary}>
                    {participant.firstName} {participant.lastName}
                  </AccessibleText>
                  {participant.id === session.host.id && (
                    <View style={[styles.hostBadge, { backgroundColor: colors.accent + '20' }]}>
                      <MaterialCommunityIcons name="crown" size={10} color={colors.accent} />
                      <AccessibleText size="xs" weight="600" color={colors.accent}>Organisateur</AccessibleText>
                    </View>
                  )}
                </View>
                <View style={styles.participantMeta}>
                  <MaterialCommunityIcons name="star" size={12} color={colors.warning} />
                  <AccessibleText size="sm" color={colors.textTertiary}>{participant.rating}</AccessibleText>
                  <AccessibleText size="sm" color={colors.textTertiary}>· {participant.sessionsCount} sessions</AccessibleText>
                </View>
              </View>
              <MaterialCommunityIcons name="chevron-right" size={18} color={colors.textTertiary} />
            </AccessibleButton>
          ))}
          {spotsLeft > 0 && !isIn && (
            <View style={styles.emptySpots}>
              {Array.from({ length: Math.min(spotsLeft, 3) }).map((_, i) => (
                <View
                  key={i}
                  style={[styles.emptySpot, { backgroundColor: colors.surface, borderColor: colors.border }]}
                  accessible={true}
                  accessibilityLabel="Place disponible"
                >
                  <MaterialCommunityIcons name="account-plus" size={20} color={colors.textTertiary} />
                  <AccessibleText size="md" color={colors.textTertiary}>Place disponible</AccessibleText>
                </View>
              ))}
            </View>
          )}
        </View>

        {/* Chat */}
        <View style={styles.section}>
          <AccessibleText size="lg" weight="700" color={colors.textPrimary} style={{ marginBottom: Spacing.lg }}>
            Discussion
          </AccessibleText>
          <View style={styles.chatContainer} accessible={true} accessibilityRole="list" accessibilityLabel="Discussion de la session">
            {messages.map((msg) => {
              const isMe = msg.user.id === currentUser.id;
              return (
                <View
                  key={msg.id}
                  style={[styles.chatMessage, isMe && styles.chatMessageMe]}
                  accessible={true}
                  accessibilityLabel={`${isMe ? 'Vous' : msg.user.firstName} à ${msg.time} : ${msg.text}`}
                >
                  {!isMe && (
                    <AccessibleText rawSize={24} style={{ marginTop: 4 }}>{msg.user.avatar}</AccessibleText>
                  )}
                  <View style={[
                    styles.chatBubble,
                    { backgroundColor: isMe ? colors.primary : colors.surface, borderColor: colors.border },
                  ]}>
                    {!isMe && (
                      <View style={styles.chatHeader}>
                        <AccessibleText size="sm" weight="600" color={colors.textPrimary}>{msg.user.firstName}</AccessibleText>
                        <AccessibleText size="xs" color={colors.textTertiary}>{msg.time}</AccessibleText>
                      </View>
                    )}
                    <AccessibleText size="md" color={isMe ? colors.textInverse : colors.textSecondary} style={{ lineHeight: 20 }}>
                      {msg.text}
                    </AccessibleText>
                    {isMe && (
                      <AccessibleText size="xs" color={isMe ? 'rgba(255,255,255,0.6)' : colors.textTertiary} style={{ marginTop: 2, textAlign: 'right' }}>
                        {msg.time}
                      </AccessibleText>
                    )}
                  </View>
                </View>
              );
            })}
            {messages.length === 0 && (
              <View style={[styles.emptyChat, { backgroundColor: colors.surfaceLight }]}>
                <AccessibleText size="sm" color={colors.textTertiary} align="center">
                  Pas encore de messages.{'\n'}Dis bonjour !
                </AccessibleText>
              </View>
            )}
          </View>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Bottom action bar */}
      <View style={[styles.bottomBar, { backgroundColor: colors.surface, borderTopColor: colors.border }]}>
        <View style={[styles.chatInput, { backgroundColor: colors.surfaceLight }]}>
          <TextInput
            style={[styles.textInput, { color: colors.textPrimary, fontSize: 16 }]}
            placeholder="Message..."
            placeholderTextColor={colors.textTertiary}
            value={message}
            onChangeText={setMessage}
            onSubmitEditing={handleSend}
            returnKeyType="send"
            accessible={true}
            accessibilityLabel="Écrire un message"
            accessibilityHint="Entrez votre message pour la discussion"
          />
          <AccessibleButton
            accessibilityLabel="Envoyer le message"
            haptic="light"
            onPress={handleSend}
          >
            <MaterialCommunityIcons name="send" size={20} color={message.trim() ? colors.primary : colors.textTertiary} />
          </AccessibleButton>
        </View>
        <AccessibleButton
          accessibilityLabel={isIn ? `Quitter la session de ${sportName}` : isFull ? 'Session complète' : `Rejoindre la session de ${sportName}`}
          accessibilityHint={isIn ? 'Vous quitterez cette session' : isFull ? undefined : 'Vous serez ajouté comme participant'}
          haptic={isIn ? 'light' : isFull ? 'none' : 'success'}
          disabled={isFull && !isIn}
          onPress={() => {
            if (isIn) leaveSession(session.id);
            else if (!isFull) joinSession(session.id);
          }}
          style={[
            styles.joinSessionButton,
            { backgroundColor: isIn ? colors.surfaceLight : isFull ? colors.border : colors.primary },
          ]}
        >
          <AccessibleText
            size="md"
            weight="700"
            color={isIn ? colors.textSecondary : isFull ? colors.textTertiary : colors.textInverse}
          >
            {isIn ? 'Quitter' : isFull ? 'Complet' : 'Rejoindre'}
          </AccessibleText>
        </AccessibleButton>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  errorState: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: Spacing.lg },
  pill: { paddingHorizontal: Spacing.xl, paddingVertical: Spacing.md, borderRadius: BorderRadius.full },
  header: {
    flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md, borderBottomWidth: 1,
  },
  backButton: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  headerCenter: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: Spacing.sm },
  shareButton: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  infoCard: { margin: Spacing.xl, borderRadius: BorderRadius.xl, padding: Spacing.xl, borderWidth: 1 },
  infoHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: Spacing.xl },
  sportBadge: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  detailsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.md },
  detailItem: { width: '46%', flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, borderRadius: BorderRadius.md, padding: Spacing.md },
  descriptionBox: { marginTop: Spacing.lg, borderRadius: BorderRadius.md, padding: Spacing.md },
  section: { paddingHorizontal: Spacing.xl, marginBottom: Spacing.xl },
  participantRow: {
    flexDirection: 'row', alignItems: 'center', borderRadius: BorderRadius.lg,
    padding: Spacing.md, marginBottom: Spacing.sm, borderWidth: 1, minHeight: 64,
  },
  participantAvatar: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  participantInfo: { flex: 1, marginLeft: Spacing.md },
  participantNameRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  hostBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: Spacing.sm, paddingVertical: 2, borderRadius: BorderRadius.sm },
  participantMeta: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
  emptySpots: { gap: Spacing.sm },
  emptySpot: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.md, borderRadius: BorderRadius.lg,
    padding: Spacing.md, borderWidth: 1, borderStyle: 'dashed', minHeight: 52,
  },
  chatContainer: { gap: Spacing.md },
  chatMessage: { flexDirection: 'row', alignItems: 'flex-start', gap: Spacing.sm },
  chatMessageMe: { flexDirection: 'row-reverse' },
  chatBubble: { flex: 1, borderRadius: BorderRadius.lg, padding: Spacing.md, borderWidth: 1 },
  chatHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: Spacing.xs },
  emptyChat: { borderRadius: BorderRadius.lg, padding: Spacing.xl, alignItems: 'center' },
  bottomBar: {
    position: 'absolute', bottom: 0, left: 0, right: 0, flexDirection: 'row',
    alignItems: 'center', gap: Spacing.sm, padding: Spacing.lg, paddingBottom: Spacing.xxxl, borderTopWidth: 1,
  },
  chatInput: {
    flex: 1, flexDirection: 'row', alignItems: 'center', borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.lg, paddingVertical: Spacing.sm, gap: Spacing.sm, minHeight: 44,
  },
  textInput: { flex: 1 },
  joinSessionButton: { paddingHorizontal: Spacing.xl, paddingVertical: Spacing.md, borderRadius: BorderRadius.full, minHeight: 48 },
});
