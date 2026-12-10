import { useEffect } from 'react';
import { useColorScheme } from 'react-native';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { SQLiteProvider } from 'expo-sqlite';
import { QueryClientProvider } from '@tanstack/react-query';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { DoctorAuthProvider } from '@/auth/session';
import { fonts, useThemeColors } from '@/constants/theme';
import { queryClient } from '@/data/api';
import { initializeLocalDatabase } from '@/data/local-db';

void SplashScreen.preventAutoHideAsync();

function AppStack() {
  const scheme = useColorScheme();
  const colors = useThemeColors();

  return (
    <>
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          contentStyle: { backgroundColor: colors.bg },
          headerStyle: { backgroundColor: colors.surface },
          headerTintColor: colors.teal,
          headerTitleStyle: {
            color: colors.ink,
            fontFamily: fonts.bold,
            fontSize: 17,
          },
          headerShadowVisible: false,
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="doctor/[id]" options={{ title: 'Doctor Profile', headerBackTitle: 'Back' }} />
        <Stack.Screen name="book" options={{ title: 'Book Appointment', headerBackTitle: 'Back' }} />
        <Stack.Screen name="confirmation" options={{ headerShown: false }} />
        <Stack.Screen name="doctor/login" options={{ title: 'Doctor Sign In', headerBackTitle: 'Back' }} />
        <Stack.Screen name="doctor/register" options={{ title: 'Create Account', headerBackTitle: 'Back' }} />
        <Stack.Screen name="doctor/account" options={{ title: 'Doctor Account', headerBackTitle: 'Back' }} />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    [fonts.regular]: require('../../assets/fonts/PlusJakartaSans-Regular.ttf'),
    [fonts.medium]: require('../../assets/fonts/PlusJakartaSans-Medium.ttf'),
    [fonts.semiBold]: require('../../assets/fonts/PlusJakartaSans-SemiBold.ttf'),
    [fonts.bold]: require('../../assets/fonts/PlusJakartaSans-Bold.ttf'),
    [fonts.extraBold]: require('../../assets/fonts/PlusJakartaSans-ExtraBold.ttf'),
  });

  useEffect(() => {
    if (fontsLoaded || fontError) {
      void SplashScreen.hideAsync();
    }
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) {
    return null;
  }

  return (
    <SafeAreaProvider>
      <SQLiteProvider databaseName="doctor-appointments.db" onInit={initializeLocalDatabase}>
        <QueryClientProvider client={queryClient}>
          <DoctorAuthProvider>
            <AppStack />
          </DoctorAuthProvider>
        </QueryClientProvider>
      </SQLiteProvider>
    </SafeAreaProvider>
  );
}
