import React, { useState, useEffect, useContext } from 'react';
import {
    Box,
    Typography,
    Grid,
    Card,
    CardContent,
    CircularProgress,
    Paper
} from '@mui/material';
import {
    People as PeopleIcon,
    LocalShipping as DeliveryIcon,
    AdminPanelSettings as AdminIcon,
    SupervisedUserCircle as SuperAdminIcon,
    VolunteerActivism as DonationIcon
} from '@mui/icons-material';
import axios from 'axios';
import { UserContext } from '../Context/UserContext';

// Utiliser l'URL de l'API Gateway avec le bon préfixe
const API_GATEWAY_URL = import.meta.env.VITE_API_GATEWAY_URL || 'http://localhost:8002';
const API_DONATION_URL = import.meta.env.VITE_API_DONATION_URL || 'http://localhost:8002';

const StatCard = ({ title, value, icon, color }) => (
    <Card sx={{ height: '100%', boxShadow: 2, transition: 'transform 0.2s', '&:hover': { transform: 'translateY(-4px)' } }}>
        <CardContent sx={{ display: 'flex', alignItems: 'center', p: 3 }}>
            <Box
                sx={{
                    p: 2,
                    borderRadius: '50%',
                    bgcolor: `${color}15`,
                    color: color,
                    mr: 3,
                    display: 'flex'
                }}
            >
                {icon}
            </Box>
            <Box>
                <Typography color="textSecondary" variant="body2" fontWeight="bold" sx={{ textTransform: 'uppercase', letterSpacing: 1 }}>
                    {title}
                </Typography>
                <Typography variant="h4" fontWeight="bold" color="textPrimary">
                    {value}
                </Typography>
            </Box>
        </CardContent>
    </Card>
);

const SuperAdminDashboard = () => {
    const { token, isSuperAdmin } = useContext(UserContext);
    const [stats, setStats] = useState({
        totalUsers: 0,
        activeUsers: 0,
        livreurs: 0,
        admins: 0,
        superAdmins: 0,
        donationCount: 0
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            if (!token || !isSuperAdmin) return;

            try {
                // On récupère tous les utilisateurs pour calculer les stats
                const response = await axios.get(`${API_GATEWAY_URL}/api/super-admin/users`, {
                    headers: { Authorization: `Bearer ${token}` }
                });

                const users = response.data;

                // Récupérer le nombre de dons
                let donationsData = 0;
                try {
                    const donRes = await axios.get(`${API_DONATION_URL}/api/super-admin/don/count`, {
                        headers: { Authorization: `Bearer ${token}` }
                    });
                    donationsData = donRes.data.count;
                } catch (err) {
                    console.error("Erreur chargement dons:", err);
                }

                setStats({
                    totalUsers: users.length,
                    activeUsers: users.filter(u => u.is_active).length,
                    livreurs: users.filter(u => u.is_livreur).length,
                    admins: users.filter(u => u.is_admin).length,
                    superAdmins: users.filter(u => u.is_super_admin).length,
                    donationCount: donationsData
                });

            } catch (error) {
                console.error("Erreur lors du chargement des statistiques:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchStats();
    }, [token, isSuperAdmin]);

    if (loading) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
                <CircularProgress size={60} thickness={4} />
            </Box>
        );
    }

    return (
        <Box>
            <Typography variant="h4" sx={{ mb: 4, fontWeight: 'bold', color: '#1a237e' }}>
                Tableau de Bord
            </Typography>

            <Grid container spacing={3} sx={{ mb: 4 }}>
                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                    <StatCard
                        title="Utilisateurs Actifs"
                        value={stats.activeUsers}
                        icon={<PeopleIcon fontSize="large" />}
                        color="#2196f3"
                    />
                </Grid>
                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                    <StatCard
                        title="Livreurs"
                        value={stats.livreurs}
                        icon={<DeliveryIcon fontSize="large" />}
                        color="#ff9800"
                    />
                </Grid>
                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                    <StatCard
                        title="Administrateurs"
                        value={stats.admins}
                        icon={<AdminIcon fontSize="large" />}
                        color="#4caf50"
                    />
                </Grid>
                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                    <StatCard
                        title="Super Admins"
                        value={stats.superAdmins}
                        icon={<SuperAdminIcon fontSize="large" />}
                        color="#f44336"
                    />
                </Grid>
                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                    <StatCard
                        title="Dons Récoltés"
                        value={stats.donationCount}
                        icon={<DonationIcon fontSize="large" />}
                        color="#9c27b0"
                    />
                </Grid>
            </Grid>

            {/* Section de bienvenue ou graphiques futurs */}
            <Paper sx={{ p: 4, borderRadius: 2, bgcolor: '#fff' }}>
                <Typography variant="h6" sx={{ mb: 2, color: '#333' }}>
                    Aperçu de la plateforme
                </Typography>
                <Typography variant="body1" color="textSecondary">
                    Bienvenue dans votre espace d'administration. Utilisez le menu latéral pour gérer les utilisateurs, les dons, les avis et les paramètres globaux de l'application K-Store.
                    Les statistiques ci-dessus sont mises à jour en temps réel.
                </Typography>
            </Paper>
        </Box>
    );
};

export default SuperAdminDashboard;
