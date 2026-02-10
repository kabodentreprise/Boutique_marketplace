// C:\Users\hp\Desktop\K-Store v2\frontend\src\pages\AppSettingsManagementPage.jsx

import React, { useState, useEffect, useContext, useCallback } from "react";
import {
    Box,
    Typography,
    TextField,
    Button,
    CircularProgress,
    Alert,
    Snackbar,
    Paper,
    Container,
    Grid,
    List,
    ListItem,
    ListItemText,
} from "@mui/material";
import {
    Save as SaveIcon,
    Gavel as GavelIcon,
} from "@mui/icons-material";
import { UserContext } from "../Context/UserContext";
import { useNavigate } from "react-router-dom";
import axios from 'axios';
import { styled } from '@mui/material/styles';

// URL du microservice super_admin depuis le .env
const API_FOOTER_URL = import.meta.env.VITE_API_FOOTER_URL;

// Valeurs par défaut pour le footer
const defaultFooterContactSettings = {
    address: "123 Rue de la Gourmandise, Cotonou, Bénin",
    phone_number: "+229 97 00 00 00",
    email: "contact@afriqfood.com",
    copyright: "© 2026 K-STORE. Tous droits réservés.",
};

// Valeurs par défaut pour la page "À propos"
const defaultAboutSettings = {
    title: "À propos de K-Store : Notre Histoire",
    history_title: "Notre parcours depuis le début",
    history_content: "Fondée en 2023, K-Store a commencé avec une vision simple : apporter des repas de qualité supérieure directement à votre porte. De modestes débuts, nous avons grandi pour devenir un service de livraison de référence, en nous engageant toujours envers l'excellence culinaire et la satisfaction de nos clients. Chaque plat est une histoire, chaque livraison une promesse.",
    boutique_today_title: "K-Store aujourd'hui",
    boutique_today_content: "Aujourd'hui, K-Store est plus qu'un simple service de livraison. Nous sommes une communauté de passionnés de cuisine, de chefs talentueux et de livreurs dévoués, tous unis par l'amour de la bonne nourriture. Nous sélectionnons rigoureusement nos partenaires restaurants et mettons tout en œuvre pour vous offrir une expérience culinaire inoubliable, à chaque commande. Notre technologie avancée garantit des livraisons rapides et efficaces.",
    achievements_title: "Nos réussites et valeurs",
    achievements_content: "Depuis notre lancement, nous sommes fiers d'avoir servi des milliers de clients satisfaits et d'avoir noué des partenariats solides avec les meilleurs restaurants locaux. Nos valeurs fondamentales sont l'innovation, la qualité, la fiabilité et le service client exceptionnel. Nous nous efforçons constamment d'améliorer nos services et de dépasser vos attentes, en vous proposant toujours plus de choix et de saveurs.",
};

// Politique de confidentialité par défaut
const defaultPolitique = {
    titre: "Politique de confidentialité",
    version: "04/08/2025",
    contenu: `
Chez K-Store, nous avons à cœur de respecter la vie privée de nos utilisateurs et de protéger toutes les données que vous nous confiez, conformément à la loi n° 2017-20 portant Code du numérique en Républiques du Bénin, notamment aux articles 449 à 464 sur la protection des données à caractère personnel.

1. Responsable du traitement
Le responsable du traitement des données est :
K-Store
Adresse : GBEGAMEY
Email : afriqfood02@gmail.com
Conformément à l’article 450 du Code du numérique, K-Store agit en tant que responsable du traitement, et s’engage à la sécurité, la licéité et la transparence du traitement de vos données.
2. Quelles données collectons-nous ?
Nous pouvons collecter les types de données suivants :
• Données d’identification : nom, prénom, adresse, email, numéro de téléphone.
• Données de connexion : identifiant, mot de passe (crypté), adresse IP, logs de connexion.
• Données de commande : historique des commandes, préférences alimentaires, adresses de livraison.
• Données de paiement : informations bancaires traitées par notre prestataire FedaPay (K-Store ne conserve jamais vos données bancaires).
• Données techniques : type d’appareil, navigateur, système d’exploitation, cookies, données de navigation.
• Données de communication : échanges avec le service client, avis, commentaires.
3. Finalité du traitement
Nous traitons vos données pour :
• Gérer les comptes utilisateurs, les commandes, la facturation.
• Assurer le service client et renvoyer des notifications.
• Améliorer nos services (statistiques, analyse de navigation).
• Vous envoyez des offres commerciales si vous y avez consenti.
• Lutter contre la fraude, assurer la sécurité du site.
• Respecter nos obligations légales (articles 455 à 458 du Code du numérique).
4. Base légale du traitement
• Exécution du contrat (article 452) : création de compte, gestion de commande.
• Consentement : offres marketing, inscription à la newsletter.
• Obligations légales : conservation des factures, sécurité.
• Intérêt légitime : amélioration de l’expérience utilisateur.
5. Partage des données
Vos données peuvent être transmises à :
• Nos équipes internes.
• Nos sous-traitants (hébergeur, FedaPay, service de livraison, etc..).
• Nos partenaires avec notre accord explicite.
• Les autorités uniquement en cas d’obligation légale (ex : réquisition judiciaire).
6. Durée de conservation
• Compte utilisateur : tant que le compte est actif + 3 ans maximum.
• Commandes/factures : 6 ans (exigence comptable).
• Durée de navigation : 13 mois.
• Données sensibles : supprimées dès la fin de la limite déclarée.
7. Vos droits (conformément aux articles 459 à 464)
Vous disposez de :
• Droit d’accès, de rectification, d’effacement.
• Droit de limitation et d’opposition.
• Droit à la portabilité.
• Droit de retirer votre consentement à tout moment.
• Droit d’introduire une réclamation auprès de l’Autorité de protection des données personnelles (APDP) au Bénin.
• Contact : afriqfood02@gmail.com.
8. Propriété intellectuelle et contenus partagés
• Tout contenu (textes, images, vidéos, logos) publié sur K-Store est protégé par le Code de la propriété intellectuelle.
• Vous ne pouvez pas reproduire, modifier ou diffuser notre contenu sans notre autorisation écrite.
• En publiant un contenu (avis, commentaire, recette), vous certifiez détenir les droits d’auteur ou avoir l’accord du propriétaire.
• Toute publication d’informations personnelles d’un tiers nécessite son consentement explicite préalable.
9. Contenus illicites et fausses informations
K-Store s’engage à respecter à respecter les lois en vigueur concernant les contenus publiés. Ainsi, sont interdits sur notre plateforme.
• La désinformation, la mésinformation et la mal-information.
• La diffamation, les propos haineux, violents, ou discriminatoires.
Tout contenu enfreignant ces règles sera supprimé, et l’utilisateur pourra être signalé ou poursuivi selon la loi.
10. Cookies
Nous utilisons des cookies pour :
• Le bon fonctionnement du site (cookies essentiels).
• L’analyse statistique (cookies de mesure d’audience).
• Les contenus publicitaires (avec votre accord).
Vous pouvez modifier vos préférences à tout moment via le bandeau cookie.
11. Sécurité
Nous utilisons des mesures de sécurité renforcées :
• Chiffrement SSL.
• Accès restreints.
• Audits de sécurité réguliers.
12. Modification de la politique de confidentialité
Nous pouvons modifier cette politique à tout moment. Toute modification substantielle vous sera notifiée par email ou via le site.
13. Contact
Pour toute question ou réclamation concernant vos données personnelles, contactez-nous à afriqfood02@gmail.com .
`
};

const SectionPaper = styled(Paper)(({ theme }) => ({
    padding: theme.spacing(4),
    borderRadius: '12px',
    boxShadow: '0 4px 20px rgba(0,0,0,0.05)',
    marginBottom: theme.spacing(4),
    backgroundColor: theme.palette.background.paper,
    border: `1px solid ${theme.palette.divider}`,
    transition: 'transform 0.3s ease-in-out, box-shadow 0.3s ease-in-out',
    '&:hover': {
        transform: 'translateY(-5px)',
        boxShadow: '0 8px 30px rgba(0,0,0,0.1)',
    },
}));

const SuperAdminSettingsPage = () => {
    const { isAuthenticated, isSuperAdmin, token } = useContext(UserContext); // Get token from context
    const navigate = useNavigate();

    const [footerSettings, setFooterSettings] = useState(defaultFooterContactSettings);
    const [aboutSettings, setAboutSettings] = useState(defaultAboutSettings);

    // NOUVEAUX états pour la politique de confidentialité
    const [politiqueTitle, setPolitiqueTitle] = useState("");
    const [politiqueVersion, setPolitiqueVersion] = useState("");
    const [politiqueContent, setPolitiqueContent] = useState("");

    const [politiqueHistory, setPolitiqueHistory] = useState([]);

    // NOUVEUX états pour la TVA
    const [tvaRate, setTvaRate] = useState(18.0);
    const [tvaActive, setTvaActive] = useState(true);
    const [tvaExists, setTvaExists] = useState(false); // État pour savoir si la TVA est déjà créée

    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState(null);
    const [snackbarOpen, setSnackbarOpen] = useState(false);
    const [snackbarMessage, setSnackbarMessage] = useState("");
    const [snackbarSeverity, setSnackbarSeverity] = useState("success");
    const [phoneError, setPhoneError] = useState("");

    const fetchAllAppSettings = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);

            if (!token) {
                // Should be handled by ProtectedRoute, but safety check
                return;
            }

            const [footerResponse, aboutResponse, activePolitiqueResponse, allPolitiquesResponse, tvaResponse] = await Promise.all([
                axios.get(`${API_FOOTER_URL}/api/super-admin/footer-contact`, { headers: { Authorization: `Bearer ${token}` } }),
                axios.get(`${API_FOOTER_URL}/api/super-admin/about`, { headers: { Authorization: `Bearer ${token}` } }),
                axios.get(`${API_FOOTER_URL}/api/super-admin/politiques-confidentialite/active`, { headers: { Authorization: `Bearer ${token}` } }).catch(() => null),
                axios.get(`${API_FOOTER_URL}/api/super-admin/politiques-confidentialite/`, { headers: { Authorization: `Bearer ${token}` } }),
                axios.get(`${import.meta.env.VITE_API_ORDER_URL}/api/admin/tva`, { headers: { Authorization: `Bearer ${token}` } }),
            ]);

            setFooterSettings({ ...defaultFooterContactSettings, ...footerResponse.data });
            setAboutSettings({ ...defaultAboutSettings, ...aboutResponse.data });
            if (tvaResponse.data) {
                setTvaRate(tvaResponse.data.tva_rate);
                setTvaActive(tvaResponse.data.is_active);
                setTvaExists(tvaResponse.data.id !== 'default'); // Vérifier si une config réelle existe
            }

            // Politique active ou fallback sur la politique par défaut
            if (activePolitiqueResponse?.data) {
                setPolitiqueTitle(activePolitiqueResponse.data.titre);
                setPolitiqueVersion(activePolitiqueResponse.data.version);
                setPolitiqueContent(activePolitiqueResponse.data.contenu);
            } else {
                setPolitiqueTitle(defaultPolitique.titre);
                setPolitiqueVersion(defaultPolitique.version);
                setPolitiqueContent(defaultPolitique.contenu);
            }
            setPolitiqueHistory(allPolitiquesResponse.data);

            setSnackbarMessage("Paramètres chargés avec succès.");
            setSnackbarSeverity("success");
            setSnackbarOpen(true);
        } catch (err) {
            console.error("Erreur lors de la récupération des paramètres :", err);
            setError("Échec du chargement des paramètres. Veuillez réessayer.");
            setSnackbarMessage("Échec du chargement des paramètres.");
            setSnackbarSeverity("error");
            setSnackbarOpen(true);
        } finally {
            setLoading(false);
        }
    }, [navigate, token]); // Added token to dependencies

    useEffect(() => {
        // Redundant checks removed because ProtectedSuperAdminRoute handles this.
        // We just fetch if token exists.
        if (token) {
            fetchAllAppSettings();
        }
    }, [token, fetchAllAppSettings]);

    const validatePhoneNumber = (number) => {
        if (!number) return "";
        const phoneRegex = /^\+?[0-9\s\-\(\)]{7,20}$/;
        if (!phoneRegex.test(number)) {
            return "Format invalide. Utilisez chiffres, espaces, tirets, parenthèses et '+' initial (min 7, max 20 caractères).";
        }
        return "";
    };

    const handleChange = (e, section) => {
        const { name, value } = e.target;
        if (section === "footer") {
            setFooterSettings((prev) => ({ ...prev, [name]: value }));
            if (name === "phone_number") {
                setPhoneError(validatePhoneNumber(value));
            }
        } else if (section === "about") {
            setAboutSettings((prev) => ({ ...prev, [name]: value }));
        }
    };

    const handleFooterAndAboutSubmit = async (e) => {
        e.preventDefault();
        const currentPhoneError = validatePhoneNumber(footerSettings.phone_number);
        if (currentPhoneError) {
            setPhoneError(currentPhoneError);
            setSnackbarMessage("Veuillez corriger les erreurs dans le formulaire.");
            setSnackbarSeverity("error");
            setSnackbarOpen(true);
            return;
        }
        setSubmitting(true);
        setError(null);
        try {
            if (!token) throw new Error("Jeton d'authentification non trouvé.");

            await Promise.all([
                axios.put(`${API_FOOTER_URL}/api/super-admin/footer-contact`, footerSettings, { headers: { Authorization: `Bearer ${token}` } }),
                axios.put(`${API_FOOTER_URL}/api/super-admin/about`, aboutSettings, { headers: { Authorization: `Bearer ${token}` } }),
            ]);

            setSnackbarMessage("Paramètres de l'application mis à jour avec succès !");
            setSnackbarSeverity("success");
            setSnackbarOpen(true);
        } catch (err) {
            console.error("Erreur lors de la mise à jour des paramètres :", err);
            let errorMessage = "Échec de la mise à jour des paramètres de l'application.";
            if (err.response?.data?.detail) {
                errorMessage = Array.isArray(err.response.data.detail) ? err.response.data.detail.map(d => d.msg).join(", ") : err.response.data.detail;
            }
            setError(errorMessage);
            setSnackbarMessage(errorMessage);
            setSnackbarSeverity("error");
            setSnackbarOpen(true);
        } finally {
            setSubmitting(false);
        }
    };

    const handlePolitiqueCreate = async () => {
        // Validation des champs manquants
        if (!politiqueTitle || !politiqueContent || !politiqueVersion) {
            setSnackbarMessage("Veuillez remplir le titre, la version et le contenu de la politique.");
            setSnackbarSeverity("error");
            setSnackbarOpen(true);
            return;
        }

        setSubmitting(true);
        try {
            await axios.post(`${API_FOOTER_URL}/api/super-admin/politiques-confidentialite/`,
                {
                    titre: politiqueTitle,
                    contenu: politiqueContent,
                    version: politiqueVersion,
                },
                { headers: { Authorization: `Bearer ${token}` } }
            );

            setSnackbarMessage("Nouvelle politique de confidentialité créée et activée !");
            setSnackbarSeverity("success");
            setSnackbarOpen(true);
            // Réinitialisation des champs après succès
            setPolitiqueTitle("");
            setPolitiqueVersion("");
            setPolitiqueContent("");
            fetchAllAppSettings();
        } catch (err) {
            console.error("Erreur lors de la création de la politique :", err.response?.data || err.message);

            let errorMessage = "Échec de la création de la politique. Veuillez réessayer.";
            if (err.response && err.response.data && err.response.data.detail) {
                if (Array.isArray(err.response.data.detail)) {
                    // C'est ici que l'erreur 422 sera détaillée par FastAPI
                    errorMessage = err.response.data.detail.map(d => `${d.loc.join(" -> ")}: ${d.msg}`).join(" | ");
                } else {
                    errorMessage = err.response.data.detail;
                }
            } else if (err.message) {
                errorMessage = err.message;
            }

            setSnackbarMessage(errorMessage);
            setSnackbarSeverity("error");
            setSnackbarOpen(true);
        } finally {
            setSubmitting(false);
        }
    };



    const handleTvaSubmit = async () => {
        setSubmitting(true);
        try {
            const method = tvaExists ? 'put' : 'post';
            await axios[method](`${import.meta.env.VITE_API_ORDER_URL}/api/admin/tva`,
                {
                    tva_rate: parseFloat(tvaRate),
                    is_active: tvaActive
                },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            setSnackbarMessage(tvaExists ? "Paramètres TVA mis à jour avec succès !" : "Paramètres TVA créés avec succès !");
            setSnackbarSeverity("success");
            setSnackbarOpen(true);
            fetchAllAppSettings();
        } catch (err) {
            console.error("Erreur update TVA:", err);
            setSnackbarMessage("Erreur lors de la mise à jour de la TVA");
            setSnackbarSeverity("error");
            setSnackbarOpen(true);
        } finally {
            setSubmitting(false);
        }
    };

    const handleSnackbarClose = (event, reason) => {
        if (reason === 'clickaway') {
            return;
        }
        setSnackbarOpen(false);
    };

    if (loading) {
        return (
            <Box
                sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center',
                    alignItems: 'center',
                    minHeight: '80vh',
                    bgcolor: '#FDF7E4'
                }}
            >
                <CircularProgress sx={{ color: '#8B4513' }} size={60} />
                <Typography variant="h6" sx={{ mt: 3, color: '#8B4513', fontWeight: 'medium' }}>
                    Chargement des paramètres de l'application...
                </Typography>
            </Box>
        );
    }

    if (!isAuthenticated || !isSuperAdmin) {
        return (
            <Container maxWidth="md" sx={{ mt: 8, textAlign: 'center' }}>
                <Alert severity="error" sx={{ mb: 3 }}>
                    Vous n'avez pas les permissions nécessaires pour accéder à cette page.
                </Alert>
                <Typography variant="body1" color="text.secondary">
                    Veuillez vous connecter avec un compte Super Administrateur.
                </Typography>
            </Container>
        );
    }

    return (
        <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
            <Paper elevation={6} sx={{ p: { xs: 2, md: 6 }, borderRadius: '16px', bgcolor: '#FFF8DC', border: '1px solid #FFD700' }}>
                <Typography variant="h4" component="h1" gutterBottom align="center"
                    sx={{
                        mb: { xs: 3, md: 5 },
                        fontWeight: 'bold',
                        color: '#3E2723',
                        fontSize: { xs: '1.8rem', md: '2.5rem' },
                        textShadow: '1px 1px 2px rgba(0,0,0,0.1)'
                    }}
                >
                    Gestion des Paramètres de l'Application
                </Typography>

                {error && (
                    <Alert severity="error" sx={{ mb: 3, borderRadius: '8px' }}>
                        {error}
                    </Alert>
                )}

                <form onSubmit={handleFooterAndAboutSubmit}>
                    {/* Section "Paramètres du Footer" */}
                    <SectionPaper>
                        <Typography variant="h5" sx={{ mb: 3, color: '#8B4513', fontWeight: 'bold' }}>
                            Informations de Contact (Footer)
                        </Typography>
                        <Grid container spacing={3}>
                            <Grid size={{ xs: 12 }}>
                                <TextField fullWidth label="Adresse" name="address" value={footerSettings.address} onChange={(e) => handleChange(e, "footer")} variant="outlined" sx={{ '& .MuiOutlinedInput-root': { borderRadius: '8px' } }} />
                            </Grid>
                            <Grid size={{ xs: 12, sm: 6 }}>
                                <TextField fullWidth label="Numéro de Téléphone" name="phone_number" value={footerSettings.phone_number} onChange={(e) => handleChange(e, "footer")} variant="outlined" type="tel" inputMode="tel" error={!!phoneError} helperText={phoneError} sx={{ '& .MuiOutlinedInput-root': { borderRadius: '8px' } }} />
                            </Grid>
                            <Grid size={{ xs: 12, sm: 6 }}>
                                <TextField fullWidth label="Email" name="email" type="email" value={footerSettings.email || ""} onChange={(e) => handleChange(e, "footer")} variant="outlined" sx={{ '& .MuiOutlinedInput-root': { borderRadius: '8px' } }} />
                            </Grid>
                            <Grid size={{ xs: 12 }}>
                                <TextField fullWidth label="Texte de Copyright" name="copyright" value={footerSettings.copyright || ""} onChange={(e) => handleChange(e, "footer")} variant="outlined" sx={{ '& .MuiOutlinedInput-root': { borderRadius: '8px' } }} />
                            </Grid>
                        </Grid>
                    </SectionPaper>

                    {/* Section "Page À propos" */}
                    <SectionPaper>
                        <Typography variant="h5" sx={{ mb: 3, color: '#8B4513', fontWeight: 'bold' }}>
                            Contenu de la Page "À propos"
                        </Typography>
                        <Grid container spacing={3}>
                            <Grid size={{ xs: 12 }}>
                                <TextField fullWidth label="Titre de la page À propos" name="title" value={aboutSettings.title} onChange={(e) => handleChange(e, "about")} variant="outlined" sx={{ '& .MuiOutlinedInput-root': { borderRadius: '8px' } }} />
                            </Grid>
                            <Grid size={{ xs: 12 }}>
                                <TextField fullWidth label="Titre de la section Histoire" name="history_title" value={aboutSettings.history_title} onChange={(e) => handleChange(e, "about")} variant="outlined" sx={{ '& .MuiOutlinedInput-root': { borderRadius: '8px' } }} />
                            </Grid>
                            <Grid size={{ xs: 12 }}>
                                <TextField fullWidth label="Contenu de la section Histoire" name="history_content" value={aboutSettings.history_content} onChange={(e) => handleChange(e, "about")} variant="outlined" multiline rows={4} sx={{ '& .MuiOutlinedInput-root': { borderRadius: '8px' } }} />
                            </Grid>
                            <Grid size={{ xs: 12 }}>
                                <TextField fullWidth label="Titre de la section 'K-Store aujourd'hui'" name="boutique_today_title" value={aboutSettings.boutique_today_title || ""} onChange={(e) => handleChange(e, "about")} variant="outlined" sx={{ '& .MuiOutlinedInput-root': { borderRadius: '8px' } }} />
                            </Grid>
                            <Grid size={{ xs: 12 }}>
                                <TextField fullWidth label="Contenu de la section 'K-Store aujourd'hui'" name="boutique_today_content" value={aboutSettings.boutique_today_content || ""} onChange={(e) => handleChange(e, "about")} variant="outlined" multiline rows={4} sx={{ '& .MuiOutlinedInput-root': { borderRadius: '8px' } }} />
                            </Grid>
                            <Grid size={{ xs: 12 }}>
                                <TextField fullWidth label="Titre de la section 'Nos réussites et valeurs'" name="achievements_title" value={aboutSettings.achievements_title} onChange={(e) => handleChange(e, "about")} variant="outlined" sx={{ '& .MuiOutlinedInput-root': { borderRadius: '8px' } }} />
                            </Grid>
                            <Grid size={{ xs: 12 }}>
                                <TextField fullWidth label="Contenu de la section 'Nos réussites et valeurs'" name="achievements_content" value={aboutSettings.achievements_content} onChange={(e) => handleChange(e, "about")} variant="outlined" multiline rows={4} sx={{ '& .MuiOutlinedInput-root': { borderRadius: '8px' } }} />
                            </Grid>
                        </Grid>
                    </SectionPaper>

                    <Box sx={{ display: 'flex', justifyContent: 'center', gap: { xs: 1, md: 3 }, mt: 4, flexDirection: { xs: 'column', sm: 'row' } }}>
                        <Button
                            type="submit"
                            variant="contained"
                            startIcon={<SaveIcon />}
                            disabled={submitting || !!phoneError}
                            sx={{ bgcolor: '#8B4513', '&:hover': { bgcolor: '#A0522D', transform: 'scale(1.02)' }, color: '#FFD700', fontWeight: 'bold', py: 1.5, px: 3, borderRadius: '8px', fontSize: { xs: '0.9rem', md: '1rem' }, minWidth: { xs: '100%', sm: 'auto' }, transition: 'all 0.3s ease-in-out' }}
                        >
                            {submitting ? <CircularProgress size={24} color="inherit" /> : "Sauvegarder les paramètres de l'application"}
                        </Button>
                    </Box>
                </form>

                {/* Nouvelle Section "Politique de Confidentialité" */}
                <SectionPaper sx={{ mt: 4 }}>
                    <Typography variant="h5" sx={{ mb: 3, color: '#8B4513', fontWeight: 'bold' }}>
                        Gestion de la Politique de Confidentialité
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                        Créez une nouvelle version de la politique de confidentialité. Elle deviendra la version active et la version précédente sera archivée.
                    </Typography>
                    <Grid container spacing={2} mb={2}>
                        <Grid size={{ xs: 12, sm: 6 }}>
                            <TextField
                                fullWidth
                                label="Titre de la politique"
                                name="politique_title"
                                value={politiqueTitle}
                                onChange={(e) => setPolitiqueTitle(e.target.value)}
                                variant="outlined"
                                sx={{ '& .MuiOutlinedInput-root': { borderRadius: '8px' } }}
                            />
                        </Grid>
                        <Grid size={{ xs: 12, sm: 6 }}>
                            <TextField
                                fullWidth
                                label="Version de la politique"
                                name="politique_version"
                                value={politiqueVersion}
                                onChange={(e) => setPolitiqueVersion(e.target.value)}
                                variant="outlined"
                                sx={{ '& .MuiOutlinedInput-root': { borderRadius: '8px' } }}
                            />
                        </Grid>
                    </Grid>
                    <TextField
                        fullWidth
                        label="Contenu de la nouvelle Politique de Confidentialité"
                        name="politique_content"
                        value={politiqueContent}
                        onChange={(e) => setPolitiqueContent(e.target.value)}
                        variant="outlined"
                        multiline
                        rows={10}
                        sx={{ '& .MuiOutlinedInput-root': { borderRadius: '8px' }, mb: 2 }}
                    />
                    <Button
                        variant="contained"
                        startIcon={<GavelIcon />}
                        onClick={handlePolitiqueCreate}
                        disabled={submitting}
                        sx={{ bgcolor: '#4CAF50', '&:hover': { bgcolor: '#43A047', transform: 'scale(1.02)' }, color: '#FFFFFF', fontWeight: 'bold', py: 1.5, px: 3, borderRadius: '8px', fontSize: { xs: '0.9rem', md: '1rem' }, minWidth: { xs: '100%', sm: 'auto' }, transition: 'all 0.3s ease-in-out' }}
                    >
                        {submitting ? <CircularProgress size={24} color="inherit" /> : "Créer et Activer la Politique"}
                    </Button>

                    {politiqueHistory.length > 0 && (
                        <Box sx={{ mt: 4 }}>
                            <Typography variant="h6" sx={{ mb: 2, color: '#8B4513', fontWeight: 'bold' }}>
                                Historique des Politiques
                            </Typography>
                            <List>
                                {politiqueHistory.map((politique) => (
                                    <ListItem key={politique.id} sx={{ bgcolor: politique.est_active ? '#E8F5E9' : '#F5F5F5', borderRadius: '8px', mb: 1, border: `1px solid ${politique.est_active ? '#4CAF50' : '#E0E0E0'}` }}>
                                        <ListItemText
                                            primary={`Version ${politique.version} - ${politique.titre} du ${new Date(politique.date_publication).toLocaleDateString()} ${politique.est_active ? '(Active)' : ''}`}
                                            secondary={`ID: ${politique.id}`}
                                            primaryTypographyProps={{ fontWeight: 'bold', color: politique.est_active ? '#388E3C' : 'text.primary' }}
                                        />
                                    </ListItem>
                                ))}
                            </List>
                        </Box>
                    )}
                </SectionPaper>

                {/* Nouvelle Section "Gestion de la TVA" */}
                <SectionPaper sx={{ mt: 4 }}>
                    <Typography variant="h5" sx={{ mb: 3, color: '#8B4513', fontWeight: 'bold' }}>
                        Gestion de la TVA
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                        Configurez le taux de TVA applicable aux commandes.
                    </Typography>
                    <Grid container spacing={2} alignItems="center">
                        <Grid size={{ xs: 12, sm: 6 }}>
                            <TextField
                                fullWidth
                                label="Taux de TVA (%)"
                                type="number"
                                value={tvaRate}
                                onChange={(e) => setTvaRate(e.target.value)}
                                InputProps={{ inputProps: { min: 0, max: 100, step: 0.01 } }}
                                variant="outlined"
                                sx={{ '& .MuiOutlinedInput-root': { borderRadius: '8px' } }}
                            />
                        </Grid>
                        <Grid size={{ xs: 12, sm: 6 }}>
                            <Button
                                variant={tvaActive ? "contained" : "outlined"}
                                color={tvaActive ? "success" : "error"}
                                onClick={() => setTvaActive(!tvaActive)}
                                sx={{ borderRadius: '8px', width: '100%', height: '56px' }}
                            >
                                {tvaActive ? "TVA Active" : "TVA Désactivée"}
                            </Button>
                        </Grid>
                        <Grid size={{ xs: 12 }}>
                            <Button
                                variant="contained"
                                startIcon={<SaveIcon />}
                                onClick={handleTvaSubmit}
                                disabled={submitting}
                                sx={{ bgcolor: '#8B4513', '&:hover': { bgcolor: '#A0522D', transform: 'scale(1.02)' }, color: '#FFD700', fontWeight: 'bold', py: 1.5, px: 3, borderRadius: '8px', fontSize: { xs: '0.9rem', md: '1rem' }, minWidth: { xs: '100%', sm: 'auto' }, transition: 'all 0.3s ease-in-out' }}
                            >
                                {submitting ? (
                                    <CircularProgress size={24} color="inherit" />
                                ) : (
                                    tvaExists ? "Modifier les paramètres de la TVA" : "Enregistrer TVA"
                                )}
                            </Button>
                        </Grid>
                    </Grid>
                </SectionPaper>

            </Paper>
            <Snackbar open={snackbarOpen} autoHideDuration={6000} onClose={handleSnackbarClose}>
                <Alert onClose={handleSnackbarClose} severity={snackbarSeverity} sx={{ width: '100%', borderRadius: '8px' }}>
                    {snackbarMessage}
                </Alert>
            </Snackbar>
        </Container>
    );
};

export default SuperAdminSettingsPage;
