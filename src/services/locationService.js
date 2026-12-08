import Geolocation from 'react-native-geolocation-service';
import { Platform, PermissionsAndroid } from 'react-native';
import { supabase } from './supabase';

class LocationService {
  constructor() {
    this.watchId = null;
    this.lastNotificationTime = {};
    this.onCameraNearby = null;
  }

  async requestPermissions() {
    if (Platform.OS === 'android') {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
        {
          title: 'Permission de localisation',
          message: 'RadarAlert a besoin de votre localisation',
          buttonPositive: 'OK',
        }
      );
      return granted === PermissionsAndroid.RESULTS.GRANTED;
    }
    const auth = await Geolocation.requestAuthorization('whenInUse');
    return auth === 'granted';
  }

  startWatching(userId) {
    this.watchId = Geolocation.watchPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        await this.checkNearbyCameras(userId, latitude, longitude);
      },
      (error) => console.error('Erreur localisation:', error),
      {
        enableHighAccuracy: true,
        distanceFilter: 50,
        interval: 5000,
        fastestInterval: 2000,
      }
    );
  }

  async checkNearbyCameras(userId, lat, lng) {
    try {
      const { data: cameras, error } = await supabase
        .rpc('find_nearby_cameras', {
          user_lat: lat,
          user_lng: lng,
          radius_meters: 300
        });

      if (error) throw error;

      if (cameras && cameras.length > 0) {
        cameras.forEach(camera => {
          if (this.shouldNotify(camera.camera_id)) {
            if (this.onCameraNearby) {
              this.onCameraNearby(camera);
            }
          }
        });
      }
    } catch (error) {
      console.error('Erreur vérification caméras:', error);
    }
  }

  shouldNotify(cameraId) {
    const now = Date.now();
    const lastNotif = this.lastNotificationTime[cameraId] || 0;
    if (now - lastNotif > 300000) {
      this.lastNotificationTime[cameraId] = now;
      return true;
    }
    return false;
  }

  getCurrentPosition() {
    return new Promise((resolve, reject) => {
      Geolocation.getCurrentPosition(
        position => resolve(position),
        error => reject(error),
        { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 }
      );
    });
  }

  stopWatching() {
    if (this.watchId !== null) {
      Geolocation.clearWatch(this.watchId);
      this.watchId = null;
    }
  }
}

export const locationService = new LocationService();
