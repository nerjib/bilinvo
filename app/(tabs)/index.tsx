import * as React from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity, SafeAreaView, Platform, useColorScheme, RefreshControl } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { Plus, Clock, CheckCircle } from 'lucide-react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors } from '@/constants/theme';
import { InvoiceCard } from '@/components/InvoiceCard';
import Animated, { FadeInUp, FadeInDown } from 'react-native-reanimated';

import { Invoice, fetchInvoices } from '@/lib/api';
import { useFocusEffect } from 'expo-router';

export default function DashboardScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme as 'light' | 'dark'];

  const [invoices, setInvoices] = React.useState<Invoice[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [refreshing, setRefreshing] = React.useState(false);

  useFocusEffect(
    React.useCallback(() => {
      loadInvoices();
    }, [])
  );

  async function loadInvoices() {
    setLoading(true);
    const data = await fetchInvoices();
    setInvoices(data);
    setLoading(false);
  }

  const onRefresh = React.useCallback(async () => {
    setRefreshing(true);
    const data = await fetchInvoices();
    setInvoices(data);
    setRefreshing(false);
  }, []);

  const totals = React.useMemo(() => {
    return {
      paid: invoices.filter((i: Invoice) => i.status === 'paid').reduce((acc: number, i: Invoice) => acc + i.total, 0),
      pending: invoices.filter((i: Invoice) => i.status === 'pending').reduce((acc: number, i: Invoice) => acc + i.total, 0)
    };
  }, [invoices]);

  return (
    <ThemedView style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      
      <SafeAreaView style={{ flex: 1 }}>
        <ScrollView 
          style={styles.scrollView} 
          contentContainerStyle={styles.contentContainer}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={colors.tint}
              colors={[colors.tint]} // Android
            />
          }
        >
          {/* Header */}
          <Animated.View entering={FadeInDown.delay(100)} style={styles.header}>
            <View>
              <ThemedText style={styles.greeting}>Good afternoon,</ThemedText>
              <ThemedText type="title" style={styles.appName}>Bilinvo</ThemedText>
            </View>
            <TouchableOpacity 
              style={[styles.profileButton, { backgroundColor: colors.card }]}
              onPress={() => router.push('/settings')}
            >
              <View style={[styles.avatar, { backgroundColor: colors.tint }]} />
            </TouchableOpacity>
          </Animated.View>

          {/* Stats Cards */}
          <Animated.View entering={FadeInUp.delay(200)} style={styles.statsContainer}>
            <View style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={[styles.statIcon, { backgroundColor: 'rgba(48, 209, 88, 0.1)' }]}>
                <CheckCircle size={20} color={colors.success} />
              </View>
              <ThemedText style={styles.statLabel}>Paid</ThemedText>
              <ThemedText style={styles.statAmount}>
                {invoices[0]?.currency_code === 'NGN' ? '₦' : '$'}{totals.paid.toLocaleString()}
              </ThemedText>
            </View>
 
            <View style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={[styles.statIcon, { backgroundColor: 'rgba(255, 69, 58, 0.1)' }]}>
                <Clock size={20} color={colors.danger} />
              </View>
              <ThemedText style={styles.statLabel}>Pending</ThemedText>
              <ThemedText style={styles.statAmount}>
                {invoices[0]?.currency_code === 'NGN' ? '₦' : '$'}{totals.pending.toLocaleString()}
              </ThemedText>
            </View>
          </Animated.View>

          {/* Recent Invoices Section */}
          <View style={styles.sectionHeader}>
            <ThemedText type="subtitle">Recent Invoices</ThemedText>
            <TouchableOpacity onPress={() => router.push('/history')}>
              <ThemedText style={{ color: colors.tint }}>See All</ThemedText>
            </TouchableOpacity>
          </View>

          <View style={styles.invoiceList}>
            {invoices.length === 0 && !loading && (
              <ThemedText style={styles.emptyText}>No invoices yet. Tap + to create one.</ThemedText>
            )}
            {invoices.map((invoice, index) => (
              <InvoiceCard
                key={invoice.id}
                id={invoice.id}
                clientName={invoice.client_name}
                amount={invoice.total}
                currency={invoice.currency_code === 'NGN' ? '₦' : '$'}
                status={invoice.status}
                date={new Date(invoice.created_at).toLocaleDateString()}
                index={index}
                onPress={() => router.push(`/invoice/${invoice.id}`)}
              />
            ))}
          </View>
        </ScrollView>

        {/* Floating Action Button */}
        <Animated.View entering={FadeInUp.delay(500)} style={styles.fabContainer}>
          <TouchableOpacity 
            style={[styles.fab, { backgroundColor: colors.tint }]}
            onPress={() => router.push('/create')}
            activeOpacity={0.8}
          >
            <Plus color="#FFF" size={28} />
          </TouchableOpacity>
        </Animated.View>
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
    paddingBottom: 100,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: Platform.OS === 'android' ? 40 : 0,
    marginBottom: 24,
  },
  greeting: {
    fontSize: 16,
    opacity: 0.6,
  },
  appName: {
    fontSize: 28,
    fontWeight: 'bold',
  },
  profileButton: {
    padding: 4,
    borderRadius: 50,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  statsContainer: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 32,
  },
  statCard: {
    flex: 1,
    padding: 16,
    borderRadius: 20,
    borderWidth: 1,
  },
  statIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  statLabel: {
    fontSize: 14,
    opacity: 0.6,
  },
  statAmount: {
    fontSize: 20,
    fontWeight: '700',
    marginTop: 4,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  invoiceList: {
    gap: 0,
  },
  fabContainer: {
    position: 'absolute',
    bottom: 30,
    right: 30,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  fab: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    textAlign: 'center',
    marginTop: 40,
    opacity: 0.6,
  },
});
