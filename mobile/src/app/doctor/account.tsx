import { Link, router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDoctorAuth } from '@/auth/session';

export default function DoctorAccountScreen() {
  const { session, ready, clearSession } = useDoctorAuth();
  if (!ready) return <View style={s.center}><Text style={s.copy}>Loading your account…</Text></View>;
  if (!session) return <SafeAreaView style={s.center} edges={['top', 'bottom']}><Text accessibilityRole="header" style={s.title}>Sign in required</Text><Link href="/doctor/login" accessibilityRole="link" accessibilityLabel="Go to doctor sign in" style={s.link}>Go to doctor sign in</Link></SafeAreaView>;
  return <SafeAreaView style={{ flex: 1, backgroundColor: '#f6f8f7' }} edges={['top', 'bottom']}><ScrollView contentContainerStyle={s.page}>
    <Link href="/" accessibilityRole="link" accessibilityLabel="Back to Carely home" style={s.link}>←  Back to Carely</Link>
    <View style={s.card}><Text style={s.kicker}>DOCTOR ACCOUNT</Text><Text accessibilityRole="header" style={s.title}>Hello, {session.doctor.name}</Text>
      <Text style={s.detail}>{session.doctor.specialization}</Text><Text style={s.detail}>{session.doctor.email}</Text>
      <Text style={s.copy}>You’re signed in. Appointment and availability management is available from the doctor web portal.</Text>
      <Pressable accessibilityRole="button" accessibilityLabel="Sign out of doctor account" style={s.button} onPress={async () => { await clearSession(); router.replace('/'); }}><Text style={s.buttonText}>Sign out</Text></Pressable>
    </View>
  </ScrollView></SafeAreaView>;
}

const s = StyleSheet.create({
  page: { flexGrow: 1, padding: 20, paddingTop: 30, backgroundColor: '#f6f8f7', alignItems: 'center' },
  center: { flex: 1, padding: 24, alignItems: 'center', justifyContent: 'center', backgroundColor: '#f6f8f7' },
  card: { width: '100%', maxWidth: 480, padding: 22, marginTop: 18, backgroundColor: '#fff', borderWidth: 1, borderColor: '#e2eae7', borderRadius: 18 },
  kicker: { color: '#0b766e', fontWeight: '800', fontSize: 12, letterSpacing: 1.2 }, title: { color: '#152d2b', fontSize: 26, fontWeight: '800', marginTop: 9 },
  detail: { color: '#152d2b', marginTop: 12, fontWeight: '600' }, copy: { color: '#647673', lineHeight: 22, marginTop: 12 },
  button: { marginTop: 22, borderRadius: 11, backgroundColor: '#0b766e', padding: 14, alignItems: 'center' }, buttonText: { color: '#fff', fontWeight: '800' }, link: { color: '#0b766e', fontWeight: '700' },
});
