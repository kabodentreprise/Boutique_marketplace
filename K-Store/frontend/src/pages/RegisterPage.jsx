import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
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
const FIELD_SX = {
    mb: 1.8,
    '& .MuiOutlinedInput-root': {
        borderRadius: 2,
        minHeight: 52,
        backgroundColor: '#fff',
        '& fieldset': {
            borderColor: 'rgba(38,74,103,0.18)'
        },
        '&:hover fieldset': {
            borderColor: 'rgba(38,74,103,0.35)'
        },
        '&.Mui-focused fieldset': {
            borderColor: KHC_BLUE,
            borderWidth: 2
        }
    },
    '& .MuiInputLabel-root.Mui-focused': {
        color: KHC_BLUE
    }
};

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
            setError("Le Username, l'email et le mot de passe sont requis.");
            return false;
        }

        if (form.password.length < 8) {
            setError("Le mot de passe doit contenir au moins 8 caractères.");
            return false;
        }

        if (form.username.length < 3) {
            setError("Le Username doit contenir au moins 3 caractères.");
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



            // CORRECTION: Utiliser fetch API qui est plus fiable
            const response = await fetch(`${API_GATEWAY_URL}/api/users/register`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify(userData)
            });



            if (response.ok) {
                const data = await response.json();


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



                if (response.status === 400) {
                    setError(errorData.detail || "Données invalides. Vérifiez les informations saisies.");
                } else if (response.status === 409) {
                    setError(errorData.detail || "Un compte avec cet email ou Username existe déjà.");
                } else if (response.status >= 500) {
                    setError("Erreur serveur. Veuillez réessayer plus tard.");
                } else {
                    setError(errorData.detail || `Erreur ${response.status}`);
                }
            }

            // Network or other error
        } catch (err) {

            // CORRECTION: Message d'erreur plus précis
            if (err.name === 'TypeError' && err.message.includes('Failed to fetch')) {
                setError("Impossible de contacter le serveur. Vérifiez que le serveur backend est démarré et accessible.");
            } else {
                setError("Erreur de connexion. Vérifiez votre connexion internet.");
            }
        } finally {
            setLoading(false);
        }
    };



    return (
        <Box
            sx={{
                minHeight: { xs: 'calc(100vh - 150px)', md: 'calc(100vh - 120px)' },
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: `linear-gradient(135deg, ${KHC_LIGHT_BLUE} 0%, #FFFFFF 100%)`,
                p: { xs: 1.2, md: 2.2 }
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
                        p: { xs: 2.3, sm: 3.5, md: 4.2 },
                        borderRadius: 3,
                        maxWidth: 500,
                        width: '100%',
                        textAlign: 'center',
                        backgroundColor: 'rgba(255,255,255,0.98)',
                        border: '1px solid rgba(38,74,103,0.10)',
                        boxShadow: '0 12px 28px rgba(28,59,83,0.14)'
                    }}
                >
                    <Typography
                        variant="h4"
                        sx={{
                            mb: 1.8,
                            fontWeight: 'bold',
                            color: KHC_BLUE,
                            textTransform: 'uppercase',
                            letterSpacing: 1,
                            fontSize: { xs: '1.95rem', md: '2.2rem' }
                        }}
                    >
                        Créer un compte
                    </Typography>

                    <Typography variant="body2" sx={{ mb: 2.2, color: '#55606d', fontSize: { xs: '0.95rem', md: '1rem' } }}>
                        Rejoignez K-Store et découvrez nos produits de qualité.
                    </Typography>

                    <Box component="form" onSubmit={handleSubmit} autoComplete="off" noValidate>
                        <Box sx={{ display: 'none' }} aria-hidden>
                            <input type="text" name="fake_username" autoComplete="username" />
                            <input type="password" name="fake_password" autoComplete="current-password" />
                        </Box>

                        <TextField
                            label="Username *"
                            name="username"
                            value={form.username}
                            onChange={handleChange}
                            fullWidth
                            required
                            disabled={loading}
                            autoComplete="new-username"
                            sx={FIELD_SX}
                            inputProps={{
                                autoComplete: 'new-username',
                                autoCapitalize: 'none',
                                spellCheck: 'false'
                            }}
                            helperText="Minimum 3 caractères"
                        />

                        <TextField
                            label="Prénoms"
                            name="prenoms"
                            value={form.prenoms}
                            onChange={handleChange}
                            fullWidth
                            disabled={loading}
                            autoComplete="off"
                            sx={FIELD_SX}
                            inputProps={{
                                autoComplete: 'off'
                            }}
                        />

                        <TextField
                            label="Nom"
                            name="nom"
                            value={form.nom}
                            onChange={handleChange}
                            fullWidth
                            disabled={loading}
                            autoComplete="off"
                            sx={FIELD_SX}
                            inputProps={{
                                autoComplete: 'off'
                            }}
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
                            autoComplete="new-email"
                            sx={FIELD_SX}
                            inputProps={{
                                autoComplete: 'new-email',
                                autoCapitalize: 'none',
                                spellCheck: 'false'
                            }}
                        />

                        <TextField
                            label="Téléphone"
                            name="telephone"
                            value={form.telephone}
                            onChange={handleChange}
                            fullWidth
                            disabled={loading}
                            autoComplete="off"
                            sx={FIELD_SX}
                            inputProps={{
                                autoComplete: 'off',
                                inputMode: 'tel'
                            }}
                            helperText="Format: +229XXXXXXXX"
                        />

                        <TextField
                            label="Adresse de livraison"
                            name="delivery_address"
                            value={form.delivery_address}
                            onChange={handleChange}
                            fullWidth
                            disabled={loading}
                            autoComplete="off"
                            sx={FIELD_SX}
                            inputProps={{
                                autoComplete: 'off'
                            }}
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
                            autoComplete="new-password"
                            inputProps={{
                                autoComplete: 'new-password'
                            }}
                            helperText="Au moins 8 caractères"
                            sx={{ ...FIELD_SX, mb: 1.2 }}
                        />

                        <Typography
                            variant="caption"
                            sx={{
                                display: 'block',
                                textAlign: 'left',
                                mb: 2,
                                color: '#6c7a88'
                            }}
                        >
                            Vérifiez toujours le Username et le mot de passe: le navigateur peut proposer un remplissage automatique.
                        </Typography>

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
                                minHeight: 48,
                                fontWeight: 'bold',
                                fontSize: '1.05rem',
                                backgroundColor: KHC_BLUE,
                                color: 'white',
                                borderRadius: 2,
                                boxShadow: '0 5px 14px rgba(38,74,103,0.25)',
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

                    <Typography sx={{ mt: 3, color: '#555', fontSize: { xs: '0.9rem', md: '0.95rem' } }}>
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
