import { useMemo, useState } from 'react';
import { Link, router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { fonts, radius, useThemeColors, type ThemeColors } from '@/constants/theme';
import { useDoctorRegistration, validateDoctorRegistration } from '@/hooks/doctor-auth';

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    root: { flex: 1, backgroundColor: colors.bg },
    page: { flexGrow: 1, padding: 20, paddingTop: 24, paddingBottom: 40, backgroundColor: colors.bg, alignItems: 'center' },
    card: { width: '100%', maxWidth: 480, padding: 22, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, borderRadius: radius.lg },
    kicker: { fontFamily: fonts.extraBold, color: colors.teal, fontSize: 12, letterSpacing: 1.2 },
    title: { fontFamily: fonts.extraBold, color: colors.ink, fontSize: 26, marginTop: 8 },
    copy: { fontFamily: fonts.regular, color: colors.muted, lineHeight: 22, marginTop: 8 },
    label: { fontFamily: fonts.semiBold, color: colors.ink, marginTop: 15 },
    input: { fontFamily: fonts.regular, borderWidth: 1, borderColor: colors.line, borderRadius: radius.md, backgroundColor: colors.surface, paddingHorizontal: 13, paddingVertical: 13, marginTop: 7, color: colors.ink },
    button: { marginTop: 22, borderRadius: radius.md, backgroundColor: colors.teal, padding: 14, alignItems: 'center' },
    buttonText: { fontFamily: fonts.bold, color: colors.buttonText, fontSize: 15 },
    link: { fontFamily: fonts.bold, color: colors.teal, marginTop: 8 },
    footer: { marginTop: 20, alignItems: 'center' },
    error: { fontFamily: fonts.medium, color: colors.danger, marginTop: 15 },
  });
}

export default function DoctorRegisterScreen() {
  const colors = useThemeColors();
  const s = useMemo(() => createStyles(colors), [colors]);
  const [form, setForm] = useState({ name: '', email: '', phone: '', licenseNumber: '', specialization: '', password: '', confirmPassword: '' });
  const [formError, setFormError] = useState('');
  const registration = useDoctorRegistration();
  const update = (key: keyof typeof form, value: string) => setForm((current) => ({ ...current, [key]: value }));
  const submit = async () => {
    setFormError('');
    const validation = validateDoctorRegistration(form);
    if (validation) { setFormError(validation); return; }
    try {
      await registration.mutateAsync(form);
      router.replace('/doctor/login?registered=1');
    } catch { /* The mutation error is shown below. */ }
  };
  const field = (label: string, key: keyof typeof form, options: { secure?: boolean; email?: boolean; phone?: boolean } = {}) => (
    <View key={key}>
      <Text style={s.label}>{label}</Text>
      <TextInput
        accessibilityLabel={label.replace(/\s*\*$/, '')}
        placeholderTextColor={colors.muted}
        value={form[key]}
        onChangeText={(value) => update(key, value)}
        style={s.input}
        autoCapitalize={options.email ? 'none' : 'words'}
        autoComplete={options.email ? 'email' : options.phone ? 'tel' : 'off'}
        keyboardType={options.email ? 'email-address' : options.phone ? 'phone-pad' : 'default'}
        secureTextEntry={options.secure}
      />
    </View>
  );

  return (
    <SafeAreaView style={s.root} edges={['bottom']}>
      <ScrollView contentContainerStyle={s.page} keyboardShouldPersistTaps="handled">
        <View style={s.card}>
          <Text style={s.kicker}>DOCTOR PORTAL</Text>
          <Text accessibilityRole="header" style={s.title}>Create your account</Text>
          <Text style={s.copy}>Register with your professional details to join the Carely directory.</Text>
          {!!formError && <Text accessibilityRole="alert" style={s.error}>{formError}</Text>}
          {registration.error && <Text accessibilityRole="alert" style={s.error}>{registration.error.message}</Text>}
          {field('Full name *', 'name')}
          {field('Email *', 'email', { email: true })}
          {field('Phone', 'phone', { phone: true })}
          {field('Medical license number *', 'licenseNumber')}
          {field('Specialization *', 'specialization')}
          {field('Password (at least 8 characters) *', 'password', { secure: true })}
          {field('Confirm password *', 'confirmPassword', { secure: true })}
          <Pressable accessibilityRole="button" accessibilityLabel="Create doctor account" onPress={submit} disabled={registration.isPending} style={[s.button, registration.isPending && { opacity: 0.65 }]}>
            <Text style={s.buttonText}>{registration.isPending ? 'Creating account…' : 'Create account'}</Text>
          </Pressable>
          <View style={s.footer}>
            <Text style={s.copy}>Already registered?</Text>
            <Link href="/doctor/login" accessibilityRole="link" accessibilityLabel="Sign in to doctor account" style={s.link}>Sign in</Link>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
