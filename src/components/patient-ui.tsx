import { useMemo } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useQueryClient } from '@tanstack/react-query';
import { SafeAreaView } from 'react-native-safe-area-context';
import { fonts, radius, spacing, useThemeColors, type ThemeColors } from '@/constants/theme';

export function createPatientStyles(C: ThemeColors) {
  return StyleSheet.create({
    page: { flex: 1, backgroundColor: C.bg },
    scroll: { flexGrow: 1 },
    shell: {
      width: '100%',
      maxWidth: 960,
      alignSelf: 'center',
      paddingHorizontal: spacing.lg,
      paddingTop: spacing.md,
      paddingBottom: 42,
    },
    shellCompact: {
      paddingHorizontal: spacing.md,
      paddingTop: spacing.sm,
      paddingBottom: 32,
    },
    brandBar: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      marginBottom: spacing.md,
    },
    brandText: {
      fontFamily: fonts.extraBold,
      fontSize: 18,
      color: C.ink,
      letterSpacing: -0.3,
    },
    eyebrow: {
      fontFamily: fonts.extraBold,
      color: C.teal,
      fontSize: 12,
      letterSpacing: 1.4,
      textTransform: 'uppercase',
    },
    title: {
      fontFamily: fonts.extraBold,
      color: C.ink,
      fontSize: 34,
      letterSpacing: -0.8,
      lineHeight: 40,
      marginTop: 8,
      flexShrink: 1,
    },
    titleCompact: { fontSize: 28, lineHeight: 34 },
    subtitle: {
      fontFamily: fonts.regular,
      color: C.muted,
      fontSize: 15,
      lineHeight: 23,
      marginTop: 8,
    },
    hero: {
      backgroundColor: C.heroBg,
      borderRadius: radius.xl,
      padding: 26,
      flexDirection: 'row',
      gap: 18,
      alignItems: 'center',
      marginBottom: 24,
      overflow: 'hidden',
    },
    heroCompact: {
      padding: 20,
      flexDirection: 'column',
      alignItems: 'stretch',
      gap: 12,
      marginBottom: 20,
    },
    heroText: { flex: 1, minWidth: 0 },
    heroArt: {
      width: 112,
      height: 112,
      borderRadius: 56,
      backgroundColor: C.heroArtBg,
      alignItems: 'center',
      justifyContent: 'center',
    },
    heroArtCompact: {
      width: 60,
      height: 60,
      borderRadius: 30,
      alignSelf: 'flex-end',
    },
    row: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'space-between',
      alignItems: 'center',
      gap: 8,
    },
    sectionTitle: {
      fontFamily: fonts.bold,
      fontSize: 20,
      color: C.ink,
      flexShrink: 1,
    },
    sectionTitleCompact: { fontSize: 19 },
    grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 14, marginTop: 14 },
    card: {
      backgroundColor: C.surface,
      borderRadius: radius.lg,
      borderWidth: 1,
      borderColor: C.line,
      padding: 18,
      width: '100%',
    },
    doctorCard: { width: '48%', minWidth: 280, flexGrow: 1 },
    doctorCardCompact: { width: '100%', minWidth: 0, flexGrow: 0 },
    avatar: {
      height: 48,
      width: 48,
      borderRadius: 16,
      backgroundColor: C.pale,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 12,
    },
    avatarText: { fontFamily: fonts.extraBold, color: C.teal, fontSize: 17 },
    docName: { fontFamily: fonts.bold, fontSize: 18, color: C.ink, flexShrink: 1 },
    specialty: { fontFamily: fonts.semiBold, color: C.teal, fontSize: 14, marginTop: 3 },
    small: { fontFamily: fonts.regular, color: C.muted, fontSize: 14, lineHeight: 21, marginTop: 8 },
    button: {
      backgroundColor: C.teal,
      borderRadius: radius.md,
      paddingHorizontal: 18,
      paddingVertical: 14,
      alignItems: 'center',
      justifyContent: 'center',
      flexDirection: 'row',
      gap: 8,
    },
    buttonText: { fontFamily: fonts.bold, color: C.buttonText, fontSize: 15 },
    outlineButton: {
      borderWidth: 1,
      borderColor: C.line,
      borderRadius: radius.md,
      paddingHorizontal: 15,
      paddingVertical: 12,
      alignItems: 'center',
      justifyContent: 'center',
      flexDirection: 'row',
      gap: 8,
      backgroundColor: C.surface,
    },
    outlineText: { fontFamily: fonts.semiBold, color: C.ink, fontSize: 14 },
    field: {
      fontFamily: fonts.regular,
      backgroundColor: C.surface,
      borderRadius: radius.md,
      borderColor: C.line,
      borderWidth: 1,
      paddingHorizontal: 14,
      paddingVertical: 13,
      color: C.ink,
      fontSize: 15,
      marginTop: 8,
    },
    label: { fontFamily: fonts.semiBold, color: C.ink, fontSize: 14, marginTop: 15 },
    slots: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    slot: {
      borderWidth: 1,
      borderColor: C.line,
      borderRadius: radius.sm,
      paddingHorizontal: 14,
      paddingVertical: 11,
      backgroundColor: C.surface,
    },
    slotSelected: { backgroundColor: C.pale, borderColor: C.teal },
    slotText: { fontFamily: fonts.bold, color: C.ink, fontSize: 14 },
    notice: {
      backgroundColor: C.surface,
      borderColor: C.line,
      borderWidth: 1,
      padding: 17,
      borderRadius: radius.md,
      marginTop: 16,
    },
    error: { fontFamily: fonts.medium, color: C.danger, marginTop: 12, lineHeight: 20, fontSize: 14 },
    success: { fontFamily: fonts.medium, color: C.teal, marginTop: 12, lineHeight: 20, fontSize: 14 },
  });
}

export function usePatientTheme() {
  const colors = useThemeColors();
  const styles = useMemo(() => createPatientStyles(colors), [colors]);
  return { colors, styles };
}

export function Page({
  children,
  topSafeArea = false,
}: {
  children: React.ReactNode;
  topSafeArea?: boolean;
}) {
  const compact = useWindowDimensions().width < 600;
  const { styles } = usePatientTheme();
  return (
    <SafeAreaView style={styles.page} edges={topSafeArea ? ['top'] : ['bottom']}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={compact ? [styles.shell, styles.shellCompact] : styles.shell}>
          {children}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

export function Loading() {
  const { colors, styles } = usePatientTheme();
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel="Loading secure clinic data"
      style={[styles.notice, { flexDirection: 'row', alignItems: 'center', gap: 12 }]}
    >
      <ActivityIndicator color={colors.teal} />
      <Text style={[styles.small, { marginTop: 0 }]}>Loading secure clinic data…</Text>
    </View>
  );
}

export function Problem({ message }: { message: string }) {
  const queryClient = useQueryClient();
  const { styles } = usePatientTheme();
  return (
    <View style={styles.notice} accessibilityRole="alert">
      <Text style={styles.docName}>We couldn’t load this</Text>
      <Text style={styles.small}>{message}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Try loading again"
        style={[styles.outlineButton, { alignSelf: 'flex-start', marginTop: 14 }]}
        onPress={() => queryClient.invalidateQueries()}
      >
        <Text style={styles.outlineText}>Try again</Text>
      </Pressable>
    </View>
  );
}
