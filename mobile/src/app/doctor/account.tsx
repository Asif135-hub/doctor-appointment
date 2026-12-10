import { useMemo } from 'react';
import { Link, router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDoctorAuth } from '@/auth/session';
import { useThemeColors, type ThemeColors } from '@/constants/theme';

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    root: { flex: 1, backgroundColor: colors.bg },
    page: { flexGrow: 1, padding: 20, paddingTop: 30, backgroundColor: colors.bg, alignItems: 'center' },
    center: { flex: 1, padding: 24, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg },
    card: { width: '100%', maxWidth: 480, padding: 22, marginTop: 18, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, borderRadius: 18 },
    kicker: { color: colors.teal, fontWeight: '800', fontSize: 12, letterSpacing: 1.2 },
    title: { color: colors.ink, fontSize: 26, fontWeight: '800', marginTop: 9 },
    detail: { color: colors.ink, marginTop: 12, fontWeight: '600' },
    copy: { color: colors.muted, lineHeight: 22, marginTop: 12 },
    button: { marginTop: 22, borderRadius: 11, backgroundColor: colors.teal, padding: 14, alignItems: 'center' },
    buttonText: { color: colors.buttonText, fontWeight: '800' },
    link: { color: colors.teal, fontWeight: '700' },
  });
}

export default function DoctorAccountScreen() {
  const colors = useThemeColors();
  const s = useMemo(() => createStyles(colors), [colors]);
  const { session, ready, clearSession } = useDoctorAuth();
  if (!ready) return <View style={s.center}><Text style={s.copy}>Loading your account…</Text></View>;
  if (!session) return <SafeAreaView style={s.center} edges={['top', 'bottom']}><Text accessibilityRole="header" style={s.title}>Sign in required</Text><Link href="/doctor/login" accessibilityRole="link" accessibilityLabel="Go to doctor sign in" style={s.link}>Go to doctor sign in</Link></SafeAreaView>;
  return <SafeAreaView style={s.root} edges={['top', 'bottom']}><ScrollView contentContainerStyle={s.page}>
    <Link href="/" accessibilityRole="link" accessibilityLabel="Back to Carely home" style={s.link}>←  Back to Carely</Link>
    <View style={s.card}><Text style={s.kicker}>DOCTOR ACCOUNT</Text><Text accessibilityRole="header" style={s.title}>Hello, {session.doctor.name}</Text>
      <Text style={s.detail}>{session.doctor.specialization}</Text><Text style={s.detail}>{session.doctor.email}</Text>
      <Text style={s.copy}>You’re signed in. Appointment and availability management is available from the doctor web portal.</Text>
      <Pressable accessibilityRole="button" accessibilityLabel="Sign out of doctor account" style={s.button} onPress={async () => { await clearSession(); router.replace('/'); }}><Text style={s.buttonText}>Sign out</Text></Pressable>
    </View>
  </ScrollView></SafeAreaView>;
}
