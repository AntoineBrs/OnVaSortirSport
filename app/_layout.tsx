import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ThemeProvider, useTheme } from '../src/contexts/ThemeContext';
import { AccessibilityProvider } from '../src/contexts/AccessibilityContext';
import { LanguageProvider } from '../src/contexts/LanguageContext';
import { AppProvider } from '../src/contexts/AppContext';
import ToastOverlay from '../src/components/Toast';

function RootStack() {
  const { colors, isDark } = useTheme();
  return (
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.background },
          animation: 'slide_from_right',
        }}
      >
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="onboarding/index" options={{ animation: 'fade' }} />
        <Stack.Screen name="session/[id]" options={{ presentation: 'modal' }} />
        <Stack.Screen name="user/[id]" options={{ presentation: 'modal' }} />
        <Stack.Screen name="edit-availability" options={{ presentation: 'modal' }} />
      </Stack>
      <ToastOverlay />
    </>
  );
}

export default function RootLayout() {
  return (
    <LanguageProvider>
      <AccessibilityProvider>
        <ThemeProvider>
          <AppProvider>
            <RootStack />
          </AppProvider>
        </ThemeProvider>
      </AccessibilityProvider>
    </LanguageProvider>
  );
}
