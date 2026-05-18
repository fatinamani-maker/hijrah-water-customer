import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useState } from 'react';
import {
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Modal,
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

const STORAGE_KEY = 'saved_addresses';

function genId() {
  return Date.now().toString();
}

const EMPTY_FORM = { label: '', name: '', phone: '', street: '', city: '', state: '', postcode: '' };

export default function SavedAddressesScreen({ navigation }) {
  const [addresses, setAddresses] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const loadAddresses = useCallback(async () => {
    const stored = await AsyncStorage.getItem(STORAGE_KEY);
    setAddresses(stored ? JSON.parse(stored) : []);
  }, []);

  // Load on mount
  useState(() => { loadAddresses(); }, []);

  const saveToStorage = async (list) => {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    setAddresses(list);
  };

  const updateForm = (key, val) => setForm((f) => ({ ...f, [key]: val }));

  const openAdd = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setModalVisible(true);
  };

  const openEdit = (addr) => {
    setEditingId(addr.id);
    setForm({ label: addr.label, name: addr.name, phone: addr.phone, street: addr.street, city: addr.city, state: addr.state, postcode: addr.postcode });
    setModalVisible(true);
  };

  const handleSave = async () => {
    if (!form.name.trim() || !form.street.trim() || !form.city.trim()) {
      Alert.alert('Required', 'Please fill in Name, Street, and City.');
      return;
    }
    let updated;
    if (editingId) {
      updated = addresses.map((a) => a.id === editingId ? { ...a, ...form } : a);
    } else {
      const newAddr = { id: genId(), isDefault: addresses.length === 0, ...form };
      updated = [...addresses, newAddr];
    }
    await saveToStorage(updated);
    setModalVisible(false);
  };

  const handleDelete = (id) => {
    Alert.alert('Delete Address', 'Remove this address?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive',
        onPress: async () => {
          const updated = addresses.filter((a) => a.id !== id);
          await saveToStorage(updated);
        },
      },
    ]);
  };

  const setDefault = async (id) => {
    const updated = addresses.map((a) => ({ ...a, isDefault: a.id === id }));
    await saveToStorage(updated);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn} activeOpacity={0.8}>
          <Ionicons name="chevron-back" size={22} color="#0F172A" />
        </TouchableOpacity>
        <View style={styles.headerText}>
          <Text style={styles.headerTitle}>Saved Addresses</Text>
          <Text style={styles.headerSub}>Manage your delivery addresses</Text>
        </View>
        <TouchableOpacity onPress={openAdd} style={styles.addBtn} activeOpacity={0.8}>
          <Ionicons name="add" size={22} color={PRIMARY} />
        </TouchableOpacity>
      </View>

      <FlatList
        data={addresses}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyWrap}>
            <View style={styles.emptyIconBg}>
              <Ionicons name="location-outline" size={38} color={PRIMARY} />
            </View>
            <Text style={styles.emptyTitle}>No addresses yet</Text>
            <Text style={styles.emptySub}>Tap + to add a delivery address</Text>
            <TouchableOpacity style={styles.emptyAddBtn} onPress={openAdd} activeOpacity={0.8}>
              <Text style={styles.emptyAddBtnText}>Add Address</Text>
            </TouchableOpacity>
          </View>
        }
        renderItem={({ item }) => (
          <View style={[styles.addrCard, item.isDefault && styles.addrCardDefault]}>
            <View style={styles.addrTop}>
              <View style={styles.addrIconWrap}>
                <Ionicons name="location" size={18} color={item.isDefault ? PRIMARY : '#94A3B8'} />
              </View>
              <View style={{ flex: 1 }}>
                {!!item.label && <Text style={styles.addrLabel}>{item.label}</Text>}
                <Text style={styles.addrName}>{item.name}</Text>
                {!!item.phone && <Text style={styles.addrPhone}>{item.phone}</Text>}
                <Text style={styles.addrStreet}>
                  {item.street}, {item.city}{item.state ? `, ${item.state}` : ''}{item.postcode ? ` ${item.postcode}` : ''}
                </Text>
              </View>
              {item.isDefault && (
                <View style={styles.defaultBadge}>
                  <Text style={styles.defaultBadgeText}>Default</Text>
                </View>
              )}
            </View>
            <View style={styles.addrActions}>
              {!item.isDefault && (
                <TouchableOpacity onPress={() => setDefault(item.id)} style={styles.actionBtn} activeOpacity={0.8}>
                  <Text style={styles.actionBtnText}>Set Default</Text>
                </TouchableOpacity>
              )}
              <TouchableOpacity onPress={() => openEdit(item)} style={styles.actionBtn} activeOpacity={0.8}>
                <Ionicons name="pencil-outline" size={14} color="#64748B" />
                <Text style={styles.actionBtnText}>Edit</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => handleDelete(item.id)} style={styles.actionBtn} activeOpacity={0.8}>
                <Ionicons name="trash-outline" size={14} color="#DC2626" />
                <Text style={[styles.actionBtnText, { color: '#DC2626' }]}>Delete</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      />

      {/* Add / Edit Modal */}
      <Modal visible={modalVisible} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setModalVisible(false)}>
        <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
          <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
            <View style={styles.modalHeader}>
              <TouchableOpacity onPress={() => setModalVisible(false)} style={styles.backBtn} activeOpacity={0.8}>
                <Ionicons name="close" size={22} color="#0F172A" />
              </TouchableOpacity>
              <Text style={styles.modalTitle}>{editingId ? 'Edit Address' : 'New Address'}</Text>
              <TouchableOpacity onPress={handleSave} activeOpacity={0.8}>
                <Text style={styles.saveText}>Save</Text>
              </TouchableOpacity>
            </View>
            <ScrollView contentContainerStyle={styles.modalScroll} showsVerticalScrollIndicator={false}>
              {[
                { key: 'label', label: 'Label (e.g. Home, Office)', placeholder: 'Home', icon: 'pricetag-outline' },
                { key: 'name',  label: 'Recipient Name *',          placeholder: 'Full name',   icon: 'person-outline' },
                { key: 'phone', label: 'Phone Number',              placeholder: '0123456789',  icon: 'call-outline', keyboardType: 'phone-pad' },
                { key: 'street',   label: 'Street Address *', placeholder: 'No, Street', icon: 'map-outline' },
                { key: 'city',     label: 'City *',           placeholder: 'City',        icon: 'business-outline' },
                { key: 'state',    label: 'State',            placeholder: 'State',       icon: 'navigate-outline' },
                { key: 'postcode', label: 'Postcode',         placeholder: '12345',       icon: 'mail-outline', keyboardType: 'numeric' },
              ].map((field, i) => (
                <View key={field.key} style={[styles.fieldWrap, i > 0 && { marginTop: 14 }]}>
                  <Text style={styles.label}>{field.label}</Text>
                  <View style={styles.inputRow}>
                    <Ionicons name={field.icon} size={16} color="#94A3B8" style={styles.inputIcon} />
                    <TextInput
                      style={styles.input}
                      value={form[field.key]}
                      onChangeText={(v) => updateForm(field.key, v)}
                      placeholder={field.placeholder}
                      placeholderTextColor="#CBD5E1"
                      keyboardType={field.keyboardType || 'default'}
                      autoCapitalize={field.key === 'postcode' ? 'none' : 'words'}
                    />
                  </View>
                </View>
              ))}
            </ScrollView>
          </KeyboardAvoidingView>
        </SafeAreaView>
      </Modal>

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
  addBtn: { width: 36, height: 36, borderRadius: 10, backgroundColor: '#EFF6FF', alignItems: 'center', justifyContent: 'center' },

  list: { padding: 16, paddingBottom: 40, gap: 12 },

  addrCard: { backgroundColor: '#FFFFFF', borderRadius: 14, borderWidth: 1, borderColor: '#EEF2F7', padding: 14 },
  addrCardDefault: { borderColor: PRIMARY, borderWidth: 1.5 },
  addrTop: { flexDirection: 'row', gap: 10, marginBottom: 12 },
  addrIconWrap: { width: 36, height: 36, borderRadius: 10, backgroundColor: '#F8FAFC', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#F1F5F9', flexShrink: 0 },
  addrLabel: { fontSize: 10, fontWeight: '700', color: PRIMARY, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 3 },
  addrName: { fontSize: 14, fontWeight: '700', color: '#0F172A', marginBottom: 2 },
  addrPhone: { fontSize: 12, color: '#64748B', marginBottom: 3 },
  addrStreet: { fontSize: 12, color: '#64748B', lineHeight: 18 },
  defaultBadge: { backgroundColor: '#EFF6FF', borderRadius: 20, paddingHorizontal: 8, paddingVertical: 3, alignSelf: 'flex-start', flexShrink: 0 },
  defaultBadgeText: { fontSize: 10, fontWeight: '700', color: PRIMARY },

  addrActions: { flexDirection: 'row', gap: 6, borderTopWidth: 0.5, borderTopColor: '#F1F5F9', paddingTop: 10 },
  actionBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8, backgroundColor: '#F8FAFC', borderWidth: 0.5, borderColor: '#E2E8F0' },
  actionBtnText: { fontSize: 12, fontWeight: '600', color: '#64748B' },

  emptyWrap: { alignItems: 'center', marginTop: 80, gap: 10 },
  emptyIconBg: { width: 80, height: 80, borderRadius: 20, backgroundColor: '#EFF6FF', alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  emptyTitle: { fontSize: 17, fontWeight: '800', color: '#0F172A' },
  emptySub: { fontSize: 13, color: '#94A3B8' },
  emptyAddBtn: { backgroundColor: PRIMARY, borderRadius: 12, paddingHorizontal: 24, paddingVertical: 12, marginTop: 8 },
  emptyAddBtnText: { fontSize: 14, fontWeight: '700', color: '#FFFFFF' },

  modalHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingTop: 16, paddingBottom: 14, borderBottomWidth: 0.5, borderBottomColor: '#F1F5F9' },
  modalTitle: { fontSize: 16, fontWeight: '800', color: '#0F172A' },
  saveText: { fontSize: 15, fontWeight: '700', color: PRIMARY },
  modalScroll: { padding: 20, paddingBottom: 40 },

  fieldWrap: {},
  label: { fontSize: 11, fontWeight: '700', color: '#64748B', marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 },
  inputRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F8FAFC', borderRadius: 10, borderWidth: 1, borderColor: '#E2E8F0', paddingHorizontal: 12, height: 46 },
  inputIcon: { marginRight: 8 },
  input: { flex: 1, fontSize: 14, color: '#0F172A', fontWeight: '500' },
});