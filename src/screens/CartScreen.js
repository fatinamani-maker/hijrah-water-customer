import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import { getAuth } from 'firebase/auth';
import { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  Image,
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
import { PRIMARY } from '../theme';

const PAYMENT_METHODS = [
  { id: 'online', label: 'Online Banking', icon: 'business-outline' },
  { id: 'ewallet', label: 'E-Wallet', icon: 'wallet-outline' },
  { id: 'card', label: 'Credit / Debit Card', icon: 'card-outline' },
  { id: 'cod', label: 'Cash on Delivery', icon: 'cash-outline' },
];

const STEPS = ['Cart', 'Checkout', 'Confirmation'];

export default function CartScreen({ navigation }) {
  const [step, setStep] = useState('cart');
  const [cartItems, setCartItems] = useState([]);
  const [selectedPayment, setSelectedPayment] = useState('card');
  const [address, setAddress] = useState({
    name: '', phone: '', street: '', city: '', state: '', postcode: '',
  });

  const loadCart = useCallback(async () => {
    const stored = await AsyncStorage.getItem('cart');
    setCartItems(stored ? JSON.parse(stored) : []);
  }, []);

  useFocusEffect(useCallback(() => {
    loadCart();
    setStep('cart');
  }, [loadCart]));

  useEffect(() => {
    const auth = getAuth();
    const user = auth.currentUser;
    if (user) {
      setAddress((prev) => ({ ...prev, name: user.displayName || '', phone: '' }));
    }
  }, []);

  const saveCart = async (items) => {
    setCartItems(items);
    await AsyncStorage.setItem('cart', JSON.stringify(items));
  };

  const updateQty = (cartId, delta) => {
    const updated = cartItems.map((item) =>
      item.cartId === cartId ? { ...item, qty: Math.max(1, item.qty + delta) } : item
    );
    saveCart(updated);
  };

  const removeItem = (cartId) => {
    Alert.alert('Remove Item', 'Remove this item from cart?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Remove', style: 'destructive', onPress: () => saveCart(cartItems.filter((i) => i.cartId !== cartId)) },
    ]);
  };

  const subtotal = cartItems.reduce((sum, item) => {
    const price = item.selectedType === 'rental' ? item.rentalPrice : item.price;
    return sum + price * item.qty;
  }, 0);

  const handleProceedToCheckout = () => {
    if (cartItems.length === 0) { Alert.alert('Cart Empty', 'Please add items first.'); return; }
    setStep('checkout');
  };

  const handleProceedToConfirmation = () => {
    if (!address.name.trim() || !address.phone.trim() || !address.street.trim() || !address.city.trim()) {
      Alert.alert('Required Fields Missing', 'Please fill in your name, phone, street and city.');
      return;
    }
    setStep('confirmation');
  };

  const handleOrderNow = async () => {
    const paymentLabel = PAYMENT_METHODS.find((p) => p.id === selectedPayment)?.label || selectedPayment;
    const newOrder = {
      orderId: `ORD-${Date.now()}`,
      items: cartItems,
      paymentMethod: paymentLabel,
      address,
      subtotal,
      status: 'Processing',
      createdAt: new Date().toISOString(),
    };
    const stored = await AsyncStorage.getItem('orders');
    const existing = stored ? JSON.parse(stored) : [];
    await AsyncStorage.setItem('orders', JSON.stringify([newOrder, ...existing]));
    await AsyncStorage.removeItem('cart');
    setCartItems([]);
    setStep('cart');
    Alert.alert('Order Placed! 🎉', 'Your order has been placed. Our team will contact you shortly.', [{ text: 'OK' }]);
  };

  const selectedPaymentLabel = PAYMENT_METHODS.find((p) => p.id === selectedPayment)?.label || '';

  // ─── Step Indicator ───────────────────────────────────────────────────────────
  const StepIndicator = () => {
    const currentIndex = step === 'cart' ? 0 : step === 'checkout' ? 1 : 2;
    return (
      <View style={styles.stepWrap}>
        {STEPS.map((s, i) => (
          <View key={s} style={styles.stepItem}>
            {/* connector line BEFORE dot (except first) */}
            {i > 0 && (
              <View style={[styles.stepLine, i <= currentIndex && styles.stepLineActive]} />
            )}
            <View style={styles.stepDotCol}>
              <View style={[styles.stepDot, i <= currentIndex && styles.stepDotActive]}>
                {i < currentIndex ? (
                  <Ionicons name="checkmark" size={11} color="#FFFFFF" />
                ) : (
                  <Text style={[styles.stepNum, i === currentIndex && styles.stepNumActive]}>
                    {i + 1}
                  </Text>
                )}
              </View>
              <Text style={[styles.stepLabel, i === currentIndex && styles.stepLabelActive]}>
                {s}
              </Text>
            </View>
            {/* connector line AFTER dot (except last) */}
            {i < STEPS.length - 1 && (
              <View style={[styles.stepLine, i < currentIndex && styles.stepLineActive]} />
            )}
          </View>
        ))}
      </View>
    );
  };

  // ─── Empty Cart ───────────────────────────────────────────────────────────────
  if (cartItems.length === 0 && step === 'cart') {
    return (
      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        <View style={styles.cartHeader}>
          <Text style={styles.cartHeaderTitle}>My Cart</Text>
          <Text style={styles.cartHeaderSubtitle}>Review your selected items</Text>
        </View>
        <View style={styles.emptyWrap}>
          <View style={styles.emptyIconBg}>
            <Ionicons name="cart-outline" size={48} color={PRIMARY} />
          </View>
          <Text style={styles.emptyTitle}>Your cart is empty</Text>
          <Text style={styles.emptySubtitle}>Browse our products and add items to get started</Text>
          <TouchableOpacity
            style={styles.browseBtn}
            onPress={() => navigation.navigate('Products')}
            activeOpacity={0.85}
          >
            <Ionicons name="grid-outline" size={16} color="#FFFFFF" style={{ marginRight: 6 }} />
            <Text style={styles.browseBtnText}>Browse Products</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // ─── STEP 1 — CART ────────────────────────────────────────────────────────────
  if (step === 'cart') {
    return (
      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        <View style={[styles.cartHeader, { flexDirection: 'column', alignItems: 'flex-start' }]}>
          <Text style={styles.cartHeaderTitle}>My Cart</Text>
          <Text style={styles.cartHeaderSubtitle}>Review your selected items</Text>
        </View>
        <StepIndicator />

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          {/* Order Items */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Your Order</Text>
              <TouchableOpacity onPress={() => navigation.navigate('Products')} activeOpacity={0.8}>
                <Text style={styles.addItems}>+ Add Items</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.card}>
              {cartItems.map((item, index) => (
                <View
                  key={item.cartId}
                  style={[styles.cartItem, index < cartItems.length - 1 && styles.cartItemBorder]}
                >
                  <View style={styles.cartImgWrap}>
                    <Image source={item.image} style={styles.cartImg} resizeMode="contain" />
                  </View>
                  <View style={styles.cartInfo}>
                    <View style={styles.cartTop}>
                      <Text style={styles.cartName} numberOfLines={2}>{item.name}</Text>
                      <TouchableOpacity
                        onPress={() => removeItem(item.cartId)}
                        hitSlop={8}
                        activeOpacity={0.7}
                        style={styles.trashBtn}
                      >
                        <Ionicons name="trash-outline" size={15} color="#CBD5E1" />
                      </TouchableOpacity>
                    </View>
                    <View style={styles.typeBadge}>
                      <Text style={styles.typeBadgeText}>
                        {item.selectedType === 'rental' ? 'Rental' : 'Cash'}
                      </Text>
                    </View>
                    <View style={styles.cartBottom}>
                      <Text style={styles.cartPrice}>
                        RM {item.selectedType === 'rental'
                          ? `${item.rentalPrice.toLocaleString()}/mo`
                          : item.price.toLocaleString()}
                      </Text>
                      <View style={styles.qtyRow}>
                        <TouchableOpacity
                          style={styles.qtyBtn}
                          onPress={() => updateQty(item.cartId, -1)}
                          activeOpacity={0.7}
                        >
                          <Ionicons name="remove" size={13} color="#475569" />
                        </TouchableOpacity>
                        <Text style={styles.qtyText}>{item.qty}</Text>
                        <TouchableOpacity
                          style={styles.qtyBtn}
                          onPress={() => updateQty(item.cartId, 1)}
                          activeOpacity={0.7}
                        >
                          <Ionicons name="add" size={13} color="#475569" />
                        </TouchableOpacity>
                      </View>
                    </View>
                  </View>
                </View>
              ))}
            </View>
          </View>

          {/* Price Summary */}
          <View style={[styles.section, { marginBottom: 16 }]}>
            <Text style={styles.sectionTitle}>Price Summary</Text>
            <View style={styles.summaryCard}>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Subtotal</Text>
                <Text style={styles.summaryValue}>RM {subtotal.toLocaleString()}</Text>
              </View>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Delivery Fee</Text>
                <Text style={[styles.summaryValue, styles.freeText]}>Free</Text>
              </View>
              <View style={styles.divider} />
              <View style={styles.summaryRow}>
                <Text style={styles.totalLabel}>Total</Text>
                <Text style={styles.totalValue}>RM {subtotal.toLocaleString()}</Text>
              </View>
            </View>
          </View>
        </ScrollView>

        {/* Bottom Bar */}
        <View style={styles.bottomBar}>
          <View>
            <Text style={styles.bottomCount}>
              {cartItems.length} item{cartItems.length > 1 ? 's' : ''}
            </Text>
            <Text style={styles.bottomTotal}>RM {subtotal.toLocaleString()}</Text>
          </View>
          <TouchableOpacity style={styles.nextBtn} onPress={handleProceedToCheckout} activeOpacity={0.85}>
            <Text style={styles.nextBtnText}>Proceed to Checkout</Text>
            <Ionicons name="arrow-forward" size={15} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // ─── STEP 2 — CHECKOUT ────────────────────────────────────────────────────────
  if (step === 'checkout') {
    return (
      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => setStep('cart')} activeOpacity={0.8} style={styles.backBtn}>
            <Ionicons name="chevron-back" size={18} color="#0F172A" />
          </TouchableOpacity>
          <View style={styles.headerText}>
            <Text style={styles.headerTitle}>Checkout</Text>
            <Text style={styles.headerSubtitle}>Fill in delivery details</Text>
          </View>
        </View>
        <StepIndicator />

        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <ScrollView
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.scrollContent}
          >
            {/* Delivery Address */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Delivery Address</Text>
              <View style={styles.formCard}>
                <Field
                  label="Full Name *"
                  value={address.name}
                  onChangeText={(v) => setAddress({ ...address, name: v })}
                  placeholder="e.g. Ahmad Faris"
                  autoCapitalize="words"
                />
                <Field
                  label="Phone Number *"
                  value={address.phone}
                  onChangeText={(v) => setAddress({ ...address, phone: v })}
                  placeholder="e.g. 0123456789"
                  keyboardType="phone-pad"
                  divider
                />
                <Field
                  label="Street Address *"
                  value={address.street}
                  onChangeText={(v) => setAddress({ ...address, street: v })}
                  placeholder="e.g. No 12, Jalan Bahagia"
                  divider
                />
                <Field
                  label="City *"
                  value={address.city}
                  onChangeText={(v) => setAddress({ ...address, city: v })}
                  placeholder="e.g. Kuala Lumpur"
                  divider
                />
                <Field
                  label="State"
                  value={address.state}
                  onChangeText={(v) => setAddress({ ...address, state: v })}
                  placeholder="e.g. Selangor"
                  divider
                />
                <Field
                  label="Postcode"
                  value={address.postcode}
                  onChangeText={(v) => setAddress({ ...address, postcode: v })}
                  placeholder="e.g. 47500"
                  keyboardType="numeric"
                  divider
                />
              </View>
            </View>

            {/* Payment Method */}
            <View style={[styles.section, { marginBottom: 16 }]}>
              <Text style={styles.sectionTitle}>Payment Method</Text>
              <View style={styles.card}>
                {PAYMENT_METHODS.map((method, index) => (
                  <TouchableOpacity
                    key={method.id}
                    style={[
                      styles.paymentRow,
                      index < PAYMENT_METHODS.length - 1 && styles.paymentBorder,
                    ]}
                    onPress={() => setSelectedPayment(method.id)}
                    activeOpacity={0.8}
                  >
                    <View style={[styles.radio, selectedPayment === method.id && styles.radioActive]}>
                      {selectedPayment === method.id && <View style={styles.radioDot} />}
                    </View>
                    <View style={[styles.paymentIconWrap, selectedPayment === method.id && styles.paymentIconWrapActive]}>
                      <Ionicons
                        name={method.icon}
                        size={18}
                        color={selectedPayment === method.id ? PRIMARY : '#94A3B8'}
                      />
                    </View>
                    <Text style={[
                      styles.paymentLabel,
                      selectedPayment === method.id && styles.paymentLabelActive,
                    ]}>
                      {method.label}
                    </Text>
                    {selectedPayment === method.id && (
                      <Ionicons name="checkmark-circle" size={18} color={PRIMARY} />
                    )}
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>

        {/* Bottom Bar */}
        <View style={styles.bottomBar}>
          <View>
            <Text style={styles.bottomCount}>Payment</Text>
            <Text style={styles.bottomPayment}>{selectedPaymentLabel}</Text>
          </View>
          <TouchableOpacity style={styles.nextBtn} onPress={handleProceedToConfirmation} activeOpacity={0.85}>
            <Text style={styles.nextBtnText}>Review Order</Text>
            <Ionicons name="arrow-forward" size={15} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // ─── STEP 3 — CONFIRMATION ───────────────────────────────────────────────────
  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => setStep('checkout')} activeOpacity={0.8} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={18} color="#0F172A" />
        </TouchableOpacity>
        <View style={styles.headerText}>
          <Text style={styles.headerTitle}>Order Confirmation</Text>
          <Text style={styles.headerSubtitle}>Review before placing order</Text>
        </View>
      </View>
      <StepIndicator />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Deliver To */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Deliver To</Text>
          <View style={styles.confirmCard}>
            <View style={styles.confirmRow}>
              <View style={styles.confirmIconWrap}>
                <Ionicons name="person-outline" size={16} color={PRIMARY} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.confirmName}>{address.name}</Text>
                <Text style={styles.confirmPhone}>{address.phone}</Text>
              </View>
            </View>
            <View style={styles.confirmDivider} />
            <View style={styles.confirmRow}>
              <View style={styles.confirmIconWrap}>
                <Ionicons name="location-outline" size={16} color="#94A3B8" />
              </View>
              <Text style={styles.confirmAddress}>
                {address.street}, {address.city}
                {address.state ? `, ${address.state}` : ''}
                {address.postcode ? ` ${address.postcode}` : ''}
              </Text>
            </View>
          </View>
        </View>

        {/* Order Items */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Your Order</Text>
          <View style={styles.card}>
            {cartItems.map((item, i) => (
              <View
                key={item.cartId}
                style={[styles.confirmItem, i < cartItems.length - 1 && styles.cartItemBorder]}
              >
                <View style={styles.cartImgWrap}>
                  <Image source={item.image} style={styles.cartImg} resizeMode="contain" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.cartName}>{item.name}</Text>
                  <Text style={styles.confirmItemSub}>
                    {item.selectedType === 'rental' ? 'Rental' : 'Cash'} · Qty {item.qty}
                  </Text>
                </View>
                <Text style={styles.cartPrice}>
                  RM {item.selectedType === 'rental'
                    ? `${item.rentalPrice.toLocaleString()}/mo`
                    : (item.price * item.qty).toLocaleString()}
                </Text>
              </View>
            ))}
          </View>
        </View>

        {/* Payment Details */}
        <View style={[styles.section, { marginBottom: 16 }]}>
          <Text style={styles.sectionTitle}>Payment Details</Text>
          <View style={styles.summaryCard}>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Payment Method</Text>
              <Text style={styles.summaryValue}>{selectedPaymentLabel}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Subtotal</Text>
              <Text style={styles.summaryValue}>RM {subtotal.toLocaleString()}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Delivery Fee</Text>
              <Text style={[styles.summaryValue, styles.freeText]}>Free</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.summaryRow}>
              <Text style={styles.totalLabel}>Grand Total</Text>
              <Text style={styles.totalValue}>RM {subtotal.toLocaleString()}</Text>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Bottom Bar */}
      <View style={styles.bottomBar}>
        <View>
          <Text style={styles.bottomCount}>
            {cartItems.length} item{cartItems.length > 1 ? 's' : ''}
          </Text>
          <Text style={styles.bottomTotal}>RM {subtotal.toLocaleString()}</Text>
        </View>
        <TouchableOpacity style={styles.orderBtn} onPress={handleOrderNow} activeOpacity={0.85}>
          <Text style={styles.orderBtnText}>Place Order</Text>
          <Ionicons name="checkmark" size={16} color="#FFFFFF" style={{ marginLeft: 4 }} />
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

// ─── Field Component ──────────────────────────────────────────────────────────
function Field({ label, divider, ...props }) {
  return (
    <>
      {divider && <View style={fieldS.divider} />}
      <View style={fieldS.wrap}>
        <Text style={fieldS.label}>{label}</Text>
        <TextInput
          style={fieldS.input}
          placeholderTextColor="#CBD5E1"
          autoCapitalize="none"
          autoCorrect={false}
          {...props}
        />
      </View>
    </>
  );
}

const fieldS = StyleSheet.create({
  wrap: { paddingVertical: 13 },
  divider: { height: 1, backgroundColor: '#F1F5F9', marginHorizontal: -16 },
  label: {
    fontSize: 11,
    fontWeight: '600',
    color: '#94A3B8',
    marginBottom: 6,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  input: {
    fontSize: 15,
    fontWeight: '500',
    color: '#0F172A',
    paddingVertical: 0,
  },
});

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#FFFFFF' },
  scrollContent: { paddingBottom: 20 },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  backBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 0.5,
    borderColor: '#E2E8F0',
  },
  headerText: { flex: 1 },
  headerTitle: { fontSize: 18, fontWeight: '800', color: '#0F172A', letterSpacing: -0.3 },
  headerSubtitle: { fontSize: 12, color: '#94A3B8', marginTop: 1 },

  // Cart-specific header — stacked like Products page
  cartHeader: {
    flexDirection: 'column',
    alignItems: 'flex-start',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  cartHeaderTitle: { fontSize: 22, fontWeight: '800', color: '#0F172A' },
  cartHeaderSubtitle: { fontSize: 13, color: '#64748B', marginTop: 3 },

  // Step Indicator — fixed alignment
  stepWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 24,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  stepItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  stepDotCol: {
    alignItems: 'center',
  },
  stepDot: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  stepDotActive: { backgroundColor: PRIMARY },
  stepNum: { fontSize: 11, fontWeight: '700', color: '#94A3B8' },
  stepNumActive: { color: '#FFFFFF' },
  stepLabel: { fontSize: 10, fontWeight: '600', color: '#CBD5E1' },
  stepLabelActive: { color: PRIMARY, fontWeight: '700' },
  stepLine: {
    width: 32,
    height: 2,
    backgroundColor: '#E2E8F0',
    marginBottom: 18, // aligns with dot centre
    borderRadius: 1,
  },
  stepLineActive: { backgroundColor: PRIMARY },

  // Sections & Cards
  section: { paddingHorizontal: 16, paddingTop: 20 },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: '#94A3B8',
    marginBottom: 10,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  addItems: { fontSize: 13, fontWeight: '700', color: PRIMARY },

  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E8EDF2',
    overflow: 'hidden',
    shadowColor: '#94A3B8',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },

  // Cart Item
  cartItem: { flexDirection: 'row', gap: 12, padding: 14 },
  cartItemBorder: { borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
  cartImgWrap: {
    width: 68,
    height: 68,
    borderRadius: 12,
    backgroundColor: '#F8FAFC',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    overflow: 'hidden',
  },
  cartImg: { width: '85%', height: '85%' },
  cartInfo: { flex: 1, justifyContent: 'space-between' },
  cartTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 6,
  },
  cartName: { fontSize: 14, fontWeight: '700', color: '#0F172A', flex: 1, marginRight: 8, lineHeight: 20 },
  trashBtn: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: '#F8FAFC',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  typeBadge: {
    backgroundColor: '#EFF6FF',
    borderRadius: 20,
    paddingHorizontal: 8,
    paddingVertical: 3,
    alignSelf: 'flex-start',
    marginBottom: 8,
  },
  typeBadgeText: { fontSize: 10, fontWeight: '700', color: PRIMARY, letterSpacing: 0.3 },
  cartBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cartPrice: { fontSize: 15, fontWeight: '800', color: PRIMARY },
  qtyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 0,
    backgroundColor: '#F8FAFC',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    overflow: 'hidden',
  },
  qtyBtn: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F8FAFC',
  },
  qtyText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0F172A',
    minWidth: 28,
    textAlign: 'center',
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: '#E2E8F0',
    lineHeight: 32,
    height: 32,
  },

  // Form
  formCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: '#E8EDF2',
    shadowColor: '#94A3B8',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },

  // Payment
  paymentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 14,
    paddingHorizontal: 14,
  },
  paymentBorder: { borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
  paymentIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#F8FAFC',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  paymentIconWrapActive: { backgroundColor: '#EFF6FF', borderColor: '#BFDBFE' },
  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#CBD5E1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioActive: { borderColor: PRIMARY },
  radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: PRIMARY },
  paymentLabel: { flex: 1, fontSize: 14, color: '#64748B', fontWeight: '500' },
  paymentLabelActive: { color: '#0F172A', fontWeight: '700' },

  // Summary
  summaryCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E8EDF2',
    gap: 2,
    shadowColor: '#94A3B8',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 5,
  },
  summaryLabel: { fontSize: 14, color: '#64748B', fontWeight: '400' },
  summaryValue: { fontSize: 14, fontWeight: '600', color: '#0F172A' },
  freeText: { color: '#16A34A', fontWeight: '700' },
  divider: { height: 1, backgroundColor: '#F1F5F9', marginVertical: 8 },
  totalLabel: { fontSize: 15, fontWeight: '800', color: '#0F172A' },
  totalValue: { fontSize: 20, fontWeight: '900', color: PRIMARY },

  // Confirm
  confirmCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E8EDF2',
    shadowColor: '#94A3B8',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },
  confirmRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  confirmIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: '#F8FAFC',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  confirmDivider: { height: 1, backgroundColor: '#F1F5F9', marginVertical: 12 },
  confirmName: { fontSize: 14, fontWeight: '800', color: '#0F172A' },
  confirmPhone: { fontSize: 13, color: '#64748B', marginTop: 2 },
  confirmAddress: { fontSize: 13, color: '#64748B', flex: 1, lineHeight: 20, flexShrink: 1 },
  confirmItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  confirmItemSub: { fontSize: 12, color: '#94A3B8', marginTop: 3 },

  // Empty Cart
  emptyWrap: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 10, padding: 40 },
  emptyIconBg: {
    width: 96,
    height: 96,
    borderRadius: 28,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  emptyTitle: { fontSize: 20, fontWeight: '800', color: '#0F172A', letterSpacing: -0.3 },
  emptySubtitle: { fontSize: 14, color: '#94A3B8', textAlign: 'center', lineHeight: 21 },
  browseBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: PRIMARY,
    borderRadius: 14,
    paddingHorizontal: 24,
    paddingVertical: 14,
    marginTop: 8,
  },
  browseBtnText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },

  // Bottom Bar
  bottomBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
  },
  bottomCount: { fontSize: 12, color: '#94A3B8', marginBottom: 2 },
  bottomTotal: { fontSize: 20, fontWeight: '900', color: PRIMARY, letterSpacing: -0.5 },
  bottomPayment: { fontSize: 14, fontWeight: '700', color: '#0F172A' },
  nextBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: PRIMARY,
    borderRadius: 14,
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  nextBtnText: { color: '#FFFFFF', fontSize: 14, fontWeight: '700' },
  orderBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: PRIMARY,
    borderRadius: 14,
    paddingHorizontal: 24,
    paddingVertical: 14,
  },
  orderBtnText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
});