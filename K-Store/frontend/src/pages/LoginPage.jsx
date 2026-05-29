import React, { useState, useContext, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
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
import { UserContext } from '../Context/UserContext';
import { motion } from 'framer-motion';

const API_GATEWAY_URL = import.meta.env.VITE_API_GATEWAY_URL || 'http://localhost:8002';
const API_FOOTER_URL = import.meta.env.VITE_API_FOOTER_URL || 'http://localhost:8004';
const KHC_BLUE = '#264A67';
const KHC_DARK_BLUE = '#1C3B53';
const KHC_LIGHT_BLUE = '#E8F0F6';
const FIELD_SX = {
  mb: 1.9,
  '& .MuiOutlinedInput-root': {
    borderRadius: 2.2,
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

const LoginPage = () => {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState('');
  const [infoMessage, setInfoMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();

  const { login } = useContext(UserContext);

  useEffect(() => {
    if (location.state?.successMessage) {
      setInfoMessage(location.state.successMessage);
    }
    if (location.state?.registeredEmail) {
      setIdentifier(location.state.registeredEmail);
    }
    if (location.state?.errorMessage) {
      setError(location.state.errorMessage);
    }
  }, [location.state]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setInfoMessage('');
    setLoading(true);

    if (!identifier || !password) {
      setError("Veuillez remplir tous les champs obligatoires.");
      setLoading(false);
      return;
    }

    try {
      const formData = new URLSearchParams();
      formData.append('username', identifier);
      formData.append('password', password);
      formData.append('grant_type', 'password');
      formData.append('scope', '');



      const response = await axios.post(`${API_GATEWAY_URL}/api/users/token`,
        formData,
        {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
            'Accept': 'application/json'
          },
          timeout: 10000
        }
      );

      const { access_token: accessToken, user } = response.data;


      // ✅ CORRECTION : Gestion améliorée de la vérification politique
      let hasAcceptedPolitique = false;
      let shouldCheckPolitique = true;

      // 🚨 CORRECTION IMPORTANTE : Les super-admins sont exemptés
      if (user.is_super_admin) {

        hasAcceptedPolitique = true;
        shouldCheckPolitique = false;
      }
      // ✅ CORRECTION : Vérifier aussi si l'utilisateur est admin
      else if (user.is_admin) {

        hasAcceptedPolitique = true;
        shouldCheckPolitique = false;
      }

      // ✅ CORRECTION : Seulement vérifier la politique si nécessaire
      if (shouldCheckPolitique) {
        try {

          const checkResponse = await axios.get(
            `${API_FOOTER_URL}/api/politique-confidentialite/has-accepted`,
            {
              headers: {
                Authorization: `Bearer ${accessToken}`,
                'Accept': 'application/json'
              },
              timeout: 5000
            }
          );

          hasAcceptedPolitique = checkResponse.data;


        } catch (checkError) {

          if (checkError.response?.status === 404) {
            // Aucune acceptation trouvée
            hasAcceptedPolitique = false;
          } else if (checkError.response?.status === 500) {
            // Erreur serveur
            // Pour les erreurs serveur, on pourrait soit bloquer soit laisser passer
            // Ici on choisit de bloquer par sécurité
            hasAcceptedPolitique = false;
          } else {
            // Pour les autres erreurs (network, etc.), on bloque aussi
            hasAcceptedPolitique = false;
          }
        }
      }

      if (!hasAcceptedPolitique && shouldCheckPolitique) {

        navigate('/politique-confidentialite', {
          state: {
            userId: user.id,
            message: "Veuillez lire et accepter notre politique de confidentialité pour continuer.",
            token: accessToken,
            userData: user
          },
          replace: true
        });
        return;
      }

      localStorage.setItem('token', accessToken);
      login({ ...user, token: accessToken });

      if (user.is_super_admin) {
        navigate('/dashboard/super-admin', { replace: true });
      } else if (user.is_admin) {
        navigate('/dashboard/admin', { replace: true });
      } else if (user.is_livreur) {
        navigate('/dashboard/livreur', { replace: true });
      } else {
        navigate('/', { replace: true });
      }

    } catch (err) {

      if (axios.isAxiosError(err)) {
        const errorDetail = err.response?.data?.detail;

        if (errorDetail === 'Email ou mot de passe invalide') {
          if (identifier.includes('@')) {
            setError("Email ou mot de passe incorrect. Vérifiez vos identifiants.");
          } else {
            setError("Nom d'utilisateur ou mot de passe incorrect. Vérifiez vos identifiants.");
          }
        } else if (errorDetail) {
          setError(errorDetail);
        } else if (err.response?.status === 401) {
          setError("Identifiants incorrects.");
        } else if (err.response?.status === 400) {
          setError("Données de connexion invalides. Vérifiez vos identifiants.");
        } else if (err.response?.status >= 500) {
          setError("Erreur serveur. Veuillez réessayer plus tard.");
        } else if (err.code === 'NETWORK_ERROR' || err.code === 'ECONNREFUSED') {
          setError("Impossible de se connecter au serveur. Vérifiez votre connexion internet.");
        } else {
          setError("Erreur de connexion. Veuillez réessayer.");
        }
      } else {
        setError("Une erreur inattendue est survenue.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: { xs: 'calc(100vh - 155px)', md: 'calc(100vh - 125px)' },
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: `linear-gradient(135deg, ${KHC_LIGHT_BLUE} 0%, #f8fbff 42%, #ffffff 100%)`,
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
            p: { xs: 2.3, sm: 3.4, md: 4 },
            borderRadius: 3,
            maxWidth: 470,
            width: '100%',
            textAlign: 'center',
            backgroundColor: 'rgba(255,255,255,0.98)',
            border: '1px solid rgba(38,74,103,0.11)',
            boxShadow: '0 12px 28px rgba(28,59,83,0.14)'
          }}
        >
          <Typography
            variant="h4"
            sx={{
              mb: 1.6,
              fontWeight: 'bold',
              color: KHC_BLUE,
              textTransform: 'uppercase',
              letterSpacing: 1,
              fontSize: { xs: '1.95rem', md: '2.2rem' }
            }}
          >
            Connexion
          </Typography>

          <Typography variant="body2" sx={{ mb: 2.1, color: '#55606d', fontSize: { xs: '0.95rem', md: '1rem' } }}>
            Connectez-vous à votre compte K-Store
          </Typography>

          {error && (
            <Fade in={!!error}>
              <Alert severity="error" sx={{ mb: 2 }}>
                {error}
              </Alert>
            </Fade>
          )}

          {infoMessage && (
            <Fade in={!!infoMessage}>
              <Alert severity="success" sx={{ mb: 2 }}>
                {infoMessage}
              </Alert>
            </Fade>
          )}

          <Box component="form" onSubmit={handleSubmit} autoComplete="off" noValidate>
            <TextField
              label="Email ou nom d'utilisateur *"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              required
              fullWidth
              disabled={loading}
              autoComplete="off"
              sx={FIELD_SX}
              inputProps={{
                autoComplete: 'off',
                autoCapitalize: 'none',
                spellCheck: 'false'
              }}
              helperText="Utilisez votre email ou votre nom d'utilisateur"
            />

            <TextField
              label="Mot de passe *"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              fullWidth
              disabled={loading}
              autoComplete="current-password"
              inputProps={{
                autoComplete: 'current-password'
              }}
              sx={{ ...FIELD_SX, mb: 1.8 }}
            />

            <Typography
              variant="caption"
              sx={{
                display: 'block',
                textAlign: 'left',
                mb: 2.1,
                color: '#6c7a88'
              }}
            >
              Vérifiez votre identifiant et votre mot de passe avant validation.
            </Typography>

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
                boxShadow: '0 6px 16px rgba(38,74,103,0.25)',
                '&:hover': { backgroundColor: KHC_DARK_BLUE },
                '&:disabled': { backgroundColor: '#ccc' }
              }}
            >
              {loading ? (
                <CircularProgress size={26} sx={{ color: 'white' }} />
              ) : (
                'Se connecter'
              )}
            </Button>
          </Box>

          <Box sx={{ mt: 2.6 }}>
            <Typography sx={{ color: '#555', fontSize: { xs: '0.9rem', md: '0.95rem' } }}>
              Nouveau sur K-Store ?{' '}
              <Link
                to="/register"
                style={{
                  color: KHC_BLUE,
                  fontWeight: 600,
                  textDecoration: 'none'
                }}
              >
                Créer un compte
              </Link>
            </Typography>

            <Typography sx={{ mt: 1, color: '#777', fontSize: { xs: '0.82rem', md: '0.85rem' } }}>
              <Link
                to="/forgot-password"
                style={{
                  color: KHC_BLUE,
                  textDecoration: 'none'
                }}
              >
                Mot de passe oublié ?
              </Link>
            </Typography>
          </Box>
        </Paper>
      </motion.div>
    </Box>
  );
};

export default LoginPage;
