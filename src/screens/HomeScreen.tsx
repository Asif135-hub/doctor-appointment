import { Link } from 'expo-router';
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useDoctorDirectory } from '@/hooks/patient-data';
import { fonts } from '@/constants/theme';
import { Loading, Page, Problem, usePatientTheme } from '@/components/patient-ui';

export default function HomeScreen() {
  const compact = useWindowDimensions().width < 600;
  const { colors, styles } = usePatientTheme();
  const { data, isLoading, error } = useDoctorDirectory();

  return (
    <Page topSafeArea>
      <View style={styles.brandBar}>
        <Ionicons name="medical" size={20} color={colors.teal} />
        <Text style={styles.brandText}>Carely</Text>
      </View>

      <View style={compact ? [styles.hero, styles.heroCompact] : styles.hero}>
        <View style={styles.heroText}>
          <Text style={styles.eyebrow}>Healthcare, made simpler</Text>
          <Text accessibilityRole="header" style={compact ? [styles.title, styles.titleCompact] : styles.title}>
            Find care that fits your day.
          </Text>
          <Text style={styles.subtitle}>
            Browse trusted doctors and book a time that works for you.
          </Text>
        </View>
        <View accessible={false} style={compact ? [styles.heroArt, styles.heroArtCompact] : styles.heroArt}>
          <Ionicons name="medkit" size={compact ? 28 : 48} color={colors.teal} />
        </View>
      </View>

      <View style={styles.row}>
        <Text accessibilityRole="header" style={compact ? [styles.sectionTitle, styles.sectionTitleCompact] : styles.sectionTitle}>
          Available doctors
        </Text>
        <Text style={[styles.small, { marginTop: 0 }]}>Updated live</Text>
      </View>

      {isLoading ? (
        <Loading />
      ) : error ? (
        <Problem message={error.message} />
      ) : !data?.length ? (
        <View style={styles.notice}>
          <Text style={styles.docName}>No doctors available yet</Text>
          <Text style={styles.small}>Please check back later.</Text>
        </View>
      ) : (
        <View style={styles.grid}>
          {(data ?? []).map((doctor) => (
            <Link key={doctor.id} href={{ pathname: '/doctor/[id]', params: { id: doctor.id } }} asChild>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`View profile and availability for ${doctor.name}, ${doctor.specialization}`}
                style={StyleSheet.flatten([
                  styles.card,
                  styles.doctorCard,
                  compact && styles.doctorCardCompact,
                ])}
              >
                <View style={styles.avatar}>
                  <Text style={styles.avatarText}>
                    {doctor.name
                      .replace('Dr. ', '')
                      .split(' ')
                      .map((part) => part[0])
                      .join('')
                      .slice(0, 2)}
                  </Text>
                </View>
                <Text style={styles.docName}>{doctor.name}</Text>
                <Text style={styles.specialty}>{doctor.specialization}</Text>
                <Text numberOfLines={3} style={styles.small}>
                  {doctor.description || 'Personal, attentive care for every patient.'}
                </Text>
                <View style={[styles.row, { marginTop: 14 }]}>
                  <Text style={[styles.small, { marginTop: 0, color: colors.teal, fontFamily: fonts.semiBold }]}>
                    {doctor.availableSlots ?? 0} open slots
                  </Text>
                  <Ionicons name="chevron-forward" size={18} color={colors.teal} />
                </View>
              </Pressable>
            </Link>
          ))}
        </View>
      )}
    </Page>
  );
}
