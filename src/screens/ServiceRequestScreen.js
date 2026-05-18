import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PRIMARY } from '../theme';

const SERVICE_TYPES = [
  { id: 'filter',       label: 'Filter Replacement',  icon: 'water-outline' },
  { id: 'maintenance',  label: 'General Maintenance',  icon: 'construct-outline' },
  { id: 'installation', label: 'New Installation',     icon: 'hammer-outline' },
  { id: 'inspection',   label: 'Inspection',           icon: 'search-outline' },
  { id: 'repair',       label: 'Repair',               icon: 'build-outline' },
];

const TIME_SLOTS = ['9:00 AM', '10:00 AM', '11:00 AM', '1:00 PM', '2:00 PM', '3:00 PM', '4:00 PM'];

export default function ServiceRequestScreen({ navigation }) {
  const [serviceType, setServiceType]   = useState('');
  const [preferredDate, setPreferredDate] = useState('');
  const [preferredTime, setPreferredTime] = useState('');
  const [notes, setNotes]               = useState('');
  const [loading, setLoading]           = useState(false);

  const handleSubmit = async () => {
    if (!serviceType) {
      Alert.alert('Required', 'Please select a service type.');
      return;
    }
    if (!preferredDate.trim()) {
      Alert.alert('Required', 'Please enter your preferred date.');
      return;
    }
    setLoading(true);
    try {
      const stored  = await AsyncStorage.getItem('service_requests');
      const list    = stored ? JSON.parse(stored) : [];
      const request = {
        id:          Date.now().toString(),
        serviceType,
        preferredDate: preferredDate.trim(),
        preferredTime,
        notes:       notes.trim(),
        status:      'Submitted',
        createdAt:   new Date().toISOString(),
      };
      await AsyncStorage.setItem('service_requests', JSON.stringify([...list, request]));
      Alert.alert(
        'Request Submitted',
        'Your service request has been submitted. Our team will contact you to confirm the schedule.',
        [{ text: 'OK', onPress: () => navigation.goBack() }]
      );
    } catch (e) {
      Alert.alert('Error', 'Failed to submit request. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>

        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn} activeOpacity={0.8}>
            <Ionicons name="chevron-back" size={22} color="#0F172A" />
          </TouchableOpacity>
          <View style={styles.headerText}>
            <Text style={styles.headerTitle}>Request Service</Text>
            <Text style={styles.headerSub}>Schedule a maintenance or service visit</Text>
          </View>
        </View>

        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>

          {/* Service Type */}
          <Text style={styles.sectionTitle}>Service Type</Text>
          <View style={styles.typeGrid}>
            {SERVICE_TYPES.map((s) => (
              <TouchableOpacity
                key={s.id}
                style={[styles.typeCard, serviceType === s.id && styles.typeCardActive]}
                onPress={() => setServiceType(s.id)}
                activeOpacity={0.8}
              >
                <Ionicons name={s.icon} size={22} color={serviceType === s.id ? PRIMARY : '#94A3B8'} />
                <Text style={[styles.typeLabel, serviceType === s.id && styles.typeLabelActive]}>
                  {s.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Preferred Date */}
          <Text style={[styles.sectionTitle, { marginTop: 10 }]}>Preferred Date</Text>
          <View style={styles.card}>
            <View style={styles.fieldWrap}>
              <Text style={styles.label}>Date</Text>
              <View style={styles.inputRow}>
                <Ionicons name="calendar-outline" size={16} color="#94A3B8" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  value={preferredDate}
                  onChangeText={setPreferredDate}
                  placeholder="e.g. 25 May 2026"
                  placeholderTextColor="#CBD5E1"
                />
              </View>
            </View>
          </View>

          {/* Preferred Time */}
          <Text style={[styles.sectionTitle, { marginTop: 14 }]}>Preferred Time</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.timeRow}>
            {TIME_SLOTS.map((t) => (
              <TouchableOpacity
                key={t}
                style={[styles.timeChip, preferredTime === t && styles.timeChipActive]}
                onPress={() => setPreferredTime(t)}
                activeOpacity={0.8}
              >
                <Text style={[styles.timeChipText, preferredTime === t && styles.timeChipTextActive]}>{t}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* Notes */}
          <Text style={[styles.sectionTitle, { marginTop: 16 }]}>Additional Notes</Text>
          <View style={styles.card}>
            <View style={styles.fieldWrap}>
              <View style={[styles.inputRow, { height: 100, alignItems: 'flex-start', paddingTop: 12 }]}>
                <Ionicons name="create-outline" size={16} color="#94A3B8" style={[styles.inputIcon, { marginTop: 2 }]} />
                <TextInput
                  style={[styles.input, { height: 80 }]}
                  value={notes}
                  onChangeText={setNotes}
                  placeholder="Describe your issue or any special instructions..."
                  placeholderTextColor="#CBD5E1"
                  multiline
                  textAlignVertical="top"
                />
              </View>
            </View>
          </View>

          {/* Info Banner */}
          <View style={styles.infoBanner}>
            <Ionicons name="information-circle-outline" size={18} color="#1D4ED8" />
            <Text style={styles.infoText}>
              Our team will contact you within 24 hours to confirm your appointment.
            </Text>
          </View>

          {/* Submit */}
          <TouchableOpacity
            style={[styles.submitBtn, loading && { opacity: 0.6 }]}
            onPress={handleSubmit}
            disabled={loading}
            activeOpacity={0.85}
          >
            <Ionicons name="construct-outline" size={18} color="#FFFFFF" />
            <Text style={styles.submitBtnText}>{loading ? 'Submitting...' : 'Submit Request'}</Text>
          </TouchableOpacity>

        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#FFFFFF' },

  header: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 16, paddingTop: 16, paddingBottom: 14, borderBottomWidth: 0.5, borderBottomColor: '#F1F5F9' },
  backBtn: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  headerText: { flex: 1 },
  headerTitle: { fontSize: 18, fontWeight: '800', color: '#0F172A' },
  headerSub: { fontSize: 11, color: '#94A3B8', marginTop: 2 },

  scroll: { padding: 16, paddingBottom: 40 },

  sectionTitle: { fontSize: 11, fontWeight: '700', color: '#94A3B8', textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 2 },

  typeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  typeCard: { width: '47%', borderRadius: 14, borderWidth: 1, borderColor: '#EEF2F7', backgroundColor: '#FFFFFF', padding: 14, alignItems: 'center', gap: 8 },
  typeCardActive: { borderColor: PRIMARY, borderWidth: 1.5, backgroundColor: '#EFF6FF' },
  typeLabel: { fontSize: 12, fontWeight: '600', color: '#94A3B8', textAlign: 'center' },
  typeLabelActive: { color: PRIMARY },

  card: { backgroundColor: '#FFFFFF', borderRadius: 14, borderWidth: 1, borderColor: '#EEF2F7', overflow: 'hidden' },
  fieldWrap: { padding: 14 },
  label: { fontSize: 11, fontWeight: '700', color: '#64748B', marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 },
  inputRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F8FAFC', borderRadius: 10, borderWidth: 1, borderColor: '#E2E8F0', paddingHorizontal: 12, height: 46 },
  inputIcon: { marginRight: 8 },
  input: { flex: 1, fontSize: 14, color: '#0F172A', fontWeight: '500' },

  timeRow: { gap: 8, paddingBottom: 4 },
  timeChip: { paddingHorizontal: 16, paddingVertical: 9, borderRadius: 20, borderWidth: 1, borderColor: '#E2E8F0', backgroundColor: '#FFFFFF' },
  timeChipActive: { backgroundColor: PRIMARY, borderColor: PRIMARY },
  timeChipText: { fontSize: 13, fontWeight: '600', color: '#64748B' },
  timeChipTextActive: { color: '#FFFFFF' },

  infoBanner: { flexDirection: 'row', gap: 10, backgroundColor: '#EFF6FF', borderRadius: 12, padding: 14, marginTop: 10, alignItems: 'flex-start' },
  infoText: { flex: 1, fontSize: 13, color: '#1D4ED8', lineHeight: 19 },

  submitBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: PRIMARY, borderRadius: 14, paddingVertical: 15, marginTop: 10 },
  submitBtnText: { fontSize: 15, fontWeight: '800', color: '#FFFFFF' },
});