/**
 * Adaptateur Supabase pour Chic & Trendy
 * Bascule facilement entre LocalStorage Mock et le client Supabase officiel.
 */
import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';
import { store } from './dataStore.js';

export const SUPABASE_CONFIG = {
  USE_LOCAL_MOCK: false,
  SUPABASE_URL: 'https://msxblsiuiwrytdimllnz.supabase.co',
  SUPABASE_ANON_KEY: 'sb_publishable_2dPOf6_rWYaFcEnMe4ir9g_E5xUA6Z9'
};

export const supabase = createClient(
  SUPABASE_CONFIG.SUPABASE_URL,
  SUPABASE_CONFIG.SUPABASE_ANON_KEY
);

export class SupabaseService {
  static async getProducts(filters) {
    if (SUPABASE_CONFIG.USE_LOCAL_MOCK) {
      return store.getProducts(filters);
    }
    const { data, error } = await supabase.from('products').select('*, product_variants(*)');
    if (error || !data || data.length === 0) {
      return store.getProducts(filters);
    }
    return data;
  }

  static async createOrder(orderData) {
    if (SUPABASE_CONFIG.USE_LOCAL_MOCK) {
      return store.createOrder(orderData);
    }
    const { data, error } = await supabase.from('orders').insert([orderData]).select().single();
    if (error) throw error;
    return data;
  }

  static async getOrders() {
    if (SUPABASE_CONFIG.USE_LOCAL_MOCK) {
      return store.getOrders();
    }
    const { data, error } = await supabase.from('orders').select('*').order('created_at', { ascending: false });
    if (error) return store.getOrders();
    return data;
  }

  // Authentification Supabase
  static async signUp(email, password, fullName = '') {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName } }
    });
    if (error) throw error;
    return data;
  }

  static async signIn(email, password) {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    return data;
  }

  static async signInWithOAuth(provider) {
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider,
      options: { redirectTo: window.location.origin }
    });
    if (error) throw error;
    return data;
  }

  static async signOut() {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  }

  static async getCurrentUser() {
    const { data: { user } } = await supabase.auth.getUser();
    return user;
  }

  static onAuthStateChange(callback) {
    return supabase.auth.onAuthStateChange((_event, session) => {
      callback(session?.user || null);
    });
  }
}
