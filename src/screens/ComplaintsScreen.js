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

const CATEGORIES = [
  { id: 'product',    label: 'Product Issue',    icon: 'cube-outline' },
  { id: 'delivery',  label: 'Delivery',          icon: 'car-outline' },
  { id: 'billing',   label: 'Billing',           icon: 'card-outline' },
  { id: 'service',   label: 'Service Quality',   icon: 'construct-outline' },
  { id: 'app',       label: 'App Issue',         icon: 'phone-portrait-outline' },
  { id: 'other',     label: 'Other',             icon: 'ellipsis-horizontal-outline' },
];

export default function ComplaintsScreen({ navigation }) {
  const [category, setCategory]   = useState('');
  const [subject, setSubject]     = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading]     = useState(false);

  const handleSubmit = async () => {
    if (!category) {
      Alert.alert('Required', 'Please select a category.');
      return;
    }
    if (!subject.trim()) {
      Alert.alert('Required', 'Please enter a subject.');
      return;
    }
    if (!description.trim()) {
      Alert.alert('Required', 'Please describe your complaint.');
      return;
    }
    setLoading(true);
    try {
      const stored = await AsyncStorage.getItem('complaints');
      const list   = stored ? JSON.parse(stored) : [];
      const ticket = {
        id:          `TKT-${Date.now()}`,
        category,
        subject:     subject.trim(),
        description: description.trim(),
        status:      'Open',
        createdAt:   new Date().toISOString(),
      };
      await AsyncStorage.setItem('complaints', JSON.stringify([...list, ticket]));
      Alert.alert(
        'Complaint Submitted',
        `Your complaint has been recorded.\n\nTicket: ${ticket.id}\n\nWe'll respond within 1–3 business days.`,
        [{ text: 'OK', onPress: () => navigation.goBack() }]
      );
    } catch (e) {
      Alert.alert('Error', 'Failed to submit complaint. Please try again.');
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
            <Text style={styles.headerTitle}>Submit Complaint</Text>
            <Text style={styles.headerSub}>We'll look into it and respond promptly</Text>
          </View>
        </View>

        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>

          {/* Category */}
          <Text style={styles.sectionTitle}>Category</Text>
          <View style={styles.categoryGrid}>
            {CATEGORIES.map((c) => (
              <TouchableOpacity
                key={c.id}
                style={[styles.catCard, category === c.id && styles.catCardActive]}
                onPress={() => setCategory(c.id)}
                activeOpacity={0.8}
              >
                <Ionicons name={c.icon} size={20} color={category === c.id ? PRIMARY : '#94A3B8'} />
                <Text style={[styles.catLabel, category === c.id && styles.catLabelActive]}>{c.label}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Subject */}
          <Text style={[styles.sectionTitle, { marginTop: 24 }]}>Details</Text>
          <View style={styles.card}>
            <View style={styles.fieldWrap}>
              <Text style={styles.label}>Subject</Text>
              <View style={styles.inputRow}>
                <Ionicons name="document-text-outline" size={16} color="#94A3B8" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  value={subject}
                  onChangeText={setSubject}
                  placeholder="Brief summary of your issue"
                  placeholderTextColor="#CBD5E1"
                  autoCapitalize="sentences"
                />
              </View>
            </View>

            <View style={styles.fieldDivider} />

            <View style={styles.fieldWrap}>
              <Text style={styles.label}>Description</Text>
              <View style={[styles.inputRow, { height: 120, alignItems: 'flex-start', paddingTop: 12 }]}>
                <Ionicons name="create-outline" size={16} color="#94A3B8" style={[styles.inputIcon, { marginTop: 2 }]} />
                <TextInput
                  style={[styles.input, { height: 100 }]}
                  value={description}
                  onChangeText={setDescription}
                  placeholder="Please describe the issue in detail..."
                  placeholderTextColor="#CBD5E1"
                  multiline
                  textAlignVertical="top"
                  autoCapitalize="sentences"
                />
              </View>
            </View>
          </View>

          {/* Info */}
          <View style={styles.infoBanner}>
            <Ionicons name="shield-checkmark-outline" size={18} color="#0D9488" />
            <Text style={styles.infoText}>
              All complaints are handled confidentially. A unique ticket ID will be generated for tracking.
            </Text>
          </View>

          {/* Submit */}
          <TouchableOpacity
            style={[styles.submitBtn, loading && { opacity: 0.6 }]}
            onPress={handleSubmit}
            disabled={loading}
            activeOpacity={0.85}
          >
            <Ionicons name="send-outline" size={18} color="#FFFFFF" />
            <Text style={styles.submitBtnText}>{loading ? 'Submitting...' : 'Submit Complaint'}</Text>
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

  scroll: { padding: 20, paddingBottom: 40 },

  sectionTitle: { fontSize: 11, fontWeight: '700', color: '#94A3B8', textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 12 },

  categoryGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  catCard: { width: '30.5%', borderRadius: 14, borderWidth: 1, borderColor: '#EEF2F7', backgroundColor: '#FFFFFF', padding: 12, alignItems: 'center', gap: 6 },
  catCardActive: { borderColor: PRIMARY, borderWidth: 1.5, backgroundColor: '#EFF6FF' },
  catLabel: { fontSize: 11, fontWeight: '600', color: '#94A3B8', textAlign: 'center' },
  catLabelActive: { color: PRIMARY },

  card: { backgroundColor: '#FFFFFF', borderRadius: 14, borderWidth: 1, borderColor: '#EEF2F7', overflow: 'hidden' },
  fieldWrap: { padding: 14 },
  fieldDivider: { height: 0.5, backgroundColor: '#F1F5F9', marginHorizontal: 14 },
  label: { fontSize: 11, fontWeight: '700', color: '#64748B', marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 },
  inputRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F8FAFC', borderRadius: 10, borderWidth: 1, borderColor: '#E2E8F0', paddingHorizontal: 12, height: 46 },
  inputIcon: { marginRight: 8 },
  input: { flex: 1, fontSize: 14, color: '#0F172A', fontWeight: '500' },

  infoBanner: { flexDirection: 'row', gap: 10, backgroundColor: '#F0FDF9', borderRadius: 12, padding: 14, marginTop: 20, alignItems: 'flex-start' },
  infoText: { flex: 1, fontSize: 13, color: '#0D9488', lineHeight: 19 },

  submitBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: PRIMARY, borderRadius: 14, paddingVertical: 15, marginTop: 20 },
  submitBtnText: { fontSize: 15, fontWeight: '800', color: '#FFFFFF' },
});