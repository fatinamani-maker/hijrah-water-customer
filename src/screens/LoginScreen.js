import { Ionicons } from '@expo/vector-icons';
import { getAuth, signInWithEmailAndPassword } from 'firebase/auth';
import { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

export default function LoginScreen({ navigation, onLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Required', 'Please enter your email and password.');
      return;
    }
    setLoading(true);
    try {
      const auth = getAuth();
      await signInWithEmailAndPassword(auth, email.trim(), password);
      onLogin();
    } catch (error) {
      Alert.alert('Login Failed', 'Invalid email or password. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.container}
    >
      <View style={styles.topSection}>
        <View style={styles.heroTextWrap}>
          <View style={styles.logoRow}>
            <Ionicons name="water-outline" size={28} color="#1B7EC2" />
            <Text style={[styles.heroLabel, { marginTop: 4 }]}>Hijrah Water</Text>
          </View>
          <Text style={styles.heroHeadline}>Pure Water,{'\n'}Better Life.</Text>
          <Text style={styles.heroDescription}>
            Manage your water purifier, request service, and track your orders — all in one place.
          </Text>
        </View>
      </View>

      <View style={styles.bottomSection}>
        <Text style={styles.title}>Welcome back</Text>
        <Text style={styles.subtitle}>Sign in to continue</Text>

        <Field
          icon="mail-outline"
          keyboardType="email-address"
          label="Email"
          onChangeText={setEmail}
          value={email}
          placeholder="your@email.com"
        />

        <Field
          icon="lock-closed-outline"
          label="Password"
          onChangeText={setPassword}
          rightIcon={isPasswordVisible ? 'eye-off-outline' : 'eye-outline'}
          secureTextEntry={!isPasswordVisible}
          onRightIconPress={() => setIsPasswordVisible((v) => !v)}
          value={password}
          placeholder="Enter password"
        />

        <TouchableOpacity
          activeOpacity={0.8}
          onPress={handleLogin}
          style={[styles.button, loading && { opacity: 0.7 }]}
          disabled={loading}
        >
          <Text style={styles.buttonText}>{loading ? 'Signing in...' : 'Sign In'}</Text>
        </TouchableOpacity>

        <View style={styles.registerRow}>
          <Text style={styles.registerText}>Don't have an account? </Text>
          <TouchableOpacity activeOpacity={0.8} onPress={() => navigation.navigate('Register')}>
            <Text style={styles.registerLink}>Register</Text>
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

function Field({ icon, label, onRightIconPress, rightIcon, ...props }) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.inputWrap}>
        <Ionicons name={icon} size={20} color="#94A3B8" />
        <TextInput
          autoCapitalize="none"
          placeholderTextColor="#94A3B8"
          style={styles.input}
          {...props}
        />
        {rightIcon ? (
          <TouchableOpacity activeOpacity={0.8} onPress={onRightIconPress} style={styles.iconButton}>
            <Ionicons name={rightIcon} size={20} color="#94A3B8" />
          </TouchableOpacity>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { backgroundColor: '#EEF6FB', flex: 1 },
  topSection: {
    alignItems: 'center', backgroundColor: '#EEF6FB',
    flex: 0.45, justifyContent: 'flex-end', paddingBottom: 40,
  },
  heroTextWrap: { alignSelf: 'stretch', marginTop: 28, paddingHorizontal: 32 },
  logoRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
  heroLabel: { color: '#1B7EC2', fontSize: 18, fontWeight: '700' },
  heroHeadline: { color: '#0F172A', fontSize: 38, fontWeight: '900', lineHeight: 44, marginTop: 8 },
  heroDescription: { color: '#475569', fontSize: 13, lineHeight: 20, marginTop: 12 },
  bottomSection: {
    backgroundColor: '#FFFFFF', borderTopLeftRadius: 32,
    borderTopRightRadius: 32, flex: 0.55, padding: 32,
  },
  title: { color: '#1a1f3a', fontSize: 26, fontWeight: '800' },
  subtitle: { color: '#64748B', fontSize: 14, marginBottom: 28, marginTop: 6 },
  field: { marginBottom: 16 },
  label: { color: '#334155', fontSize: 14, fontWeight: '600', marginBottom: 8 },
  inputWrap: {
    alignItems: 'center', backgroundColor: '#F8FAFC', borderColor: '#E2E8F0',
    borderRadius: 12, borderWidth: 1, flexDirection: 'row',
    gap: 10, paddingHorizontal: 14, paddingVertical: 14,
  },
  input: { color: '#1a1f3a', flex: 1, fontSize: 15, paddingVertical: 0 },
  iconButton: { alignItems: 'center', height: 36, justifyContent: 'center', width: 36 },
  button: {
    alignItems: 'center', backgroundColor: '#1B7EC2', borderRadius: 12,
    marginTop: 8, paddingVertical: 16, width: '100%',
  },
  buttonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
  registerRow: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: 20 },
  registerText: { fontSize: 14, color: '#64748B' },
  registerLink: { fontSize: 14, fontWeight: '700', color: '#1B7EC2' },
});