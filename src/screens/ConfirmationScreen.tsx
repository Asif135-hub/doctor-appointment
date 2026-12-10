import { Link, useLocalSearchParams } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Page, usePatientTheme } from '@/components/patient-ui';

export default function ConfirmationScreen() {
  const params = useLocalSearchParams<{ doctorName: string; date: string; time: string }>();
  const { colors, styles } = usePatientTheme();
  return (
    <Page topSafeArea>
      <Text style={styles.eyebrow}>Booking confirmed</Text>
      <Text accessibilityRole="header" style={styles.title}>You’re all set.</Text>
      <View style={styles.notice}>
        <Ionicons name="checkmark-circle" size={36} color={colors.teal} />
        <Text style={[styles.docName, { marginTop: 10 }]}>{params.doctorName}</Text>
        <Text style={styles.small}>{params.date} · {params.time}</Text>
      </View>
      <Text style={styles.subtitle}>
        Your appointment and secure cancellation token have been saved to this device.
      </Text>
      <Link href="/appointments" asChild>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="View my appointments"
          style={StyleSheet.flatten([styles.button, { marginTop: 22 }])}
        >
          <Ionicons name="calendar-outline" size={17} color={colors.buttonText} />
          <Text style={styles.buttonText}>View my appointments</Text>
        </Pressable>
      </Link>
    </Page>
  );
}
