import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { useAuth } from '../context/AuthContext';
import { ActivityIndicator, View, TouchableOpacity, Text } from 'react-native';

// Screens
import WelcomeScreen from '../screens/WelcomeScreen';
import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import MapScreen from '../screens/MapScreen';
import SubscriptionScreen from '../screens/SubscriptionScreen';
import ProfileScreen from '../screens/ProfileScreen';
import ReportCameraScreen from '../screens/ReportCameraScreen';

const Stack = createStackNavigator();

const AppNavigator = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  // ✅ CORRECTION : utiliser une fonction qui reçoit navigation en paramètre
  const MenuButton = ({ navigation }) => (
    <TouchableOpacity
      onPress={() => navigation.navigate('Profile')}
      style={{ marginRight: 15 }}
    >
      <Text style={{ color: '#FFFFFF', fontSize: 24, fontWeight: 'bold' }}>☰</Text>
    </TouchableOpacity>
  );

  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerStyle: {
            backgroundColor: '#007AFF',
            elevation: 0,
            shadowOpacity: 0,
          },
          headerTintColor: '#FFFFFF',
          headerTitleStyle: {
            fontWeight: 'bold',
          },
          cardStyle: {
            backgroundColor: '#FFFFFF',
          },
        }}
      >
        {!user ? (
          <>
            <Stack.Screen name="Welcome" component={WelcomeScreen} options={{ headerShown: false }} />
            <Stack.Screen name="Login" component={LoginScreen} options={{ title: 'Connexion', headerLeft: () => null }} />
            <Stack.Screen name="Register" component={RegisterScreen} options={{ title: 'Inscription' }} />
          </>
        ) : (
          <>
            <Stack.Screen
              name="Map"
              component={MapScreen}
              options={({ navigation }) => ({
                title: 'RadarAlert BF',
                headerRight: () => <MenuButton navigation={navigation} />,  // ✅ Passer navigation explicitement
              })}
            />
            <Stack.Screen name="Subscription" component={SubscriptionScreen} options={{ title: 'Abonnement' }} />
            <Stack.Screen name="Profile" component={ProfileScreen} options={{ title: 'Mon Profil' }} />
            <Stack.Screen name="ReportCamera" component={ReportCameraScreen} options={{ title: 'Signaler une caméra' }} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator;
