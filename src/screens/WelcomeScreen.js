import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView } from 'react-native';

const WelcomeScreen = ({ navigation }) => {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.logoText}>📷</Text>
        <Text style={styles.appName}>RadarAlert BF</Text>
        <Text style={styles.tagline}>Votre assistant de conduite au Burkina Faso</Text>
        
        <View style={styles.featuresContainer}>
          <View style={styles.featureItem}>
            <Text style={styles.featureIcon}>⚠️</Text>
            <Text style={styles.featureText}>Alertes caméras à 300m</Text>
          </View>
          <View style={styles.featureItem}>
            <Text style={styles.featureIcon}>🗺️</Text>
            <Text style={styles.featureText}>Carte interactive</Text>
          </View>
        </View>

        <TouchableOpacity
          style={styles.primaryButton}
          onPress={() => navigation.navigate('Login')}
        >
          <Text style={styles.primaryButtonText}>Commencer</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  content: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  logoText: { fontSize: 80, marginBottom: 10 },
  appName: { fontSize: 32, fontWeight: 'bold', color: '#007AFF', marginBottom: 5 },
  tagline: { fontSize: 16, color: '#666', textAlign: 'center', marginBottom: 50 },
  featuresContainer: { marginBottom: 50, width: '100%' },
  featureItem: { flexDirection: 'row', alignItems: 'center', marginBottom: 20, backgroundColor: '#F5F5F5', padding: 15, borderRadius: 10 },
  featureIcon: { fontSize: 24, marginRight: 15 },
  featureText: { fontSize: 16, color: '#333' },
  primaryButton: { backgroundColor: '#007AFF', padding: 15, borderRadius: 10, alignItems: 'center', width: '100%' },
  primaryButtonText: { color: '#FFFFFF', fontSize: 18, fontWeight: 'bold' },
});

export default WelcomeScreen;
