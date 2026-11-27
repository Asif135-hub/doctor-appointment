import { Link, useLocalSearchParams } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { C, Page, styles } from '@/components/patient-ui';

export default function ConfirmationScreen() {
  const params = useLocalSearchParams<{ doctorName: string; date: string; time: string }>();
  return <Page>
    <Text style={styles.eyebrow}>Booking confirmed</Text><Text accessibilityRole="header" style={styles.title}>You’re all set.</Text>
    <View style={styles.notice}><Text style={{ color: C.teal, fontSize: 30 }}>✓</Text><Text style={[styles.docName, { marginTop: 7 }]}>{params.doctorName}</Text><Text style={styles.small}>{params.date} · {params.time}</Text></View>
    <Text style={styles.subtitle}>Your appointment and secure cancellation token have been saved to this device.</Text>
    <Link href="/appointments" asChild><Pressable accessibilityRole="button" accessibilityLabel="View my appointments" style={styles.button}><Text style={styles.buttonText}>View my appointments</Text></Pressable></Link>
  </Page>;
}
