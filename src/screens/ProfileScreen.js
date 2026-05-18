import { Ionicons } from '@expo/vector-icons';
import { getAuth, signOut } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { db } from '../firebase';
import { PRIMARY } from '../theme';

function getInitials(name = '') {
  return name
    .split(' ')
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();
}

const MENU_SECTIONS = [
  {
    title: 'My Account',
    items: [
      { label: 'Edit Profile',     icon: 'person-outline',               color: '#1A6FD4', bg: '#EFF6FF', screen: 'EditProfile' },
      { label: 'Saved Addresses',  icon: 'location-outline',             color: '#0D9488', bg: '#F0FDF9', screen: 'SavedAddresses' },
    ],
  },
  {
    title: 'Support',
    items: [
      { label: 'Request Service',  icon: 'construct-outline',            color: '#7C3AED', bg: '#F5F3FF', screen: 'ServiceRequest' },
      { label: 'Submit Complaint', icon: 'chatbubble-ellipses-outline',  color: '#D97706', bg: '#FFFBEB', screen: 'Complaints' },
    ],
  },
  {
    title: 'App',
    items: [
      { label: 'About Hijrah Water', icon: 'information-circle-outline', color: '#64748B', bg: '#F8FAFC', screen: null, isAbout: true },
      { label: 'Help & FAQ',         icon: 'help-circle-outline',        color: '#64748B', bg: '#F8FAFC', screen: null, isHelp: true },
    ],
  },
];

export default function ProfileScreen({ navigation, onLogout }) {
  const [profile, setProfile] = useState({ name: '', email: '', phone: '' });

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const auth = getAuth();
        const user = auth.currentUser;
        if (!user) return;
        const snap = await getDoc(doc(db, 'customers', user.uid));
        if (snap.exists()) {
          const d = snap.data();
          setProfile({
            name:  d.name  || user.displayName || '',
            email: d.email || user.email        || '',
            phone: d.phone || '',
          });
        } else {
          setProfile({ name: user.displayName || '', email: user.email || '', phone: '' });
        }
      } catch (e) {
        console.log('Profile fetch error:', e);
      }
    };
    fetchProfile();
  }, []);

  const handleMenuPress = (item) => {
    if (item.isAbout) {
      Alert.alert('About Hijrah Water', 'Hijrah Water provides premium water purification solutions for homes and businesses across Malaysia.', [{ text: 'OK' }]);
      return;
    }
    if (item.isHelp) {
      Alert.alert('Help & FAQ', 'For assistance, contact us:\n\nEmail: support@hijrahwater.com.my\nPhone: +603-XXXX XXXX', [{ text: 'OK' }]);
      return;
    }
    if (item.screen && navigation) {
      navigation.navigate(item.screen);
    }
  };

  const handleLogout = () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out',
        style: 'destructive',
        onPress: async () => {
          try {
            await signOut(getAuth());
            onLogout?.();
          } catch (e) {
            Alert.alert('Error', 'Failed to sign out. Please try again.');
          }
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>

        {/* Header */}
        <View style={styles.listHeader}>
          <Text style={styles.listHeaderTitle}>Profile</Text>
          <Text style={styles.listHeaderSubtitle}>Manage your account & preferences</Text>
        </View>

        {/* User Card */}
        <View style={styles.userCard}>
          <View style={styles.avatarWrap}>
            <Text style={styles.avatarText}>{getInitials(profile.name) || '?'}</Text>
          </View>
          <View style={styles.userInfo}>
            <Text style={styles.userName} numberOfLines={1}>{profile.name || 'Customer'}</Text>
            <Text style={styles.userEmail} numberOfLines={1}>{profile.email}</Text>
            {!!profile.phone && <Text style={styles.userPhone}>{profile.phone}</Text>}
          </View>
          <TouchableOpacity
            style={styles.editBtn}
            onPress={() => navigation?.navigate('EditProfile')}
            activeOpacity={0.8}
          >
            <Ionicons name="pencil-outline" size={16} color={PRIMARY} />
          </TouchableOpacity>
        </View>

        {/* Menu Sections */}
        {MENU_SECTIONS.map((section) => (
          <View key={section.title} style={styles.section}>
            <Text style={styles.sectionTitle}>{section.title}</Text>
            <View style={styles.menuCard}>
              {section.items.map((item, index) => (
                <View key={item.label}>
                  <TouchableOpacity
                    style={styles.menuRow}
                    onPress={() => handleMenuPress(item)}
                    activeOpacity={0.75}
                  >
                    <View style={[styles.menuIconWrap, { backgroundColor: item.bg }]}>
                      <Ionicons name={item.icon} size={18} color={item.color} />
                    </View>
                    <Text style={styles.menuLabel}>{item.label}</Text>
                    <Ionicons name="chevron-forward" size={16} color="#CBD5E1" />
                  </TouchableOpacity>
                  {index < section.items.length - 1 && <View style={styles.menuDivider} />}
                </View>
              ))}
            </View>
          </View>
        ))}

        {/* Sign Out */}
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout} activeOpacity={0.8}>
          <Ionicons name="log-out-outline" size={18} color="#DC2626" />
          <Text style={styles.logoutText}>Sign Out</Text>
        </TouchableOpacity>

        <Text style={styles.version}>Hijrah Water v1.0.0</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#FFFFFF' },
  scroll: { paddingBottom: 40 },

  listHeader: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 12, backgroundColor: '#FFFFFF', borderBottomWidth: 0.5, borderBottomColor: '#F1F5F9' },
  listHeaderTitle: { fontSize: 22, fontWeight: '800', color: '#0F172A' },
  listHeaderSubtitle: { fontSize: 13, color: '#64748B', marginTop: 3 },

  userCard: { flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: '#FFFFFF', marginHorizontal: 16, marginTop: 12, borderRadius: 16, padding: 14, borderWidth: 1, borderColor: '#E2E8F0' },
  avatarWrap: { width: 50, height: 50, borderRadius: 25, backgroundColor: '#DBEAFE', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  avatarText: { fontSize: 17, fontWeight: '800', color: '#1D4ED8' },
  userInfo: { flex: 1, minWidth: 0 },
  userName: { fontSize: 15, fontWeight: '800', color: '#0F172A', marginBottom: 3 },
  userEmail: { fontSize: 12, color: '#64748B', marginBottom: 2 },
  userPhone: { fontSize: 12, color: '#94A3B8' },
  editBtn: { width: 34, height: 34, borderRadius: 10, backgroundColor: '#EFF6FF', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },

  section: { marginTop: 12, paddingHorizontal: 16 },
  sectionTitle: { fontSize: 11, fontWeight: '700', color: '#94A3B8', textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 8 },
  menuCard: { backgroundColor: '#FFFFFF', borderRadius: 14, borderWidth: 1, borderColor: '#EEF2F7', overflow: 'hidden' },
  menuRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, paddingVertical: 11 },
  menuIconWrap: { width: 34, height: 34, borderRadius: 9, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  menuLabel: { flex: 1, fontSize: 14, fontWeight: '600', color: '#0F172A' },
  menuDivider: { height: 0.5, backgroundColor: '#F1F5F9' },

  logoutBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginHorizontal: 16, marginTop: 20, paddingVertical: 14, borderRadius: 14, backgroundColor: '#FEF2F2', borderWidth: 1, borderColor: '#FECACA' },
  logoutText: { fontSize: 14, fontWeight: '700', color: '#DC2626' },

  version: { textAlign: 'center', fontSize: 12, color: '#CBD5E1', marginTop: 16 },
});