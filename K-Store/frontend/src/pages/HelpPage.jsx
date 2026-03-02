import React from "react";
import { Container, Typography, List, ListItem, ListItemText, Divider, Box, Link } from "@mui/material";
import { Link as RouterLink } from "react-router-dom";

const HelpPage = () => (
    <Container maxWidth="md" sx={{ mt: { xs: 2, md: 6 }, mb: { xs: 4, md: 8 }, px: { xs: 1.5, md: 3 } }}>
        <Typography variant="h4" fontWeight="bold" align="center" sx={{ mb: 3, color: "#8B4513", fontSize: { xs: '1.5rem', md: '2.125rem' } }}>
            Aide & Guide d'utilisation - Client
        </Typography>
        <Box sx={{ mb: 3 }}>
            <Typography variant="h6" sx={{ mb: 2 }}>
                Bienvenue sur K-Store!
            </Typography>
            <Typography variant="body1" sx={{ mb: 2 }}>
                Ce guide vous aide à utiliser toutes les fonctionnalités disponibles pour les clients sur notre plateforme.
            </Typography>
        </Box>
        <Divider sx={{ mb: 3 }} />
        <List>
            <ListItem>
                <ListItemText
                    primary="1. Découvrir les produis"
                    secondary="Consultez librement tous les produits et leurs caractéristiques (prix, description, etc.) sans être connecté."
                />
            </ListItem>
            <Divider />
            <ListItem>
                <ListItemText
                    primary="2. Ajouter au panier"
                    secondary="Ajoutez vos produits préférés au panier. Vous pouvez modifier les quantités ou retirer des articles avant de passer commande."
                />
            </ListItem>
            <Divider />
            <ListItem>
                <ListItemText
                    primary="3. Authentification obligatoire"
                    secondary="Avant de passer à la caisse, vous devez être connecté. Si ce n'est pas le cas, vous serez automatiquement redirigé vers la page d'inscription ou de connexion."
                />
            </ListItem>
            <Divider />
            <ListItem>
                <ListItemText
                    primary="4. Inscription et acceptation de la politique"
                    secondary="Lors de l'inscription, vous devez accepter la politique de confidentialité pour accéder à votre compte."
                />
            </ListItem>
            <Divider />
            <ListItem>
                <ListItemText
                    primary="5. Passer commande et payer"
                    secondary="Après authentification, finalisez votre commande et procédez au paiement en ligne."
                />
            </ListItem>
            <Divider />
            <ListItem>
                <ListItemText
                    primary="6. Suivi des commandes"
                    secondary="Consultez l'état de vos commandes (en attente, payée, en préparation, prêt, en chemin, livrée, annulée) et accédez à l'historique."
                />
            </ListItem>
            <Divider />
            <ListItem>
                <ListItemText
                    primary="7. Paiements et historique"
                    secondary="Retrouvez tous vos paiements et l'historique de vos commandes dans votre espace personnel."
                />
            <Divider />
            </ListItem>
            <Divider />
            <ListItem>
                <ListItemText
                    primary="9. Mise à jour du profil"
                    secondary="Modifiez vos informations personnelles (nom, prénom, téléphone, ville) à tout moment dans la section 'Mon compte'."
                />
            </ListItem>
            <Divider />
            <ListItem>
                <ListItemText
                    primary="10. Accès aux informations publiques"
                    secondary="Vous pouvez consulter les pages 'À propos', 'Pied de page', et autres informations sans être connecté."
                />
            </ListItem>
            <Divider />
            <ListItem>
                <ListItemText
                    primary="11. Lire la politique de confidentialité"
                    secondary={
                        <span>
                            Vous pouvez à tout moment&nbsp;
                            <Link component={RouterLink} to="/politique-confidentialite?readonly=1">
                                lire la politique de confidentialité
                            </Link>
                            &nbsp;du site sans être connecté.
                        </span>
                    }
                />
            </ListItem>
        </List>
        <Box sx={{ mt: 4 }}>
            <Typography variant="body2" color="text.secondary">
                Pour toute question ou problème, contactez notre support via la page de contact.
            </Typography>
        </Box>
    </Container>
);

export default HelpPage;
