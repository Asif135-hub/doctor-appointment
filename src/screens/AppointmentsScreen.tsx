import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSQLiteContext } from 'expo-sqlite';
import { Link } from 'expo-router';
import { Loading, Page, Problem, usePatientTheme } from '@/components/patient-ui';
import { useCancelAppointment, useLocalAppointments } from '@/hooks/patient-data';

export default function AppointmentsScreen() {
  const { colors, styles } = usePatientTheme();
  const db = useSQLiteContext();
  const query = useLocalAppointments(db);
  const cancel = useCancelAppointment(db);

  return (
    <Page topSafeArea>
      <Text style={styles.eyebrow}>Saved on this device</Text>
      <Text accessibilityRole="header" style={styles.title}>My appointments</Text>
      <Text style={styles.subtitle}>Your list stays available after you close the app.</Text>

      {query.isLoading ? (
        <Loading />
      ) : query.error ? (
        <Problem message={query.error.message} />
      ) : !query.data?.length ? (
        <View style={styles.notice}>
          <Text style={styles.docName}>No appointments yet</Text>
          <Text style={styles.small}>When you book a visit, it will appear here.</Text>
          <Link href="/" asChild>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Find a doctor"
              style={StyleSheet.flatten([styles.button, { marginTop: 16 }])}
            >
              <Text style={styles.buttonText}>Find a doctor</Text>
            </Pressable>
          </Link>
        </View>
      ) : (
        query.data.map((appointment) => (
          <View key={appointment.id} style={[styles.card, { marginTop: 14 }]}>
            <View style={styles.row}>
              <Text style={styles.docName}>{appointment.doctorName}</Text>
              <Text style={[styles.eyebrow, { color: appointment.status === 'CONFIRMED' ? colors.teal : colors.muted }]}>
                {appointment.status === 'CONFIRMED' ? 'CONFIRMED' : 'CANCELLED'}
              </Text>
            </View>
            <Text style={styles.small}>
              {appointment.date} · {appointment.startTime}–{appointment.endTime}
            </Text>
            {appointment.status === 'CONFIRMED' && (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Cancel appointment with ${appointment.doctorName} on ${appointment.date} at ${appointment.startTime}`}
                onPress={() => cancel.mutate(appointment)}
                disabled={cancel.isPending}
                style={[styles.outlineButton, { alignSelf: 'flex-start', marginTop: 14 }]}
              >
                <Text style={styles.outlineText}>Cancel appointment</Text>
              </Pressable>
            )}
          </View>
        ))
      )}
      {cancel.error && <Text accessibilityRole="alert" style={styles.error}>{cancel.error.message}</Text>}
    </Page>
  );
}
