import * as React from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity, TextInput, SafeAreaView, Platform, useColorScheme, KeyboardAvoidingView, ActivityIndicator } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { Plus, Trash2, ChevronLeft, Save, Eye } from 'lucide-react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors } from '@/constants/theme';
import { useCurrency } from '@/lib/currency';
import Animated, { FadeInUp, Layout } from 'react-native-reanimated';

interface LineItem {
  id: string;
  description: string;
  quantity: number;
  price: number;
}

import { generateInvoicePDF, shareInvoice } from '@/lib/pdf';
import { saveInvoice, getInvoiceCount } from '@/lib/api';
import { getSubscriptionStatus } from '@/lib/purchases';

export default function CreateInvoiceScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme as 'light' | 'dark'];
  const { currency } = useCurrency();

  const [clientName, setClientName] = React.useState('');
  const [paymentLink, setPaymentLink] = React.useState('');
  const [items, setItems] = React.useState<LineItem[]>([
    { id: '1', description: '', quantity: 1, price: 0 }
  ]);
  const [loading, setLoading] = React.useState(false);
  const [checkingLimit, setCheckingLimit] = React.useState(true);

  React.useEffect(() => {
    checkUsageLimit();
  }, []);

  async function checkUsageLimit() {
    setCheckingLimit(true);
    const isPro = await getSubscriptionStatus();
    if (isPro) {
      setCheckingLimit(false);
      return;
    }

    const count = await getInvoiceCount();
    if (count >= 3) {
      router.replace('/paywall');
    } else {
      setCheckingLimit(false);
    }
  }

  const addItem = () => {
    setItems([...items, { id: Math.random().toString(), description: '', quantity: 1, price: 0 }]);
  };

  const removeItem = (id: string) => {
    if (items.length > 1) {
      setItems(items.filter((item: LineItem) => item.id !== id));
    }
  };

  const updateItem = (id: string, field: keyof LineItem, value: string | number) => {
    setItems(items.map((item: LineItem) => item.id === id ? { ...item, [field]: value } : item));
  };

  const total = items.reduce((sum: number, item: LineItem) => sum + (item.quantity * item.price), 0);

  const handleSave = async () => {
    if (!clientName) {
      alert('Please enter a client name');
      return;
    }
    setLoading(true);
    try {
      // Generate a unique tracking ID: INV-YYMMDD-XXXX
      const dateStr = new Date().toISOString().slice(2, 10).replace(/-/g, '');
      const randomStr = Math.random().toString(36).substring(2, 6).toUpperCase();
      const trackingId = `INV-${dateStr}-${randomStr}`;

      await saveInvoice({
        client_name: clientName,
        tracking_id: trackingId,
        payment_link: paymentLink,
        items,
        total,
        currency_code: currency.code,
        status: 'pending'
      });
      router.back();
    } catch (error: any) {
      alert('Save failed: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handlePreview = async () => {
    if (!clientName) {
      alert('Please enter a client name');
      return;
    }
    setLoading(true);
    const invoiceData = {
      trackingId: 'DRAFT',
      clientName,
      paymentLink,
      items,
      total,
      currency,
      date: new Date().toLocaleDateString(),
    };
    
    const uri = await generateInvoicePDF(invoiceData);
    setLoading(false);
    if (uri) {
      await shareInvoice(uri);
    }
  };

  return (
    <ThemedView style={styles.container}>
      <Stack.Screen options={{ 
        headerTitle: 'New Invoice',
        headerLeft: () => (
          <TouchableOpacity onPress={() => router.back()}>
            <ChevronLeft color={colors.text} size={28} />
          </TouchableOpacity>
        ),
        headerRight: () => (
          <TouchableOpacity onPress={handleSave} style={styles.saveButton}>
            <Save color={colors.tint} size={24} />
          </TouchableOpacity>
        )
      }} />

      {checkingLimit ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.tint} />
          <ThemedText style={{ marginTop: 12 }}>Checking plan limits...</ThemedText>
        </View>
      ) : (
        <KeyboardAvoidingView 
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'} 
          style={{ flex: 1 }}
          keyboardVerticalOffset={100}
        >
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.formContainer}>
            {/* Client Info */}
            <Animated.View entering={FadeInUp.delay(100)} style={styles.section}>
              <ThemedText style={styles.label}>Client Name</ThemedText>
              <TextInput
                style={[styles.input, { backgroundColor: colors.card, color: colors.text, borderColor: colors.border }]}
                placeholder="e.g. Acme Corp"
                placeholderTextColor={colors.icon}
                value={clientName}
                onChangeText={setClientName}
              />
            </Animated.View>
          </View>

          {/* Items Section */}
          <View style={styles.sectionHeader}>
            <ThemedText type="subtitle">Items</ThemedText>
            <TouchableOpacity onPress={addItem} style={styles.addItemButton}>
              <Plus size={20} color={colors.tint} />
              <ThemedText style={{ color: colors.tint, fontWeight: '600' }}>Add Item</ThemedText>
            </TouchableOpacity>
          </View>

          {items.map((item: LineItem, index: number) => (
            <Animated.View layout={Layout} key={item.id} style={[styles.itemCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
               <View style={styles.itemRow}>
                <TextInput
                  style={[styles.itemDescInput, { color: colors.text }]}
                  placeholder="Item description"
                  placeholderTextColor={colors.icon}
                  value={item.description}
                  onChangeText={(val) => updateItem(item.id, 'description', val)}
                />
                <TouchableOpacity onPress={() => removeItem(item.id)}>
                  <Trash2 size={20} color={colors.danger} />
                </TouchableOpacity>
               </View>
               
               <View style={styles.itemCalcRow}>
                <View style={styles.calcInputWrapper}>
                  <ThemedText style={styles.calcLabel}>Qty</ThemedText>
                  <TextInput
                    style={[styles.calcInput, { color: colors.text, backgroundColor: colors.background }]}
                    keyboardType="numeric"
                    value={item.quantity.toString()}
                    onChangeText={(val) => updateItem(item.id, 'quantity', parseInt(val) || 0)}
                  />
                </View>
                <View style={styles.calcInputWrapper}>
                  <ThemedText style={styles.calcLabel}>Price ({currency.symbol})</ThemedText>
                  <TextInput
                    style={[styles.calcInput, { color: colors.text, backgroundColor: colors.background }]}
                    keyboardType="numeric"
                    value={item.price.toString()}
                    onChangeText={(val) => updateItem(item.id, 'price', parseFloat(val) || 0)}
                  />
                </View>
                <View style={styles.itemTotal}>
                  <ThemedText style={styles.calcLabel}>Total</ThemedText>
                  <ThemedText style={styles.itemTotalValue}>{currency.symbol}{(item.quantity * item.price).toLocaleString()}</ThemedText>
                </View>
               </View>
            </Animated.View>
          ))}

          {/* Payment Link (Optional) */}
          <Animated.View entering={FadeInUp.delay(300)} style={styles.section}>
            <ThemedText style={styles.label}>Payment Link (Optional)</ThemedText>
            <TextInput
              style={[styles.input, { backgroundColor: colors.card, color: colors.text, borderColor: colors.border }]}
              placeholder="https://pay.example.com/..."
              placeholderTextColor={colors.icon}
              value={paymentLink}
              onChangeText={setPaymentLink}
              autoCapitalize="none"
              keyboardType="url"
            />
          </Animated.View>

          {/* Footer Summary */}
          <View style={[styles.footer, { borderTopColor: colors.border }]}>
            <View style={styles.footerRow}>
              <ThemedText type="subtitle">Grand Total</ThemedText>
              <ThemedText style={[styles.grandTotal, { color: colors.tint }]}>
                {currency.symbol}{total.toLocaleString()}
              </ThemedText>
            </View>
            
            <TouchableOpacity 
              style={[styles.previewButton, { backgroundColor: colors.tint, opacity: loading ? 0.7 : 1 }]}
              onPress={handlePreview}
              disabled={loading}
            >
              <Eye color="#FFF" size={20} />
              <ThemedText style={styles.previewButtonText}>
                {loading ? 'Generating...' : 'Preview PDF'}
              </ThemedText>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
      )}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  formContainer: {
    marginBottom: 24,
  },
  section: {
    marginBottom: 24,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
    opacity: 0.8,
  },
  input: {
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    fontSize: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  addItemButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  itemCard: {
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 12,
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  itemDescInput: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    marginRight: 12,
  },
  itemCalcRow: {
    flexDirection: 'row',
    gap: 12,
  },
  calcInputWrapper: {
    flex: 1,
  },
  calcLabel: {
    fontSize: 11,
    opacity: 0.6,
    marginBottom: 4,
    textTransform: 'uppercase',
  },
  calcInput: {
    padding: 8,
    borderRadius: 8,
    fontSize: 15,
    fontWeight: '600',
  },
  itemTotal: {
    flex: 1,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  itemTotalValue: {
    fontSize: 16,
    fontWeight: '700',
  },
  footer: {
    marginTop: 24,
    paddingTop: 24,
    borderTopWidth: 1,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  grandTotal: {
    fontSize: 28,
    fontWeight: 'bold',
  },
  previewButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
    borderRadius: 16,
    gap: 8,
  },
  previewButtonText: {
    color: '#FFF',
    fontSize: 17,
    fontWeight: 'bold',
  },
  saveButton: {
    marginRight: 8,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  }
});
