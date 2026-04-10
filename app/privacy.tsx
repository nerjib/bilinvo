import * as React from 'react';
import { StyleSheet, ScrollView, TouchableOpacity, SafeAreaView, useColorScheme } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors } from '@/constants/theme';
import Animated, { FadeIn } from 'react-native-reanimated';

export default function PrivacyScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme as 'light' | 'dark'];

  return (
    <ThemedView style={styles.container}>
      <Stack.Screen options={{ 
        headerTitle: 'Privacy Policy',
        headerLeft: () => (
          <TouchableOpacity onPress={() => router.back()}>
            <ChevronLeft color={colors.text} size={28} />
          </TouchableOpacity>
        ),
      }} />

      <SafeAreaView style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.content}>
          <Animated.View entering={FadeIn.duration(400)}>
            <ThemedText style={styles.effectiveDate}>Effective Date: April 09, 2026</ThemedText>
            
            <ThemedText style={styles.paragraph}>
              Bilinvo ("we," "our," or "us") is committed to protecting your privacy. This Privacy Policy explains how we collect, use, and safeguard your information when you use our mobile application.
            </ThemedText>

            <ThemedText style={styles.sectionHeader}>1. Information We Collect</ThemedText>
            <ThemedText style={styles.bulletPoint}>• Business Profile Information: We collect your business name, logo, and preferred brand colors to provide professional branding on your invoices.</ThemedText>
            <ThemedText style={styles.bulletPoint}>• Invoice Data: We process information related to the invoices you create, including client names, item descriptions, and payment amounts.</ThemedText>
            <ThemedText style={styles.bulletPoint}>• Account Data: We collect your email address for authentication purposes handled via Supabase.</ThemedText>
            <ThemedText style={styles.bulletPoint}>• Payment Information: Payment and subscription processing is handled by RevenueCat and your respective App Store. We do not store credit card details on our servers.</ThemedText>

            <ThemedText style={styles.sectionHeader}>2. How We Use Your Information</ThemedText>
            <ThemedText style={styles.bulletPoint}>• To generate and manage your professional invoices.</ThemedText>
            <ThemedText style={styles.bulletPoint}>• To synchronize your data across devices.</ThemedText>
            <ThemedText style={styles.bulletPoint}>• To manage your Pro subscription status.</ThemedText>
            <ThemedText style={styles.bulletPoint}>• To provide customer support and improve the App.</ThemedText>

            <ThemedText style={styles.sectionHeader}>3. Data Storage and Third-Party Services</ThemedText>
            <ThemedText style={styles.paragraph}>
              We use standard third-party services to provide core functionality:
              Supabase for secure authentication and cloud-based data storage, and RevenueCat for managing in-app purchases and subscriptions.
            </ThemedText>

            <ThemedText style={styles.sectionHeader}>4. Data Security</ThemedText>
            <ThemedText style={styles.paragraph}>
              We implement industry-standard security measures to protect your information. Your authentication is handled directly by Supabase using encrypted protocols.
            </ThemedText>

            <ThemedText style={styles.sectionHeader}>5. Your Rights</ThemedText>
            <ThemedText style={styles.paragraph}>
              You have the right to access your information, request the deletion of your account and associations, and update your profile information at any time.
            </ThemedText>

            <ThemedText style={styles.sectionHeader}>6. Changes to This Policy</ThemedText>
            <ThemedText style={styles.paragraph}>
              We may update this Privacy Policy from time to time. We will notify you of any changes by posting the new policy within the App.
            </ThemedText>

            <ThemedText style={styles.sectionHeader}>7. Contact Us</ThemedText>
            <ThemedText style={styles.paragraph}>
              If you have any questions about this Privacy Policy, please contact us at support@bilinvo.com.
            </ThemedText>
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
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  effectiveDate: {
    fontSize: 14,
    opacity: 0.5,
    marginBottom: 20,
    fontWeight: '600',
  },
  sectionHeader: {
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 24,
    marginBottom: 12,
  },
  paragraph: {
    fontSize: 16,
    lineHeight: 24,
    opacity: 0.8,
    marginBottom: 12,
  },
  bulletPoint: {
    fontSize: 16,
    lineHeight: 24,
    opacity: 0.8,
    marginBottom: 8,
    paddingLeft: 4,
  }
});
