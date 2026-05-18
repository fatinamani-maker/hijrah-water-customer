import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useState } from 'react';
import {
  FlatList,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PRIMARY } from '../theme';

const STATUS_COLORS = {
  Processing: { bg: '#FEF3C7', text: '#D97706', icon: 'time-outline' },
  Confirmed:  { bg: '#DBEAFE', text: '#1D4ED8', icon: 'checkmark-circle-outline' },
  Completed:  { bg: '#DCFCE7', text: '#16A34A', icon: 'checkmark-done-outline' },
  Cancelled:  { bg: '#FEE2E2', text: '#DC2626', icon: 'close-circle-outline' },
};

function formatDate(isoStr) {
  if (!isoStr) return '';
  return new Date(isoStr).toLocaleDateString('en-MY', {
    day: 'numeric', month: 'long', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

const FILTER_TABS = ['All', 'Processing', 'Completed', 'Cancelled'];

export default function OrdersScreen() {
  const [orders, setOrders] = useState([]);
  const [activeTab, setActiveTab] = useState('All');
  const [selectedOrder, setSelectedOrder] = useState(null);

  const loadOrders = useCallback(async () => {
    const stored = await AsyncStorage.getItem('orders');
    setOrders(stored ? JSON.parse(stored) : []);
  }, []);

  useFocusEffect(useCallback(() => { loadOrders(); }, [loadOrders]));

  const filtered = orders.filter((o) => activeTab === 'All' || o.status === activeTab);

  // DETAIL VIEW
  if (selectedOrder) {
    const s = STATUS_COLORS[selectedOrder.status] || STATUS_COLORS.Processing;
    return (
      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        <View style={styles.detailHeader}>
          <TouchableOpacity onPress={() => setSelectedOrder(null)} activeOpacity={0.8} style={styles.backBtn}>
            <Ionicons name="chevron-back" size={22} color="#0F172A" />
          </TouchableOpacity>
          <View style={styles.headerText}>
            <Text style={styles.headerTitle}>Order Detail</Text>
            <Text style={styles.headerSubtitle}>{selectedOrder.orderId}</Text>
          </View>
        </View>

        <ScrollView contentContainerStyle={styles.detailScroll} showsVerticalScrollIndicator={false}>

          {/* Status Banner — rapat dengan header */}
          <View style={[styles.statusBanner, { backgroundColor: s.bg }]}>
            <View style={[styles.statusIconWrap, { backgroundColor: `${s.text}20` }]}>
              <Ionicons name={s.icon} size={20} color={s.text} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.statusBannerTitle, { color: s.text }]}>{selectedOrder.status}</Text>
              <Text style={styles.statusBannerDate}>{formatDate(selectedOrder.createdAt)}</Text>
            </View>
          </View>

          {/* Items Ordered */}
          <Text style={styles.sectionLabel}>Items Ordered</Text>
          <View style={styles.detailCard}>
            {selectedOrder.items.map((item, i) => (
              <View key={i} style={[styles.orderItem, i < selectedOrder.items.length - 1 && styles.orderItemBorder]}>
                <View style={styles.orderImgWrap}>
                  <Image source={item.image} style={styles.orderImg} resizeMode="contain" />
                </View>
                <View style={styles.orderItemInfo}>
                  <Text style={styles.orderItemName}>{item.name}</Text>
                  <Text style={styles.orderItemQty}>Qty: {item.qty}</Text>
                </View>
                <Text style={styles.orderItemPrice}>
                  RM {item.selectedType === 'rental'
                    ? `${item.rentalPrice}/mo`
                    : (item.price * item.qty).toLocaleString()}
                </Text>
              </View>
            ))}
          </View>

          {/* Deliver To */}
          {selectedOrder.address && (
            <>
              <Text style={styles.sectionLabel}>Deliver To</Text>
              <View style={styles.detailCard}>
                <View style={styles.addressRow}>
                  <View style={styles.addressIconWrap}>
                    <Ionicons name="person-outline" size={15} color={PRIMARY} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.addressName}>{selectedOrder.address.name}</Text>
                    <Text style={styles.addressPhone}>{selectedOrder.address.phone}</Text>
                  </View>
                </View>
                <View style={styles.addressDivider} />
                <View style={styles.addressRow}>
                  <View style={styles.addressIconWrap}>
                    <Ionicons name="location-outline" size={15} color="#94A3B8" />
                  </View>
                  <Text style={styles.addressText}>
                    {selectedOrder.address.street}, {selectedOrder.address.city}
                    {selectedOrder.address.state ? `, ${selectedOrder.address.state}` : ''}
                    {selectedOrder.address.postcode ? ` ${selectedOrder.address.postcode}` : ''}
                  </Text>
                </View>
              </View>
            </>
          )}

          {/* Payment Info */}
          <Text style={styles.sectionLabel}>Payment Info</Text>
          <View style={[styles.detailCard, { marginBottom: 8 }]}>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Payment Method</Text>
              <Text style={styles.infoValue}>{selectedOrder.paymentMethod}</Text>
            </View>
            <View style={styles.infoSep} />
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Items ({selectedOrder.items.length})</Text>
              <Text style={styles.infoValue}>RM {selectedOrder.subtotal.toLocaleString()}</Text>
            </View>
            <View style={styles.infoSep} />
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Delivery</Text>
              <Text style={[styles.infoValue, { color: '#16A34A', fontWeight: '700' }]}>Free</Text>
            </View>
            <View style={styles.infoTotalSep} />
            <View style={styles.infoRow}>
              <Text style={styles.totalLabel}>Grand Total</Text>
              <Text style={styles.totalValue}>RM {selectedOrder.subtotal.toLocaleString()}</Text>
            </View>
          </View>

        </ScrollView>
      </SafeAreaView>
    );
  }

  // LIST VIEW
  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <View style={styles.listHeader}>
        <Text style={styles.listHeaderTitle}>My Orders</Text>
        <Text style={styles.listHeaderSubtitle}>Track your order history</Text>
      </View>

      {/* Tabs — equal width, pill style */}
      <View style={styles.tabsContainer}>
        {FILTER_TABS.map((tab) => (
          <TouchableOpacity
            key={tab}
            style={[styles.tab, activeTab === tab && styles.tabActive]}
            onPress={() => setActiveTab(tab)}
            activeOpacity={0.8}
          >
            <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>{tab}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.orderId}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyWrap}>
            <View style={styles.emptyIconBg}>
              <Ionicons name="receipt-outline" size={40} color={PRIMARY} />
            </View>
            <Text style={styles.emptyTitle}>No orders yet</Text>
            <Text style={styles.emptySubtitle}>Your order history will appear here</Text>
          </View>
        }
        renderItem={({ item }) => {
          const s = STATUS_COLORS[item.status] || STATUS_COLORS.Processing;
          const firstItem = item.items[0];
          return (
            <TouchableOpacity style={styles.orderCard} onPress={() => setSelectedOrder(item)} activeOpacity={0.8}>
              <View style={styles.orderCardTop}>
                <View style={styles.orderImgWrap}>
                  <Image source={firstItem.image} style={styles.orderImg} resizeMode="contain" />
                  {item.items.length > 1 && (
                    <View style={styles.moreBadge}>
                      <Text style={styles.moreBadgeText}>+{item.items.length - 1}</Text>
                    </View>
                  )}
                </View>
                <View style={styles.orderCardInfo}>
                  <Text style={styles.orderCardId} numberOfLines={1}>{item.orderId}</Text>
                  <Text style={styles.orderCardDate}>{formatDate(item.createdAt)}</Text>
                  <Text style={styles.orderCardMeta}>{item.items.length} item{item.items.length > 1 ? 's' : ''} · {item.paymentMethod}</Text>
                </View>
                <View style={[styles.statusBadge, { backgroundColor: s.bg }]}>
                  <Text style={[styles.statusBadgeText, { color: s.text }]}>{item.status}</Text>
                </View>
              </View>
              <View style={styles.orderCardBottom}>
                <Text style={styles.orderCardTotal}>RM {item.subtotal.toLocaleString()}</Text>
                <View style={styles.viewDetailBtn}>
                  <Text style={styles.viewDetailText}>View Detail</Text>
                  <Ionicons name="chevron-forward" size={13} color={PRIMARY} />
                </View>
              </View>
            </TouchableOpacity>
          );
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#FFFFFF' },

  listHeader: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 12 },
  listHeaderTitle: { fontSize: 22, fontWeight: '800', color: '#0F172A' },
  listHeaderSubtitle: { fontSize: 13, color: '#64748B', marginTop: 3 },

  tabsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingBottom: 12,
    gap: 6,
  },
  tab: {
    flex: 1,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingVertical: 8,
    backgroundColor: '#F8FAFC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabActive: { backgroundColor: PRIMARY, borderColor: PRIMARY },
  tabText: { fontSize: 11, fontWeight: '600', color: '#94A3B8' },
  tabTextActive: { color: '#FFFFFF', fontWeight: '700' },

  list: { paddingHorizontal: 16, paddingTop: 4, paddingBottom: 100 },

  orderCard: { backgroundColor: '#FFFFFF', borderRadius: 14, borderWidth: 1, borderColor: '#EEF2F7', padding: 14, marginBottom: 10 },
  orderCardTop: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12 },
  orderImgWrap: { width: 56, height: 56, borderRadius: 12, backgroundColor: '#F8FAFC', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#F1F5F9', position: 'relative', overflow: 'visible', flexShrink: 0 },
  orderImg: { width: 48, height: 48, borderRadius: 8 },
  moreBadge: { position: 'absolute', top: -5, right: -5, backgroundColor: PRIMARY, borderRadius: 10, paddingHorizontal: 5, paddingVertical: 1, borderWidth: 1.5, borderColor: '#FFFFFF' },
  moreBadgeText: { fontSize: 9, fontWeight: '800', color: '#FFFFFF' },
  orderCardInfo: { flex: 1, minWidth: 0 },
  orderCardId: { fontSize: 12, fontWeight: '800', color: '#0F172A', marginBottom: 3 },
  orderCardDate: { fontSize: 11, color: '#94A3B8', marginBottom: 3 },
  orderCardMeta: { fontSize: 11, color: '#64748B' },
  statusBadge: { borderRadius: 20, paddingHorizontal: 9, paddingVertical: 4, alignSelf: 'center', flexShrink: 0 },
  statusBadgeText: { fontSize: 11, fontWeight: '700' },
  orderCardBottom: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderTopWidth: 1, borderTopColor: '#F8FAFC', paddingTop: 10 },
  orderCardTotal: { fontSize: 17, fontWeight: '900', color: PRIMARY },
  viewDetailBtn: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  viewDetailText: { fontSize: 12, fontWeight: '700', color: PRIMARY },

  emptyWrap: { alignItems: 'center', marginTop: 80, gap: 12 },
  emptyIconBg: { width: 88, height: 88, borderRadius: 24, backgroundColor: '#EFF6FF', alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  emptyTitle: { fontSize: 18, fontWeight: '800', color: '#0F172A' },
  emptySubtitle: { fontSize: 14, color: '#94A3B8', textAlign: 'center' },

  // Detail
  detailHeader: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 16, paddingTop: 16, paddingBottom: 14, borderBottomWidth: 0.5, borderBottomColor: '#F1F5F9' },
  backBtn: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  headerText: { flex: 1 },
  headerTitle: { fontSize: 18, fontWeight: '800', color: '#0F172A' },
  headerSubtitle: { fontSize: 11, color: '#94A3B8', marginTop: 2 },

  detailScroll: { padding: 16, paddingBottom: 40 },

  statusBanner: { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 14, padding: 14, marginBottom: 6 },
  statusIconWrap: { width: 38, height: 38, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  statusBannerTitle: { fontSize: 15, fontWeight: '800' },
  statusBannerDate: { fontSize: 12, color: '#64748B', marginTop: 2 },

  sectionLabel: { fontSize: 11, fontWeight: '700', color: '#94A3B8', marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.8, marginTop: 16 },
  detailCard: { backgroundColor: '#FFFFFF', borderRadius: 14, borderWidth: 1, borderColor: '#E8EDF2', overflow: 'hidden' },

  orderItem: { flexDirection: 'row', gap: 12, padding: 14, alignItems: 'center' },
  orderItemBorder: { borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
  orderItemInfo: { flex: 1 },
  orderItemName: { fontSize: 14, fontWeight: '700', color: '#0F172A', marginBottom: 4 },
  orderItemQty: { fontSize: 12, color: '#94A3B8' },
  orderItemPrice: { fontSize: 14, fontWeight: '800', color: PRIMARY },

  addressRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, padding: 14 },
  addressIconWrap: { width: 30, height: 30, borderRadius: 8, backgroundColor: '#F8FAFC', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#F1F5F9' },
  addressDivider: { height: 1, backgroundColor: '#F1F5F9', marginHorizontal: 14 },
  addressName: { fontSize: 14, fontWeight: '800', color: '#0F172A' },
  addressPhone: { fontSize: 13, color: '#64748B', marginTop: 2 },
  addressText: { fontSize: 13, color: '#64748B', flex: 1, lineHeight: 20, flexShrink: 1 },

  infoRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 13 },
  infoSep: { height: 1, backgroundColor: '#F1F5F9', marginHorizontal: 16 },
  infoTotalSep: { height: 1, backgroundColor: '#E2E8F0', marginHorizontal: 16, marginVertical: 2 },
  infoLabel: { fontSize: 14, color: '#64748B' },
  infoValue: { fontSize: 14, fontWeight: '600', color: '#0F172A' },
  totalLabel: { fontSize: 15, fontWeight: '800', color: '#0F172A' },
  totalValue: { fontSize: 18, fontWeight: '900', color: PRIMARY },
});