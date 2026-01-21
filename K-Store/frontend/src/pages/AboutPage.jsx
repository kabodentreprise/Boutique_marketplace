import React, { useState, useEffect } from 'react';
import { Container, Typography, Box, Paper, CircularProgress, Alert } from '@mui/material';
import HistoryEduIcon from '@mui/icons-material/HistoryEdu';
import StorefrontIcon from '@mui/icons-material/Storefront';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import axios from 'axios';

// CORRECTION : Utilisation de l'API Gateway unifié
const API_FOOTER_URL = import.meta.env.VITE_VITE_API_FOOTER_URL ;

// Couleurs K-Store
const KHC_BLUE = '#264A67';
const KHC_LIGHT_BLUE = '#E8F0F6';
const KHC_GOLD = '#FFD700';

const AboutPage = () => {
    const [aboutContent, setAboutContent] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchAboutContent = async () => {
            try {
                setLoading(true);
                setError(null);
                
                // CORRECTION : Appel à la bonne route API
                console.log('Chargement contenu À propos...');
                const response = await axios.get(
                    `${API_FOOTER_URL}/api/about-content`,
                    { timeout: 10000 }
                );
                
                setAboutContent(response.data);
                console.log('Contenu À propos chargé:', response.data.title);
                
            } catch (err) {
                console.error(' Erreur chargement À propos:', err);
                
                // estion d'erreurs améliorée
                let errorMessage = "Échec du chargement du contenu de la page 'À propos'.";
                
                if (axios.isAxiosError(err)) {
                    if (err.code === 'NETWORK_ERROR' || err.code === 'ECONNREFUSED') {
                        errorMessage = "Impossible de se connecter au serveur. Vérifiez votre connexion internet.";
                    } else if (err.response?.status === 404) {
                        errorMessage = "Le contenu 'À propos' n'est pas disponible pour le moment.";
                    } else if (err.response?.status >= 500) {
                        errorMessage = "Erreur serveur. Veuillez réessayer plus tard.";
                    }
                }
                
                setError(errorMessage);
                
                // Contenu par défaut en cas d'erreur
                setAboutContent({
                    title: "À propos de K-Store : Notre Histoire",
                    history_title: "Des Débuts Modestes aux Saveurs Inoubliables",
                    history_content: "K-Store a vu le jour en 2010, né de la vision d'un passionné de gastronomie africaine désireux de partager les richesses culinaires du Bénin. Ce qui a débuté comme un petit stand de street food est rapidement devenu un restaurant apprécié, fondé sur la fraîcheur des ingrédients locaux et des recettes traditionnelles revisitées.",
                    restaurant_today_title: "K-Store Aujourd'hui : Un Voyage Culinaire",
                    restaurant_today_content: "Aujourd'hui, K-Store est une destination incontournable pour les amateurs de bonne chère. Nous offrons une carte variée, allant des classiques béninois aux créations modernes, le tout dans une ambiance conviviale et chaleureuse. Notre engagement envers la qualité et le service client reste notre priorité.",
                    achievements_title: "Nos Récompenses et Votre Fidélité",
                    achievements_content: "Nous sommes fiers d'avoir reçu le prix du 'Meilleur Restaurant de Cuisine Locale' en 2022 et d'être salués par la critique pour notre innovation. Mais notre plus grande réussite reste la fidélité de nos clients, qui nous poussent chaque jour à nous surpasser. Merci de faire partie de l'aventure K-Store !",
                });
            } finally {
                setLoading(false);
            }
        };

        fetchAboutContent();
    }, []);

    if (loading) {
        return (
            <Container maxWidth="md" sx={{ 
                mt: 6, 
                mb: 8, 
                display: 'flex', 
                justifyContent: 'center', 
                alignItems: 'center', 
                minHeight: '60vh',
                flexDirection: 'column'
            }}>
                <CircularProgress size={60} sx={{ color: KHC_BLUE }} />
                <Typography variant="h6" sx={{ mt: 2, color: KHC_BLUE }}>
                    Chargement de la page "À propos"...
                </Typography>
            </Container>
        );
    }

    // Utilisation du contenu chargé ou du contenu par défaut
    const currentAboutContent = aboutContent || {
        title: "À propos de K-Store",
        history_title: "Notre Histoire",
        history_content: "Découvrez l'histoire passionnante de K-Store et notre engagement envers l'excellence culinaire.",
        restaurant_today_title: "K-Store Aujourd'hui",
        restaurant_today_content: "Notre restaurant continue d'évoluer pour vous offrir les meilleures expériences culinaires.",
        achievements_title: "Nos Réalisations",
        achievements_content: "Retrouvez nos accomplissements et les reconnaissances qui nous ont été attribuées."
    };

    return (
        <Container maxWidth="md" sx={{ 
            mt: 6, 
            mb: 8, 
            backgroundColor: KHC_LIGHT_BLUE, 
            borderRadius: 3, 
            p: { xs: 2, md: 5 }, 
            boxShadow: '0px 15px 30px rgba(0, 0, 0, 0.1)',
            border: `2px solid ${KHC_BLUE}`
        }}>
            {error && (
                <Alert severity="warning" sx={{ mb: 4 }}>
                    {error}
                </Alert>
            )}

            {/* Titre Principal */}
            <Typography
                variant="h3"
                component="h1"
                gutterBottom
                fontWeight="bold"
                align="center"
                sx={{
                    color: KHC_BLUE,
                    mb: 6,
                    textTransform: 'uppercase',
                    letterSpacing: 2,
                    pb: 2,
                    borderBottom: `5px solid ${KHC_GOLD}`,
                    display: 'inline-block',
                    mx: 'auto',
                    fontSize: { xs: '2rem', sm: '2.5rem', md: '3rem' },
                }}
            >
                {currentAboutContent.title}
            </Typography>

            {/* Section Histoire */}
            <Paper elevation={3} sx={{ 
                p: { xs: 3, sm: 5 }, 
                borderRadius: 3, 
                backgroundColor: '#FFFFFF', 
                mb: 4, 
                border: `2px solid ${KHC_GOLD}`,
                transition: 'transform 0.3s ease-in-out',
                '&:hover': {
                    transform: 'translateY(-5px)',
                    boxShadow: '0 10px 25px rgba(0,0,0,0.1)'
                }
            }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 3, color: KHC_BLUE }}>
                    <HistoryEduIcon sx={{ fontSize: 40, mr: 2, color: KHC_BLUE }} />
                    <Typography variant="h5" component="h2" fontWeight="bold">
                        {currentAboutContent.history_title}
                    </Typography>
                </Box>
                <Typography variant="body1" paragraph sx={{ 
                    lineHeight: 1.8, 
                    whiteSpace: 'pre-wrap',
                    color: '#333',
                    fontSize: '1.1rem'
                }}>
                    {currentAboutContent.history_content}
                </Typography>
            </Paper>

            {/* Section Aujourd'hui */}
            <Paper elevation={3} sx={{ 
                p: { xs: 3, sm: 5 }, 
                borderRadius: 3, 
                backgroundColor: '#FFFFFF', 
                mb: 4, 
                border: `2px solid ${KHC_GOLD}`,
                transition: 'transform 0.3s ease-in-out',
                '&:hover': {
                    transform: 'translateY(-5px)',
                    boxShadow: '0 10px 25px rgba(0,0,0,0.1)'
                }
            }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 3, color: KHC_BLUE }}>
                    <StorefrontIcon sx={{ fontSize: 40, mr: 2, color: KHC_BLUE }} />
                    <Typography variant="h5" component="h2" fontWeight="bold">
                        {currentAboutContent.restaurant_today_title}
                    </Typography>
                </Box>
                <Typography variant="body1" paragraph sx={{ 
                    lineHeight: 1.8, 
                    whiteSpace: 'pre-wrap',
                    color: '#333',
                    fontSize: '1.1rem'
                }}>
                    {currentAboutContent.restaurant_today_content}
                </Typography>
            </Paper>

            {/* Section Réalisations */}
            <Paper elevation={3} sx={{ 
                p: { xs: 3, sm: 5 }, 
                borderRadius: 3, 
                backgroundColor: '#FFFFFF', 
                border: `2px solid ${KHC_GOLD}`,
                transition: 'transform 0.3s ease-in-out',
                '&:hover': {
                    transform: 'translateY(-5px)',
                    boxShadow: '0 10px 25px rgba(0,0,0,0.1)'
                }
            }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 3, color: KHC_BLUE }}>
                    <EmojiEventsIcon sx={{ fontSize: 40, mr: 2, color: KHC_BLUE }} />
                    <Typography variant="h5" component="h2" fontWeight="bold">
                        {currentAboutContent.achievements_title}
                    </Typography>
                </Box>
                <Typography variant="body1" sx={{ 
                    lineHeight: 1.8, 
                    whiteSpace: 'pre-wrap',
                    color: '#333',
                    fontSize: '1.1rem'
                }}>
                    {currentAboutContent.achievements_content}
                </Typography>
            </Paper>

            {/* Message de fin */}
            <Box sx={{ textAlign: 'center', mt: 6, p: 3 }}>
                <Typography variant="h6" sx={{ color: KHC_BLUE, fontStyle: 'italic' }}>
                    "Merci de faire partie de notre histoire et de nous permettre de continuer à vous servir le meilleur."
                </Typography>
                <Typography variant="body2" sx={{ mt: 2, color: '#666' }}>
                    - L'équipe K-Store
                </Typography>
            </Box>
        </Container>
    );
};

export default AboutPage;