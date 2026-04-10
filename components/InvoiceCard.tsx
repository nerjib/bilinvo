import React from 'react';
import { View, StyleSheet, TouchableOpacity, useColorScheme } from 'react-native';
import { ThemedText } from './themed-text';
import { Colors } from '@/constants/theme';
import { FileText, ChevronRight } from 'lucide-react-native';
import Animated, { FadeInRight } from 'react-native-reanimated';

interface InvoiceCardProps {
  key?: string | number;
  id: string;
  clientName: string;
  amount: number;
  currency: string;
  status: 'paid' | 'pending' | 'overdue';
  date: string;
  index: number;
  onPress: () => void;
}

export function InvoiceCard({ clientName, amount, currency, status, date, index, onPress }: InvoiceCardProps) {
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme as 'light' | 'dark'];

  const getStatusColor = () => {
    switch (status) {
      case 'paid': return colors.success;
      case 'overdue': return colors.danger;
      default: return colors.icon;
    }
  };

  return (
    <Animated.View entering={FadeInRight.delay(index * 100)}>
      <TouchableOpacity 
        style={[styles.container, { backgroundColor: colors.card, borderColor: colors.border }]} 
        onPress={onPress}
        activeOpacity={0.7}
      >
        <View style={[styles.iconContainer, { backgroundColor: colorScheme === 'dark' ? '#2C2C2E' : '#E5E5EA' }]}>
          <FileText size={20} color={colors.tint} />
        </View>

        <View style={styles.content}>
          <ThemedText type="defaultSemiBold">{clientName}</ThemedText>
          <ThemedText style={styles.date}>{date}</ThemedText>
        </View>

        <View style={styles.rightContent}>
          <ThemedText style={[styles.amount, { color: getStatusColor() }]}>
            {currency}{amount.toLocaleString()}
          </ThemedText>
          <ChevronRight size={16} color={colors.icon} />
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 12,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  content: {
    flex: 1,
  },
  date: {
    fontSize: 13,
    opacity: 0.6,
    marginTop: 2,
  },
  rightContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  amount: {
    fontSize: 16,
    fontWeight: '700',
  },
});
