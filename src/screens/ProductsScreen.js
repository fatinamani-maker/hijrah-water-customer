import { Ionicons } from '@expo/vector-icons';
import { useMemo, useState } from 'react';
import {
  FlatList,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CATEGORIES, PRODUCTS } from '../data/products';
import { PRIMARY } from '../theme';
import CartBar from '../components/CartBar';

export default function ProductsScreen({ navigation }) {
  const [activeCategory, setActiveCategory] = useState('All');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    return PRODUCTS.filter((p) => {
      const matchCat = activeCategory === 'All' || p.category === activeCategory;
      const matchSearch = p.name.toLowerCase().includes(search.toLowerCase());
      return matchCat && matchSearch;
    });
  }, [activeCategory, search]);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Products</Text>
        <Text style={styles.subtitle}>Find the right water solution for you</Text>
      </View>

      {/* Search */}
      <View style={styles.searchWrap}>
        <Ionicons name="search-outline" size={18} color="#94A3B8" />
        <TextInput
          style={styles.searchInput}
          placeholder="Search products..."
          placeholderTextColor="#94A3B8"
          value={search}
          onChangeText={setSearch}
          autoCorrect={false}
        />
        {search.length > 0 && (
          <TouchableOpacity onPress={() => setSearch('')} hitSlop={10}>
            <Ionicons name="close-circle" size={18} color="#94A3B8" />
          </TouchableOpacity>
        )}
      </View>

      {/* Body — sidebar + grid */}
      <View style={styles.body}>

        {/* Sidebar Categories */}
        <View style={styles.sidebar}>
          <ScrollView showsVerticalScrollIndicator={false}>
            {CATEGORIES.map((cat) => {
              const isActive = activeCategory === cat;
              return (
                <TouchableOpacity
                  key={cat}
                  style={[styles.sideItem, isActive && styles.sideItemActive]}
                  onPress={() => setActiveCategory(cat)}
                  activeOpacity={0.8}
                >
                  {isActive && <View style={styles.sideIndicator} />}
                  <Text
                    style={[styles.sideText, isActive && styles.sideTextActive]}
                    numberOfLines={2}
                  >
                    {cat}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* Product Grid */}
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id}
          numColumns={2}
          contentContainerStyle={styles.grid}
          columnWrapperStyle={styles.row}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Ionicons name="search-outline" size={36} color="#CBD5E1" />
              <Text style={styles.emptyText}>No products found</Text>
            </View>
          }
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.card}
              activeOpacity={0.8}
              onPress={() => navigation.navigate('ProductDetail', { product: item })}
            >
              {/* Badge */}
              <View style={styles.badgeWrap}>
                {item.badge ? (
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>{item.badge}</Text>
                  </View>
                ) : null}
              </View>

              {/* Image */}
              <View style={styles.imgWrap}>
                <Image source={item.image} style={styles.img} resizeMode="contain" />
              </View>

              {/* Info */}
              <View style={styles.info}>
                <Text style={styles.name} numberOfLines={2}>{item.name}</Text>
                {item.price > 0 ? (
                  <Text style={styles.price}>RM {item.price.toLocaleString()}</Text>
                ) : (
                  <Text style={styles.priceContact}>Contact us</Text>
                )}
                <View style={styles.rentalWrap}>
                  {item.rentalPrice ? (
                    <Text style={styles.rental}>RM {item.rentalPrice}/mo</Text>
                  ) : null}
                </View>
              </View>

              <TouchableOpacity
                style={styles.viewBtn}
                activeOpacity={0.8}
                onPress={() => navigation.navigate('ProductDetail', { product: item })}
              >
                <Text style={styles.viewBtnText}>Details</Text>
              </TouchableOpacity>
            </TouchableOpacity>
          )}
        />
      </View>
      <CartBar navigation={navigation} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#FFFFFF' },

  header: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 12, backgroundColor: '#FFFFFF' },
  title: { fontSize: 22, fontWeight: '800', color: '#0F172A' },
  subtitle: { fontSize: 13, color: '#64748B', marginTop: 3 },

  searchWrap: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: '#F8FAFC', borderRadius: 12,
    borderWidth: 1, borderColor: '#E2E8F0',
    marginHorizontal: 20, marginBottom: 12,
    paddingHorizontal: 14, paddingVertical: 11,
  },
  searchInput: { flex: 1, fontSize: 14, color: '#0F172A' },

  body: { flex: 1, flexDirection: 'row' },

  sidebar: {
    width: 80,
    backgroundColor: '#FFFFFF',
    borderRightWidth: 0.5,
    borderRightColor: '#E2E8F0',
  },
  sideItem: {
    paddingVertical: 16,
    paddingHorizontal: 10,
    alignItems: 'center',
    position: 'relative',
    borderBottomWidth: 0.5,
    borderBottomColor: '#F1F5F9',
  },
  sideItemActive: { backgroundColor: '#EFF6FF' },
  sideIndicator: {
    position: 'absolute',
    left: 0, top: 0, bottom: 0,
    width: 3,
    backgroundColor: PRIMARY,
    borderRadius: 2,
  },
  sideText: {
    fontSize: 11, fontWeight: '600', color: '#94A3B8',
    textAlign: 'center', lineHeight: 15,
  },
  sideTextActive: { color: PRIMARY, fontWeight: '800' },

  grid: { padding: 10, paddingBottom: 100 },
  row: { justifyContent: 'space-between', marginBottom: 10 },

  card: {
    width: '48%', backgroundColor: '#FFFFFF',
    borderRadius: 14, padding: 10,
    borderWidth: 0.5, borderColor: '#E2E8F0',
  },

  badgeWrap: { height: 20, marginBottom: 4, justifyContent: 'center' },
  badge: {
    backgroundColor: '#FEF3C7', borderRadius: 20,
    paddingHorizontal: 7, paddingVertical: 2, alignSelf: 'flex-start',
  },
  badgeText: { fontSize: 9, fontWeight: '700', color: '#D97706' },

  imgWrap: {
    width: '100%', height: 90, borderRadius: 8,
    backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center',
    marginBottom: 8, overflow: 'hidden',
  },
  img: { width: '100%', height: '100%' },

  info: { flex: 1 },
  name: { fontSize: 12, fontWeight: '800', color: '#0F172A', marginBottom: 4, lineHeight: 16 },
  price: { fontSize: 13, fontWeight: '800', color: PRIMARY },
  priceContact: { fontSize: 11, fontWeight: '700', color: '#64748B' },

  rentalWrap: { height: 16, justifyContent: 'center', marginBottom: 8 },
  rental: { fontSize: 10, color: '#64748B' },

  viewBtn: {
    backgroundColor: PRIMARY, borderRadius: 8,
    paddingVertical: 7, alignItems: 'center',
  },
  viewBtnText: { fontSize: 11, fontWeight: '700', color: '#FFFFFF' },

  empty: { alignItems: 'center', marginTop: 60, gap: 12 },
  emptyText: { color: '#94A3B8', fontSize: 13 },
});