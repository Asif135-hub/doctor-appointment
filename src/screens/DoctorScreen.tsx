import { useState } from 'react';
import { Link, useLocalSearchParams } from 'expo-router';
import { Pressable, StyleSheet, Text, TextInput, View, useWindowDimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useDoctorAvailability, useDoctorProfile, shareDoctorProfile } from '@/hooks/patient-data';
import { Loading, Page, Problem, usePatientTheme } from '@/components/patient-ui';
import type { Slot } from '@/data/api';

export default function DoctorScreen() {
  const { id = '' } = useLocalSearchParams<{ id: string }>();
  const compact = useWindowDimensions().width < 600;
  const { colors, styles } = usePatientTheme();
  const [date, setDate] = useState(() => new Date(Date.now() + 86400000).toISOString().slice(0, 10));
  const [selected, setSelected] = useState<Slot | null>(null);
  const doctorQuery = useDoctorProfile(id);
  const slotsQuery = useDoctorAvailability(id, date);

  if (doctorQuery.isLoading) return <Page><Loading /></Page>;
  if (doctorQuery.error || !doctorQuery.data) return <Page><Problem message={doctorQuery.error?.message || 'Doctor not found.'} /></Page>;
  const doctor = doctorQuery.data;

  return (
    <Page>
      <Text style={styles.eyebrow}>Doctor profile</Text>
      <Text accessibilityRole="header" style={compact ? [styles.title, styles.titleCompact] : styles.title}>{doctor.name}</Text>
      <Text style={styles.specialty}>{doctor.specialization}</Text>
      <View style={[styles.card, { marginTop: 18 }]}>
        <Text style={[styles.small, { marginTop: 0 }]}>
          {doctor.description || 'Experienced healthcare professional providing thoughtful, patient-first care.'}
        </Text>
        <View style={{ flexDirection: 'row', gap: 10, marginTop: 16 }}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Share profile of ${doctor.name}`}
            style={styles.outlineButton}
            onPress={() => void shareDoctorProfile(doctor)}
          >
            <Ionicons name="share-outline" size={16} color={colors.ink} />
            <Text style={styles.outlineText}>Share profile</Text>
          </Pressable>
        </View>
      </View>

      <Text accessibilityRole="header" style={[styles.sectionTitle, { marginTop: 26 }]}>Choose a day</Text>
      <Text style={styles.label}>Date (YYYY-MM-DD)</Text>
      <TextInput
        accessibilityLabel="Appointment date in YYYY-MM-DD format"
        placeholderTextColor={colors.muted}
        value={date}
        onChangeText={(value) => { setDate(value); setSelected(null); }}
        style={styles.field}
        placeholder="2026-11-05"
      />

      <Text accessibilityRole="header" style={[styles.sectionTitle, { marginTop: 24 }]}>Available times</Text>
      {slotsQuery.isLoading ? (
        <Loading />
      ) : slotsQuery.error ? (
        <Problem message={slotsQuery.error.message} />
      ) : (slotsQuery.data?.length ?? 0) === 0 ? (
        <View style={styles.notice}>
          <Text style={[styles.small, { marginTop: 0 }]}>No open times on this date. Try another day.</Text>
        </View>
      ) : (
        <View style={[styles.slots, { marginTop: 12 }]}>
          {slotsQuery.data?.map((slot) => (
            <Pressable
              key={slot.id}
              accessibilityRole="button"
              accessibilityLabel={`Select appointment time ${slot.startTime}`}
              accessibilityState={{ selected: selected?.id === slot.id }}
              onPress={() => setSelected(slot)}
              style={selected?.id === slot.id ? [styles.slot, styles.slotSelected] : styles.slot}
            >
              <Text style={styles.slotText}>{slot.startTime}</Text>
            </Pressable>
          ))}
        </View>
      )}

      {selected && (
        <Link
          href={{
            pathname: '/book',
            params: {
              doctorId: doctor.id,
              slotId: selected.id,
              date,
              time: selected.startTime,
              doctorName: doctor.name,
            },
          }}
          asChild
        >
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Continue booking with ${doctor.name} at ${selected.startTime}`}
            style={StyleSheet.flatten([styles.button, { marginTop: 22 }])}
          >
            <Text style={styles.buttonText}>Continue with {selected.startTime}</Text>
            <Ionicons name="arrow-forward" size={16} color={colors.buttonText} />
          </Pressable>
        </Link>
      )}
    </Page>
  );
}
