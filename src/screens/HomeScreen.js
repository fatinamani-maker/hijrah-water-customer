import { Ionicons } from '@expo/vector-icons';
import { getAuth } from 'firebase/auth';
import { useEffect, useState } from 'react';
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PRIMARY } from '../theme';
import { PRODUCTS } from '../data/products';
import CartBar from '../components/CartBar';

const BANNERS = [
  { id: '1', title: 'Pure Water,\nBetter Life.', subtitle: 'Explore our water purifier range', bg: '#1B7EC2', icon: 'water-outline' },
  { id: '2', title: 'Schedule a\nService Today', subtitle: 'Keep your purifier running perfectly', bg: '#0D9488', icon: 'construct-outline' },
];

const CATEGORIES = [
  { id: '1', name: 'Water Purifier', icon: 'water-outline' },
  { id: '2', name: 'Outdoor Filter', icon: 'leaf-outline' },
  { id: '3', name: 'F&B System', icon: 'restaurant-outline' },
  { id: '4', name: 'Vending Machine', icon: 'cube-outline' },
];

const QUICK_ACTIONS = [
  { id: '1', label: 'Service', icon: 'construct-outline', screen: 'Profile' },
  { id: '2', label: 'Complaint', icon: 'chatbubble-ellipses-outline', screen: 'Profile' },
  { id: '3', label: 'Orders', icon: 'receipt-outline', screen: 'Orders' },
  { id: '4', label: 'Profile', icon: 'person-outline', screen: 'Profile' },
];

const FEATURED = PRODUCTS.filter((p) => p.badge).slice(0, 3);

export default function HomeScreen({ navigation }) {
  const [userName, setUserName] = useState('');
  const [activeBanner, setActiveBanner] = useState(0);

  useEffect(() => {
    const auth = getAuth();
    const user = auth.currentUser;
    if (user?.displayName) setUserName(user.displayName.split(' ')[0]);
  }, []);

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>

        {/* Top Bar */}
        <View style={styles.topBar}>
          <View>
            <Text style={styles.greeting}>{greeting()}{userName ? `, ${userName}` : ''} 👋</Text>
            <Text style={styles.subGreeting}>What are you looking for today?</Text>
          </View>
          <TouchableOpacity style={styles.notifBtn} activeOpacity={0.8}>
            <Ionicons name="notifications-outline" size={22} color="#0F172A" />
          </TouchableOpacity>
        </View>

        {/* Banner */}
        <ScrollView
          horizontal pagingEnabled
          showsHorizontalScrollIndicator={false}
          onMomentumScrollEnd={(e) => setActiveBanner(Math.round(e.nativeEvent.contentOffset.x / 332))}
          contentContainerStyle={styles.bannerScroll}
          decelerationRate="fast"
          snapToInterval={332}
        >
          {BANNERS.map((b) => (
            <View key={b.id} style={[styles.banner, { backgroundColor: b.bg }]}>
              <View style={styles.bannerContent}>
                <Text style={styles.bannerTitle}>{b.title}</Text>
                <Text style={styles.bannerSubtitle}>{b.subtitle}</Text>
                <TouchableOpacity style={styles.bannerBtn} activeOpacity={0.8} onPress={() => navigation.navigate('Products')}>
                  <Text style={[styles.bannerBtnText, { color: b.bg }]}>Explore →</Text>
                </TouchableOpacity>
              </View>
              <Ionicons name={b.icon} size={90} color="rgba(255,255,255,0.15)" style={styles.bannerBgIcon} />
            </View>
          ))}
        </ScrollView>
        <View style={styles.dotsRow}>
          {BANNERS.map((_, i) => (
            <View key={i} style={[styles.dot, i === activeBanner && styles.dotActive]} />
          ))}
        </View>

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { marginBottom: 12 }]}>Quick Actions</Text>
          <View style={styles.quickGrid}>
            {QUICK_ACTIONS.map((a) => (
              <TouchableOpacity key={a.id} style={styles.quickCard} activeOpacity={0.8} onPress={() => navigation.navigate(a.screen)}>
                <Ionicons name={a.icon} size={24} color={PRIMARY} />
                <Text style={styles.quickLabel}>{a.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Categories */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Categories</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Products')} activeOpacity={0.8}>
              <Text style={styles.seeAll}>See all</Text>
            </TouchableOpacity>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.catScroll}>
            {CATEGORIES.map((c) => (
              <TouchableOpacity key={c.id} style={styles.catCard} activeOpacity={0.8} onPress={() => navigation.navigate('Products')}>
                <Ionicons name={c.icon} size={24} color={PRIMARY} />
                <Text style={styles.catName}>{c.name}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Featured Products */}
        <View style={[styles.section, { marginBottom: 32 }]}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Featured Products</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Products')} activeOpacity={0.8}>
              <Text style={styles.seeAll}>See all</Text>
            </TouchableOpacity>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.productScroll}>
            {FEATURED.map((p) => (
              <TouchableOpacity
                key={p.id}
                style={styles.productCard}
                activeOpacity={0.8}
                onPress={() => navigation.navigate('ProductDetail', { product: p })}
              >
                <View style={styles.badgeWrap}>
                  {p.badge ? (
                    <View style={styles.badge}>
                      <Text style={styles.badgeText}>{p.badge}</Text>
                    </View>
                  ) : null}
                </View>
                <View style={styles.productImgWrap}>
                  <Image source={p.image} style={styles.productImg} resizeMode="contain" />
                </View>
                <View style={styles.productInfo}>
                  <Text style={styles.productName} numberOfLines={1}>{p.name}</Text>
                  <Text style={styles.productCat}>{p.category}</Text>
                  <Text style={styles.productPrice}>RM {p.price.toLocaleString()}</Text>
                  {p.rentalPrice && <Text style={styles.productRental}>RM {p.rentalPrice}/mo</Text>}
                </View>
                <TouchableOpacity style={styles.viewBtn} activeOpacity={0.8} onPress={() => navigation.navigate('ProductDetail', { product: p })}>
                  <Text style={styles.viewBtnText}>View Details</Text>
                </TouchableOpacity>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

      </ScrollView>
      <CartBar navigation={navigation} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F8FAFC' },
  scroll: { paddingBottom: 20 },

  topBar: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 20, paddingTop: 24, paddingBottom: 16,
  },
  greeting: { fontSize: 18, fontWeight: '800', color: '#0F172A' },
  subGreeting: { fontSize: 13, color: '#64748B', marginTop: 3 },
  notifBtn: {
    width: 40, height: 40, borderRadius: 12,
    backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center',
    borderWidth: 0.5, borderColor: '#E2E8F0',
  },

  bannerScroll: { paddingLeft: 20, paddingRight: 8 },
  banner: {
    width: 320, height: 160, borderRadius: 20, marginRight: 12,
    flexDirection: 'row', alignItems: 'center',
    paddingLeft: 22, overflow: 'hidden',
  },
  bannerContent: { flex: 1, zIndex: 1 },
  bannerTitle: { fontSize: 18, fontWeight: '900', color: '#FFFFFF', lineHeight: 24 },
  bannerSubtitle: { fontSize: 12, color: 'rgba(255,255,255,0.75)', marginTop: 6 },
  bannerBtn: {
    backgroundColor: '#FFFFFF', borderRadius: 20,
    paddingHorizontal: 14, paddingVertical: 6,
    alignSelf: 'flex-start', marginTop: 14,
  },
  bannerBtnText: { fontSize: 12, fontWeight: '700' },
  bannerBgIcon: { position: 'absolute', right: -10, bottom: -10 },
  dotsRow: { flexDirection: 'row', justifyContent: 'center', gap: 6, marginTop: 12, marginBottom: 4 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#CBD5E1' },
  dotActive: { backgroundColor: PRIMARY, width: 18, borderRadius: 3 },

  section: { paddingHorizontal: 20, marginTop: 16 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  sectionTitle: { fontSize: 16, fontWeight: '800', color: '#0F172A' },
  seeAll: { fontSize: 13, fontWeight: '700', color: PRIMARY },

  quickGrid: { flexDirection: 'row', gap: 10 },
  quickCard: {
    flex: 1, backgroundColor: '#FFFFFF', borderRadius: 14,
    paddingVertical: 16, alignItems: 'center', justifyContent: 'center', gap: 8,
    borderWidth: 0.5, borderColor: '#E2E8F0',
  },
  quickLabel: { fontSize: 11, fontWeight: '600', color: '#334155', textAlign: 'center' },

  catScroll: { gap: 10, paddingRight: 20 },
  catCard: {
    width: 90, backgroundColor: '#FFFFFF', borderRadius: 14,
    paddingVertical: 16, alignItems: 'center', gap: 8,
    borderWidth: 0.5, borderColor: '#E2E8F0',
  },
  catName: { fontSize: 10, fontWeight: '600', color: '#334155', textAlign: 'center' },

  productScroll: { gap: 12, paddingRight: 20 },
  productCard: {
    width: 160, backgroundColor: '#FFFFFF', borderRadius: 16,
    padding: 14, borderWidth: 0.5, borderColor: '#E2E8F0',
  },
  badgeWrap: { height: 24, justifyContent: 'center', marginBottom: 8 },
  badge: {
    backgroundColor: '#FEF3C7', borderRadius: 20,
    paddingHorizontal: 8, paddingVertical: 3, alignSelf: 'flex-start',
  },
  badgeText: { fontSize: 10, fontWeight: '700', color: '#D97706' },
  productImgWrap: {
    width: '100%', height: 110, borderRadius: 10,
    backgroundColor: '#F8FAFC', alignItems: 'center', justifyContent: 'center',
    marginBottom: 10, overflow: 'hidden',
  },
  productImg: { width: '100%', height: '100%' },
  productInfo: { flex: 1 },
  productName: { fontSize: 13, fontWeight: '800', color: '#0F172A', marginBottom: 2 },
  productCat: { fontSize: 11, color: '#94A3B8', marginBottom: 8 },
  productPrice: { fontSize: 14, fontWeight: '800', color: PRIMARY },
  productRental: { fontSize: 11, color: '#64748B', marginBottom: 10 },
  viewBtn: { backgroundColor: PRIMARY, borderRadius: 8, paddingVertical: 8, alignItems: 'center' },
  viewBtnText: { fontSize: 12, fontWeight: '700', color: '#FFFFFF' },
});