import * as React from 'react';
import { View, StyleSheet, TouchableOpacity, ScrollView, SafeAreaView, useColorScheme, Platform, Image } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { ChevronLeft, X, Mail, Globe, Heart } from 'lucide-react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors } from '@/constants/theme';
import * as WebBrowser from 'expo-web-browser';
import Animated, { FadeInUp, ZoomIn } from 'react-native-reanimated';

export default function AboutScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme as 'light' | 'dark'];

  const openX = () => WebBrowser.openBrowserAsync('https://x.com/bilinvo');
  const openSupport = () => WebBrowser.openBrowserAsync('mailto:support@bilinvo.com');

  return (
    <ThemedView style={styles.container}>
      <Stack.Screen options={{ 
        headerTitle: 'About Bilinvo',
        headerLeft: () => (
          <TouchableOpacity onPress={() => router.back()}>
            <ChevronLeft color={colors.text} size={28} />
          </TouchableOpacity>
        ),
      }} />

      <SafeAreaView style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          {/* Logo/Icon Section */}
          <Animated.View entering={ZoomIn.delay(100)} style={styles.logoSection}>
            <View style={[styles.logoPlaceholder, { backgroundColor: colors.tint }]}>
              <ThemedText style={styles.logoText}>B</ThemedText>
            </View>
            <ThemedText type="title" style={styles.appName}>Bilinvo</ThemedText>
            <ThemedText style={styles.version}>Version 1.0.0</ThemedText>
          </Animated.View>

          {/* Description */}
          <Animated.View entering={FadeInUp.delay(200)} style={styles.section}>
            <ThemedText style={styles.description}>
              Bilinvo is designed for freelancers and small business owners who need to generate professional, branded invoices in seconds. We believe that professional billing should be simple, beautiful, and accessible to everyone.
            </ThemedText>
          </Animated.View>

          {/* Contact/Social Links */}
          <Animated.View entering={FadeInUp.delay(300)} style={styles.linksContainer}>
            <TouchableOpacity style={[styles.linkCard, { backgroundColor: colors.card, borderColor: colors.border }]} onPress={openX}>
              <View style={[styles.iconBox, { backgroundColor: '#000' }]}>
                <X size={20} color="#FFF" />
              </View>
              <View style={styles.linkInfo}>
                <ThemedText style={styles.linkTitle}>Follow us on X</ThemedText>
                <ThemedText style={styles.linkValue}>@bilinvo</ThemedText>
              </View>
              <ChevronLeft size={16} color={colors.icon} style={{ transform: [{ rotate: '180deg' }] }} />
            </TouchableOpacity>

            <TouchableOpacity style={[styles.linkCard, { backgroundColor: colors.card, borderColor: colors.border }]} onPress={openSupport}>
              <View style={[styles.iconBox, { backgroundColor: colors.tint }]}>
                <Mail size={20} color="#FFF" />
              </View>
              <View style={styles.linkInfo}>
                <ThemedText style={styles.linkTitle}>Support Email</ThemedText>
                <ThemedText style={styles.linkValue}>support@bilinvo.com</ThemedText>
              </View>
              <ChevronLeft size={16} color={colors.icon} style={{ transform: [{ rotate: '180deg' }] }} />
            </TouchableOpacity>
          </Animated.View>

          {/* Footer */}
          <Animated.View entering={FadeInUp.delay(400)} style={styles.footer}>
            <ThemedText style={styles.madeWith}>Made with</ThemedText>
            <Heart size={14} color={colors.danger} fill={colors.danger} />
            <ThemedText style={styles.madeWith}>for independent creators</ThemedText>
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
    padding: 24,
    alignItems: 'center',
  },
  logoSection: {
    alignItems: 'center',
    marginVertical: 40,
  },
  logoPlaceholder: {
    width: 100,
    height: 100,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.2,
        shadowRadius: 10,
      },
      android: {
        elevation: 10,
      },
    }),
  },
  logoText: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#FFF',
  },
  appName: {
    fontSize: 32,
    fontWeight: 'bold',
  },
  version: {
    fontSize: 14,
    opacity: 0.5,
    marginTop: 4,
  },
  section: {
    width: '100%',
    marginBottom: 32,
  },
  description: {
    fontSize: 16,
    lineHeight: 24,
    textAlign: 'center',
    opacity: 0.7,
  },
  linksContainer: {
    width: '100%',
    gap: 12,
  },
  linkCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 20,
    borderWidth: 1,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  linkInfo: {
    flex: 1,
  },
  linkTitle: {
    fontSize: 14,
    opacity: 0.6,
    marginBottom: 2,
  },
  linkValue: {
    fontSize: 16,
    fontWeight: '600',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 60,
    opacity: 0.4,
  },
  madeWith: {
    fontSize: 12,
    fontWeight: '500',
  }
});
