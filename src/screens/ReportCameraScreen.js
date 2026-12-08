import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Alert,
  ActivityIndicator
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import { cameraService } from '../services/cameraService';
import { locationService } from '../services/locationService';

const ReportCameraScreen = ({ navigation, route }) => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [userLocation, setUserLocation] = useState(null);
  const [cameraType, setCameraType] = useState('fixe');
  const [speedLimit, setSpeedLimit] = useState('');
  const [comment, setComment] = useState('');

  useEffect(() => {
    getCurrentLocation();
  }, []);

  const getCurrentLocation = async () => {
    try {
      const position = await locationService.getCurrentPosition();
      setUserLocation(position.coords);
    } catch (error) {
      Alert.alert('Erreur', 'Impossible d\'obtenir votre position');
    }
  };

  const cameraTypes = cameraService.getCameraTypes();

  const handleSubmit = async () => {
    if (!userLocation) {
      Alert.alert('Erreur', 'Position non disponible. Réessayez.');
      return;
    }

    setLoading(true);
    try {
      const cameraData = {
        latitude: userLocation.latitude,
        longitude: userLocation.longitude,
        type: cameraType,
        speedLimit: speedLimit ? parseInt(speedLimit) : null,
        userId: user.id,
        comment: comment
      };

      const result = await cameraService.reportCamera(cameraData);

      if (result.success) {
        Alert.alert(
          '✅ Signalement envoyé',
          result.message,
          [{ text: 'OK', onPress: () => navigation.goBack() }]
        );
      } else {
        Alert.alert('⚠️ Attention', result.message);
      }
    } catch (error) {
      Alert.alert('❌ Erreur', 'Impossible d\'envoyer le signalement');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Signaler une caméra</Text>
        <Text style={styles.subtitle}>
          Votre position actuelle sera utilisée pour localiser la caméra
        </Text>

        {/* Type de caméra */}
        <Text style={styles.label}>Type de caméra</Text>
        <View style={styles.typesContainer}>
          {cameraTypes.map((type) => (
            <TouchableOpacity
              key={type.value}
              style={[
                styles.typeCard,
                cameraType === type.value && styles.typeCardSelected
              ]}
              onPress={() => setCameraType(type.value)}
            >
              <Text style={styles.typeIcon}>{type.icon}</Text>
              <Text style={[
                styles.typeLabel,
                cameraType === type.value && styles.typeLabelSelected
              ]}>
                {type.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Limite de vitesse (pour radar) */}
        {cameraType === 'radar' && (
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Limite de vitesse (km/h)</Text>
            <TextInput
              style={styles.input}
              placeholder="Ex: 50"
              value={speedLimit}
              onChangeText={setSpeedLimit}
              keyboardType="numeric"
              maxLength={3}
            />
          </View>
        )}

        {/* Commentaire */}
        <View style={styles.inputContainer}>
          <Text style={styles.label}>Commentaire (optionnel)</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Ajoutez des précisions sur l'emplacement..."
            value={comment}
            onChangeText={setComment}
            multiline
            numberOfLines={4}
          />
        </View>

        {/* Position */}
        {userLocation && (
          <View style={styles.locationInfo}>
            <Text style={styles.locationTitle}>📍 Votre position</Text>
            <Text style={styles.locationText}>
              Lat: {userLocation.latitude.toFixed(6)}
            </Text>
            <Text style={styles.locationText}>
              Lng: {userLocation.longitude.toFixed(6)}
            </Text>
          </View>
        )}

        {/* Bouton submit */}
        <TouchableOpacity
          style={[styles.submitButton, loading && styles.buttonDisabled]}
          onPress={handleSubmit}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.submitButtonText}>
              📤 Envoyer le signalement
            </Text>
          )}
        </TouchableOpacity>

        <Text style={styles.infoText}>
          Votre signalement sera vérifié par notre équipe avant d'être ajouté à la carte.
        </Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  content: {
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 25,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 10,
  },
  typesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 20,
  },
  typeCard: {
    backgroundColor: '#FFFFFF',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    width: '47%',
    borderWidth: 2,
    borderColor: '#E0E0E0',
  },
  typeCardSelected: {
    borderColor: '#007AFF',
    backgroundColor: '#F0F7FF',
  },
  typeIcon: {
    fontSize: 30,
    marginBottom: 5,
  },
  typeLabel: {
    fontSize: 14,
    color: '#333',
    textAlign: 'center',
  },
  typeLabelSelected: {
    color: '#007AFF',
    fontWeight: 'bold',
  },
  inputContainer: {
    marginBottom: 20,
  },
  input: {
    backgroundColor: '#FFFFFF',
    padding: 15,
    borderRadius: 10,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  locationInfo: {
    backgroundColor: '#E8F5E9',
    padding: 15,
    borderRadius: 10,
    marginBottom: 20,
  },
  locationTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2E7D32',
    marginBottom: 5,
  },
  locationText: {
    fontSize: 14,
    color: '#333',
    fontFamily: 'monospace',
  },
  submitButton: {
    backgroundColor: '#007AFF',
    padding: 18,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 15,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  infoText: {
    textAlign: 'center',
    color: '#999',
    fontSize: 12,
    marginBottom: 30,
  },
});

export default ReportCameraScreen;
