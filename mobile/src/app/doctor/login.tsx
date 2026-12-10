import { useMemo, useState } from 'react';
import { Link, router, useLocalSearchParams } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useThemeColors, type ThemeColors } from '@/constants/theme';
import { useDoctorLogin } from '@/hooks/doctor-auth';

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    root: { flex: 1, backgroundColor: colors.bg },
    page: { flexGrow: 1, padding: 20, paddingTop: 30, backgroundColor: colors.bg, alignItems: 'center' },
    back: { width: '100%', maxWidth: 480, color: colors.teal, fontWeight: '700', marginBottom: 16 },
    card: { width: '100%', maxWidth: 480, padding: 22, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, borderRadius: 18 },
    kicker: { color: colors.teal, fontWeight: '800', fontSize: 12, letterSpacing: 1.2 },
    title: { color: colors.ink, fontSize: 30, fontWeight: '800', marginTop: 9 },
    copy: { color: colors.muted, lineHeight: 22, marginTop: 8 },
    label: { color: colors.ink, fontWeight: '700', marginTop: 18 },
    input: { borderWidth: 1, borderColor: colors.line, borderRadius: 11, backgroundColor: colors.surface, paddingHorizontal: 13, paddingVertical: 13, marginTop: 7, color: colors.ink },
    button: { marginTop: 22, borderRadius: 11, backgroundColor: colors.teal, padding: 14, alignItems: 'center' },
    buttonText: { color: colors.buttonText, fontWeight: '800' },
    link: { color: colors.teal, fontWeight: '700', marginTop: 8 },
    footer: { marginTop: 20, alignItems: 'center' },
    error: { color: colors.danger, marginTop: 15 },
    success: { color: colors.teal, marginTop: 15 },
  });
}

export default function DoctorLoginScreen() {
  const { registered } = useLocalSearchParams<{ registered?: string }>();
  const colors = useThemeColors();
  const s = useMemo(() => createStyles(colors), [colors]);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const login = useDoctorLogin();

  const submit = async () => {
    try {
      await login.mutateAsync({ email, password });
      router.replace('/doctor/account');
    } catch { /* The mutation error is shown below. */ }
  };

  return <SafeAreaView style={s.root} edges={['top', 'bottom']}><ScrollView contentContainerStyle={s.page} keyboardShouldPersistTaps="handled">
    <Link href="/" accessibilityRole="link" accessibilityLabel="Back to Carely home" style={s.back}>←  Carely home</Link>
    <View style={s.card}>
      <Text style={s.kicker}>DOCTOR PORTAL</Text>
      <Text accessibilityRole="header" style={s.title}>Welcome back</Text>
      <Text style={s.copy}>Sign in to your doctor account.</Text>
      {registered === '1' && <Text style={s.success}>Account created. Sign in to continue.</Text>}
      {login.error && <Text accessibilityRole="alert" style={s.error}>{login.error.message}</Text>}
      <Text style={s.label}>Email</Text>
      <TextInput accessibilityLabel="Doctor email address" placeholderTextColor={colors.muted} value={email} onChangeText={setEmail} style={s.input} placeholder="doctor@example.com" keyboardType="email-address" autoCapitalize="none" autoComplete="email" />
      <Text style={s.label}>Password</Text>
      <TextInput accessibilityLabel="Doctor password" placeholderTextColor={colors.muted} value={password} onChangeText={setPassword} style={s.input} placeholder="At least 8 characters" secureTextEntry autoComplete="current-password" />
      <Pressable accessibilityRole="button" accessibilityLabel="Sign in to doctor account" onPress={submit} disabled={login.isPending} style={[s.button, login.isPending && { opacity: 0.65 }]}><Text style={s.buttonText}>{login.isPending ? 'Signing in…' : 'Sign in'}</Text></Pressable>
      <View style={s.footer}><Text style={s.copy}>New to Carely?</Text><Link href="/doctor/register" accessibilityRole="link" accessibilityLabel="Create a doctor account" style={s.link}>Create a doctor account</Link></View>
    </View>
  </ScrollView></SafeAreaView>;
}
