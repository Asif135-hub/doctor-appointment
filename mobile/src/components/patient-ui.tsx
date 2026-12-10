import { useMemo } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { Link } from 'expo-router';
import { useQueryClient } from '@tanstack/react-query';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useThemeColors, type ThemeColors } from '@/constants/theme';

export function createPatientStyles(C: ThemeColors) {
  return StyleSheet.create({
    page: { flex: 1, backgroundColor: C.bg },
    scroll: { flexGrow: 1 },
    shell: { width: '100%', maxWidth: 1080, alignSelf: 'center', paddingHorizontal: 22, paddingTop: 24, paddingBottom: 50 },
    shellCompact: { paddingHorizontal: 16, paddingTop: 18, paddingBottom: 32 },
    nav: { minHeight: 58, borderBottomWidth: 1, borderColor: C.line, backgroundColor: C.surface, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 24, paddingVertical: 8, flexWrap: 'wrap', rowGap: 8 },
    navCompact: { width: '100%', minWidth: 0, flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 12, paddingVertical: 8, justifyContent: 'space-between', alignItems: 'center', gap: 8 },
    brand: { fontSize: 19, fontWeight: '800', color: C.ink, flexShrink: 1 },
    brandCompact: { fontSize: 16 },
    brandRow: { width: 'auto', minWidth: 0, flexShrink: 1, alignItems: 'flex-start' },
    brandPressable: { alignSelf: 'flex-start', maxWidth: '100%', paddingVertical: 4 },
    brandPressableCompact: { alignSelf: 'flex-start', maxWidth: '100%', flexShrink: 1, paddingVertical: 5 },
    navlinks: { flexDirection: 'row', flexWrap: 'wrap', gap: 20, alignItems: 'center' },
    navlinksCompact: { width: 'auto', minWidth: 0, flexDirection: 'row', flexWrap: 'wrap', flexShrink: 1, justifyContent: 'flex-end', alignItems: 'center', gap: 10 },
    navlink: { color: C.muted, fontSize: 14, fontWeight: '600' },
    navlinkCompact: { fontSize: 12, paddingVertical: 6, paddingHorizontal: 2, flexShrink: 1 },
    eyebrow: { color: C.teal, fontWeight: '800', fontSize: 12, letterSpacing: 1.4, textTransform: 'uppercase' },
    title: { color: C.ink, fontSize: 38, fontWeight: '800', letterSpacing: -1, lineHeight: 44, marginTop: 9, flexShrink: 1 },
    titleCompact: { fontSize: 30, lineHeight: 35 },
    subtitle: { color: C.muted, fontSize: 16, lineHeight: 24, marginTop: 10 },
    hero: { backgroundColor: C.heroBg, borderRadius: 24, padding: 30, flexDirection: 'row', gap: 18, alignItems: 'center', marginBottom: 30, overflow: 'hidden' },
    heroCompact: { padding: 20, flexDirection: 'column', alignItems: 'stretch', gap: 12, marginBottom: 24 },
    heroText: { flex: 1, minWidth: 0 },
    heroArt: { width: 150, height: 150, borderRadius: 75, backgroundColor: C.heroArtBg, alignItems: 'center', justifyContent: 'center' },
    heroArtCompact: { width: 68, height: 68, borderRadius: 34, alignSelf: 'flex-end' },
    heroSymbol: { fontSize: 68, color: C.teal },
    heroSymbolCompact: { fontSize: 38 },
    row: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
    sectionTitle: { fontSize: 22, color: C.ink, fontWeight: '800', flexShrink: 1 },
    sectionTitleCompact: { fontSize: 20 },
    grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 14, marginTop: 16 },
    card: { backgroundColor: C.surface, borderRadius: 18, borderWidth: 1, borderColor: C.line, padding: 19, width: '100%' },
    doctorCard: { width: '48%', minWidth: 280, flexGrow: 1 },
    doctorCardCompact: { width: '100%', minWidth: 0, flexGrow: 0 },
    avatar: { height: 52, width: 52, borderRadius: 18, backgroundColor: C.pale, alignItems: 'center', justifyContent: 'center', marginBottom: 13 },
    avatarText: { color: C.teal, fontSize: 18, fontWeight: '800' },
    docName: { fontSize: 19, fontWeight: '800', color: C.ink, flexShrink: 1 },
    specialty: { color: C.teal, fontWeight: '700', marginTop: 4 },
    small: { color: C.muted, fontSize: 14, lineHeight: 21, marginTop: 10 },
    button: { backgroundColor: C.teal, borderRadius: 12, paddingHorizontal: 17, paddingVertical: 13, alignItems: 'center', justifyContent: 'center' },
    buttonText: { color: C.buttonText, fontWeight: '800', fontSize: 14 },
    outlineButton: { borderWidth: 1, borderColor: C.line, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 11, alignItems: 'center', justifyContent: 'center', backgroundColor: C.surface },
    outlineText: { color: C.ink, fontWeight: '700' },
    field: { backgroundColor: C.surface, borderRadius: 12, borderColor: C.line, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 13, color: C.ink, fontSize: 15, marginTop: 8 },
    label: { color: C.ink, fontWeight: '700', marginTop: 15 },
    slots: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    slot: { borderWidth: 1, borderColor: C.line, borderRadius: 10, padding: 11, backgroundColor: C.surface },
    slotSelected: { backgroundColor: C.pale, borderColor: C.teal },
    slotText: { color: C.ink, fontWeight: '700' },
    notice: { backgroundColor: C.surface, borderColor: C.line, borderWidth: 1, padding: 17, borderRadius: 14, marginTop: 18 },
    error: { color: C.danger, marginTop: 12, lineHeight: 20 },
    success: { color: C.teal, marginTop: 12, lineHeight: 20 },
  });
}

export function usePatientTheme() {
  const colors = useThemeColors();
  const styles = useMemo(() => createPatientStyles(colors), [colors]);
  return { colors, styles };
}

function Nav() {
  const compact = useWindowDimensions().width < 600;
  const { colors, styles } = usePatientTheme();
  return <View style={compact ? [styles.nav, styles.navCompact] : styles.nav}>
    {compact
      ? <View style={styles.brandRow}><Link href="/" asChild><Pressable accessibilityRole="link" accessibilityLabel="Carely home" style={styles.brandPressableCompact}><Text style={[styles.brand, styles.brandCompact]}>✚ Carely</Text></Pressable></Link></View>
      : <Link href="/" asChild><Pressable accessibilityRole="link" accessibilityLabel="Carely home" style={styles.brandPressable}><Text style={styles.brand}>✚ Carely</Text></Pressable></Link>}
    <View style={compact ? [styles.navlinks, styles.navlinksCompact] : styles.navlinks}>
      <Link href="/appointments" asChild><Pressable accessibilityRole="link" accessibilityLabel="My appointments"><Text style={compact ? [styles.navlink, styles.navlinkCompact] : styles.navlink}>My appointments</Text></Pressable></Link>
      <Link href="/" asChild><Pressable accessibilityRole="link" accessibilityLabel="Find a doctor"><Text style={compact ? [styles.navlink, styles.navlinkCompact, { color: colors.teal }] : [styles.navlink, { color: colors.teal }]}>Find a doctor</Text></Pressable></Link>
    </View>
  </View>;
}

export function Page({ children }: { children: React.ReactNode }) {
  const compact = useWindowDimensions().width < 600;
  const insets = useSafeAreaInsets();
  const { styles } = usePatientTheme();
  return <SafeAreaView style={styles.page} edges={['bottom']}>
    <View style={{ paddingTop: insets.top + (compact ? 8 : 0) }}><Nav /></View>
    <ScrollView contentContainerStyle={styles.scroll}><View style={compact ? [styles.shell, styles.shellCompact] : styles.shell}>{children}</View></ScrollView>
  </SafeAreaView>;
}

export function Loading() {
  const { colors, styles } = usePatientTheme();
  return <View accessibilityRole="progressbar" accessibilityLabel="Loading secure clinic data" style={[styles.notice, { flexDirection: 'row', alignItems: 'center', gap: 12 }]}><ActivityIndicator color={colors.teal} /><Text style={styles.small}>Loading secure clinic data…</Text></View>;
}

export function Problem({ message }: { message: string }) {
  const queryClient = useQueryClient();
  const { styles } = usePatientTheme();
  return <View style={styles.notice} accessibilityRole="alert"><Text style={styles.docName}>We couldn’t load this</Text><Text style={styles.small}>{message}</Text><Pressable accessibilityRole="button" accessibilityLabel="Try loading again" style={[styles.outlineButton, { alignSelf: 'flex-start', marginTop: 14 }]} onPress={() => queryClient.invalidateQueries()}><Text style={styles.outlineText}>Try again</Text></Pressable></View>;
}
