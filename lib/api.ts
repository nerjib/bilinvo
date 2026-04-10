import { supabase } from './supabase';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { File } from 'expo-file-system';

const INVOICES_CACHE_KEY = '@bilinvo_invoices_cache';

export interface Invoice {
  id: string;
  user_id: string;
  tracking_id: string;
  client_name: string;
  items: any[];
  total: number;
  currency_code: string;
  payment_link?: string;
  status: 'pending' | 'paid' | 'overdue';
  created_at: string;
}

export interface Profile {
  id: string;
  user_id: string;
  company_name: string | null;
  logo_url: string | null;
  brand_color: string;
  updated_at: string;
}

export const fetchInvoices = async (): Promise<Invoice[]> => {
  try {
    // Attempt to fetch from Supabase
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return [];

    const { data, error } = await supabase
      .from('invoices')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (error) throw error;

    // Update local cache
    if (data) {
      await AsyncStorage.setItem(INVOICES_CACHE_KEY, JSON.stringify(data));
      return data as Invoice[];
    }
    
    return [];
  } catch (error) {
    console.error('Fetch error, falling back to cache:', error);
    // Fallback to local cache
    const cached = await AsyncStorage.getItem(INVOICES_CACHE_KEY);
    return cached ? JSON.parse(cached) : [];
  }
};

export const saveInvoice = async (invoice: Omit<Invoice, 'id' | 'user_id' | 'created_at'>) => {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');

  const { data, error } = await supabase
    .from('invoices')
    .insert([{ ...invoice, user_id: user.id }])
    .select()
    .single();

  if (error) throw error;
  
  // Refresh cache after save
  await fetchInvoices();
  return data;
};

export const updateInvoiceStatus = async (id: string, status: Invoice['status']) => {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    throw new Error('Not authenticated');
  }

  const { error, data } = await supabase
    .from('invoices')
    .update({ status })
    .eq('id', id)
    .eq('user_id', user.id)
    .select();

  if (error) throw error;
  if (!data || data.length === 0) {
    throw new Error('Update failed: You do not have permission to edit this invoice.');
  }
  
  // Refresh cache
  await fetchInvoices();
};

export const deleteInvoice = async (id: string) => {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    throw new Error('Not authenticated');
  }

  const { error, data } = await supabase
    .from('invoices')
    .delete()
    .eq('id', id)
    .eq('user_id', user.id)
    .select();

  if (error) throw error;
  if (!data || data.length === 0) {
    throw new Error('Delete failed: You do not have permission to delete this invoice.');
  }
  
  // Refresh cache
  await fetchInvoices();
};

export const getInvoiceCount = async (): Promise<number> => {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return 0;

  const { count, error } = await supabase
    .from('invoices')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', user.id);

  if (error) {
    console.error('Error fetching count:', error);
    // Fallback to cache count if possible, or just 0
    const cached = await AsyncStorage.getItem(INVOICES_CACHE_KEY);
    if (cached) {
      return JSON.parse(cached).length;
    }
    return 0;
  }

  return count || 0;
};

export const getProfile = async (): Promise<Profile | null> => {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('user_id', user.id)
    .single();

  if (error && error.code !== 'PGRST116') {
    console.error('Error fetching profile:', error);
    return null;
  }

  return data;
};

export const updateProfile = async (profile: Partial<Profile>) => {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');

  const { data, error } = await supabase
    .from('profiles')
    .upsert({ ...profile, user_id: user.id, updated_at: new Date().toISOString() })
    .select()
    .single();

  if (error) throw error;
  return data;
};

export const uploadLogo = async (uri: string): Promise<string | null> => {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');

  const file = new File(uri);
  const arrayBuffer = await file.arrayBuffer();
  const fileExt = uri.split('.').pop()?.toLowerCase();
  const contentType = `image/${fileExt === 'jpg' ? 'jpeg' : fileExt}`;
  const fileName = `${user.id}/${Date.now()}.${fileExt}`;
  const filePath = `${fileName}`;

  const { error: uploadError } = await supabase.storage
    .from('logos')
    .upload(filePath, arrayBuffer, {
      contentType,
      upsert: true
    });

  if (uploadError) {
    console.error('Storage Upload Error:', uploadError);
    throw new Error(`Upload failed: ${uploadError.message}`);
  }

  const { data: { publicUrl } } = supabase.storage
    .from('logos')
    .getPublicUrl(filePath);

  return publicUrl;
};
