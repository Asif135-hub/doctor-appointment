import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SQLiteProvider } from 'expo-sqlite';
import { QueryClientProvider } from '@tanstack/react-query';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useColorScheme } from 'react-native';
import { DoctorAuthProvider } from '@/auth/session';
import { useThemeColors } from '@/constants/theme';
import { queryClient } from '@/data/api';
import { initializeLocalDatabase } from '@/data/local-db';

function AppStack() {
  const scheme = useColorScheme();
  const colors = useThemeColors();
  return (
    <>
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }} />
    </>
  );
}

export default function RootLayout() {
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
