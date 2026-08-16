import { useEffect } from 'react';
import { Stack, DefaultTheme, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { AuthProvider } from '@/context/AuthContext';
import { IncidentProvider } from '@/context/IncidentContext';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  useEffect(() => {
    SplashScreen.hideAsync().catch(() => {});
  }, []);

  return (
    <ThemeProvider value={DefaultTheme}>
      <AuthProvider>
        <IncidentProvider>
          <Stack screenOptions={{ headerShown: false }} />
        </IncidentProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}



