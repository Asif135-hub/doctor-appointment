import { useEffect, useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, Text, TextInput, View } from 'react-native';
import { useSQLiteContext } from 'expo-sqlite';
import { useBookAppointment, validateBookingDetails } from '@/hooks/patient-data';
import { Page, usePatientTheme } from '@/components/patient-ui';

export default function BookingScreen() {
  const { doctorId = '', slotId = '', date = '', time = '', doctorName = '' } = useLocalSearchParams<{ doctorId: string; slotId: string; date: string; time: string; doctorName: string }>();
  const { colors, styles } = usePatientTheme();
  const db = useSQLiteContext();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [reason, setReason] = useState('');
  const [validationError, setValidationError] = useState('');
  const booking = useBookAppointment(db, { doctorId, slotId, patientName: name, patientEmail: email, patientPhone: phone, reason });

  useEffect(() => {
    const appointment = booking.data;
    if (appointment) router.replace({ pathname: '/confirmation', params: { id: appointment.id, doctorName: appointment.doctorName, date: appointment.date, time: appointment.startTime } });
  }, [booking.data]);

  const submit = () => {
    setValidationError('');
    if (!validateBookingDetails({ doctorId, slotId, patientName: name, patientEmail: email, patientPhone: phone, reason })) {
      setValidationError('Enter your name, a valid email address, and phone number.');
      return;
    }
    booking.mutate();
  };

  return <Page>
    <Text style={styles.eyebrow}>Secure booking</Text><Text accessibilityRole="header" style={styles.title}>Your appointment</Text>
    <View style={styles.notice}><Text style={styles.docName}>{doctorName}</Text><Text style={styles.small}>{date} · {time}</Text></View>
    <Text style={styles.label}>Full name *</Text><TextInput accessibilityLabel="Full name" placeholderTextColor={colors.muted} value={name} onChangeText={setName} style={styles.field} placeholder="Your name" autoComplete="name" />
    <Text style={styles.label}>Email *</Text><TextInput accessibilityLabel="Email address" placeholderTextColor={colors.muted} value={email} onChangeText={setEmail} style={styles.field} placeholder="you@example.com" keyboardType="email-address" autoCapitalize="none" autoComplete="email" />
    <Text style={styles.label}>Phone *</Text><TextInput accessibilityLabel="Phone number" placeholderTextColor={colors.muted} value={phone} onChangeText={setPhone} style={styles.field} placeholder="+31 6 12345678" keyboardType="phone-pad" />
    <Text style={styles.label}>Reason for visit (optional)</Text><TextInput accessibilityLabel="Reason for visit" placeholderTextColor={colors.muted} value={reason} onChangeText={setReason} style={[styles.field, { minHeight: 85, textAlignVertical: 'top' }]} multiline maxLength={500} placeholder="Briefly tell the doctor what you need help with" />
    {!!validationError && <Text accessibilityRole="alert" style={styles.error}>{validationError}</Text>}
    {booking.error && <Text accessibilityRole="alert" style={styles.error}>{booking.error.message}</Text>}
    <Pressable accessibilityRole="button" accessibilityLabel="Confirm appointment" onPress={submit} disabled={booking.isPending} style={[styles.button, { marginTop: 20, opacity: booking.isPending ? 0.65 : 1 }]}><Text style={styles.buttonText}>{booking.isPending ? 'Booking…' : 'Confirm appointment'}</Text></Pressable>
    <Text style={styles.small}>Your cancellation link is saved securely on this device.</Text>
  </Page>;
}
