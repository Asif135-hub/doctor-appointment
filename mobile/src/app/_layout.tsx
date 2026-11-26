import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SQLiteProvider } from 'expo-sqlite';
import { QueryClientProvider } from '@tanstack/react-query';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { DoctorAuthProvider } from '@/auth/session';
import { queryClient } from '@/data/api';
import { initializeLocalDatabase } from '@/data/local-db';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <SQLiteProvider databaseName="doctor-appointments.db" onInit={initializeLocalDatabase}>
        <QueryClientProvider client={queryClient}>
          <DoctorAuthProvider>
            <StatusBar style="dark" />
            <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: '#f6f8f7' } }} />
          </DoctorAuthProvider>
        </QueryClientProvider>
      </SQLiteProvider>
    </SafeAreaProvider>
  );
}
