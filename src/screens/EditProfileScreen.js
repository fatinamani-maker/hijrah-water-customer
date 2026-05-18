import { Ionicons } from '@expo/vector-icons';
import { getAuth, updateProfile } from 'firebase/auth';
import { doc, updateDoc } from 'firebase/firestore';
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
import { db } from '../firebase';
import { PRIMARY } from '../theme';

export default function EditProfileScreen({ navigation, route }) {
  const auth = getAuth();
  const user = auth.currentUser;

  const [form, setForm] = useState({
    name:  route.params?.name  || user?.displayName || '',
    phone: route.params?.phone || '',
  });
  const [loading, setLoading] = useState(false);

  const update = (key, val) => setForm((f) => ({ ...f, [key]: val }));

  const handleSave = async () => {
    if (!form.name.trim()) {
      Alert.alert('Required', 'Name cannot be empty.');
      return;
    }
    setLoading(true);
    try {
      await updateProfile(user, { displayName: form.name.trim() });
      await updateDoc(doc(db, 'customers', user.uid), {
        name:  form.name.trim(),
        phone: form.phone.trim(),
      });
      Alert.alert('Success', 'Profile updated successfully.', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (e) {
      Alert.alert('Error', 'Failed to update profile. Please try again.');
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
            <Text style={styles.headerTitle}>Edit Profile</Text>
            <Text style={styles.headerSub}>Update your personal information</Text>
          </View>
        </View>

        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>

          {/* Avatar */}
          <View style={styles.avatarSection}>
            <View style={styles.avatarWrap}>
              <Text style={styles.avatarText}>
                {form.name.split(' ').slice(0, 2).map((w) => w[0]).join('').toUpperCase() || '?'}
              </Text>
            </View>
            <Text style={styles.avatarName}>{form.name || 'Your Name'}</Text>
            <Text style={styles.avatarEmail}>{user?.email}</Text>
          </View>

          {/* Form */}
          <Text style={styles.sectionTitle}>Personal Details</Text>
          <View style={styles.card}>

            <View style={styles.fieldWrap}>
              <Text style={styles.label}>Full Name</Text>
              <View style={styles.inputRow}>
                <Ionicons name="person-outline" size={16} color="#94A3B8" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  value={form.name}
                  onChangeText={(v) => update('name', v)}
                  placeholder="Enter your full name"
                  placeholderTextColor="#CBD5E1"
                  autoCapitalize="words"
                />
              </View>
            </View>

            <View style={styles.fieldDivider} />

            <View style={styles.fieldWrap}>
              <Text style={styles.label}>Email Address</Text>
              <View style={[styles.inputRow, styles.inputDisabled]}>
                <Ionicons name="mail-outline" size={16} color="#CBD5E1" style={styles.inputIcon} />
                <TextInput
                  style={[styles.input, { color: '#94A3B8' }]}
                  value={user?.email || ''}
                  editable={false}
                  placeholder="Email"
                  placeholderTextColor="#CBD5E1"
                />
                <Ionicons name="lock-closed-outline" size={14} color="#CBD5E1" />
              </View>
              <Text style={styles.fieldHint}>Email cannot be changed</Text>
            </View>

            <View style={styles.fieldDivider} />

            <View style={styles.fieldWrap}>
              <Text style={styles.label}>Phone Number</Text>
              <View style={styles.inputRow}>
                <Ionicons name="call-outline" size={16} color="#94A3B8" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  value={form.phone}
                  onChangeText={(v) => update('phone', v)}
                  placeholder="e.g. 0123456789"
                  placeholderTextColor="#CBD5E1"
                  keyboardType="phone-pad"
                />
              </View>
            </View>

          </View>

          {/* Save Button */}
          <TouchableOpacity
            style={[styles.saveBtn, loading && styles.saveBtnDisabled]}
            onPress={handleSave}
            disabled={loading}
            activeOpacity={0.85}
          >
            <Text style={styles.saveBtnText}>{loading ? 'Saving...' : 'Save Changes'}</Text>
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

  avatarSection: { alignItems: 'center', marginBottom: 28 },
  avatarWrap: { width: 72, height: 72, borderRadius: 36, backgroundColor: '#DBEAFE', alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
  avatarText: { fontSize: 24, fontWeight: '800', color: '#1D4ED8' },
  avatarName: { fontSize: 16, fontWeight: '800', color: '#0F172A', marginBottom: 3 },
  avatarEmail: { fontSize: 13, color: '#94A3B8' },

  sectionTitle: { fontSize: 11, fontWeight: '700', color: '#94A3B8', textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 10 },

  card: { backgroundColor: '#FFFFFF', borderRadius: 16, borderWidth: 1, borderColor: '#EEF2F7', marginBottom: 24, overflow: 'hidden' },

  fieldWrap: { padding: 14 },
  label: { fontSize: 11, fontWeight: '700', color: '#64748B', marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 },
  inputRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F8FAFC', borderRadius: 10, borderWidth: 1, borderColor: '#E2E8F0', paddingHorizontal: 12, height: 46 },
  inputIcon: { marginRight: 8 },
  input: { flex: 1, fontSize: 14, color: '#0F172A', fontWeight: '500' },
  inputDisabled: { backgroundColor: '#F1F5F9', borderColor: '#E2E8F0' },
  fieldHint: { fontSize: 11, color: '#CBD5E1', marginTop: 6 },
  fieldDivider: { height: 0.5, backgroundColor: '#F1F5F9', marginHorizontal: 14 },

  saveBtn: { backgroundColor: PRIMARY, borderRadius: 14, paddingVertical: 15, alignItems: 'center' },
  saveBtnDisabled: { opacity: 0.6 },
  saveBtnText: { fontSize: 15, fontWeight: '800', color: '#FFFFFF' },
});