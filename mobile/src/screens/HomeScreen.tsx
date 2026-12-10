import { Link } from 'expo-router';
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useDoctorAuth } from '@/auth/session';
import { useDoctorDirectory } from '@/hooks/patient-data';
import { Loading, Page, Problem, usePatientTheme } from '@/components/patient-ui';

export default function HomeScreen() {
  const compact = useWindowDimensions().width < 600;
  const { colors, styles } = usePatientTheme();
  const { session } = useDoctorAuth();
  const { data, isLoading, error } = useDoctorDirectory();

  return <Page>
    <View style={compact ? [styles.hero, styles.heroCompact] : styles.hero}>
      <View style={styles.heroText}>
        <Text style={styles.eyebrow}>Healthcare, made simpler</Text>
        <Text accessibilityRole="header" style={compact ? [styles.title, styles.titleCompact] : styles.title}>Find care that fits your day.</Text>
        <Text style={styles.subtitle}>Browse trusted doctors and book a time that works for you.</Text>
        <View style={{ flexDirection: 'row', gap: 10, marginTop: 20, flexWrap: 'wrap' }}>
          <Link href="/appointments" asChild><Pressable accessibilityRole="button" accessibilityLabel="Open my saved appointments" style={styles.button}><Text style={styles.buttonText}>My appointments</Text></Pressable></Link>
        </View>
      </View>
      <View accessible={false} style={compact ? [styles.heroArt, styles.heroArtCompact] : styles.heroArt}><Text style={compact ? [styles.heroSymbol, styles.heroSymbolCompact] : styles.heroSymbol}>✚</Text></View>
    </View>

    <View style={[styles.card, { marginBottom: 24 }]}>
      <Text style={styles.docName}>{session ? `Doctor account · ${session.doctor.name}` : 'Are you a doctor?'}</Text>
      <Text style={styles.small}>{session ? 'You are signed in to your doctor account.' : 'Sign in or create an account to join the Carely directory.'}</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: 14 }}>
        {session
          ? <Link href="/doctor/account" accessibilityRole="link" accessibilityLabel="Open doctor account" style={{ color: colors.teal, fontWeight: '800', paddingVertical: 8 }}>Open doctor account</Link>
          : <><Link href="/doctor/login" accessibilityRole="link" accessibilityLabel="Doctor sign in" style={{ color: colors.teal, fontWeight: '800', paddingVertical: 8 }}>Doctor sign in</Link><Link href="/doctor/register" accessibilityRole="link" accessibilityLabel="Create doctor account" style={{ color: colors.teal, fontWeight: '800', paddingVertical: 8 }}>Create account</Link></>}
      </View>
    </View>

    <View style={styles.row}><Text accessibilityRole="header" style={compact ? [styles.sectionTitle, styles.sectionTitleCompact] : styles.sectionTitle}>Available doctors</Text><Text style={styles.small}>Updated live</Text></View>
    {isLoading ? <Loading /> : error ? <Problem message={error.message} /> : !data?.length ? <View style={styles.notice}><Text style={styles.docName}>No doctors available yet</Text><Text style={styles.small}>Please check back later.</Text></View> : <View style={styles.grid}>
      {(data ?? []).map((doctor) => <Link key={doctor.id} href={{ pathname: '/doctor/[id]', params: { id: doctor.id } }} asChild>
        <Pressable accessibilityRole="button" accessibilityLabel={`View profile and availability for ${doctor.name}, ${doctor.specialization}`} style={StyleSheet.flatten([styles.card, styles.doctorCard, compact && styles.doctorCardCompact])}>
          <View style={styles.avatar}><Text style={styles.avatarText}>{doctor.name.replace('Dr. ', '').split(' ').map((part) => part[0]).join('').slice(0, 2)}</Text></View>
          <Text style={styles.docName}>{doctor.name}</Text><Text style={styles.specialty}>{doctor.specialization}</Text>
          <Text numberOfLines={3} style={styles.small}>{doctor.description || 'Personal, attentive care for every patient.'}</Text>
          <Text style={[styles.small, { color: colors.teal, fontWeight: '700' }]}>{doctor.availableSlots ?? 0} upcoming appointments</Text>
          <Text style={[styles.small, { color: colors.teal, fontWeight: '800' }]}>View profile & availability →</Text>
        </Pressable>
      </Link>)}
    </View>}
  </Page>;
}
