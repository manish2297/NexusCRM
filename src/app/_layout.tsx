import React, { useEffect, useState } from 'react';
import { DarkTheme, DefaultTheme, ThemeProvider, Stack, useRouter, useSegments } from 'expo-router';
import { useColorScheme, View, Text, TouchableOpacity, StyleSheet, Platform } from 'react-native';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import { CRMProvider, useCRM } from '@/context/CRMContext';
import { AuthProvider, useAuth } from '@/context/AuthContext';

function RootLayoutNav() {
  const { isAuthenticated, isLoading, isBiometricSupported, biometricName, loginWithBiometrics } = useAuth();
  const { settings, isLoaded } = useCRM();
  const segments = useSegments();
  const router = useRouter();
  const [isUnlocked, setIsUnlocked] = useState(false);

  useEffect(() => {
    if (isLoading) return;

    const inAuthGroup = segments[0] === 'login';

    if (!isAuthenticated && !inAuthGroup) {
      router.replace('/login');
    } else if (isAuthenticated && inAuthGroup) {
      router.replace('/(tabs)');
    }
  }, [isAuthenticated, segments, isLoading, router]);

  const needsBiometricLock =
    Platform.OS !== 'web' &&
    isAuthenticated &&
    isLoaded &&
    settings.biometricsEnabled &&
    isBiometricSupported &&
    !isUnlocked;

  useEffect(() => {
    if (needsBiometricLock) {
      loginWithBiometrics().then(ok => {
        if (ok) setIsUnlocked(true);
      });
    }
  }, [needsBiometricLock, loginWithBiometrics]);

  return (
    <>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="login" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="lead/add" options={{ presentation: 'modal' }} />
        <Stack.Screen name="lead/[id]" />
        <Stack.Screen name="lead/edit/[id]" />
      </Stack>

      {needsBiometricLock && (
        <View style={styles.lockOverlay}>
          <Text style={styles.lockIcon}>🔒</Text>
          <Text style={styles.lockTitle}>NexusCRM Locked</Text>
          <Text style={styles.lockSub}>Authenticate with {biometricName} to continue</Text>
          <TouchableOpacity
            style={styles.unlockBtn}
            onPress={async () => {
              const ok = await loginWithBiometrics();
              if (ok) setIsUnlocked(true);
            }}
          >
            <Text style={styles.unlockBtnText}>Unlock with {biometricName}</Text>
          </TouchableOpacity>
        </View>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  lockOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: '#0A0F1E',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    zIndex: 999,
  },
  lockIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  lockTitle: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 8,
  },
  lockSub: {
    color: '#94A3B8',
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 24,
  },
  unlockBtn: {
    backgroundColor: '#00F2FE',
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 12,
  },
  unlockBtnText: {
    color: '#0A0F1E',
    fontSize: 15,
    fontWeight: '700',
  },
});

export default function RootLayout() {
  const colorScheme = useColorScheme();
  return (
    <AuthProvider>
      <CRMProvider>
        <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
          <AnimatedSplashOverlay />
          <RootLayoutNav />
        </ThemeProvider>
      </CRMProvider>
    </AuthProvider>
  );
}
