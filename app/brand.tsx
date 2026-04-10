import * as React from 'react';
import { View, StyleSheet, TouchableOpacity, TextInput, SafeAreaView, ScrollView, Image, Alert, ActivityIndicator } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors } from '@/constants/theme';
import { useColorScheme } from 'react-native';
import { ChevronLeft, Camera, Palette, Building2, Save, Sparkles } from 'lucide-react-native';
import * as ImagePicker from 'expo-image-picker';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { getProfile, updateProfile, uploadLogo, Profile } from '@/lib/api';
import { getSubscriptionStatus } from '@/lib/purchases';

const PRESET_COLORS = [
  '#3366FF', '#FF3B30', '#34C759', '#5856D6', '#FF9500', '#AF52DE', '#007AFF', '#5AC8FA', '#4CD964', '#000000'
];

export default function BrandScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme as 'light' | 'dark'];
  
  const [loading, setLoading] = React.useState(true);
  const [saving, setSaving] = React.useState(false);
  const [isPro, setIsPro] = React.useState(false);
  const [profile, setProfile] = React.useState<Partial<Profile>>({
    company_name: '',
    brand_color: '#3366FF',
    logo_url: null,
  });

  React.useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setLoading(true);
    const [proStatus, userProfile] = await Promise.all([
      getSubscriptionStatus(),
      getProfile()
    ]);
    
    setIsPro(proStatus);
    if (userProfile) {
      setProfile(userProfile);
    }
    setLoading(false);
  }

  const pickImage = async () => {
    if (!isPro) {
      router.push('/paywall');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
    });

    if (!result.canceled) {
      setSaving(true);
      try {
        const publicUrl = await uploadLogo(result.assets[0].uri);
        if (publicUrl) {
          setProfile({ ...profile, logo_url: publicUrl });
          await updateProfile({ ...profile, logo_url: publicUrl });
        }
      } catch (error: any) {
        Alert.alert('Error', 'Failed to upload logo: ' + error.message);
      } finally {
        setSaving(false);
      }
    }
  };

  const handleSave = async () => {
    if (!isPro) {
      router.push('/paywall');
      return;
    }

    setSaving(true);
    try {
      await updateProfile(profile);
      Alert.alert('Success', 'Brand identity updated!');
    } catch (error: any) {
      Alert.alert('Error', 'Failed to save: ' + error.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <ThemedView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.tint} />
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      <Stack.Screen options={{ 
        headerTitle: 'Brand Identity',
        headerLeft: () => (
          <TouchableOpacity onPress={() => router.back()}>
            <ChevronLeft color={colors.text} size={28} />
          </TouchableOpacity>
        ),
        headerRight: () => (
          <TouchableOpacity onPress={handleSave} disabled={saving || !isPro}>
            {saving ? <ActivityIndicator size="small" color={colors.tint} /> : <Save color={isPro ? colors.tint : colors.icon} size={24} />}
          </TouchableOpacity>
        )
      }} />

      <ScrollView contentContainerStyle={styles.content}>
        {!isPro && (
          <TouchableOpacity style={[styles.proBanner, { backgroundColor: colors.tint }]} onPress={() => router.push('/paywall')}>
            <Sparkles color="#FFF" size={20} />
            <ThemedText style={styles.proBannerText}>Upgrade to Pro to customize your PDF branding</ThemedText>
          </TouchableOpacity>
        )}

        <Animated.View entering={FadeInUp.delay(100)} style={styles.section}>
          <ThemedText style={styles.sectionLabel}>Company Logo</ThemedText>
          <TouchableOpacity 
            style={[styles.logoContainer, { backgroundColor: colors.card, borderColor: colors.border }]}
            onPress={pickImage}
            disabled={saving}
          >
            {profile.logo_url ? (
              <Image source={{ uri: profile.logo_url }} style={styles.logo} />
            ) : (
              <View style={styles.logoPlaceholder}>
                <Camera size={32} color={colors.icon} />
                <ThemedText style={{ color: colors.icon, marginTop: 8 }}>Upload Logo</ThemedText>
              </View>
            )}
            {saving && <View style={styles.uploadOverlay}><ActivityIndicator color="#FFF" /></View>}
          </TouchableOpacity>
          <ThemedText style={styles.hint}>Recommended size: 512x512px (PNG or JPG)</ThemedText>
        </Animated.View>

        <Animated.View entering={FadeInUp.delay(200)} style={styles.section}>
          <ThemedText style={styles.sectionLabel}>Company Name</ThemedText>
          <View style={[styles.inputWrapper, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Building2 size={20} color={colors.icon} style={styles.inputIcon} />
            <TextInput
              style={[styles.input, { color: colors.text }]}
              placeholder="e.g. Acme Studio"
              placeholderTextColor={colors.icon}
              value={profile.company_name || ''}
              onChangeText={(val) => setProfile({ ...profile, company_name: val })}
              editable={isPro}
            />
          </View>
        </Animated.View>

        <Animated.View entering={FadeInUp.delay(300)} style={styles.section}>
          <ThemedText style={styles.sectionLabel}>Brand Color</ThemedText>
          <View style={styles.colorGrid}>
            {PRESET_COLORS.map((color) => (
              <TouchableOpacity
                key={color}
                style={[
                  styles.colorOption,
                  { backgroundColor: color },
                  profile.brand_color === color && styles.colorOptionSelected
                ]}
                onPress={() => isPro ? setProfile({ ...profile, brand_color: color }) : router.push('/paywall')}
              />
            ))}
          </View>
          <ThemedText style={styles.hint}>This color will be used for PDF accents and headers.</ThemedText>
        </Animated.View>

        {isPro && (
          <TouchableOpacity style={[styles.saveButton, { backgroundColor: colors.tint }]} onPress={handleSave} disabled={saving}>
            <ThemedText style={styles.saveButtonText}>{saving ? 'Saving...' : 'Save Identity'}</ThemedText>
          </TouchableOpacity>
        )}
      </ScrollView>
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
  content: {
    padding: 20,
  },
  proBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
    marginBottom: 24,
    gap: 12,
  },
  proBannerText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '600',
    flex: 1,
  },
  section: {
    marginBottom: 28,
  },
  sectionLabel: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 12,
    textTransform: 'uppercase',
    opacity: 0.6,
  },
  logoContainer: {
    width: 140,
    height: 140,
    borderRadius: 24,
    borderWidth: 2,
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  logo: {
    width: '100%',
    height: '100%',
  },
  logoPlaceholder: {
    alignItems: 'center',
  },
  uploadOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  hint: {
    fontSize: 12,
    opacity: 0.5,
    marginTop: 8,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 16,
  },
  inputIcon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    paddingVertical: 14,
    fontSize: 16,
  },
  colorGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  colorOption: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 0,
  },
  colorOptionSelected: {
    borderWidth: 3,
    borderColor: '#FFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  saveButton: {
    marginTop: 20,
    padding: 16,
    borderRadius: 16,
    alignItems: 'center',
  },
  saveButtonText: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: 'bold',
  }
});
