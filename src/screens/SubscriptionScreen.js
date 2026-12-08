// src/screens/SubscriptionScreen.js
import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView,
  Alert, ActivityIndicator, TextInput, AppState,
} from 'react-native';
import * as WebBrowser from 'expo-web-browser';
import { paymentService } from '../services/paymentService';
import { useAuth } from '../context/AuthContext';

const RETURN_URL = 'radaralertbf://payment-return';

const SubscriptionScreen = ({ navigation }) => {
  const { user, profile } = useAuth();
  const [selectedPlan, setSelectedPlan] = useState('monthly');
  const [phoneNumber, setPhoneNumber] = useState(profile?.phone_number ?? '');
  const [processing, setProcessing] = useState(false);
  const [statusText, setStatusText] = useState('');
  const [pendingRef, setPendingRef] = useState(null);
  const aliveRef = useRef(true);

  useEffect(() => () => { aliveRef.current = false; }, []);

  const confirmIfPaid = useCallback(async (reference) => {
    const status = await paymentService.verifyPayment(reference);
    if (status === 'completed') {
      setPendingRef(null);
      Alert.alert('✅ Abonnement activé', 'Merci de votre confiance !', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
      return true;
    }
    return false;
  }, [navigation]);

  // Filet de sécurité : retour au premier plan (return_url ne fire qu'en cas de succès)
  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active' && pendingRef && !processing) confirmIfPaid(pendingRef);
    });
    return () => sub.remove();
  }, [pendingRef, processing, confirmIfPaid]);

  const handleSubscribe = async () => {
    if (!phoneNumber.trim()) {
      Alert.alert('Erreur', 'Veuillez entrer votre numéro de téléphone');
      return;
    }

    setProcessing(true);
    setStatusText('Initiation du paiement...');

    try {
      const init = await paymentService.createPayment(selectedPlan, phoneNumber.trim());
      if (!init.success) {
        Alert.alert('❌ Erreur', init.message);
        return;
      }

      setPendingRef(init.reference);
      setStatusText('Ouverture de la page de paiement...');

      // openAuthSessionAsync ferme le navigateur dès la redirection vers le scheme.
      // Sur échec/annulation SasPay ne redirige pas → l'utilisateur ferme manuellement.
      try {
        await WebBrowser.openAuthSessionAsync(init.checkoutUrl, RETURN_URL);
      } catch {
        await WebBrowser.openBrowserAsync(init.checkoutUrl);
      }

      if (!aliveRef.current) return;

      setStatusText('Vérification du paiement...');
      const result = await paymentService.waitForConfirmation(
        init.reference,
        (s) => {
          if (!aliveRef.current) return;
          if (s === 'pending') setStatusText('En attente de confirmation...');
          else if (s === 'error') setStatusText('Vérification en cours...');
        },
        180000
      );

      if (!aliveRef.current) return;

      if (result.success) {
        setPendingRef(null);
        Alert.alert('✅ Abonnement activé !', 'Votre abonnement est maintenant actif. Merci !', [
          { text: 'OK', onPress: () => navigation.goBack() },
        ]);
      } else if (result.status === 'timeout') {
        Alert.alert(
          '⏳ Confirmation en attente',
          "Votre paiement est peut-être en cours de traitement. Il sera activé automatiquement dès confirmation."
        );
      } else if (result.status === 'cancelled') {
        setPendingRef(null);
        Alert.alert('Paiement annulé', "Vous pouvez réessayer quand vous voulez.");
      } else {
        setPendingRef(null);
        Alert.alert('❌ Paiement non confirmé', 'Le paiement a échoué ou a été annulé.');
      }
    } catch (e) {
      Alert.alert('❌ Erreur', 'Une erreur est survenue. Réessayez.');
    } finally {
      if (aliveRef.current) {
        setProcessing(false);
        setStatusText('');
      }
    }
  };

  const plans = paymentService.PLANS;

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Choisissez votre abonnement</Text>
      </View>

      <View style={styles.plansContainer}>
        {Object.entries(plans).map(([key, plan]) => (
          <TouchableOpacity
            key={key}
            style={[styles.planCard, selectedPlan === key && styles.planCardSelected]}
            onPress={() => setSelectedPlan(key)}
            disabled={processing}
          >
            <View style={styles.planHeader}>
              <Text style={[styles.planName, selectedPlan === key && styles.planNameSelected]}>
                {plan.name}
              </Text>
              {key === 'yearly' && (
                <View style={styles.badge}><Text style={styles.badgeText}>-17%</Text></View>
              )}
            </View>
            <Text style={[styles.planPrice, selectedPlan === key && styles.planPriceSelected]}>
              {plan.price.toLocaleString('fr-FR')} FCFA
            </Text>
            <Text style={styles.planDuration}>/ {plan.duration === 30 ? 'mois' : 'an'}</Text>
            <Text style={styles.planDescription}>{plan.description}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Numéro de téléphone</Text>
        <TextInput
          style={styles.phoneInput}
          placeholder="+226 XX XX XX XX"
          value={phoneNumber}
          onChangeText={setPhoneNumber}
          keyboardType="phone-pad"
          editable={!processing}
        />
      </View>

      <View style={styles.methodsInfo}>
        <Text style={styles.methodsTitle}>Moyens de paiement</Text>
        <Text style={styles.methodsText}>🟠 Orange Money  •  🔵 Moov Money</Text>
        <Text style={styles.methodsNote}>
          Vous choisirez votre réseau sur la page sécurisée SasPay.
        </Text>
      </View>

      <TouchableOpacity
        style={[styles.subscribeButton, processing && styles.buttonDisabled]}
        onPress={handleSubscribe}
        disabled={processing}
      >
        {processing ? (
          <View style={styles.loadingRow}>
            <ActivityIndicator color="#FFF" />
            <Text style={styles.loadingText}>{statusText}</Text>
          </View>
        ) : (
          <Text style={styles.subscribeButtonText}>
            Payer {plans[selectedPlan].price.toLocaleString('fr-FR')} FCFA
          </Text>
        )}
      </TouchableOpacity>

      {pendingRef && !processing && (
        <TouchableOpacity style={styles.retryButton} onPress={() => confirmIfPaid(pendingRef)}>
          <Text style={styles.retryText}>🔄 J'ai payé — vérifier maintenant</Text>
        </TouchableOpacity>
      )}

      <Text style={styles.secureText}>
        🔒 Vous serez redirigé vers la page sécurisée SasPay pour finaliser le paiement.
      </Text>
      <View style={{ height: 40 }} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F5F5' },
  header: { padding: 20, alignItems: 'center' },
  title: { fontSize: 22, fontWeight: 'bold', color: '#333' },
  plansContainer: { paddingHorizontal: 20 },
  planCard: {
    backgroundColor: '#FFF', padding: 20, borderRadius: 15,
    borderWidth: 2, borderColor: '#E0E0E0', marginBottom: 15,
  },
  planCardSelected: { borderColor: '#007AFF', backgroundColor: '#F0F7FF' },
  planHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  planName: { fontSize: 20, fontWeight: 'bold', color: '#333' },
  planNameSelected: { color: '#007AFF' },
  badge: { backgroundColor: '#34C759', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 15 },
  badgeText: { color: '#FFF', fontWeight: 'bold', fontSize: 14 },
  planPrice: { fontSize: 30, fontWeight: 'bold', color: '#333' },
  planPriceSelected: { color: '#007AFF' },
  planDuration: { fontSize: 16, color: '#666', marginBottom: 10 },
  planDescription: { fontSize: 14, color: '#999' },
  section: { padding: 20 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#333', marginBottom: 15 },
  phoneInput: {
    backgroundColor: '#FFF', padding: 15, borderRadius: 10,
    fontSize: 16, borderWidth: 1, borderColor: '#E0E0E0',
  },
  methodsInfo: {
    marginHorizontal: 20, backgroundColor: '#FFF', padding: 15,
    borderRadius: 10, alignItems: 'center',
  },
  methodsTitle: { fontSize: 14, fontWeight: 'bold', color: '#333', marginBottom: 8 },
  methodsText: { fontSize: 14, color: '#666', textAlign: 'center' },
  methodsNote: { fontSize: 12, color: '#999', marginTop: 8, textAlign: 'center' },
  subscribeButton: {
    backgroundColor: '#007AFF', margin: 20, padding: 18,
    borderRadius: 10, alignItems: 'center',
  },
  buttonDisabled: { opacity: 0.7 },
  subscribeButtonText: { color: '#FFF', fontSize: 18, fontWeight: 'bold' },
  loadingRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  loadingText: { color: '#FFF', fontSize: 14, fontWeight: '600' },
  retryButton: {
    marginHorizontal: 20, padding: 14, borderRadius: 10,
    borderWidth: 1, borderColor: '#007AFF', alignItems: 'center', marginBottom: 12,
  },
  retryText: { color: '#007AFF', fontWeight: '600' },
  secureText: { textAlign: 'center', color: '#999', paddingHorizontal: 30, fontSize: 13 },
});

export default SubscriptionScreen;
