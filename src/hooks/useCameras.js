import { useState, useEffect, useCallback } from 'react';
import { cameraService } from '../services/cameraService';

export const useCameras = (userLocation) => {
    const [cameras, setCameras] = useState([]);
    const [nearbyCameras, setNearbyCameras] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const loadAllCameras = useCallback(async () => {
        setLoading(true);
        try {
            const data = await cameraService.getAllCameras();
            setCameras(data);
            setError(null);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, []);

    const loadNearbyCameras = useCallback(async () => {
        if (!userLocation) return;

        try {
            const data = await cameraService.getNearbyCameras(
                userLocation.latitude,
                userLocation.longitude,
                300
            );
            setNearbyCameras(data);
        } catch (err) {
            console.error('Erreur chargement caméras proches:', err);
        }
    }, [userLocation]);

    const reportCamera = useCallback(async (cameraData) => {
        try {
            const result = await cameraService.reportCamera(cameraData);
            if (result.success) {
                await loadAllCameras();
            }
            return result;
        } catch (err) {
            return { success: false, message: err.message };
        }
    }, [loadAllCameras]);

    const confirmCamera = useCallback(async (cameraId, userId) => {
        try {
            const result = await cameraService.confirmCamera(cameraId, userId);
            return result;
        } catch (err) {
            return { success: false, message: err.message };
        }
    }, []);

    useEffect(() => {
        loadAllCameras();
    }, [loadAllCameras]);

    useEffect(() => {
        loadNearbyCameras();
    }, [loadNearbyCameras]);

    return {
        cameras,
        nearbyCameras,
        loading,
        error,
        reportCamera,
        confirmCamera,
        refreshCameras: loadAllCameras
    };
};
