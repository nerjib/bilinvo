import * as React from 'react';
import { View, StyleSheet, TouchableOpacity, SafeAreaView, useColorScheme, ActivityIndicator, Alert, ScrollView, Platform } from 'react-native';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { ChevronLeft, Share2, Trash2, CheckCircle2, Clock } from 'lucide-react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors } from '@/constants/theme';
import { supabase } from '@/lib/supabase';
import { Invoice, updateInvoiceStatus, deleteInvoice } from '@/lib/api';
import { generateInvoiceHTML, generateInvoicePDF, shareInvoice } from '@/lib/pdf';
import Animated, { FadeIn } from 'react-native-reanimated';

// Optional import for WebView to prevent Expo Go crashes
let WebView: any = null;
try {
  WebView = require('react-native-webview').WebView;
} catch (e) {
  // Native module not available
}

export default function InvoiceDetailScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme as 'light' | 'dark'];

  const [invoice, setInvoice] = React.useState<Invoice | null>(null);
  const [html, setHtml] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [actionLoading, setActionLoading] = React.useState(false);

  React.useEffect(() => {
    loadInvoice();
  }, [id]);

  async function loadInvoice() {
    try {
      const { data, error } = await supabase
        .from('invoices')
        .select('*')
        .eq('id', id)
        .single();

      if (error) throw error;
      setInvoice(data);

      // Generate HTML for preview
      const htmlContent = await generateInvoiceHTML({
        trackingId: data.tracking_id,
        clientName: data.client_name,
        paymentLink: data.payment_link,
        items: data.items,
        total: data.total,
        currency: { symbol: data.currency_code === 'NGN' ? '₦' : '$', code: data.currency_code },
        date: new Date(data.created_at).toLocaleDateString(),
        status: data.status,
      });
      setHtml(htmlContent);
    } catch (error) {
      console.error('Error loading invoice:', error);
      Alert.alert('Error', 'Could not load invoice details.');
    } finally {
      setLoading(false);
    }
  }

  const handleShare = async () => {
    if (!invoice) return;
    setActionLoading(true);
    try {
      const uri = await generateInvoicePDF({
        trackingId: invoice.tracking_id,
        clientName: invoice.client_name,
        paymentLink: invoice.payment_link,
        items: invoice.items,
        total: invoice.total,
        currency: { symbol: invoice.currency_code === 'NGN' ? '₦' : '$', code: invoice.currency_code },
        date: new Date(invoice.created_at).toLocaleDateString(),
        status: invoice.status,
      });
      if (uri) await shareInvoice(uri);
    } catch (error) {
      Alert.alert('Error', 'Failed to generate PDF');
    } finally {
      setActionLoading(false);
    }
  };

  const markAsPaid = async () => {
    if (!invoice) return;
    setActionLoading(true);
    try {
      await updateInvoiceStatus(invoice.id, 'paid');
      const updatedInvoice: Invoice = { ...invoice, status: 'paid' };
      setInvoice(updatedInvoice);
      
      // Refresh HTML preview with the stamp
      const htmlContent = await generateInvoiceHTML({
        trackingId: updatedInvoice.tracking_id,
        clientName: updatedInvoice.client_name,
        paymentLink: updatedInvoice.payment_link,
        items: updatedInvoice.items,
        total: updatedInvoice.total,
        currency: { symbol: updatedInvoice.currency_code === 'NGN' ? '₦' : '$', code: updatedInvoice.currency_code },
        date: new Date(updatedInvoice.created_at).toLocaleDateString(),
        status: updatedInvoice.status,
      });
      setHtml(htmlContent);
      
      Alert.alert('Success', 'Invoice marked as paid');
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to update status');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = () => {
    if (!invoice) return;
    Alert.alert(
      'Delete Invoice',
      'Are you sure you want to delete this invoice? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: async () => {
            setActionLoading(true);
            try {
              await deleteInvoice(invoice.id);
              router.back();
            } catch (error: any) {
              Alert.alert('Error', error.message || 'Failed to delete invoice');
            } finally {
              setActionLoading(false);
            }
          }
        }
      ]
    );
  };

  if (loading) {
    return (
      <ThemedView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.tint} />
      </ThemedView>
    );
  }

  if (!invoice) {
    return (
      <ThemedView style={styles.loadingContainer}>
        <ThemedText>Invoice not found</ThemedText>
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      <Stack.Screen options={{ 
        headerTitle: invoice.tracking_id,
        headerLeft: () => (
          <TouchableOpacity onPress={() => router.back()}>
            <ChevronLeft color={colors.text} size={28} />
          </TouchableOpacity>
        ),
        headerRight: () => (
          <TouchableOpacity onPress={handleDelete}>
            <Trash2 color={colors.danger} size={22} />
          </TouchableOpacity>
        )
      }} />

      <View style={[styles.previewContainer, { backgroundColor: colors.background, borderColor: colors.border, borderWidth: 1 }]}>
        {html ? (
          (() => {
            try {
              if (Platform.OS === 'web' || !WebView) throw new Error('No WebView');
              return (
                <WebView 
                  originWhitelist={['*']}
                  source={{ html }}
                  style={styles.webview}
                  bounces={false}
                  scrollEnabled={true}
                />
              );
            } catch (e) {
              return (
                <ScrollView contentContainerStyle={styles.fallbackContainer}>
                  <View style={styles.summaryBadge}>
                    <Clock color={colors.tint} size={40} />
                  </View>
                  <ThemedText style={styles.fallbackText}>Invoice Summary</ThemedText>
                  
                  <View style={styles.summaryDetails}>
                    <View style={styles.summaryRow}>
                      <ThemedText style={styles.summaryLabel}>ID</ThemedText>
                      <ThemedText style={styles.summaryValue}>{invoice.tracking_id}</ThemedText>
                    </View>
                    <View style={styles.summaryRow}>
                      <ThemedText style={styles.summaryLabel}>Client</ThemedText>
                      <ThemedText style={styles.summaryValue}>{invoice.client_name}</ThemedText>
                    </View>
                    <View style={styles.summaryRow}>
                      <ThemedText style={styles.summaryLabel}>Total</ThemedText>
                      <ThemedText style={[styles.summaryValue, { color: colors.tint, fontWeight: 'bold' }]}>
                        {invoice.currency_code === 'NGN' ? '₦' : '$'}{invoice.total.toLocaleString()}
                      </ThemedText>
                    </View>
                    <View style={styles.summaryRow}>
                      <ThemedText style={styles.summaryLabel}>Date</ThemedText>
                      <ThemedText style={styles.summaryValue}>{new Date(invoice.created_at).toLocaleDateString()}</ThemedText>
                    </View>
                  </View>

                  <ThemedText style={styles.fallbackSubtext}>
                    The live PDF view is reserved for the final app. Use "Share PDF" below to view the full document now.
                  </ThemedText>
                </ScrollView>
              );
            }
          })()
        ) : (
          <ActivityIndicator size="large" color={colors.tint} style={{ marginTop: 40 }} />
        )}
      </View>

      <View style={[styles.actionBar, { backgroundColor: colors.card, borderTopColor: colors.border }]}>
        {invoice.status === 'pending' && (
          <TouchableOpacity 
            style={[styles.actionButton, { backgroundColor: colors.background, borderColor: colors.border, borderWidth: 1 }]}
            onPress={markAsPaid}
            disabled={actionLoading}
          >
            <CheckCircle2 color={colors.tint} size={20} />
            <ThemedText style={{ color: colors.tint, fontWeight: 'bold' }}>Mark as Paid</ThemedText>
          </TouchableOpacity>
        )}
        
        <TouchableOpacity 
          style={[styles.primaryButton, { backgroundColor: colors.tint }]}
          onPress={handleShare}
          disabled={actionLoading}
        >
          {actionLoading ? (
            <ActivityIndicator color="#FFF" size="small" />
          ) : (
            <>
              <Share2 color="#FFF" size={20} />
              <ThemedText style={styles.primaryButtonText}>Share PDF</ThemedText>
            </>
          )}
        </TouchableOpacity>
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  previewContainer: {
    flex: 1,
    margin: 16,
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
    backgroundColor: '#FFF', // Solid background for preview
  },
  webview: {
    flex: 1,
  },
  fallbackContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  fallbackText: {
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 8,
    opacity: 0.8,
  },
  fallbackSubtext: {
    fontSize: 14,
    textAlign: 'center',
    opacity: 0.5,
  },
  summaryBadge: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(10, 132, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  summaryDetails: {
    width: '100%',
    backgroundColor: 'rgba(0,0,0,0.02)',
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.05)',
  },
  summaryLabel: {
    fontSize: 14,
    opacity: 0.5,
  },
  summaryValue: {
    fontSize: 16,
    fontWeight: '600',
  },
  actionBar: {
    flexDirection: 'row',
    padding: 20,
    paddingBottom: Platform.OS === 'ios' ? 40 : 20,
    gap: 12,
    borderTopWidth: 1,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
    borderRadius: 16,
    gap: 8,
  },
  primaryButton: {
    flex: 1.5,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
    borderRadius: 16,
    gap: 8,
  },
  primaryButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
  }
});
