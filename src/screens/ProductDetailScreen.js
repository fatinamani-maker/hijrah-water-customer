import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import {
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PRIMARY } from '../theme';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function ProductDetailScreen({ route, navigation }) {
  const { product } = route.params;
  const [selectedType, setSelectedType] = useState('cash');
  const [quantity, setQuantity] = useState(1);

  const handleAddToCart = async () => {
  const stored = await AsyncStorage.getItem('cart');
  const cart = stored ? JSON.parse(stored) : [];
  const newItem = {
    cartId: `${product.id}-${Date.now()}`,
    id: product.id,
    name: product.name,
    image: product.image,
    price: product.price,
    rentalPrice: product.rentalPrice,
    selectedType,
    qty: quantity,
  };
  const updated = [...cart, newItem];
  await AsyncStorage.setItem('cart', JSON.stringify(updated));
  Alert.alert('Added to Cart', `${product.name} has been added to your cart.`);
};

  const handleBuyNow = () => {
    Alert.alert('Buy Now', 'Proceeding to checkout...');
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>

      {/* Scrollable Content */}
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>

        {/* Image Section */}
        <View style={styles.imgSection}>
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()} activeOpacity={0.8}>
            <Ionicons name="chevron-back" size={22} color="#0F172A" />
          </TouchableOpacity>
          <Image source={product.image} style={styles.productImg} resizeMode="contain" />
          {product.badge && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{product.badge}</Text>
            </View>
          )}
        </View>

        {/* Product Info */}
        <View style={styles.infoSection}>

          {/* Name & Category */}
          <Text style={styles.category}>{product.category}</Text>
          <Text style={styles.name}>{product.name}</Text>

          {/* Price */}
          <View style={styles.priceRow}>
            {product.price > 0 ? (
              <View>
                {product.originalPrice && (
                  <Text style={styles.originalPrice}>RM {product.originalPrice.toLocaleString()}</Text>
                )}
                <Text style={styles.price}>RM {product.price.toLocaleString()}</Text>
              </View>
            ) : (
              <Text style={styles.priceContact}>Contact us for pricing</Text>
            )}
            {product.rentalPrice && (
              <View style={styles.rentalBadge}>
                <Text style={styles.rentalText}>RM {product.rentalPrice}/mo × {product.rentalMonths} months</Text>
              </View>
            )}
          </View>

          {/* Purchase Type */}
          {product.price > 0 && product.rentalPrice && (
            <View style={styles.typeSection}>
              <Text style={styles.sectionLabel}>Purchase Type</Text>
              <View style={styles.typeRow}>
                <TouchableOpacity
                  style={[styles.typeBtn, selectedType === 'cash' && styles.typeBtnActive]}
                  onPress={() => setSelectedType('cash')}
                  activeOpacity={0.8}
                >
                  <Text style={[styles.typeBtnText, selectedType === 'cash' && styles.typeBtnTextActive]}>Cash</Text>
                  <Text style={[styles.typeBtnPrice, selectedType === 'cash' && styles.typeBtnTextActive]}>
                    RM {product.price.toLocaleString()}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.typeBtn, selectedType === 'rental' && styles.typeBtnActive]}
                  onPress={() => setSelectedType('rental')}
                  activeOpacity={0.8}
                >
                  <Text style={[styles.typeBtnText, selectedType === 'rental' && styles.typeBtnTextActive]}>Rental</Text>
                  <Text style={[styles.typeBtnPrice, selectedType === 'rental' && styles.typeBtnTextActive]}>
                    RM {product.rentalPrice}/mo
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

          {/* Description */}
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Description</Text>
            <Text style={styles.description}>{product.description}</Text>
          </View>

          {/* Features */}
          {product.features?.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionLabel}>Features</Text>
              <View style={styles.featuresWrap}>
                {product.features.map((f, i) => (
                  <View key={i} style={styles.featureItem}>
                    <Ionicons name="checkmark-circle" size={16} color={PRIMARY} />
                    <Text style={styles.featureText}>{f}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* Specs */}
          {product.specs?.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionLabel}>Specifications</Text>
              <View style={styles.specsCard}>
                {product.specs.map((s, i) => (
                  <View key={i} style={[styles.specRow, i < product.specs.length - 1 && styles.specDivider]}>
                    <Text style={styles.specLabel}>{s.label}</Text>
                    <Text style={styles.specValue}>{s.value}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          <View style={{ height: 100 }} />
        </View>
      </ScrollView>

      {/* Bottom Bar */}
      <View style={styles.bottomBar}>
        {product.price > 0 ? (
          <>
            <View style={styles.qtyWrap}>
              <TouchableOpacity
                style={styles.qtyBtn}
                onPress={() => setQuantity(Math.max(1, quantity - 1))}
                activeOpacity={0.8}
              >
                <Ionicons name="remove" size={18} color="#0F172A" />
              </TouchableOpacity>
              <Text style={styles.qtyText}>{quantity}</Text>
              <TouchableOpacity
                style={styles.qtyBtn}
                onPress={() => setQuantity(quantity + 1)}
                activeOpacity={0.8}
              >
                <Ionicons name="add" size={18} color="#0F172A" />
              </TouchableOpacity>
            </View>
            <TouchableOpacity style={styles.cartBtn} onPress={handleAddToCart} activeOpacity={0.85}>
              <Ionicons name="cart-outline" size={18} color="#FFFFFF" />
              <Text style={styles.cartBtnText}>Add to Cart</Text>
            </TouchableOpacity>
          </>
        ) : (
          <TouchableOpacity style={[styles.cartBtn, { flex: 1 }]} onPress={() => Alert.alert('Contact Us', 'Please contact our sales team for pricing.')} activeOpacity={0.85}>
            <Ionicons name="call-outline" size={18} color="#FFFFFF" />
            <Text style={styles.cartBtnText}>Contact Us</Text>
          </TouchableOpacity>
        )}
      </View>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#FFFFFF' },
  scroll: { paddingBottom: 20 },

  imgSection: {
    backgroundColor: '#F8FAFC',
    height: 300,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  backBtn: {
    position: 'absolute', top: 16, left: 16,
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center',
    borderWidth: 0.5, borderColor: '#E2E8F0',
    zIndex: 10,
  },
  productImg: { width: '75%', height: '85%' },
  badge: {
    position: 'absolute', top: 16, right: 16,
    backgroundColor: '#FEF3C7', borderRadius: 20,
    paddingHorizontal: 12, paddingVertical: 5,
  },
  badgeText: { fontSize: 11, fontWeight: '700', color: '#D97706' },

  infoSection: { padding: 20 },

  category: { fontSize: 12, color: '#94A3B8', fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 6 },
  name: { fontSize: 24, fontWeight: '800', color: '#0F172A', marginBottom: 14 },

  priceRow: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 20 },
  originalPrice: { fontSize: 13, color: '#94A3B8', textDecorationLine: 'line-through', marginBottom: 2 },
  price: { fontSize: 28, fontWeight: '900', color: PRIMARY },
  priceContact: { fontSize: 18, fontWeight: '700', color: '#64748B' },
  rentalBadge: {
    backgroundColor: '#EFF6FF', borderRadius: 10,
    paddingHorizontal: 10, paddingVertical: 6,
    alignItems: 'flex-end',
  },
  rentalText: { fontSize: 12, fontWeight: '700', color: PRIMARY },

  typeSection: { marginBottom: 20 },
  typeRow: { flexDirection: 'row', gap: 12, marginTop: 10 },
  typeBtn: {
    flex: 1, borderRadius: 12, borderWidth: 1.5, borderColor: '#E2E8F0',
    padding: 14, alignItems: 'center', backgroundColor: '#FFFFFF',
  },
  typeBtnActive: { borderColor: PRIMARY, backgroundColor: '#EFF6FF' },
  typeBtnText: { fontSize: 13, fontWeight: '700', color: '#64748B', marginBottom: 4 },
  typeBtnTextActive: { color: PRIMARY },
  typeBtnPrice: { fontSize: 16, fontWeight: '800', color: '#64748B' },

  section: { marginBottom: 24 },
  sectionLabel: { fontSize: 13, fontWeight: '800', color: '#0F172A', marginBottom: 12, textTransform: 'uppercase', letterSpacing: 0.5 },

  description: { fontSize: 14, color: '#475569', lineHeight: 22 },

  featuresWrap: { gap: 10 },
  featureItem: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  featureText: { fontSize: 14, color: '#334155', flex: 1 },

  specsCard: {
    backgroundColor: '#F8FAFC', borderRadius: 14,
    borderWidth: 0.5, borderColor: '#E2E8F0', overflow: 'hidden',
  },
  specRow: { flexDirection: 'row', justifyContent: 'space-between', padding: 14 },
  specDivider: { borderBottomWidth: 0.5, borderBottomColor: '#E2E8F0' },
  specLabel: { fontSize: 13, color: '#64748B', flex: 1 },
  specValue: { fontSize: 13, fontWeight: '600', color: '#0F172A', flex: 1, textAlign: 'right' },

  bottomBar: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    paddingHorizontal: 20, paddingVertical: 14,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 0.5, borderTopColor: '#E2E8F0',
  },
  qtyWrap: {
    flexDirection: 'row', alignItems: 'center', gap: 16,
    backgroundColor: '#F8FAFC', borderRadius: 12,
    paddingHorizontal: 12, paddingVertical: 10,
    borderWidth: 0.5, borderColor: '#E2E8F0',
  },
  qtyBtn: { padding: 4 },
  qtyText: { fontSize: 16, fontWeight: '800', color: '#0F172A', minWidth: 24, textAlign: 'center' },
  cartBtn: {
    flex: 1, backgroundColor: PRIMARY, borderRadius: 12,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 8, paddingVertical: 14,
  },
  cartBtnText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
});