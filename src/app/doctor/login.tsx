import { useMemo, useState } from 'react';
import { Link, router, useLocalSearchParams } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { fonts, radius, useThemeColors, type ThemeColors } from '@/constants/theme';
import { useDoctorLogin } from '@/hooks/doctor-auth';

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    root: { flex: 1, backgroundColor: colors.bg },
    page: { flexGrow: 1, padding: 20, paddingTop: 24, backgroundColor: colors.bg, alignItems: 'center' },
    card: { width: '100%', maxWidth: 480, padding: 22, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, borderRadius: radius.lg },
    kicker: { fontFamily: fonts.extraBold, color: colors.teal, fontSize: 12, letterSpacing: 1.2 },
    title: { fontFamily: fonts.extraBold, color: colors.ink, fontSize: 28, marginTop: 8 },
    copy: { fontFamily: fonts.regular, color: colors.muted, lineHeight: 22, marginTop: 8 },
    label: { fontFamily: fonts.semiBold, color: colors.ink, marginTop: 18 },
    input: { fontFamily: fonts.regular, borderWidth: 1, borderColor: colors.line, borderRadius: radius.md, backgroundColor: colors.surface, paddingHorizontal: 13, paddingVertical: 13, marginTop: 7, color: colors.ink },
    button: { marginTop: 22, borderRadius: radius.md, backgroundColor: colors.teal, padding: 14, alignItems: 'center' },
    buttonText: { fontFamily: fonts.bold, color: colors.buttonText, fontSize: 15 },
    link: { fontFamily: fonts.bold, color: colors.teal, marginTop: 8 },
    footer: { marginTop: 20, alignItems: 'center' },
    error: { fontFamily: fonts.medium, color: colors.danger, marginTop: 15 },
    success: { fontFamily: fonts.medium, color: colors.teal, marginTop: 15 },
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
      router.replace('/doctor');
    } catch { /* The mutation error is shown below. */ }
  };

  return (
    <SafeAreaView style={s.root} edges={['bottom']}>
      <ScrollView contentContainerStyle={s.page} keyboardShouldPersistTaps="handled">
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
          <Pressable accessibilityRole="button" accessibilityLabel="Sign in to doctor account" onPress={submit} disabled={login.isPending} style={[s.button, login.isPending && { opacity: 0.65 }]}>
            <Text style={s.buttonText}>{login.isPending ? 'Signing in…' : 'Sign in'}</Text>
          </Pressable>
          <View style={s.footer}>
            <Text style={s.copy}>New to Carely?</Text>
            <Link href="/doctor/register" accessibilityRole="link" accessibilityLabel="Create a doctor account" style={s.link}>Create a doctor account</Link>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
