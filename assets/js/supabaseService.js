/**
 * Adaptateur Supabase pour Chic & Trendy
 * Bascule facilement entre LocalStorage Mock et le client Supabase officiel.
 */
import { store } from './dataStore.js';

export const SUPABASE_CONFIG = {
  USE_LOCAL_MOCK: true, // Régler sur false dès que les identifiants Supabase réels sont renseignés
  SUPABASE_URL: 'https://votre-projet.supabase.co',
  SUPABASE_ANON_KEY: 'votre_cle_anon_publique'
};

export class SupabaseService {
  static async getProducts(filters) {
    if (SUPABASE_CONFIG.USE_LOCAL_MOCK) {
      return store.getProducts(filters);
    }
    // Appel réel Supabase JS SDK (lorsque configuré) :
    // const { data, error } = await supabase.from('products').select('*, product_variants(*)');
  }

  static async createOrder(orderData) {
    if (SUPABASE_CONFIG.USE_LOCAL_MOCK) {
      return store.createOrder(orderData);
    }
  }

  static async getOrders() {
    if (SUPABASE_CONFIG.USE_LOCAL_MOCK) {
      return store.getOrders();
    }
  }
}
