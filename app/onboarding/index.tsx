import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Spacing, BorderRadius } from '../../src/constants/theme';
import { useTheme } from '../../src/contexts/ThemeContext';
import { SPORTS } from '../../src/data/mockData';
import SportIcon from '../../src/components/SportIcon';
import ThemeToggle from '../../src/components/ThemeToggle';
import AccessibleText from '../../src/components/AccessibleText';
import AccessibleButton from '../../src/components/AccessibleButton';
import type { SportType } from '../../src/types';

const { width } = Dimensions.get('window');

type Step = 'welcome' | 'sports' | 'level' | 'connect' | 'location';
const STEPS: Step[] = ['welcome', 'sports', 'level', 'connect', 'location'];

const LEVELS = [
  { id: 'beginner', label: 'Débutant', desc: 'Je débute ou je reprends', icon: '🌱' },
  { id: 'intermediate', label: 'Intermédiaire', desc: 'Je pratique régulièrement', icon: '💪' },
  { id: 'advanced', label: 'Avancé', desc: 'Je m\'entraîne sérieusement', icon: '🔥' },
  { id: 'expert', label: 'Expert', desc: 'Compétition / haut niveau', icon: '🏆' },
];

const CONNECTED_APPS = [
  { id: 'strava', name: 'Strava', icon: 'run' as const, color: '#FC4C02', desc: 'Course, vélo, natation' },
  { id: 'garmin', name: 'Garmin Connect', icon: 'watch' as const, color: '#007DC3', desc: 'Toutes activités' },
  { id: 'apple_health', name: 'Apple Health', icon: 'heart-pulse' as const, color: '#FF2D55', desc: 'Santé & activité' },
];

export default function OnboardingScreen() {
  const { colors } = useTheme();
  const [step, setStep] = useState<Step>('welcome');
  const [selectedSports, setSelectedSports] = useState<SportType[]>([]);
  const [selectedLevel, setSelectedLevel] = useState<string | null>(null);
  const [connectedApps, setConnectedApps] = useState<string[]>([]);

  const toggleSport = (sport: SportType) => {
    setSelectedSports(prev => prev.includes(sport) ? prev.filter(s => s !== sport) : [...prev, sport]);
  };
  const toggleApp = (app: string) => {
    setConnectedApps(prev => prev.includes(app) ? prev.filter(a => a !== app) : [...prev, app]);
  };

  const stepIndex = STEPS.indexOf(step);

  const nextStep = () => {
    if (stepIndex < STEPS.length - 1) setStep(STEPS[stepIndex + 1]);
    else router.replace('/(tabs)');
  };

  const canProceed = step !== 'sports' || selectedSports.length > 0;

  const stepLabel = `Étape ${stepIndex} sur ${STEPS.length - 1}`;

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Progress */}
      {step !== 'welcome' ? (
        <View style={styles.progressContainer} accessible={true} accessibilityLabel={stepLabel}>
          <View style={[styles.progressBar, { backgroundColor: colors.surfaceLight }]}>
            <View style={[styles.progressFill, { backgroundColor: colors.primary, width: `${(stepIndex / 4) * 100}%` }]} />
          </View>
          <AccessibleButton
            accessibilityLabel="Retour à l'étape précédente"
            haptic="light"
            onPress={() => { if (stepIndex > 0) setStep(STEPS[stepIndex - 1]); }}
            style={[styles.backButton, { backgroundColor: colors.surface }]}
          >
            <MaterialCommunityIcons name="arrow-left" size={24} color={colors.textPrimary} />
          </AccessibleButton>
        </View>
      ) : (
        <View style={styles.themeToggleRow}>
          <ThemeToggle />
        </View>
      )}

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* WELCOME */}
        {step === 'welcome' && (
          <View style={styles.welcomeContainer} accessible={true} accessibilityLabel="Bienvenue sur On va sortir Sport. Trouve ton partenaire de sport idéal, au bon niveau, au bon endroit, maintenant.">
            <View style={[styles.logo, { backgroundColor: colors.primaryMuted, borderColor: colors.primary + '40' }]}>
              <MaterialCommunityIcons name="lightning-bolt" size={48} color={colors.primary} />
            </View>
            <AccessibleText size="hero" weight="800" color={colors.textPrimary}>On va sortir</AccessibleText>
            <AccessibleText size="xxl" weight="700" color={colors.primary} style={{ marginTop: Spacing.xs }}>Sport</AccessibleText>
            <AccessibleText size="lg" color={colors.textSecondary} align="center" style={{ marginTop: Spacing.xl, paddingHorizontal: Spacing.xl, lineHeight: 26 }}>
              Trouve ton partenaire de sport idéal.{'\n'}Au bon niveau, au bon endroit, maintenant.
            </AccessibleText>
            <View style={styles.features}>
              {[
                { icon: 'lightning-bolt' as const, text: 'Match en moins de 3 min' },
                { icon: 'map-marker-radius' as const, text: 'Terrains libres en temps réel' },
                { icon: 'watch' as const, text: 'Niveau objectif via tes apps' },
                { icon: 'shield-check' as const, text: 'Profils vérifiés et notés' },
              ].map((f, i) => (
                <View key={i} style={styles.featureRow} accessible={true} accessibilityLabel={f.text}>
                  <View style={[styles.featureIcon, { backgroundColor: colors.primaryMuted }]}>
                    <MaterialCommunityIcons name={f.icon} size={20} color={colors.primary} />
                  </View>
                  <AccessibleText size="md" weight="500" color={colors.textPrimary}>{f.text}</AccessibleText>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* SPORTS */}
        {step === 'sports' && (
          <View style={styles.stepContainer}>
            <AccessibleText size="xxxl" weight="800" color={colors.textPrimary}>Quels sports tu pratiques ?</AccessibleText>
            <AccessibleText size="md" color={colors.textSecondary} style={{ marginTop: Spacing.sm, marginBottom: Spacing.xxl, lineHeight: 22 }}>
              Sélectionne un ou plusieurs sports ({selectedSports.length} sélectionné{selectedSports.length > 1 ? 's' : ''})
            </AccessibleText>
            <View style={styles.sportsGrid}>
              {SPORTS.map((sport) => {
                const isSelected = selectedSports.includes(sport.id);
                return (
                  <AccessibleButton
                    key={sport.id}
                    accessibilityLabel={`${sport.name}, ${sport.playersNeeded} joueurs${isSelected ? ', sélectionné' : ''}`}
                    accessibilityHint={isSelected ? 'Appuyer pour désélectionner' : 'Appuyer pour sélectionner'}
                    accessibilityRole="checkbox"
                    haptic="light"
                    onPress={() => toggleSport(sport.id)}
                    style={[
                      styles.sportCard,
                      { backgroundColor: colors.surface, borderColor: isSelected ? sport.color : colors.border },
                      isSelected && { backgroundColor: sport.color + '15' },
                    ]}
                  >
                    <SportIcon sport={sport.id} size={28} />
                    <AccessibleText size="md" weight="700" color={isSelected ? colors.textPrimary : colors.textSecondary} style={{ marginTop: Spacing.md }}>
                      {sport.name}
                    </AccessibleText>
                    <AccessibleText size="xs" color={colors.textTertiary} style={{ marginTop: Spacing.xs }}>
                      {sport.playersNeeded} joueurs
                    </AccessibleText>
                    {isSelected && (
                      <View style={[styles.checkMark, { backgroundColor: sport.color }]}>
                        <MaterialCommunityIcons name="check" size={14} color={colors.textInverse} />
                      </View>
                    )}
                  </AccessibleButton>
                );
              })}
            </View>
          </View>
        )}

        {/* LEVEL */}
        {step === 'level' && (
          <View style={styles.stepContainer}>
            <AccessibleText size="xxxl" weight="800" color={colors.textPrimary}>Quel est ton niveau ?</AccessibleText>
            <AccessibleText size="md" color={colors.textSecondary} style={{ marginTop: Spacing.sm, marginBottom: Spacing.xxl, lineHeight: 22 }}>
              On pourra l'affiner avec tes données sportives
            </AccessibleText>
            <View style={styles.levelsContainer}>
              {LEVELS.map((level) => {
                const isSelected = selectedLevel === level.id;
                return (
                  <AccessibleButton
                    key={level.id}
                    accessibilityLabel={`${level.label} : ${level.desc}${isSelected ? ', sélectionné' : ''}`}
                    accessibilityRole="radio"
                    haptic="light"
                    onPress={() => setSelectedLevel(level.id)}
                    style={[
                      styles.levelCard,
                      { backgroundColor: colors.surface, borderColor: isSelected ? colors.primary : colors.border },
                      isSelected && { backgroundColor: colors.primaryMuted + '40' },
                    ]}
                  >
                    <AccessibleText rawSize={28}>{level.icon}</AccessibleText>
                    <View style={styles.levelInfo}>
                      <AccessibleText size="lg" weight="700" color={isSelected ? colors.textPrimary : colors.textSecondary}>
                        {level.label}
                      </AccessibleText>
                      <AccessibleText size="sm" color={colors.textTertiary} style={{ marginTop: 2 }}>
                        {level.desc}
                      </AccessibleText>
                    </View>
                    {isSelected && <MaterialCommunityIcons name="check-circle" size={24} color={colors.primary} />}
                  </AccessibleButton>
                );
              })}
            </View>
          </View>
        )}

        {/* CONNECT */}
        {step === 'connect' && (
          <View style={styles.stepContainer}>
            <AccessibleText size="xxxl" weight="800" color={colors.textPrimary}>Connecte tes apps</AccessibleText>
            <AccessibleText size="md" color={colors.textSecondary} style={{ marginTop: Spacing.sm, marginBottom: Spacing.xxl, lineHeight: 22 }}>
              Pour un matching précis basé sur ton niveau réel
            </AccessibleText>
            <View style={styles.appsContainer}>
              {CONNECTED_APPS.map((app) => {
                const isConn = connectedApps.includes(app.id);
                return (
                  <AccessibleButton
                    key={app.id}
                    accessibilityLabel={`${app.name} : ${app.desc}, ${isConn ? 'connecté' : 'non connecté'}`}
                    accessibilityHint={isConn ? 'Appuyer pour déconnecter' : 'Appuyer pour connecter'}
                    haptic="light"
                    onPress={() => toggleApp(app.id)}
                    style={[styles.appCard, { backgroundColor: colors.surface, borderColor: isConn ? colors.success + '60' : colors.border }]}
                  >
                    <View style={[styles.appIcon, { backgroundColor: app.color + '20' }]}>
                      <MaterialCommunityIcons name={app.icon} size={24} color={app.color} />
                    </View>
                    <View style={styles.appInfo}>
                      <AccessibleText size="md" weight="700" color={colors.textPrimary}>{app.name}</AccessibleText>
                      <AccessibleText size="sm" color={colors.textTertiary} style={{ marginTop: 2 }}>{app.desc}</AccessibleText>
                    </View>
                    <View style={[styles.connectButton, { backgroundColor: isConn ? colors.success + '20' : colors.surfaceLight, borderColor: isConn ? colors.success + '40' : colors.border }]}>
                      <MaterialCommunityIcons name={isConn ? 'check-circle' : 'plus-circle-outline'} size={14} color={isConn ? colors.success : colors.textSecondary} />
                      <AccessibleText size="sm" weight="600" color={isConn ? colors.success : colors.textSecondary}>
                        {isConn ? 'Connecté' : 'Connecter'}
                      </AccessibleText>
                    </View>
                  </AccessibleButton>
                );
              })}
            </View>
            <View style={[styles.privacyNote, { backgroundColor: colors.surface }]} accessible={true} accessibilityLabel="Tes données restent privées. On utilise uniquement les stats pour le matching.">
              <MaterialCommunityIcons name="lock" size={14} color={colors.textTertiary} />
              <AccessibleText size="sm" color={colors.textTertiary} style={{ flex: 1, lineHeight: 18 }}>
                Tes données restent privées. On utilise uniquement les stats pour le matching.
              </AccessibleText>
            </View>
          </View>
        )}

        {/* LOCATION */}
        {step === 'location' && (
          <View style={styles.stepContainer}>
            <AccessibleText size="xxxl" weight="800" color={colors.textPrimary}>Ta localisation</AccessibleText>
            <AccessibleText size="md" color={colors.textSecondary} style={{ marginTop: Spacing.sm, marginBottom: Spacing.xxl, lineHeight: 22 }}>
              Pour trouver les terrains et partenaires près de toi
            </AccessibleText>
            <View style={[styles.locationCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <View style={[styles.locationIcon, { backgroundColor: colors.primaryMuted }]}>
                <MaterialCommunityIcons name="map-marker-radius" size={48} color={colors.primary} />
              </View>
              <AccessibleText size="xl" weight="700" color={colors.textPrimary} style={{ marginBottom: Spacing.sm }}>
                Autoriser la localisation
              </AccessibleText>
              <AccessibleText size="md" color={colors.textSecondary} align="center" style={{ lineHeight: 22, marginBottom: Spacing.xl }}>
                On va sortir a besoin de ta position pour te montrer ce qui se passe autour de toi en temps réel.
              </AccessibleText>
              <AccessibleButton
                accessibilityLabel="Activer la localisation"
                accessibilityHint="Autorise l'accès à ta position GPS"
                haptic="success"
                style={[styles.locationButton, { backgroundColor: colors.primary }]}
              >
                <MaterialCommunityIcons name="crosshairs-gps" size={20} color={colors.textInverse} />
                <AccessibleText size="md" weight="700" color={colors.textInverse}>Activer la localisation</AccessibleText>
              </AccessibleButton>
            </View>
          </View>
        )}
      </ScrollView>

      {/* CTA */}
      <View style={styles.bottomCta}>
        <AccessibleButton
          accessibilityLabel={
            step === 'welcome' ? 'C\'est parti, commencer l\'inscription' :
            step === 'location' ? 'Commencer à utiliser l\'application' :
            step === 'connect' ? (connectedApps.length > 0 ? 'Continuer' : 'Passer cette étape') :
            'Passer à l\'étape suivante'
          }
          haptic="medium"
          onPress={nextStep}
          disabled={!canProceed}
          style={[styles.ctaButton, { backgroundColor: canProceed ? colors.primary : colors.surfaceElevated }]}
        >
          <AccessibleText size="lg" weight="700" color={colors.textInverse}>
            {step === 'welcome' ? 'C\'est parti' :
             step === 'location' ? 'Commencer' :
             step === 'connect' ? (connectedApps.length > 0 ? 'Continuer' : 'Passer') : 'Suivant'}
          </AccessibleText>
          <MaterialCommunityIcons name="arrow-right" size={20} color={colors.textInverse} />
        </AccessibleButton>
        {step === 'connect' && connectedApps.length === 0 && (
          <AccessibleText size="sm" color={colors.textTertiary} align="center" style={{ marginTop: Spacing.md }}>
            Tu pourras toujours connecter tes apps plus tard
          </AccessibleText>
        )}
        {step === 'sports' && !canProceed && (
          <AccessibleText size="sm" color={colors.error} align="center" style={{ marginTop: Spacing.md }}>
            Sélectionne au moins un sport pour continuer
          </AccessibleText>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  progressContainer: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.xl, paddingTop: Spacing.md, gap: Spacing.md },
  progressBar: { flex: 1, height: 4, borderRadius: 2 },
  progressFill: { height: 4, borderRadius: 2 },
  backButton: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  themeToggleRow: { alignItems: 'flex-end', paddingHorizontal: Spacing.xl, paddingTop: Spacing.md },
  scrollContent: { flexGrow: 1, paddingHorizontal: Spacing.xl },
  welcomeContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingTop: Spacing.huge },
  logo: { width: 96, height: 96, borderRadius: 32, alignItems: 'center', justifyContent: 'center', borderWidth: 2, marginBottom: Spacing.xxl },
  features: { marginTop: Spacing.xxxl, gap: Spacing.lg, width: '100%' },
  featureRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.lg },
  featureIcon: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  stepContainer: { paddingTop: Spacing.xxxl },
  sportsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.md },
  sportCard: {
    width: (width - Spacing.xl * 2 - Spacing.md) / 2, borderRadius: BorderRadius.xl,
    padding: Spacing.lg, alignItems: 'center', borderWidth: 1.5, position: 'relative', minHeight: 120,
  },
  checkMark: {
    position: 'absolute', top: Spacing.sm, right: Spacing.sm, width: 24, height: 24,
    borderRadius: 12, alignItems: 'center', justifyContent: 'center',
  },
  levelsContainer: { gap: Spacing.md },
  levelCard: {
    flexDirection: 'row', alignItems: 'center', borderRadius: BorderRadius.xl,
    padding: Spacing.lg, borderWidth: 1.5, gap: Spacing.md, minHeight: 72,
  },
  levelInfo: { flex: 1 },
  appsContainer: { gap: Spacing.md },
  appCard: {
    flexDirection: 'row', alignItems: 'center', borderRadius: BorderRadius.xl,
    padding: Spacing.lg, borderWidth: 1.5, minHeight: 72,
  },
  appIcon: { width: 48, height: 48, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  appInfo: { flex: 1, marginLeft: Spacing.md },
  connectButton: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: Spacing.lg, paddingVertical: Spacing.sm, borderRadius: BorderRadius.full, borderWidth: 1,
  },
  privacyNote: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, marginTop: Spacing.xl,
    borderRadius: BorderRadius.lg, padding: Spacing.md,
  },
  locationCard: { borderRadius: BorderRadius.xxl, padding: Spacing.xxxl, alignItems: 'center', borderWidth: 1 },
  locationIcon: { width: 80, height: 80, borderRadius: 40, alignItems: 'center', justifyContent: 'center', marginBottom: Spacing.xl },
  locationButton: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.sm,
    paddingHorizontal: Spacing.xxl, paddingVertical: Spacing.md, borderRadius: BorderRadius.full, minHeight: 48,
  },
  bottomCta: { paddingHorizontal: Spacing.xl, paddingBottom: Spacing.xxxl, paddingTop: Spacing.md },
  ctaButton: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: Spacing.sm,
    paddingVertical: Spacing.lg, borderRadius: BorderRadius.full, minHeight: 52,
  },
});
