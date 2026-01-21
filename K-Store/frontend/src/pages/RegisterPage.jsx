import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import {
    Box,
    Paper,
    Typography,
    TextField,
    Button,
    Alert,
    CircularProgress,
    Fade
} from '@mui/material';
import { motion } from 'framer-motion';

const API_GATEWAY_URL = import.meta.env.VITE_API_GATEWAY_URL || 'http://localhost:8002';
const KHC_BLUE = '#264A67';
const KHC_DARK_BLUE = '#1C3B53';
const KHC_LIGHT_BLUE = '#E8F0F6';

const RegisterPage = () => {
    const [form, setForm] = useState({
        username: '',
        email: '',
        password: '',
        prenoms: '',
        nom: '',
        telephone: '',
        delivery_address: ''
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const validateForm = () => {
        if (!form.username || !form.email || !form.password) {
            setError("Le nom d'utilisateur, l'email et le mot de passe sont requis.");
            return false;
        }

        if (form.password.length < 8) {
            setError("Le mot de passe doit contenir au moins 8 caractères.");
            return false;
        }

        if (form.username.length < 3) {
            setError("Le nom d'utilisateur doit contenir au moins 3 caractères.");
            return false;
        }

        // Validation email basique
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(form.email)) {
            setError("Veuillez entrer une adresse email valide.");
            return false;
        }

        return true;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        
        if (!validateForm()) {
            return;
        }

        setLoading(true);

        try {
            const userData = {
                username: form.username,
                email: form.email,
                password: form.password,
                prenoms: form.prenoms || null,
                nom: form.nom || null,
                telephone: form.telephone || null,
                delivery_address: form.delivery_address || null,
            };

            console.log('🔄 Envoi données inscription:', userData);
            console.log('🔗 URL:', `${API_GATEWAY_URL}/api/users/register`);

            // ✅ CORRECTION: Utiliser fetch API qui est plus fiable
            const response = await fetch(`${API_GATEWAY_URL}/api/users/register`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify(userData)
            });

            console.log('📊 Statut réponse:', response.status);
            console.log('📊 OK?:', response.ok);

            if (response.ok) {
                const data = await response.json();
                console.log('✅ Compte créé avec succès:', data);

                navigate('/login', {
                    state: {
                        successMessage: `Bienvenue ${form.username} ! Votre compte a été créé avec succès. Veuillez vous connecter.`,
                        registeredEmail: form.email
                    }
                });
            } else {
                // Gérer les erreurs HTTP
                let errorData;
                try {
                    errorData = await response.json();
                } catch (parseError) {
                    errorData = { detail: `Erreur ${response.status}: ${response.statusText}` };
                }

                console.error('❌ Erreur serveur:', errorData);
                
                if (response.status === 400) {
                    setError(errorData.detail || "Données invalides. Vérifiez les informations saisies.");
                } else if (response.status === 409) {
                    setError(errorData.detail || "Un compte avec cet email ou nom d'utilisateur existe déjà.");
                } else if (response.status >= 500) {
                    setError("Erreur serveur. Veuillez réessayer plus tard.");
                } else {
                    setError(errorData.detail || `Erreur ${response.status}`);
                }
            }

        } catch (err) {
            console.error('❌ Erreur réseau:', err);
            
            // ✅ CORRECTION: Message d'erreur plus précis
            if (err.name === 'TypeError' && err.message.includes('Failed to fetch')) {
                setError("Impossible de contacter le serveur. Vérifiez que le serveur backend est démarré et accessible.");
            } else {
                setError("Erreur de connexion. Vérifiez votre connexion internet.");
            }
        } finally {
            setLoading(false);
        }
    };

    // ✅ FONCTION DE TEST DE CONNEXION (optionnelle - pour debug)
    const testConnection = async () => {
        try {
            console.log('🧪 Test de connexion à:', API_GATEWAY_URL);
            const response = await fetch(API_GATEWAY_URL);
            console.log('✅ Test connexion réussi, statut:', response.status);
        } catch (error) {
            console.error('❌ Test connexion échoué:', error);
        }
    };

    // Décommentez la ligne suivante pour tester la connexion au chargement de la page
    // React.useEffect(() => { testConnection(); }, []);

    return (
        <Box
            sx={{
                minHeight: '100vh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: `linear-gradient(135deg, ${KHC_LIGHT_BLUE} 0%, #FFFFFF 100%)`,
                p: 2
            }}
        >
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
            >
                <Paper
                    elevation={6}
                    sx={{
                        p: 5,
                        borderRadius: 4,
                        maxWidth: 450,
                        width: '100%',
                        textAlign: 'center',
                        backgroundColor: 'rgba(255,255,255,0.95)',
                        boxShadow: '0 6px 18px rgba(0,0,0,0.1)'
                    }}
                >
                    <Typography
                        variant="h4"
                        sx={{
                            mb: 3,
                            fontWeight: 'bold',
                            color: KHC_BLUE,
                            textTransform: 'uppercase',
                            letterSpacing: 1
                        }}
                    >
                        Créer un compte
                    </Typography>

                    <Typography variant="body2" sx={{ mb: 3, color: '#555' }}>
                        Rejoignez K-Store et découvrez nos produits de qualité.
                    </Typography>

                    <Box component="form" onSubmit={handleSubmit}>
                        <TextField
                            label="Nom d'utilisateur *"
                            name="username"
                            value={form.username}
                            onChange={handleChange}
                            fullWidth
                            required
                            disabled={loading}
                            sx={{ mb: 2 }}
                            helperText="Minimum 3 caractères"
                        />
                        
                        <TextField
                            label="Prénoms"
                            name="prenoms"
                            value={form.prenoms}
                            onChange={handleChange}
                            fullWidth
                            disabled={loading}
                            sx={{ mb: 2 }}
                        />
                        
                        <TextField
                            label="Nom"
                            name="nom"
                            value={form.nom}
                            onChange={handleChange}
                            fullWidth
                            disabled={loading}
                            sx={{ mb: 2 }}
                        />
                        
                        <TextField
                            label="Adresse e-mail *"
                            name="email"
                            type="email"
                            value={form.email}
                            onChange={handleChange}
                            fullWidth
                            required
                            disabled={loading}
                            sx={{ mb: 2 }}
                        />
                        
                        <TextField
                            label="Téléphone"
                            name="telephone"
                            value={form.telephone}
                            onChange={handleChange}
                            fullWidth
                            disabled={loading}
                            sx={{ mb: 2 }}
                            helperText="Format: +229XXXXXXXX"
                        />
                        
                        <TextField
                            label="Adresse de livraison"
                            name="delivery_address"
                            value={form.delivery_address}
                            onChange={handleChange}
                            fullWidth
                            disabled={loading}
                            sx={{ mb: 2 }}
                            helperText="Optionnel - peut être ajouté plus tard"
                        />
                        
                        <TextField
                            label="Mot de passe *"
                            name="password"
                            type="password"
                            value={form.password}
                            onChange={handleChange}
                            fullWidth
                            required
                            disabled={loading}
                            helperText="Au moins 8 caractères"
                            sx={{ mb: 3 }}
                        />

                        {error && (
                            <Fade in={!!error}>
                                <Alert severity="error" sx={{ mb: 2 }}>
                                    {error}
                                </Alert>
                            </Fade>
                        )}

                        <Button
                            type="submit"
                            variant="contained"
                            fullWidth
                            disabled={loading}
                            sx={{
                                py: 1.2,
                                fontWeight: 'bold',
                                fontSize: '1.05rem',
                                backgroundColor: KHC_BLUE,
                                color: 'white',
                                borderRadius: 2,
                                boxShadow: '0 3px 10px rgba(38,74,103,0.2)',
                                '&:hover': { backgroundColor: KHC_DARK_BLUE },
                                '&:disabled': { backgroundColor: '#ccc' }
                            }}
                        >
                            {loading ? (
                                <CircularProgress size={26} sx={{ color: 'white' }} />
                            ) : (
                                'Créer mon compte'
                            )}
                        </Button>
                    </Box>

                    <Typography sx={{ mt: 3, color: '#555', fontSize: '0.95rem' }}>
                        Déjà inscrit ?{' '}
                        <Link
                            to="/login"
                            style={{
                                color: KHC_BLUE,
                                fontWeight: 600,
                                textDecoration: 'none'
                            }}
                        >
                            Se connecter
                        </Link>
                    </Typography>

                    <Typography variant="caption" sx={{ mt: 2, display: 'block', color: '#777' }}>
                        En créant un compte, vous acceptez nos conditions d'utilisation et notre politique de confidentialité.
                    </Typography>
                </Paper>
            </motion.div>
        </Box>
    );
};

export default RegisterPage;