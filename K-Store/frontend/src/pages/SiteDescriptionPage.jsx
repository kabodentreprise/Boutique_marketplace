import React from 'react';
import { Box, Typography, Paper } from '@mui/material';

const SiteDescriptionPage = () => {
    return (
        <Box sx={{ maxWidth: 800, mx: 'auto', py: { xs: 2, md: 5 }, px: { xs: 1.5, md: 0 } }}>
            <Paper elevation={3} sx={{ p: { xs: 2, md: 4 }, borderRadius: 2, boxShadow: 3 }}>
                <Typography variant="h4" sx={{ color: '#264A67', textAlign: 'center', mb: 3, fontWeight: 'bold', fontSize: { xs: '1.5rem', md: '2.125rem' } }}>
                    À propos de K-Store
                </Typography>
                <Typography sx={{ color: '#555', fontSize: '1rem', mb: 2 }}>
                    Bienvenue sur K-Store, votre destination unique pour une large gamme de produits de qualité.
                </Typography>
                <Typography sx={{ color: '#555', fontSize: '1rem', mb: 2 }}>
                    Notre mission est de vous offrir la meilleure expérience d'achat en ligne, avec une sélection variée d'articles allant de l'électronique à la mode, en passant par les articles pour la maison et la cuisine.
                </Typography>
                <Typography sx={{ color: '#555', fontSize: '1rem', mb: 2 }}>
                    Nous nous engageons à fournir des produits de haute qualité à des prix compétitifs, avec un service client exceptionnel pour vous accompagner à chaque étape.
                </Typography>
                <Typography sx={{ color: '#555', fontSize: '1rem', mb: 2 }}>
                    Explorez nos rayons et découvrez ce qui vous ferait plaisir aujourd'hui !
                </Typography>
            </Paper>
        </Box>
    );
};

export default SiteDescriptionPage;
