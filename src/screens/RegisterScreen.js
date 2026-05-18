import { Ionicons } from '@expo/vector-icons';
import { createUserWithEmailAndPassword, getAuth, updateProfile } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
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

export default function RegisterScreen({ navigation, onLogin }) {
  const [form, setForm] = useState({
    name: '', email: '', phone: '', password: '', confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const update = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  const handleRegister = async () => {
    if (!form.name.trim() || !form.email.trim() || !form.phone.trim() || !form.password.trim()) {
      Alert.alert('Required', 'Please fill in all fields.');
      return;
    }
    if (form.password !== form.confirmPassword) {
      Alert.alert('Password Mismatch', 'Passwords do not match.');
      return;
    }
    if (form.password.length < 6) {
      Alert.alert('Weak Password', 'Password must be at least 6 characters.');
      return;
    }
    setLoading(true);
    try {
      const auth = getAuth();
      const cred = await createUserWithEmailAndPassword(auth, form.email.trim(), form.password);
      await updateProfile(cred.user, { displayName: form.name.trim() });
      await setDoc(doc(db, 'customers', cred.user.uid), {
        uid: cred.user.uid,
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        createdAt: new Date().toISOString(),
      });
      Alert.alert('Account Created', 'Please sign in to continue.', [
  { text: 'Sign In', onPress: () => navigation.goBack() }
]);
    } catch (error) {
      if (error.code === 'auth/email-already-in-use') {
        Alert.alert('Email Taken', 'This email is already registered. Please sign in instead.');
      } else {
        Alert.alert('Registration Failed', 'Something went wrong. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>

          {/* Header — back button kiri, logo tengah, spacer kanan sama width */}
          <View style={styles.header}>
  <TouchableOpacity onPress={() => navigation.goBack()} activeOpacity={0.8} style={styles.backBtn}>
    <Ionicons name="chevron-back" size={24} color="#0F172A" />
  </TouchableOpacity>
  <View style={{ flex: 1 }}>
    <Text style={styles.title}>Create Account</Text>
    <Text style={styles.subtitle}>Register to get started</Text>
  </View>
</View>

          {/* Form */}
          <View style={styles.card}>
            <InputField label="Full Name" icon="person-outline" value={form.name} onChangeText={(v) => update('name', v)} placeholder="e.g. Ahmad Faris" autoCapitalize="words" />
            <InputField label="Email" icon="mail-outline" value={form.email} onChangeText={(v) => update('email', v)} placeholder="your@email.com" keyboardType="email-address" divider />
            <InputField label="Phone Number" icon="call-outline" value={form.phone} onChangeText={(v) => update('phone', v)} placeholder="e.g. 0123456789" keyboardType="phone-pad" divider />
            <InputField
              label="Password" icon="lock-closed-outline"
              value={form.password} onChangeText={(v) => update('password', v)}
              placeholder="Min. 6 characters" secureTextEntry={!showPassword}
              rightIcon={showPassword ? 'eye-off-outline' : 'eye-outline'}
              onRightIconPress={() => setShowPassword(!showPassword)}
              divider
            />
            <InputField label="Confirm Password" icon="lock-closed-outline" value={form.confirmPassword} onChangeText={(v) => update('confirmPassword', v)} placeholder="Re-enter password" secureTextEntry={!showPassword} divider />
          </View>

          <TouchableOpacity style={[styles.btnPrimary, loading && { opacity: 0.7 }]} onPress={handleRegister} activeOpacity={0.85} disabled={loading}>
            <Text style={styles.btnPrimaryText}>{loading ? 'Creating account...' : 'Create Account'}</Text>
          </TouchableOpacity>

          <View style={styles.signinRow}>
            <Text style={styles.signinText}>Already have an account? </Text>
            <TouchableOpacity onPress={() => navigation.goBack()} activeOpacity={0.8}>
              <Text style={styles.signinLink}>Sign In</Text>
            </TouchableOpacity>
          </View>

        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function InputField({ label, icon, rightIcon, onRightIconPress, divider, ...props }) {
  return (
    <>
      {divider && <View style={iStyles.divider} />}
      <View style={iStyles.wrap}>
        <Text style={iStyles.label}>{label}</Text>
        <View style={iStyles.row}>
          <Ionicons name={icon} size={17} color="#94A3B8" />
          <TextInput style={iStyles.input} placeholderTextColor="#CBD5E1" autoCapitalize="none" autoCorrect={false} {...props} />
          {rightIcon && (
            <TouchableOpacity onPress={onRightIconPress} activeOpacity={0.8} hitSlop={10}>
              <Ionicons name={rightIcon} size={17} color="#94A3B8" />
            </TouchableOpacity>
          )}
        </View>
      </View>
    </>
  );
}

const iStyles = StyleSheet.create({
  wrap: { paddingVertical: 16 },
  divider: { height: 0.5, backgroundColor: '#F1F5F9', marginHorizontal: -16 },
  label: { fontSize: 13, fontWeight: '600', color: '#334155', marginBottom: 10 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  input: { flex: 1, fontSize: 14, color: '#0F172A', paddingVertical: 0 },
});

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F8FAFC' },
  scroll: { flexGrow: 1, paddingHorizontal: 20, paddingTop: 40, paddingBottom: 40 },

  header: {
  flexDirection: 'row', alignItems: 'center',
  gap: 0, marginBottom: 18,
  borderBottomWidth: 1, borderBottomColor: '#F1F5F9',
  paddingBottom: 10,
},
backBtn: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center', marginLeft: -10 },
title: { fontSize: 20, fontWeight: '800', color: '#0F172A' },
subtitle: { fontSize: 12, color: '#64748B', marginTop: 0 },

  card: {
    backgroundColor: '#FFFFFF', borderRadius: 16,
    paddingHorizontal: 16, borderWidth: 0.5, borderColor: '#E2E8F0', marginBottom: 20,
  },

  btnPrimary: {
    backgroundColor: PRIMARY, borderRadius: 12,
    alignItems: 'center', paddingVertical: 16, marginBottom: 20,
  },
  btnPrimaryText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },

  signinRow: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center' },
  signinText: { fontSize: 14, color: '#64748B' },
  signinLink: { fontSize: 14, fontWeight: '700', color: PRIMARY },
});