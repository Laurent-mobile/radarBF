import { supabase } from './supabase';

export const cameraService = {
    /**
     * Récupérer toutes les caméras vérifiées
     */
    async getAllCameras() {
        const { data, error } = await supabase
            .from('cameras')
            .select('*')
            .eq('status', 'active')
            .eq('verified', true)
            .order('created_at', { ascending: false });

        if (error) throw error;
        return data;
    },

    /**
     * Récupérer les caméras proches
     */
    async getNearbyCameras(latitude, longitude, radius = 300) {
        const { data, error } = await supabase
            .rpc('find_nearby_cameras', {
                user_lat: latitude,
                user_lng: longitude,
                radius_meters: radius
            });

        if (error) throw error;
        return data;
    },

    /**
     * Signaler une nouvelle caméra
     */
    async reportCamera(cameraData) {
        // Vérifier si une caméra existe déjà à proximité
        const nearby = await this.getNearbyCameras(
            cameraData.latitude,
            cameraData.longitude,
            50
        );

        if (nearby && nearby.length > 0) {
            return {
                success: false,
                message: 'Une caméra existe déjà à cet emplacement',
                existingCamera: nearby[0]
            };
        }

        // Créer la nouvelle caméra
        const { data: newCamera, error: cameraError } = await supabase
            .from('cameras')
            .insert({
                latitude: cameraData.latitude,
                longitude: cameraData.longitude,
                type: cameraData.type,
                direction: cameraData.direction,
                speed_limit: cameraData.speedLimit,
                verified: false,
                reported_by: cameraData.userId,
                status: 'active'
            })
            .select()
            .single();

        if (cameraError) throw cameraError;

        // Créer le rapport associé
        const { error: reportError } = await supabase
            .from('reports')
            .insert({
                camera_id: newCamera.id,
                user_id: cameraData.userId,
                report_type: 'nouvelle_camera',
                comment: cameraData.comment || 'Nouvelle caméra signalée'
            });

        if (reportError) throw reportError;

        return {
            success: true,
            message: 'Caméra signalée avec succès. Elle sera vérifiée par nos équipes.',
            camera: newCamera
        };
    },

    /**
     * Confirmer une caméra existante
     */
    async confirmCamera(cameraId, userId) {
        const { error } = await supabase
            .from('reports')
            .insert({
                camera_id: cameraId,
                user_id: userId,
                report_type: 'confirmer',
                comment: 'Caméra confirmée'
            });

        if (error) throw error;

        return { success: true, message: 'Caméra confirmée. Merci !' };
    },

    /**
     * Signaler l'absence d'une caméra
     */
    async reportCameraMissing(cameraId, userId) {
        const { error } = await supabase
            .from('reports')
            .insert({
                camera_id: cameraId,
                user_id: userId,
                report_type: 'signaler_absence',
                comment: 'Caméra non présente à cet emplacement'
            });

        if (error) throw error;

        // Vérifier le nombre de signalements d'absence
        const { data: reports, error: countError } = await supabase
            .from('reports')
            .select('id', { count: 'exact' })
            .eq('camera_id', cameraId)
            .eq('report_type', 'signaler_absence');

        if (countError) throw countError;

        // Si plus de 5 signalements, marquer comme inactive
        if (reports && reports.length >= 5) {
            await supabase
                .from('cameras')
                .update({ status: 'inactive' })
                .eq('id', cameraId);
        }

        return { success: true, message: 'Absence signalée. Merci !' };
    },

    /**
     * Obtenir les statistiques d'une caméra
     */
    async getCameraStats(cameraId) {
        const { data: reports, error } = await supabase
            .from('reports')
            .select('report_type, created_at')
            .eq('camera_id', cameraId);

        if (error) throw error;

        const stats = {
            total: reports.length,
            confirmations: reports.filter(r => r.report_type === 'confirmer').length,
            absences: reports.filter(r => r.report_type === 'signaler_absence').length,
            lastReport: reports.length > 0 ? reports[reports.length - 1].created_at : null
        };

        return stats;
    },

    /**
     * Obtenir les types de caméras disponibles
     */
    getCameraTypes() {
        return [
            { value: 'fixe', label: 'Caméra fixe', icon: '📷', description: 'Caméra installée de façon permanente' },
            { value: 'mobile', label: 'Caméra mobile', icon: '🚓', description: 'Caméra temporaire ou mobile' },
            { value: 'radar', label: 'Radar de vitesse', icon: '📸', description: 'Radar contrôlant la vitesse' },
            { value: 'feu_rouge', label: 'Caméra feu rouge', icon: '🚦', description: 'Caméra aux feux de signalisation' }
        ];
    }
};
