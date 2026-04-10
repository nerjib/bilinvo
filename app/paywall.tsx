import * as React from 'react';
import { View, StyleSheet, TouchableOpacity, SafeAreaView, ScrollView, Platform, Alert, ActivityIndicator } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors } from '@/constants/theme';
import { useColorScheme } from 'react-native';
import { Check, X, Star, Zap, Shield, Crown, Sparkles } from 'lucide-react-native';
import Animated, { FadeInUp, FadeInDown } from 'react-native-reanimated';
import { getOfferings, purchasePackage, restorePurchases } from '@/lib/purchases';

export default function PaywallScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme as 'light' | 'dark'];
  
  const [loading, setLoading] = React.useState(true);
  const [packages, setPackages] = React.useState<any[]>([]);
  const [selectedPackageId, setSelectedPackageId] = React.useState<string | null>(null);
  const [purchasing, setPurchasing] = React.useState(false);

  React.useEffect(() => {
    loadOfferings();
  }, []);

  async function loadOfferings() {
    setLoading(true);
    const availablePackages = await getOfferings();
    setPackages(availablePackages);
    if (availablePackages.length > 0) {
      // Default to Yearly if available, otherwise first item
      const annual = availablePackages.find(p => p.packageType === 'ANNUAL');
      setSelectedPackageId(annual?.identifier || availablePackages[0].identifier);
    }
    setLoading(false);
  }

  const selectedPackage = React.useMemo(() => 
    packages.find(p => p.identifier === selectedPackageId),
    [packages, selectedPackageId]
  );

  async function handlePurchase() {
    if (!selectedPackage) return;
    
    setPurchasing(true);
    const success = await purchasePackage(selectedPackage);
    setPurchasing(false);
    if (success) {
      Alert.alert('Success', 'Welcome to Bilinvo Pro!', [
        { text: 'Let\'s go!', onPress: () => router.back() }
      ]);
    }
  }

  async function handleRestore() {
    setPurchasing(true);
    const success = await restorePurchases();
    setPurchasing(false);
    if (success) {
      Alert.alert('Success', 'Your purchases have been restored.', [
        { text: 'Great', onPress: () => router.back() }
      ]);
    } else {
      Alert.alert('Info', 'No active subscription found.');
    }
  }

  const getTierDetails = (pkg: any) => {
    if (!pkg) return { label: 'Plan', icon: <Star size={22} color={colors.tint} />, badge: null };
    switch (pkg.packageType) {
      case 'ANNUAL':
        return { label: 'Yearly', icon: <Zap size={22} color={colors.tint} />, badge: 'Best Value' };
      case 'LIFETIME':
        return { label: 'Unlimited', icon: <Crown size={22} color={colors.tint} />, badge: 'One-time' };
      default:
        return { label: 'Monthly', icon: <Star size={22} color={colors.tint} />, badge: null };
    }
  };

  const features = [
    { text: 'Unlimited Invoices' },
    { text: 'Pro PDF Branding' },
    { text: 'Client Search & Filtering' },
    { text: 'Cloud Sync & Data Security' },
  ];

  return (
    <ThemedView style={styles.container}>
      <Stack.Screen options={{ 
        presentation: 'modal',
        headerShown: false,
      }} />
      
      <SafeAreaView style={{ flex: 1 }}>
        <TouchableOpacity onPress={() => router.back()} style={styles.closeButton}>
          <X color={colors.icon} size={28} />
        </TouchableOpacity>

        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          {/* Header */}
          <View style={styles.header}>
            <Animated.View entering={FadeInDown.delay(100)} style={styles.iconContainer}>
              <Crown size={64} color={colors.tint} />
            </Animated.View>
            <Animated.View entering={FadeInUp.delay(200)} style={styles.headerText}>
              <ThemedText type="title" style={styles.title}>Bilinvo Pro</ThemedText>
              <ThemedText style={styles.subtitle}>Supercharge your billing workflow</ThemedText>
            </Animated.View>
          </View>

          {/* Features Grid */}
          <View style={styles.featuresList}>
            {features.map((feature, index) => (
              <Animated.View 
                entering={FadeInUp.delay(300 + index * 100)} 
                key={index} 
                style={styles.featureRow}
              >
                <View style={[styles.featureCheck, { backgroundColor: colors.tint }]}>
                  <Check color="#FFF" size={14} />
                </View>
                <ThemedText style={styles.featureText}>{feature.text}</ThemedText>
              </Animated.View>
            ))}
          </View>

          {/* Plan Selection */}
          <View style={styles.plansSection}>
            {loading ? (
              <ActivityIndicator size="large" color={colors.tint} />
            ) : packages.length > 0 ? (
              packages.map((pkg, index) => {
                const details = getTierDetails(pkg);
                const isSelected = selectedPackageId === pkg.identifier;
                return (
                  <Animated.View entering={FadeInUp.delay(700 + index * 100)} key={pkg.identifier}>
                    <TouchableOpacity 
                      style={[
                        styles.planCard, 
                        { backgroundColor: colors.card, borderColor: isSelected ? colors.tint : colors.border },
                        isSelected && { borderWidth: 2 }
                      ]}
                      onPress={() => setSelectedPackageId(pkg.identifier)}
                      activeOpacity={0.8}
                    >
                      <View style={styles.planCardLeft}>
                        <View style={[styles.planIcon, { backgroundColor: isSelected ? colors.tint : 'rgba(51, 102, 255, 0.1)' }]}>
                          {React.cloneElement(details.icon as any, { color: isSelected ? '#FFF' : colors.tint })}
                        </View>
                        <View>
                          <ThemedText style={styles.planLabel}>{details.label}</ThemedText>
                          <ThemedText style={styles.planSubtext}>{pkg.packageType === 'LIFETIME' ? 'Lifetime access' : 'Cancel anytime'}</ThemedText>
                        </View>
                      </View>
                      
                      <View style={styles.planCardRight}>
                        <ThemedText style={[styles.planPrice, { color: isSelected ? colors.tint : colors.text }]}>
                          {pkg.product.priceString}
                        </ThemedText>
                        {details.badge && (
                          <View style={[styles.badge, { backgroundColor: isSelected ? colors.tint : 'rgba(51, 102, 255, 0.1)' }]}>
                            <ThemedText style={[styles.badgeText, { color: isSelected ? '#FFF' : colors.tint }]}>
                              {details.badge}
                            </ThemedText>
                          </View>
                        )}
                      </View>
                    </TouchableOpacity>
                  </Animated.View>
                );
              })
            ) : (
              <ThemedText style={styles.errorText}>No subscriptions available at the moment.</ThemedText>
            )}
          </View>

          {/* Action Button */}
          <View style={styles.actionSection}>
            <TouchableOpacity 
              style={[styles.continueButton, { backgroundColor: colors.tint, opacity: (purchasing || !selectedPackage) ? 0.7 : 1 }]}
              onPress={handlePurchase}
              disabled={purchasing || !selectedPackage}
            >
              {purchasing ? (
                <ActivityIndicator color="#FFF" />
              ) : (
                <View style={styles.buttonContent}>
                  <ThemedText style={styles.continueButtonText}>
                    Continue with {getTierDetails(selectedPackage).label}
                  </ThemedText>
                  <Sparkles color="#FFF" size={20} />
                </View>
              )}
            </TouchableOpacity>
            
            <ThemedText style={styles.legalText}>
              Subscription billing is managed by your app store.
            </ThemedText>
          </View>

          {/* Footer */}
          <View style={styles.footer}>
            <TouchableOpacity onPress={handleRestore}>
              <ThemedText style={styles.restoreText}>Restore Purchases</ThemedText>
            </TouchableOpacity>
            <ThemedText style={styles.termsText}>Terms • Privacy</ThemedText>
          </View>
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
    padding: 24,
    paddingBottom: 40,
  },
  header: {
    alignItems: 'center',
    marginBottom: 32,
    marginTop: 40,
  },
  closeButton: {
    position: 'absolute',
    top: 20,
    left: 20,
    zIndex: 10,
    padding: 8,
  },
  iconContainer: {
    marginBottom: 20,
  },
  headerText: {
    alignItems: 'center',
  },
  title: {
    fontSize: 32,
    textAlign: 'center',
    fontWeight: 'bold',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    opacity: 0.6,
  },
  featuresList: {
    marginBottom: 32,
    gap: 12,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  featureCheck: {
    width: 22,
    height: 22,
    borderRadius: 11,
    justifyContent: 'center',
    alignItems: 'center',
  },
  featureText: {
    fontSize: 16,
    fontWeight: '500',
  },
  plansSection: {
    gap: 12,
    marginBottom: 32,
  },
  planCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 20,
    borderWidth: 1.5,
  },
  planCardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  planIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  planLabel: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  planSubtext: {
    fontSize: 12,
    opacity: 0.5,
  },
  planCardRight: {
    alignItems: 'flex-end',
    gap: 4,
  },
  planPrice: {
    fontSize: 18,
    fontWeight: '700',
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: 'bold',
    textTransform: 'uppercase',
  },
  actionSection: {
    gap: 12,
  },
  continueButton: {
    height: 64,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#3366ff',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 15,
    elevation: 8,
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  continueButtonText: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  legalText: {
    textAlign: 'center',
    fontSize: 12,
    opacity: 0.4,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 24,
    paddingHorizontal: 10,
  },
  restoreText: {
    fontSize: 13,
    opacity: 0.5,
  },
  termsText: {
    fontSize: 13,
    opacity: 0.5,
  },
  errorText: {
    textAlign: 'center',
    opacity: 0.5,
    marginTop: 20,
  },
});
