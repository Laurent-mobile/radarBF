// Configuration de l'application RadarAlert BF
export const CONFIG = {
  // Informations de l'application
  APP_NAME: 'RadarAlert BF',
  APP_VERSION: '1.0.0',
  
  // Configuration des abonnements
  SUBSCRIPTION: {
    TRIAL_DAYS: 7,
    PLANS: {
      monthly: {
        name: 'Mensuel',
        price: 1000,
        duration: 30,
        currency: 'XOF'
      },
      yearly: {
        name: 'Annuel',
        price: 10000,
        duration: 365,
        currency: 'XOF'
      }
    }
  },
  
  // Configuration des alertes
  ALERTS: {
    DEFAULT_RADIUS: 300, // mètres
    NOTIFICATION_COOLDOWN: 300000, // 5 minutes en ms
    LOCATION_UPDATE_INTERVAL: 5000, // 5 secondes
    MIN_DISTANCE_FILTER: 50, // mètres
  },
  
  // Types de caméras
  CAMERA_TYPES: {
    fixe: { label: 'Caméra fixe', icon: '📷', color: '#FF3B30' },
    mobile: { label: 'Caméra mobile', icon: '🚓', color: '#FF9500' },
    radar: { label: 'Radar de vitesse', icon: '📸', color: '#007AFF' },
    feu_rouge: { label: 'Caméra feu rouge', icon: '🚦', color: '#34C759' }
  },
  
  // Coordonnées par défaut (Ouagadougou)
  DEFAULT_LOCATION: {
    latitude: 12.3714,
    longitude: -1.5197,
    latitudeDelta: 0.05,
    longitudeDelta: 0.05,
  }
};
