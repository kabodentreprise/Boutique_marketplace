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
  Fade,
  FormControlLabel,
  Checkbox
} from '@mui/material';
import { UserContext } from '../Context/UserContext';
import { motion } from 'framer-motion';

const API_GATEWAY_URL = import.meta.env.VITE_API_GATEWAY_URL || 'http://localhost:8002';
const API_FOOTER_URL = import.meta.env.VITE_API_FOOTER_URL || 'http://localhost:8004';
const KHC_BLUE = '#264A67';
const KHC_DARK_BLUE = '#1C3B53';
const KHC_LIGHT_BLUE = '#E8F0F6';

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

      console.log('🔄 Tentative de connexion avec:', identifier);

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
      console.log('✅ Connexion réussie:', user.username);

      // ✅ CORRECTION : Gestion améliorée de la vérification politique
      let hasAcceptedPolitique = false;
      let shouldCheckPolitique = true;

      // 🚨 CORRECTION IMPORTANTE : Les super-admins sont exemptés
      if (user.is_super_admin) {
        console.log('👑 Super admin - exemption politique');
        hasAcceptedPolitique = true;
        shouldCheckPolitique = false;
      }
      // ✅ CORRECTION : Vérifier aussi si l'utilisateur est admin
      else if (user.is_admin) {
        console.log('⚡ Admin - exemption politique');
        hasAcceptedPolitique = true;
        shouldCheckPolitique = false;
      }

      // ✅ CORRECTION : Seulement vérifier la politique si nécessaire
      if (shouldCheckPolitique) {
        try {
          console.log('📋 Vérification acceptation politique...');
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

          // ✅ CORRECTION : Le backend retourne directement un booléen
          hasAcceptedPolitique = checkResponse.data;
          console.log('📋 Statut politique:', hasAcceptedPolitique);

        } catch (checkError) {
          console.error('❌ Erreur vérification politique:', checkError);

          // ✅ CORRECTION CRITIQUE : En cas d'erreur, on considère l'utilisateur comme N'AYANT PAS accepté
          // C'est plus sécurisé que de le laisser passer sans vérification
          if (checkError.response?.status === 404) {
            console.log('📝 Aucune acceptation trouvée - politique non acceptée');
            hasAcceptedPolitique = false;
          } else if (checkError.response?.status === 500) {
            console.error('🚨 Erreur serveur lors de la vérification politique');
            // Pour les erreurs serveur, on pourrait soit bloquer soit laisser passer
            // Ici on choisit de bloquer par sécurité
            hasAcceptedPolitique = false;
          } else {
            // Pour les autres erreurs (network, etc.), on bloque aussi
            hasAcceptedPolitique = false;
          }
        }
      }

      // ✅ CORRECTION : Logique de redirection améliorée
      console.log('🎯 Décision redirection - Politique acceptée:', hasAcceptedPolitique);

      if (!hasAcceptedPolitique && shouldCheckPolitique) {
        console.log('📄 Redirection vers page politique (non acceptée)');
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

      // ✅ Connexion normale réussie
      console.log('🚀 Connexion complète - mise à jour contexte');

      // Stockage du token (toujours dans localStorage pour cette version pro)
      localStorage.setItem('token', accessToken);

      // Mise à jour du contexte utilisateur
      login({ ...user, token: accessToken });

      // Redirection selon le rôle
      console.log('🎯 Redirection selon rôle:', {
        is_super_admin: user.is_super_admin,
        is_admin: user.is_admin,
        is_livreur: user.is_livreur
      });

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
      console.error('❌ Erreur connexion détaillée:', err);

      if (err.response) {
        console.error('📋 Réponse erreur:', err.response.data);
        console.error('🔧 Status:', err.response.status);
      }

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
            maxWidth: 420,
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
            Connexion
          </Typography>

          <Typography variant="body2" sx={{ mb: 3, color: '#555' }}>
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

          <Box component="form" onSubmit={handleSubmit}>
            <TextField
              label="Email ou nom d'utilisateur *"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              required
              fullWidth
              disabled={loading}
              sx={{ mb: 2 }}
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
              sx={{ mb: 3 }}
            />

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
                'Se connecter'
              )}
            </Button>
          </Box>

          <Box sx={{ mt: 3 }}>
            <Typography sx={{ color: '#555', fontSize: '0.95rem' }}>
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

            <Typography sx={{ mt: 1, color: '#777', fontSize: '0.85rem' }}>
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