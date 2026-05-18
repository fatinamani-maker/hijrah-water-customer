import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { PRIMARY } from '../theme';

export default function CartBar({ navigation }) {
  const [cartItems, setCartItems] = useState([]);

  useEffect(() => {
    const loadCart = async () => {
      const stored = await AsyncStorage.getItem('cart');
      setCartItems(stored ? JSON.parse(stored) : []);
    };
    loadCart();
    const interval = setInterval(loadCart, 1000);
    return () => clearInterval(interval);
  }, []);

  if (cartItems.length === 0) return null;

  const subtotal = cartItems.reduce((sum, item) => {
    const price = item.selectedType === 'rental' ? item.rentalPrice : item.price;
    return sum + price * item.qty;
  }, 0);

  const firstItem = cartItems[0];

  return (
    <TouchableOpacity
      style={styles.bar}
      onPress={() => navigation.navigate('Cart')}
      activeOpacity={0.9}
    >
      {/* Thumbnail */}
      <View style={styles.imgWrap}>
        <Image source={firstItem.image} style={styles.img} resizeMode="contain" />
        {cartItems.length > 1 && (
          <View style={styles.countBadge}>
            <Text style={styles.countText}>+{cartItems.length - 1}</Text>
          </View>
        )}
      </View>

      {/* Info */}
      <View style={styles.info}>
        <Text style={styles.itemCount}>{cartItems.length} item{cartItems.length > 1 ? 's' : ''} in cart</Text>
        <Text style={styles.total}>RM {subtotal.toLocaleString()}</Text>
      </View>

      {/* Checkout */}
      <View style={styles.checkoutBtn}>
        <Text style={styles.checkoutText}>Checkout</Text>
        <Ionicons name="chevron-forward" size={14} color="#FFFFFF" />
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: 'absolute',
    bottom: 10,
    left: 16,
    right: 16,
    backgroundColor: PRIMARY,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 12,
    gap: 10,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 8,
  },
  imgWrap: {
    width: 44, height: 44, borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center', justifyContent: 'center',
    overflow: 'visible', position: 'relative',
  },
  img: { width: 40, height: 40, borderRadius: 8 },
  countBadge: {
    position: 'absolute', top: -6, right: -6,
    backgroundColor: '#FFFFFF', borderRadius: 10,
    paddingHorizontal: 5, paddingVertical: 1,
    minWidth: 20, alignItems: 'center',
  },
  countText: { fontSize: 10, fontWeight: '800', color: PRIMARY },
  info: { flex: 1 },
  itemCount: { fontSize: 11, color: 'rgba(255,255,255,0.8)', marginBottom: 2 },
  total: { fontSize: 16, fontWeight: '900', color: '#FFFFFF' },
  checkoutBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8,
  },
  checkoutText: { fontSize: 13, fontWeight: '700', color: '#FFFFFF' },
});