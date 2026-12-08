import 'react-native-url-polyfill/auto';
import React, { useEffect, useState } from 'react';
import { StatusBar, Platform, View, ActivityIndicator } from 'react-native';
import { AuthProvider } from './src/context/AuthContext';
import AppNavigator from './src/navigation/AppNavigator';

const App = () => {
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    // Initialisation de l'application
    const init = async () => {
      try {
        // Configuration de la barre de statut
        StatusBar.setBarStyle('light-content');
        if (Platform.OS === 'android') {
          StatusBar.setBackgroundColor('#007AFF');
          StatusBar.setTranslucent(false);
        }
        
        // Petit délai pour le splash screen
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        setIsReady(true);
      } catch (error) {
        console.error('Erreur d\'initialisation:', error);
        setIsReady(true); // Continuer même en cas d'erreur
      }
    };

    init();
  }, []);

  if (!isReady) {
    return (
      <View style={{ 
        flex: 1, 
        justifyContent: 'center', 
        alignItems: 'center', 
        backgroundColor: '#007AFF' 
      }}>
        <ActivityIndicator size="large" color="#FFFFFF" />
      </View>
    );
  }

  return (
    <AuthProvider>
      <AppNavigator />
    </AuthProvider>
  );
};

export default App;
