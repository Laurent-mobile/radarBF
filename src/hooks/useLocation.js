import { useState, useEffect, useCallback } from 'react';
import { Alert } from 'react-native';
import { locationService } from '../services/locationService';
import { useAuth } from '../context/AuthContext';

export const useLocation = () => {
    const [userLocation, setUserLocation] = useState(null);
    const [isWatching, setIsWatching] = useState(false);
    const [error, setError] = useState(null);
    const { user } = useAuth();

    const startWatching = useCallback(async () => {
        try {
            const hasPermission = await locationService.requestPermissions();

            if (!hasPermission) {
                Alert.alert(
                    'Permission refusée',
                    'La localisation est nécessaire pour détecter les caméras. Veuillez l\'activer dans les paramètres.'
                );
                return false;
            }

            setIsWatching(true);

            locationService.startWatching(user?.id);

            // Obtenir la position initiale
            const position = await locationService.getCurrentPosition();
            setUserLocation(position.coords);

            return true;
        } catch (err) {
            setError(err.message);
            return false;
        }
    }, [user]);

    const stopWatching = useCallback(() => {
        locationService.stopWatching();
        setIsWatching(false);
    }, []);

    const getCurrentPosition = useCallback(async () => {
        try {
            const position = await locationService.getCurrentPosition();
            setUserLocation(position.coords);
            return position.coords;
        } catch (err) {
            setError(err.message);
            return null;
        }
    }, []);

    useEffect(() => {
        return () => {
            stopWatching();
        };
    }, [stopWatching]);

    return {
        userLocation,
        isWatching,
        error,
        startWatching,
        stopWatching,
        getCurrentPosition
    };
};
