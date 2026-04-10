import Purchases, { LOG_LEVEL } from 'react-native-purchases';
import { Platform } from 'react-native';

const REVENUE_CAT_API_KEY = Platform.select({
  ios: process.env.EXPO_PUBLIC_REVENUECAT_IOS_KEY || 'your-ios-key',
  android: process.env.EXPO_PUBLIC_REVENUECAT_ANDROID_KEY || 'your-android-key',
  default: '',
});

export const initRevenueCat = async () => {
  if (!REVENUE_CAT_API_KEY) return;
  
  try {
    Purchases.setLogLevel(LOG_LEVEL.DEBUG);
    Purchases.configure({ apiKey: REVENUE_CAT_API_KEY });
  } catch (e) {
    console.warn('RevenueCat could not be initialized. This is expected in Expo Go. Use a Development Build to test purchases.', e);
  }
};

export const getSubscriptionStatus = async () => {
  try {
    const customerInfo = await Purchases.getCustomerInfo();
    // Assuming the entitlement identifier is "pro"
    return customerInfo.entitlements.active['pro'] !== undefined;
  } catch (e) {
    console.error('Error fetching subscription status', e);
    return false;
  }
};

export const getOfferings = async () => {
  try {
    const offerings = await Purchases.getOfferings();
    if (offerings.current !== null && offerings.current.availablePackages.length !== 0) {
      return offerings.current.availablePackages;
    }
    return [];
  } catch (e) {
    console.error('Error fetching offerings', e);
    return [];
  }
};

export const purchasePackage = async (packageToPurchase: any) => {
  try {
    const { customerInfo } = await Purchases.purchasePackage(packageToPurchase);
    return customerInfo.entitlements.active['pro'] !== undefined;
  } catch (e: any) {
    if (!e.userCancelled) {
      console.error('Error purchasing package', e);
    }
    return false;
  }
};

export const restorePurchases = async () => {
  try {
    const customerInfo = await Purchases.restorePurchases();
    return customerInfo.entitlements.active['pro'] !== undefined;
  } catch (e) {
    console.error('Error restoring purchases', e);
    return false;
  }
};
