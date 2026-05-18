import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useEffect, useState } from 'react';

import CartScreen from '../screens/CartScreen';
import ComplaintsScreen from '../screens/ComplaintsScreen';
import EditProfileScreen from '../screens/EditProfileScreen';
import HomeScreen from '../screens/HomeScreen';
import LoginScreen from '../screens/LoginScreen';
import OrdersScreen from '../screens/OrdersScreen';
import ProductDetailScreen from '../screens/ProductDetailScreen';
import ProductsScreen from '../screens/ProductsScreen';
import ProfileScreen from '../screens/ProfileScreen';
import RegisterScreen from '../screens/RegisterScreen';
import SavedAddressesScreen from '../screens/SavedAddressesScreen';
import ServiceRequestScreen from '../screens/ServiceRequestScreen';
import { PRIMARY } from '../theme';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function MainTabs({ onLogout }) {
  const [cartCount, setCartCount] = useState(0);

  useEffect(() => {
    const loadCount = async () => {
      const stored = await AsyncStorage.getItem('cart');
      const cart = stored ? JSON.parse(stored) : [];
      setCartCount(cart.length);
    };
    loadCount();
    const interval = setInterval(loadCount, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: PRIMARY,
        tabBarInactiveTintColor: '#94A3B8',
        tabBarStyle: {
          backgroundColor: '#FFFFFF',
          borderTopColor: '#F1F5F9',
          borderTopWidth: 1,
          height: 80,
          paddingBottom: 8,
          paddingTop: 6,
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
        tabBarBadge: route.name === 'Cart' && cartCount > 0 ? cartCount : undefined,
        tabBarBadgeStyle: { backgroundColor: PRIMARY, fontSize: 10 },
        tabBarIcon: ({ color }) => {
          const icons = {
            Home: 'home-outline',
            Products: 'grid-outline',
            Cart: 'cart-outline',
            Orders: 'receipt-outline',
            Profile: 'person-outline',
          };
          return <Ionicons name={icons[route.name]} size={22} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Products" component={ProductsScreen} />
      <Tab.Screen name="Cart" component={CartScreen} />
      <Tab.Screen name="Orders" component={OrdersScreen} />
      <Tab.Screen name="Profile">
        {(props) => <ProfileScreen {...props} onLogout={onLogout} />}
      </Tab.Screen>
    </Tab.Navigator>
  );
}

export default function AppNavigator({ isLoggedIn, onLogin, onLogout }) {
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!isLoggedIn ? (
          <>
            <Stack.Screen name="Login"    component={(props) => <LoginScreen    {...props} onLogin={onLogin} />} />
            <Stack.Screen name="Register" component={(props) => <RegisterScreen {...props} onLogin={onLogin} />} />
          </>
        ) : (
          <>
            <Stack.Screen name="Main">
              {(props) => <MainTabs {...props} onLogout={onLogout} />}
            </Stack.Screen>
            <Stack.Screen name="ProductDetail"   component={ProductDetailScreen} />
            <Stack.Screen name="EditProfile"     component={EditProfileScreen} />
            <Stack.Screen name="SavedAddresses"  component={SavedAddressesScreen} />
            <Stack.Screen name="ServiceRequest"  component={ServiceRequestScreen} />
            <Stack.Screen name="Complaints"      component={ComplaintsScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}