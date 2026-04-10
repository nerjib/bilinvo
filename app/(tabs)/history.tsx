import * as React from 'react';
import { View, StyleSheet, ScrollView, SafeAreaView, Platform, useColorScheme, TextInput, TouchableOpacity, RefreshControl } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { Search, Filter, X } from 'lucide-react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors } from '@/constants/theme';
import { InvoiceCard } from '@/components/InvoiceCard';
import { Invoice, fetchInvoices } from '@/lib/api';
import { useFocusEffect } from 'expo-router';
import Animated, { FadeInUp, Layout } from 'react-native-reanimated';

const FILTERS = ['all', 'pending', 'paid', 'overdue'];

export default function HistoryScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme as 'light' | 'dark'];
  const [invoices, setInvoices] = React.useState<Invoice[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [searchQuery, setSearchQuery] = React.useState('');
  const [statusFilter, setStatusFilter] = React.useState('all');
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

  const filteredInvoices = React.useMemo(() => {
    return invoices.filter((invoice) => {
      const matchesSearch = invoice.client_name.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = statusFilter === 'all' || invoice.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [invoices, searchQuery, statusFilter]);

  return (
    <ThemedView style={styles.container}>
      <Stack.Screen options={{ 
        headerTitle: 'Invoice History',
        headerTransparent: false,
        headerStyle: { backgroundColor: colors.background },
        headerShadowVisible: false,
      }} />
      
      <SafeAreaView style={{ flex: 1 }}>
        {/* Search & Filter Header */}
        <View style={[styles.headerActions, { borderBottomColor: colors.border }]}>
          <View style={[styles.searchBar, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Search size={20} color={colors.icon} style={styles.searchIcon} />
            <TextInput
              style={[styles.searchInput, { color: colors.text }]}
              placeholder="Search by client name..."
              placeholderTextColor={colors.icon}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity onPress={() => setSearchQuery('')}>
                <X size={18} color={colors.icon} />
              </TouchableOpacity>
            )}
          </View>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterContainer}>
            {FILTERS.map((filter) => (
              <TouchableOpacity
                key={filter}
                style={[
                  styles.filterChip,
                  { backgroundColor: colors.card, borderColor: colors.border },
                  statusFilter === filter && { backgroundColor: colors.tint, borderColor: colors.tint }
                ]}
                onPress={() => setStatusFilter(filter)}
              >
                <ThemedText style={[
                  styles.filterText,
                  statusFilter === filter && { color: '#FFF' }
                ]}>
                  {filter.charAt(0).toUpperCase() + filter.slice(1)}
                </ThemedText>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        <ScrollView 
          style={styles.scrollView} 
          contentContainerStyle={styles.contentContainer}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={colors.tint}
              colors={[colors.tint]}
            />
          }
        >
          {loading && invoices.length === 0 ? (
            <ThemedText style={styles.statusText}>Loading history...</ThemedText>
          ) : filteredInvoices.length === 0 ? (
            <ThemedText style={styles.statusText}>No invoices found matching your filters.</ThemedText>
          ) : (
            filteredInvoices.map((invoice: Invoice, index: number) => (
              <Animated.View layout={Layout} entering={FadeInUp.delay(index * 20)} key={invoice.id}>
                <InvoiceCard
                  id={invoice.id}
                  clientName={invoice.client_name}
                  amount={invoice.total}
                  currency={invoice.currency_code === 'NGN' ? '₦' : '$'}
                  status={invoice.status}
                  date={new Date(invoice.created_at).toLocaleDateString()}
                  index={index}
                  onPress={() => router.push(`/invoice/${invoice.id}`)}
                />
              </Animated.View>
            ))
          )}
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
  headerActions: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
    height: 48,
    marginBottom: 12,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    height: '100%',
  },
  filterContainer: {
    paddingBottom: 4,
    gap: 8,
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    marginRight: 8,
  },
  filterText: {
    fontSize: 14,
    fontWeight: '600',
    opacity: 0.8,
  },
  statusText: {
    textAlign: 'center',
    marginTop: 40,
    opacity: 0.6,
  },
});
