import React from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const CURRENCY_KEY = '@bilinvo_currency';

export type Currency = {
  code: string;
  symbol: string;
};

export const CURRENCIES: Currency[] = [
  { code: 'USD', symbol: '$' },
  { code: 'EUR', symbol: '€' },
  { code: 'GBP', symbol: '£' },
  { code: 'NGN', symbol: '₦' },
  { code: 'CAD', symbol: 'CA$' },
];

export const getStoredCurrency = async (): Promise<Currency> => {
  try {
    const jsonValue = await AsyncStorage.getItem(CURRENCY_KEY);
    return jsonValue != null ? JSON.parse(jsonValue) : CURRENCIES[0];
  } catch (e) {
    return CURRENCIES[0];
  }
};

export const setStoredCurrency = async (currency: Currency) => {
  try {
    const jsonValue = JSON.stringify(currency);
    await AsyncStorage.setItem(CURRENCY_KEY, jsonValue);
  } catch (e) {
    console.error('Error saving currency', e);
  }
};

export function useCurrency() {
  const [currency, setCurrency] = React.useState<Currency>(CURRENCIES[0]);

  React.useEffect(() => {
    getStoredCurrency().then(setCurrency);
  }, []);

  const updateCurrency = async (newCurrency: Currency) => {
    setCurrency(newCurrency);
    await setStoredCurrency(newCurrency);
  };

  return { currency, updateCurrency, allCurrencies: CURRENCIES };
}
