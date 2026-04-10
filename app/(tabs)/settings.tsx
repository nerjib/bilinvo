import * as React from 'react';
import { View, StyleSheet, TouchableOpacity, ScrollView, SafeAreaView, Platform, useColorScheme, Alert, Switch } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors } from '@/constants/theme';
import { Globe, CreditCard, ChevronRight, Bell, Shield, Info, LogOut, Sparkles } from 'lucide-react-native';
import { useCurrency } from '@/lib/currency';
import { getSubscriptionStatus } from '@/lib/purchases';
import { supabase } from '@/lib/supabase';
import { useRouter, useFocusEffect } from 'expo-router';
import Animated, { FadeInUp } from 'react-native-reanimated';

export default function SettingsScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme as 'light' | 'dark'];
  const { currency, updateCurrency, allCurrencies } = useCurrency();
  const [isPro, setIsPro] = React.useState(false);
  const [notificationsEnabled, setNotificationsEnabled] = React.useState(false);

  React.useEffect(() => {
    loadSettings();
  }, []);

  async function loadSettings() {
    const saved = await AsyncStorage.getItem('@bilinvo_notifications');
    if (saved !== null) {
      setNotificationsEnabled(JSON.parse(saved));
    }
  }

  const toggleNotifications = async (value: boolean) => {
    setNotificationsEnabled(value);
    await AsyncStorage.setItem('@bilinvo_notifications', JSON.stringify(value));
  };

  useFocusEffect(
    React.useCallback(() => {
      checkProStatus();
    }, [])
  );

  async function checkProStatus() {
    const status = await getSubscriptionStatus();
    setIsPro(status);
  }

  async function handleSignOut() {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      { 
        text: 'Sign Out', 
        style: 'destructive',
        onPress: async () => {
          await supabase.auth.signOut();
          router.replace('/login');
        }
      }
    ]);
  }

  const renderSettingItem = ({ icon: Icon, label, value, onPress, color }: any) => (
    <TouchableOpacity 
      style={[styles.item, { backgroundColor: colors.card, borderColor: colors.border }]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={[styles.iconContainer, { backgroundColor: color || 'rgba(10, 132, 255, 0.1)' }]}>
        <Icon size={20} color={color ? '#FFF' : colors.tint} />
      </View>
      <ThemedText style={styles.label}>{label}</ThemedText>
      <View style={styles.valueContainer}>
        {label === 'Notifications' ? (
          <Switch
            value={notificationsEnabled}
            onValueChange={toggleNotifications}
            trackColor={{ false: '#767577', true: colors.tint }}
            thumbColor={Platform.OS === 'ios' ? undefined : '#f4f3f4'}
          />
        ) : (
          <>
            {value && <ThemedText style={styles.value}>{value}</ThemedText>}
            <ChevronRight size={16} color={colors.icon} />
          </>
        )}
      </View>
    </TouchableOpacity>
  );

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={{ flex: 1 }}>
        <ScrollView style={styles.scrollView} contentContainerStyle={styles.contentContainer}>
          <Animated.View entering={FadeInUp.delay(100)} style={styles.header}>
            <ThemedText type="title">Settings</ThemedText>
          </Animated.View>

          <Animated.View entering={FadeInUp.delay(200)} style={styles.section}>
            <ThemedText style={styles.sectionTitle}>Subscription</ThemedText>
            {renderSettingItem({
              icon: CreditCard,
              label: 'Bilinvo Plan',
              value: isPro ? 'Pro Plan' : 'Free Plan',
              onPress: () => !isPro && router.push('/paywall'),
            })}
          </Animated.View>

          <Animated.View entering={FadeInUp.delay(250)} style={styles.section}>
            <ThemedText style={styles.sectionTitle}>Branding</ThemedText>
            {renderSettingItem({
              icon: Sparkles,
              label: 'Brand Identity',
              value: isPro ? 'Customized' : 'Upgrade to Pro',
              onPress: () => router.push('/brand'),
            })}
          </Animated.View>

          <Animated.View entering={FadeInUp.delay(300)} style={styles.section}>
            <ThemedText style={styles.sectionTitle}>Preferences</ThemedText>
            {renderSettingItem({
              icon: Globe,
              label: 'Default Currency',
              value: `${currency.code} (${currency.symbol})`,
              onPress: () => {
                // Cycle through currencies for now as a simple toggle
                const currentIndex = allCurrencies.findIndex(c => c.code === currency.code);
                const nextIndex = (currentIndex + 1) % allCurrencies.length;
                updateCurrency(allCurrencies[nextIndex]);
              },
            })}
            {renderSettingItem({
              icon: Bell,
              label: 'Notifications',
              onPress: () => {},
            })}
          </Animated.View>

          <Animated.View entering={FadeInUp.delay(400)} style={styles.section}>
            <ThemedText style={styles.sectionTitle}>Security & Info</ThemedText>
            {renderSettingItem({
              icon: Shield,
              label: 'Privacy Policy',
              onPress: () => router.push('/privacy'),
            })}
            {renderSettingItem({
              icon: Info,
              label: 'About Bilinvo',
              value: 'v1.0.0',
              onPress: () => router.push('/about'),
            })}
            {renderSettingItem({
              icon: LogOut,
              label: 'Sign Out',
              onPress: handleSignOut,
              color: colors.danger,
            })}
          </Animated.View>
        </ScrollView>
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  contentContainer: {
    padding: 20,
  },
  header: {
    marginTop: Platform.OS === 'android' ? 40 : 0,
    marginBottom: 32,
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#8E8E93',
    textTransform: 'uppercase',
    marginBottom: 12,
    marginLeft: 4,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 8,
  },
  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  label: {
    flex: 1,
    fontSize: 16,
  },
  valueContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  value: {
    fontSize: 15,
    opacity: 0.6,
  },
});
