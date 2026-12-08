// src/hooks/useSubscription.js
import { useState, useEffect, useCallback, useRef } from 'react';
import { Alert } from 'react-native';
import { paymentService } from '../services/paymentService';
import { useAuth } from '../context/AuthContext';

export const useSubscription = () => {
  const { user } = useAuth();
  const [subscription, setSubscription] = useState(null);
  const [paymentHistory, setPaymentHistory] = useState([]);
  const [statusLoading, setStatusLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  
  // Évite de répéter l'alerte "essai bientôt terminé" à chaque refresh
  const trialAlertShown = useRef(false);

  const checkStatus = useCallback(async (onNavigateToSubscribe) => {
    if (!user) return null;
    try {
      const status = await paymentService.checkSubscriptionStatus(user.id);
      setSubscription(status);
      
      if (status?.status === 'trial' && status.daysLeft <= 2 && !trialAlertShown.current) {
        trialAlertShown.current = true;
        Alert.alert(
          '⏰ Essai bientôt terminé', 
          `Il reste ${status.daysLeft} jour(s).`, 
          [
            { text: 'Plus tard', style: 'cancel' },
            { text: "S'abonner", onPress: () => onNavigateToSubscribe?.() }
          ]
        );
      }
      return status;
    } catch (error) {
      console.warn('Erreur vérification abonnement:', error?.message);
      return null;
    } finally {
      setStatusLoading(false);
    }
  }, [user]);

  const loadPaymentHistory = useCallback(async () => {
    if (!user) return;
    try {
      const history = await paymentService.getPaymentHistory(user.id);
      setPaymentHistory(history);
    } catch (error) {
      console.warn('Erreur historique:', error?.message);
    }
  }, [user]);

  const refresh = useCallback(async () => {
    await Promise.all([checkStatus(), loadPaymentHistory()]);
  }, [checkStatus, loadPaymentHistory]);

  /** Crée la session de paiement (appelé par SubscriptionScreen) */
  const startPayment = useCallback(async (planType, phoneNumber) => {
    setProcessing(true);
    try {
      return await paymentService.createPayment(planType, phoneNumber);
    } finally {
      setProcessing(false);
    }
  }, []);

  /** Attend la confirmation et rafraîchit l'état local */
  const confirmPayment = useCallback(async (reference, onTick) => {
    setProcessing(true);
    try {
      const result = await paymentService.waitForConfirmation(reference, onTick);
      if (result.success) await refresh();
      return result;
    } finally {
      setProcessing(false);
    }
  }, [refresh]);

  useEffect(() => {
    if (user) {
      trialAlertShown.current = false;
      refresh();
    } else {
      setSubscription(null);
      setPaymentHistory([]);
      setStatusLoading(false);
    }
  }, [user, refresh]);

  return {
    subscription,
    paymentHistory,
    statusLoading,
    processing,
    isActive: subscription?.active === true,
    daysLeft: subscription?.daysLeft ?? 0,
    plans: paymentService.PLANS,
    refresh,
    startPayment,
    confirmPayment,
  };
};
