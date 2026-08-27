import React from 'react';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {ErrorBoundary} from '@core/errors/ErrorBoundary';
import {EmptyState} from '@ds/components/EmptyState';
import {useTheme} from '@ds/theme/ThemeProvider';
import {DoctorListScreen} from '@features/consultation';
import {ProductListScreen} from '@features/shop';
import {TimelineScreen} from '@features/records';
import {lazyScreen} from './lazyScreen';
import type {
  ConsultationStackParamList,
  RecordsStackParamList,
  RootTabParamList,
  SettingsStackParamList,
  ShopStackParamList,
} from './types';

/**
 * List screens are the entry point of each tab and load eagerly. Everything
 * behind a tap is deferred — see `lazyScreen` for why that helps even though
 * Metro ships a single bundle.
 */
const DoctorDetailScreen = lazyScreen(
  () => import('@features/consultation/screens/DoctorDetailScreen.lazy'),
);
const UpcomingConsultationsScreen = lazyScreen(
  () => import('@features/consultation/screens/UpcomingConsultationsScreen.lazy'),
);
const ProductDetailScreen = lazyScreen(
  () => import('@features/shop/screens/ProductDetailScreen.lazy'),
);
const CartScreen = lazyScreen(() => import('@features/shop/screens/CartScreen.lazy'));
const CheckoutSummaryScreen = lazyScreen(
  () => import('@features/shop/screens/CheckoutSummaryScreen.lazy'),
);
const WishlistScreen = lazyScreen(() => import('@features/shop/screens/WishlistScreen.lazy'));
const OrdersScreen = lazyScreen(() => import('@features/shop/screens/OrdersScreen.lazy'));
const RecordDetailScreen = lazyScreen(
  () => import('@features/records/screens/RecordDetailScreen.lazy'),
);
const SettingsScreen = lazyScreen(() => import('@features/settings/screens/SettingsScreen.lazy'));

const ConsultStack = createNativeStackNavigator<ConsultationStackParamList>();
const ShopStack = createNativeStackNavigator<ShopStackParamList>();
const RecordsStack = createNativeStackNavigator<RecordsStackParamList>();
const SettingsStack = createNativeStackNavigator<SettingsStackParamList>();
const Tabs = createBottomTabNavigator<RootTabParamList>();

/**
 * Each tab gets its own error boundary: a crash inside Shop leaves
 * Consultations and Records usable instead of blanking the app.
 */
const withBoundary = (children: React.ReactNode) => (
  <ErrorBoundary
    fallback={(error, reset) => (
      <EmptyState
        title="This section ran into a problem"
        description={error.userMessage}
        actionLabel="Try again"
        onAction={reset}
      />
    )}>
    {children}
  </ErrorBoundary>
);

const ConsultNavigator = () =>
  withBoundary(
    <ConsultStack.Navigator>
      <ConsultStack.Screen
        name="DoctorList"
        component={DoctorListScreen}
        options={{title: 'Consult'}}
      />
      <ConsultStack.Screen
        name="DoctorDetail"
        component={DoctorDetailScreen}
        options={{title: 'Doctor'}}
      />
      <ConsultStack.Screen
        name="UpcomingConsultations"
        component={UpcomingConsultationsScreen}
        options={{title: 'Upcoming'}}
      />
    </ConsultStack.Navigator>,
  );

const ShopNavigator = () =>
  withBoundary(
    <ShopStack.Navigator>
      <ShopStack.Screen name="ProductList" component={ProductListScreen} options={{title: 'Shop'}} />
      <ShopStack.Screen name="ProductDetail" component={ProductDetailScreen} options={{title: 'Product'}} />
      <ShopStack.Screen name="Cart" component={CartScreen} options={{title: 'Cart'}} />
      <ShopStack.Screen name="CheckoutSummary" component={CheckoutSummaryScreen} options={{title: 'Checkout'}} />
      <ShopStack.Screen name="Wishlist" component={WishlistScreen} options={{title: 'Saved'}} />
      <ShopStack.Screen name="Orders" component={OrdersScreen} options={{title: 'Orders'}} />
    </ShopStack.Navigator>,
  );

const RecordsNavigator = () =>
  withBoundary(
    <RecordsStack.Navigator>
      <RecordsStack.Screen name="Timeline" component={TimelineScreen} options={{title: 'Records'}} />
      <RecordsStack.Screen name="RecordDetail" component={RecordDetailScreen} options={{title: 'Record'}} />
    </RecordsStack.Navigator>,
  );

const SettingsNavigator = () =>
  withBoundary(
    <SettingsStack.Navigator>
      <SettingsStack.Screen
        name="Settings"
        component={SettingsScreen}
        options={{title: 'Settings'}}
      />
    </SettingsStack.Navigator>,
  );

export const RootNavigator = () => {
  const theme = useTheme();
  return (
    <Tabs.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.colors.accent,
        tabBarInactiveTintColor: theme.colors.textSecondary,
        tabBarStyle: {backgroundColor: theme.colors.surface, borderTopColor: theme.colors.border},
      }}>
      <Tabs.Screen
        name="ConsultTab"
        component={ConsultNavigator}
        options={{title: 'Consult', tabBarAccessibilityLabel: 'Consultations tab'}}
      />
      <Tabs.Screen
        name="ShopTab"
        component={ShopNavigator}
        options={{title: 'Shop', tabBarAccessibilityLabel: 'Shop tab'}}
      />
      <Tabs.Screen
        name="RecordsTab"
        component={RecordsNavigator}
        options={{title: 'Records', tabBarAccessibilityLabel: 'Health records tab'}}
      />
      <Tabs.Screen
        name="SettingsTab"
        component={SettingsNavigator}
        options={{title: 'Settings', tabBarAccessibilityLabel: 'Settings tab'}}
      />
    </Tabs.Navigator>
  );
};
