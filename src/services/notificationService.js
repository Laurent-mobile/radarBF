import { Platform } from 'react-native';
import PushNotification from 'react-native-push-notification';
import ReactNativeHapticFeedback from 'react-native-haptic-feedback';

class NotificationService {
  constructor() {
    this.configure();
  }

  configure() {
    PushNotification.configure({
      onNotification: function(notification) {
        console.log('Notification reçue:', notification);
      },
      permissions: {
        alert: true,
        badge: true,
        sound: true,
      },
      popInitialNotification: true,
      requestPermissions: Platform.OS === 'ios',
    });
  }

  createChannel() {
    PushNotification.createChannel(
      {
        channelId: 'camera-alerts',
        channelName: 'Alertes Caméras',
        channelDescription: 'Notifications de proximité des caméras routières',
        playSound: true,
        soundName: 'default',
        importance: 4,
        vibrate: true,
        vibration: 500,
      },
      (created) => console.log('Canal créé:', created)
    );

    PushNotification.createChannel(
      {
        channelId: 'subscription-alerts',
        channelName: 'Abonnement',
        channelDescription: 'Notifications concernant votre abonnement',
        playSound: true,
        soundName: 'default',
        importance: 3,
        vibrate: true,
      }
    );
  }

  showCameraAlert(camera, distance) {
    const message = this.getCameraMessage(camera, distance);
    
    const options = {
      enableVibrateFallback: true,
      ignoreAndroidSystemSettings: false,
    };
    ReactNativeHapticFeedback.trigger('notificationWarning', options);
    
    PushNotification.localNotification({
      channelId: 'camera-alerts',
      title: ' Caméra détectée !',
      message: message,
      playSound: true,
      soundName: 'default',
      importance: 'high',
      priority: 'high',
      vibrate: true,
      vibration: 500,
      data: { cameraId: camera.camera_id },
      actions: ['Voir', 'Ignorer'],
    });
  }

  showSubscriptionExpiring(daysLeft) {
    PushNotification.localNotification({
      channelId: 'subscription-alerts',
      title: ' Abonnement expirant',
      message: 'Votre abonnement expire dans ' + daysLeft + ' jour(s). Renouvelez maintenant !',
      playSound: true,
      soundName: 'default',
      importance: 'high',
      priority: 'high',
    });
  }

  getCameraMessage(camera, distance) {
    const dist = Math.round(distance);
    switch (camera.camera_type) {
      case 'radar':
        return 'Radar de vitesse à ' + dist + 'm';
      case 'feu_rouge':
        return 'Caméra de feu rouge à ' + dist + 'm. Soyez vigilant !';
      case 'fixe':
        return 'Caméra fixe à ' + dist + 'm';
      case 'mobile':
        return 'Caméra mobile signalée à ' + dist + 'm. Ralentissez !';
      default:
        return 'Caméra détectée à ' + dist + 'm';
    }
  }

  cancelAllNotifications() {
    PushNotification.cancelAllLocalNotifications();
  }
}

export const notificationService = new NotificationService();
