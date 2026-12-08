//mobile/src/screens/MapScreen.js
import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import MapView, { Marker, Circle } from 'react-native-maps';
import { locationService } from '../services/locationService';
import { cameraService } from '../services/cameraService';

const MapScreen = () => {
  const [userLocation, setUserLocation] = useState(null);
  const [cameras, setCameras] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    initializeMap();
    return () => locationService.stopWatching();
  }, []);

  const initializeMap = async () => {
    try {
      const hasPermission = await locationService.requestPermissions();
      if (!hasPermission) {
        Alert.alert('Permission refusée', 'La localisation est nécessaire pour afficher la carte.');
        setLoading(false);
        return;
      }

      // Obtenir la position actuelle
      const position = await locationService.getCurrentPosition();
      setUserLocation(position.coords);

      // Charger les caméras actives et vérifiées
      const camerasData = await cameraService.getAllCameras();
      setCameras(camerasData || []);
    } catch (error) {
      console.error('Erreur d\'initialisation:', error);
      Alert.alert('Erreur', 'Impossible de charger la carte: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Chargement de la carte...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <MapView
        style={styles.map}
        initialRegion={{
          latitude: userLocation?.latitude || 12.3714,
          longitude: userLocation?.longitude || -1.5197,
          latitudeDelta: 0.05,
          longitudeDelta: 0.05,
        }}
        showsUserLocation={true}
      >
        {cameras.map(camera => (
          <React.Fragment key={camera.id}>
            <Marker
              coordinate={{
                latitude: parseFloat(camera.latitude),
                longitude: parseFloat(camera.longitude),
              }}
              title={camera.type}
              description={`Vitesse: ${camera.speed_limit || 'N/A'} km/h`}
            >
              <Text style={styles.cameraIcon}>📷</Text>
            </Marker>
            <Circle
              center={{
                latitude: parseFloat(camera.latitude),
                longitude: parseFloat(camera.longitude),
              }}
              radius={300}
              fillColor="rgba(255, 0, 0, 0.1)"
              strokeColor="rgba(255, 0, 0, 0.3)"
            />
          </React.Fragment>
        ))}
      </MapView>

      {/* Compteur de caméras */}
      <View style={styles.cameraCount}>
        <Text style={styles.cameraCountText}>
          {cameras.length} caméra{cameras.length > 1 ? 's' : ''} à proximité
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  map: { flex: 1 },
  cameraIcon: { fontSize: 25 },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
  },
  cameraCount: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  cameraCountText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default MapScreen;
