// src/services/paymentService.js
import { supabase } from './supabase';

export const paymentService = {
  PLANS: {
    monthly: { name: 'Mensuel', duration: 30, price: 1000, description: '1 000 FCFA/mois' },
    yearly: { name: 'Annuel', duration: 365, price: 10000, description: '10 000 FCFA/an (économisez 2 000 FCFA)' },
  },

  /** Crée une session de checkout SasPay via l'Edge Function */
  async createPayment(planType, phoneNumber) {
    try {
      const { data, error } = await supabase.functions.invoke('create-payment', {
        body: { planType, phoneNumber },
      });
      
      if (error || data?.error) {
        console.error('Erreur create-payment:', error || data.error);
        return { success: false, message: data?.error || "Impossible d'initier le paiement." };
      }
      if (!data?.checkoutUrl) {
        return { success: false, message: 'Aucune URL de paiement reçue.' };
      }
      
      return { 
        success: true, 
        checkoutUrl: data.checkoutUrl, 
        reference: data.reference, 
        amount: data.amount 
      };
    } catch (e) {
      console.error('Exception createPayment:', e);
      return { success: false, message: 'Erreur réseau. Vérifiez votre connexion.' };
    }
  },

  /** Demande au serveur de revérifier le statut chez SasPay */
  async verifyPayment(reference) {
    try {
      const { data, error } = await supabase.functions.invoke('verify-payment', { 
        body: { reference } 
      });
      if (error || !data) return 'error';
      return data.status ?? 'error';
    } catch (e) {
      return 'error';
    }
  },

  /** Attend la confirmation avec un polling intelligent */
  async waitForConfirmation(reference, onTick, timeoutMs = 180000) {
    const start = Date.now();
    let delay = 3000;
    
    while (Date.now() - start < timeoutMs) {
      const status = await this.verifyPayment(reference);
      onTick?.(status);
      
      if (status === 'completed') return { success: true, status };
      if (status === 'failed' || status === 'cancelled') return { success: false, status };
      
      await new Promise((r) => setTimeout(r, delay));
      delay = Math.min(delay + 1000, 6000); // Backoff pour respecter la limite de 300 req/min
    }
    return { success: false, status: 'timeout' };
  },

  /** Statut d'abonnement (lecture seule, calculé en temps réel) */
  async checkSubscriptionStatus(userId) {
    const { data, error } = await supabase
      .from('profiles')
      .select('subscription_status, subscription_end_date, trial_end_date')
      .eq('id', userId)
      .single();
      
    if (error) throw error;

    const now = new Date();
    if (data.subscription_status === 'trial') {
      const daysLeft = Math.ceil((new Date(data.trial_end_date) - now) / 86400000);
      return daysLeft > 0 
        ? { active: true, status: 'trial', daysLeft, message: `Essai : ${daysLeft} jour(s)` }
        : { active: false, status: 'expired', daysLeft: 0, message: 'Essai terminé' };
    }
    
    if (data.subscription_status === 'active') {
      const daysLeft = Math.ceil((new Date(data.subscription_end_date) - now) / 86400000);
      return daysLeft > 0 
        ? { active: true, status: 'active', daysLeft, message: `Actif : ${daysLeft} jour(s)` }
        : { active: false, status: 'expired', daysLeft: 0, message: 'Expiré' };
    }
    
    return { active: false, status: 'expired', daysLeft: 0, message: 'Aucun abonnement' };
  },

  async getPaymentHistory(userId) {
    const { data, error } = await supabase
      .from('payments')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    return error ? [] : (data ?? []);
  },
};
