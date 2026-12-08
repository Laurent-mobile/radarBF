// Utilitaires pour l'application RadarAlert BF

/**
 * Formater une distance en mètres ou kilomètres
 */
export const formatDistance = (meters) => {
  if (meters < 1000) {
    return Math.round(meters) + 'm';
  }
  return (meters / 1000).toFixed(1) + 'km';
};

/**
 * Formater un prix en FCFA
 */
export const formatPrice = (amount) => {
  return amount.toLocaleString('fr-FR') + ' FCFA';
};

/**
 * Formater une date
 */
export const formatDate = (date) => {
  if (!date) return '';
  const d = new Date(date);
  return d.toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
};

/**
 * Calculer le temps restant en jours
 */
export const getDaysRemaining = (endDate) => {
  const now = new Date();
  const end = new Date(endDate);
  const diffTime = end - now;
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
};

/**
 * Valider un numéro de téléphone burkinabé
 */
export const validatePhoneNumber = (phone) => {
  // Formats acceptés : +226XXXXXXXX ou XXXXXXXX
  const regex = /^(\+226)?[0-9]{8}$/;
  return regex.test(phone.replace(/\s/g, ''));
};

/**
 * Valider un email
 */
export const validateEmail = (email) => {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email);
};

/**
 * Obtenir l'icône d'une caméra selon son type
 */
export const getCameraIcon = (type) => {
  const icons = {
    fixe: '📷',
    mobile: '🚓',
    radar: '📸',
    feu_rouge: '🚦'
  };
  return icons[type] || '📷';
};

/**
 * Obtenir la couleur selon le type de caméra
 */
export const getCameraColor = (type) => {
  const colors = {
    fixe: '#FF3B30',
    mobile: '#FF9500',
    radar: '#007AFF',
    feu_rouge: '#34C759'
  };
  return colors[type] || '#FF3B30';
};
