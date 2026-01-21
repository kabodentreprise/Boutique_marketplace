import React, { useState, useEffect, useContext } from "react";
import {
    Box,
    Typography,
    Container,
    CircularProgress,
    Paper,
    Alert,
    Button,
    Snackbar,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogContentText,
    DialogActions,
} from "@mui/material";
import PolicyIcon from '@mui/icons-material/Policy';
import GavelIcon from '@mui/icons-material/Gavel';
import axios from 'axios';
import { useLocation, useNavigate } from 'react-router-dom';
import { UserContext } from '../Context/UserContext';

// --- COULEURS CORPORATE ---
const KHC_BLUE = '#264A67';
const KHC_BLUE_LIGHT = '#E8EDF1';
const KHC_ERROR_RED = '#D32F2F';

const API_FOOTER_URL = import.meta.env.VITE_API_FOOTER_URL;

const PolitiqueConfidentialitePage = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const { user, login } = useContext(UserContext);

    const [politique, setPolitique] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [submitting, setSubmitting] = useState(false);
    const [openDialog, setOpenDialog] = useState(false);
    const [snackbarOpen, setSnackbarOpen] = useState(false);
    const [snackbarMessage, setSnackbarMessage] = useState("");
    const [snackbarSeverity, setSnackbarSeverity] = useState("success");

    // ✅ Récupération des données depuis la redirection Login
    const { 
        userId: stateUserId, 
        message: stateMessage, 
        token: stateToken,
        userData: stateUserData 
    } = location.state || {};

    // ✅ Déterminer l'ID utilisateur (priorité: state > localStorage > user context)
    const targetUserId = stateUserId || user?.id;
    const isReadonly = location.search.includes("readonly=1");

    // ✅ Vérifier si on a les données nécessaires
    const hasRequiredData = !isReadonly && targetUserId && stateToken;

    // --- Charger la politique active ---
    useEffect(() => {
        const fetchPolitique = async () => {
            setLoading(true);
            try {
                console.log('📋 Chargement politique depuis:', `${API_FOOTER_URL}/api/politique-confidentialite/active`);
                const response = await axios.get(
                    `${API_FOOTER_URL}/api/politique-confidentialite/active`,
                    { timeout: 10000 }
                );
                setPolitique(response.data);
                console.log('✅ Politique chargée:', response.data.titre);
            } catch (err) {
                console.error('❌ Erreur chargement politique:', err);
                if (axios.isAxiosError(err)) {
                    if (err.code === 'NETWORK_ERROR' || err.code === 'ECONNREFUSED') {
                        setError("Impossible de se connecter au serveur. Vérifiez votre connexion internet.");
                    } else if (err.response?.status === 404) {
                        setError("Aucune politique de confidentialité active n'est disponible pour le moment.");
                    } else {
                        setError("Erreur lors du chargement de la politique. Veuillez réessayer.");
                    }
                } else {
                    setError("Une erreur inattendue est survenue.");
                }
            } finally {
                setLoading(false);
            }
        };
        
        fetchPolitique();
    }, []);

    // --- Accepter la politique ---
    const handleAccept = async () => {
        if (!politique || !targetUserId) {
            setError("Erreur : ID utilisateur ou politique non chargée.");
            return;
        }

        if (!stateToken) {
            setError("Erreur : Token d'authentification manquant.");
            return;
        }

        setSubmitting(true);
        setError(null);

        try {
            console.log('✅ Acceptation politique pour utilisateur:', targetUserId);
            
            // ✅ Appel API pour accepter la politique
            await axios.put(
                `${API_FOOTER_URL}/api/politique-confidentialite/accept`,
                {
                    id_utilisateur: targetUserId,
                    lu_et_accepte: true,
                },
                {
                    headers: {
                        'Authorization': `Bearer ${stateToken}`,
                        'Content-Type': 'application/json'
                    },
                    timeout: 10000
                }
            );

            setSnackbarMessage("Politique acceptée avec succès !");
            setSnackbarSeverity("success");
            setSnackbarOpen(true);

            console.log('✅ Politique acceptée - redirection...');

            // ✅ Mettre à jour le contexte utilisateur si on a les données
            if (stateUserData && stateToken) {
                login({ ...stateUserData, token: stateToken });
            }

            // ✅ Redirection après acceptation
            setTimeout(() => {
                // Redirection selon le rôle utilisateur
                if (stateUserData) {
                    if (stateUserData.is_super_admin) {
                        navigate('/dashboard/super-admin', { replace: true });
                    } else if (stateUserData.is_admin) {
                        navigate('/dashboard/admin', { replace: true });
                    } else if (stateUserData.is_livreur) {
                        navigate('/dashboard/livreur', { replace: true });
                    } else {
                        navigate('/', { replace: true });
                    }
                } else {
                    // Fallback si pas de userData
                    navigate('/', { 
                        replace: true,
                        state: {
                            policyAccepted: true,
                            message: "Merci d'avoir accepté notre politique de confidentialité !",
                        }
                    });
                }
            }, 1500);

        } catch (err) {
            console.error('❌ Erreur acceptation politique:', err);
            
            let errorMessage = "Échec de l'acceptation de la politique.";
            
            if (axios.isAxiosError(err)) {
                if (err.response?.status === 401) {
                    errorMessage = "Session expirée. Veuillez vous reconnecter.";
                } else if (err.response?.status === 404) {
                    errorMessage = "Aucune politique active trouvée.";
                } else if (err.response?.status >= 500) {
                    errorMessage = "Erreur serveur. Veuillez réessayer plus tard.";
                } else if (err.code === 'NETWORK_ERROR') {
                    errorMessage = "Problème de connexion. Vérifiez votre internet.";
                }
            }
            
            setError(errorMessage);
            setSnackbarMessage(errorMessage);
            setSnackbarSeverity("error");
            setSnackbarOpen(true);
        } finally {
            setSubmitting(false);
        }
    };

    // --- Refuser la politique ---
    const handleRefuse = () => setOpenDialog(true);
    const handleCloseDialog = () => setOpenDialog(false);

    const handleConfirmRefuse = () => {
        setOpenDialog(false);
        
        // ✅ Redirection vers login avec message
        navigate("/login", { 
            replace: true,
            state: {
                errorMessage: "Vous devez accepter la politique de confidentialité pour accéder à la plateforme."
            }
        });
    };

    // --- Fermeture du Snackbar ---
    const handleSnackbarClose = (_, reason) => {
        if (reason !== 'clickaway') setSnackbarOpen(false);
    };

    // --- Navigation vers login si données manquantes ---
    const handleBackToLogin = () => {
        navigate("/login", { replace: true });
    };

    // ✅ Vérification des données nécessaires pour l'acceptation
    if (!isReadonly && !hasRequiredData) {
        return (
            <Container maxWidth="md" sx={{ mt: 8 }}>
                <Alert severity="warning" sx={{ mb: 2 }}>
                    Données de session incomplètes. Impossible de traiter l'acceptation.
                </Alert>
                <Button 
                    variant="contained" 
                    onClick={handleBackToLogin}
                    sx={{ bgcolor: KHC_BLUE }}
                >
                    Retour à la connexion
                </Button>
            </Container>
        );
    }

    // --- Écrans de chargement / erreur ---
    if (loading) {
        return (
            <Box display="flex" justifyContent="center" alignItems="center" minHeight="80vh" flexDirection="column">
                <CircularProgress sx={{ color: KHC_BLUE, mb: 2 }} />
                <Typography color={KHC_BLUE}>
                    Chargement de la politique de confidentialité...
                </Typography>
            </Box>
        );
    }

    if (error || !politique) {
        return (
            <Container maxWidth="md" sx={{ mt: 8 }}>
                <Alert 
                    severity={error ? "error" : "info"}
                    action={
                        <Button color="inherit" size="small" onClick={() => window.location.reload()}>
                            Réessayer
                        </Button>
                    }
                >
                    {error || "Aucune politique de confidentialité active n'est disponible."}
                </Alert>
            </Container>
        );
    }

    // --- Affichage principal ---
    return (
        <Container maxWidth="md" sx={{ mt: 4, mb: 6 }}>
            <Paper elevation={8} sx={{
                p: { xs: 3, md: 6 },
                borderRadius: '20px',
                bgcolor: '#FFFFFF',
                border: `2px solid ${KHC_BLUE}`,
                boxShadow: `0 8px 30px ${KHC_BLUE}1A`,
            }}>
                {/* Header */}
                <Box display="flex" alignItems="center" justifyContent="center" mb={2}>
                    <PolicyIcon sx={{ fontSize: 48, color: KHC_BLUE, mr: 2 }} />
                    <Typography variant="h4" component="h1" fontWeight="bold" color={KHC_BLUE}>
                        Politique de Confidentialité
                    </Typography>
                </Box>

                {/* Message contextuel */}
                {stateMessage && (
                    <Alert severity="info" sx={{ mb: 3 }}>
                        <Typography variant="body1" fontWeight="bold">
                            {stateMessage}
                        </Typography>
                    </Alert>
                )}

                {/* Introduction */}
                <Typography align="center" sx={{ mb: 3, color: KHC_BLUE, fontSize: '1.1rem' }}>
                    {isReadonly 
                        ? "Politique de confidentialité de K-Store" 
                        : "Veuillez lire et accepter notre politique de confidentialité pour continuer"
                    }
                </Typography>

                {/* Bloc de texte de la politique */}
                <Box sx={{
                    p: 3,
                    border: `1px solid ${KHC_BLUE}40`,
                    borderRadius: '12px',
                    backgroundColor: KHC_BLUE_LIGHT,
                    maxHeight: '60vh',
                    overflowY: 'auto',
                    mb: 4,
                    boxShadow: '0 2px 8px rgba(38, 74, 103, 0.08)',
                }}>
                    <Typography variant="h6" sx={{ color: KHC_BLUE, fontWeight: 'bold', mb: 2 }}>
                        {politique.titre} {politique.version ? `- Version ${politique.version}` : ""}
                    </Typography>
                    
                    {/* ✅ Affichage sécurisé du contenu */}
                    <Typography 
                        component="div" 
                        sx={{ 
                            whiteSpace: 'pre-wrap',
                            lineHeight: 1.6,
                            color: '#333'
                        }}
                    >
                        {politique.contenu}
                    </Typography>
                </Box>

                {/* Boutons d'action */}
                {!isReadonly && hasRequiredData && (
                    <Box display="flex" justifyContent="center" gap={3} flexWrap="wrap">
                        <Button
                            variant="contained"
                            startIcon={<GavelIcon />}
                            onClick={handleAccept}
                            disabled={submitting}
                            sx={{
                                px: 5, 
                                py: 1.5, 
                                borderRadius: '25px',
                                fontWeight: 'bold', 
                                fontSize: '1.1rem',
                                bgcolor: KHC_BLUE,
                                '&:hover': { 
                                    bgcolor: '#1C3B53', 
                                    transform: 'scale(1.03)' 
                                },
                                '&:disabled': {
                                    bgcolor: '#ccc'
                                },
                                boxShadow: `0 4px 16px ${KHC_BLUE}30`,
                                transition: 'all 0.3s ease-in-out',
                            }}
                        >
                            {submitting ? (
                                <CircularProgress size={24} color="inherit" />
                            ) : (
                                "J'accepte la politique"
                            )}
                        </Button>

                        <Button
                            variant="outlined"
                            color="error"
                            onClick={handleRefuse}
                            disabled={submitting}
                            sx={{
                                px: 5, 
                                py: 1.5, 
                                borderRadius: '25px',
                                fontWeight: 'bold', 
                                fontSize: '1.1rem',
                                border: `2px solid ${KHC_ERROR_RED}`,
                                color: KHC_ERROR_RED,
                                '&:hover': {
                                    bgcolor: '#FFEBEE',
                                    borderColor: KHC_ERROR_RED,
                                    color: KHC_ERROR_RED,
                                },
                                '&:disabled': {
                                    borderColor: '#ccc',
                                    color: '#ccc'
                                }
                            }}
                        >
                            Je refuse
                        </Button>
                    </Box>
                )}

                {/* Mode lecture seule */}
                {isReadonly && (
                    <Box display="flex" justifyContent="center">
                        <Button
                            variant="outlined"
                            onClick={() => navigate(-1)}
                            sx={{
                                px: 5, 
                                py: 1.5, 
                                borderRadius: '25px',
                                borderColor: KHC_BLUE,
                                color: KHC_BLUE
                            }}
                        >
                            Retour
                        </Button>
                    </Box>
                )}
            </Paper>

            {/* Snackbar de confirmation */}
            <Snackbar 
                open={snackbarOpen} 
                autoHideDuration={4000} 
                onClose={handleSnackbarClose}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
            >
                <Alert 
                    onClose={handleSnackbarClose} 
                    severity={snackbarSeverity} 
                    sx={{ width: '100%' }}
                >
                    {snackbarMessage}
                </Alert>
            </Snackbar>

            {/* Dialogue de refus */}
            <Dialog open={openDialog} onClose={handleCloseDialog}>
                <DialogTitle sx={{ color: KHC_ERROR_RED, fontWeight: 'bold' }}>
                    ⚠️ Refus de la Politique
                </DialogTitle>
                <DialogContent>
                    <DialogContentText sx={{ color: '#444' }}>
                        En refusant notre politique de confidentialité, vous ne pourrez pas accéder à la plateforme K-Store.
                        Vous serez redirigé vers la page de connexion.
                    </DialogContentText>
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleCloseDialog} sx={{ color: KHC_BLUE }}>
                        Annuler
                    </Button>
                    <Button 
                        onClick={handleConfirmRefuse} 
                        color="error" 
                        autoFocus 
                        sx={{ color: KHC_ERROR_RED }}
                    >
                        Confirmer le refus
                    </Button>
                </DialogActions>
            </Dialog>
        </Container>
    );
};

export default PolitiqueConfidentialitePage;