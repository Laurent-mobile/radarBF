import React, { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    Alert,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    ActivityIndicator
} from 'react-native';
import { useAuth } from '../context/AuthContext';

const RegisterScreen = ({ navigation }) => {
    const [formData, setFormData] = useState({
        fullName: '',
        email: '',
        phoneNumber: '',
        password: '',
        confirmPassword: ''
    });
    const [loading, setLoading] = useState(false);
    const { signUp } = useAuth();

    const validateForm = () => {
        if (!formData.fullName || !formData.email || !formData.phoneNumber || !formData.password) {
            Alert.alert('Erreur', 'Tous les champs sont obligatoires');
            return false;
        }

        if (formData.password !== formData.confirmPassword) {
            Alert.alert('Erreur', 'Les mots de passe ne correspondent pas');
            return false;
        }

        if (formData.password.length < 6) {
            Alert.alert('Erreur', 'Le mot de passe doit contenir au moins 6 caractères');
            return false;
        }

        if (!formData.phoneNumber.match(/^(\+226)?[0-9]{8}$/)) {
            Alert.alert('Erreur', 'Numéro de téléphone invalide (format: +226XXXXXXXX ou XXXXXXXX)');
            return false;
        }

        return true;
    };

    const handleRegister = async () => {
        if (!validateForm()) return;

        setLoading(true);
        try {
            await signUp(
                formData.email,
                formData.password,
                formData.fullName,
                formData.phoneNumber
            );

            Alert.alert(
                '✅ Inscription réussie !',
                'Votre compte a été créé. Vous bénéficiez de 7 jours d\'essai gratuit.\n\nVérifiez votre email pour confirmer votre compte.',
                [
                    { text: 'OK', onPress: () => navigation.navigate('Login') }
                ]
            );
        } catch (error) {
            Alert.alert('Erreur d\'inscription', error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.container}
        >
            <ScrollView contentContainerStyle={styles.scrollContent}>
                <View style={styles.form}>
                    <Text style={styles.title}>Créer un compte</Text>
                    <Text style={styles.subtitle}>
                        Essayez gratuitement pendant 7 jours
                    </Text>

                    <Text style={styles.label}>Nom complet</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="Entrez votre nom complet"
                        value={formData.fullName}
                        onChangeText={(text) => setFormData({ ...formData, fullName: text })}
                    />

                    <Text style={styles.label}>Email</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="exemple@email.com"
                        value={formData.email}
                        onChangeText={(text) => setFormData({ ...formData, email: text })}
                        keyboardType="email-address"
                        autoCapitalize="none"
                    />

                    <Text style={styles.label}>Téléphone</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="+226 XX XX XX XX"
                        value={formData.phoneNumber}
                        onChangeText={(text) => setFormData({ ...formData, phoneNumber: text })}
                        keyboardType="phone-pad"
                    />

                    <Text style={styles.label}>Mot de passe</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="Minimum 6 caractères"
                        value={formData.password}
                        onChangeText={(text) => setFormData({ ...formData, password: text })}
                        secureTextEntry
                    />

                    <Text style={styles.label}>Confirmer le mot de passe</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="Répétez le mot de passe"
                        value={formData.confirmPassword}
                        onChangeText={(text) => setFormData({ ...formData, confirmPassword: text })}
                        secureTextEntry
                    />

                    <TouchableOpacity
                        style={[styles.button, loading && styles.buttonDisabled]}
                        onPress={handleRegister}
                        disabled={loading}
                    >
                        {loading ? (
                            <ActivityIndicator color="#FFFFFF" />
                        ) : (
                            <Text style={styles.buttonText}>S'inscrire gratuitement</Text>
                        )}
                    </TouchableOpacity>

                    <TouchableOpacity
                        onPress={() => navigation.navigate('Login')}
                        style={styles.link}
                    >
                        <Text style={styles.linkText}>
                            Déjà un compte ? Se connecter
                        </Text>
                    </TouchableOpacity>

                    <Text style={styles.terms}>
                        En vous inscrivant, vous acceptez nos conditions d'utilisation
                        et notre politique de confidentialité.
                    </Text>
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },
    scrollContent: {
        flexGrow: 1,
        justifyContent: 'center',
        padding: 20,
    },
    form: {
        flex: 1,
        justifyContent: 'center',
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        marginBottom: 5,
        textAlign: 'center',
        color: '#007AFF',
    },
    subtitle: {
        fontSize: 16,
        color: '#666',
        marginBottom: 30,
        textAlign: 'center',
    },
    label: {
        fontSize: 14,
        fontWeight: '600',
        color: '#333',
        marginBottom: 5,
        marginTop: 10,
    },
    input: {
        backgroundColor: '#F5F5F5',
        padding: 12,
        borderRadius: 8,
        fontSize: 16,
        borderWidth: 1,
        borderColor: '#E0E0E0',
    },
    button: {
        backgroundColor: '#007AFF',
        padding: 15,
        borderRadius: 10,
        alignItems: 'center',
        marginTop: 20,
    },
    buttonDisabled: {
        opacity: 0.7,
    },
    buttonText: {
        color: '#FFFFFF',
        fontSize: 18,
        fontWeight: 'bold',
    },
    link: {
        marginTop: 20,
        alignItems: 'center',
    },
    linkText: {
        color: '#007AFF',
        fontSize: 16,
    },
    terms: {
        marginTop: 30,
        textAlign: 'center',
        color: '#999',
        fontSize: 12,
    },
});

export default RegisterScreen;
