import { Link } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useDoctorAuth } from '@/auth/session';
import { Loading, Page, usePatientTheme } from '@/components/patient-ui';

export default function DoctorPortalTab() {
  const { colors, styles } = usePatientTheme();
  const { session, ready, clearSession } = useDoctorAuth();

  if (!ready) {
    return (
      <Page topSafeArea>
        <Loading />
      </Page>
    );
  }

  return (
    <Page topSafeArea>
      <Text style={styles.eyebrow}>Doctor portal</Text>
      <Text accessibilityRole="header" style={styles.title}>
        {session ? `Hello, ${session.doctor.name}` : 'For doctors'}
      </Text>
      <Text style={styles.subtitle}>
        {session
          ? 'Your Carely doctor account is signed in on this device.'
          : 'Sign in or register your medical license to join the Carely directory.'}
      </Text>

      {session ? (
        <View style={[styles.card, { marginTop: 22 }]}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <View style={styles.avatar}>
              <Ionicons name="person" size={24} color={colors.teal} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.docName}>{session.doctor.name}</Text>
              <Text style={styles.specialty}>{session.doctor.specialization}</Text>
            </View>
          </View>
          <Text style={styles.small}>{session.doctor.email}</Text>
          <Text style={styles.small}>
            Full schedule and availability management is available in the Carely web dashboard.
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Sign out of doctor account"
            style={[styles.outlineButton, { marginTop: 18 }]}
            onPress={() => void clearSession()}
          >
            <Text style={styles.outlineText}>Sign out</Text>
          </Pressable>
        </View>
      ) : (
        <View style={[styles.card, { marginTop: 22, gap: 12 }]}>
          <Text style={styles.docName}>Access your doctor profile</Text>
          <Text style={styles.small}>
            Use the same credentials as the Carely web portal, or create a new doctor account.
          </Text>
          <Link href="/doctor/login" asChild>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Doctor sign in"
              style={StyleSheet.flatten([styles.button, { marginTop: 6 }])}
            >
              <Text style={styles.buttonText}>Sign in</Text>
            </Pressable>
          </Link>
          <Link href="/doctor/register" asChild>
            <Pressable accessibilityRole="button" accessibilityLabel="Create doctor account" style={styles.outlineButton}>
              <Text style={styles.outlineText}>Create doctor account</Text>
            </Pressable>
          </Link>
        </View>
      )}
    </Page>
  );
}
