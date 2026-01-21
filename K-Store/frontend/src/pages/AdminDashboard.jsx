import React, { useState, useEffect, useContext } from 'react';
import {
    Box,
    Typography,
    Grid,
    Card,
    CardContent,
    CircularProgress,
    Alert,
    useTheme,
    Paper
} from '@mui/material';
import {
    ResponsiveContainer,
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip
} from 'recharts';
import InventoryIcon from '@mui/icons-material/Inventory';
import CategoryIcon from '@mui/icons-material/Category';
import MonetizationOnIcon from '@mui/icons-material/MonetizationOn';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import { UserContext } from '../Context/UserContext'; // Import du UserContext

// Fonction utilitaire pour formater le prix en FCFA
const formatPrice = (price) => {
    if (typeof price !== 'number') {
        price = parseFloat(price);
    }
    if (isNaN(price)) {
        return '0 FCFA';
    }
    const formattedPrice = Math.round(price).toLocaleString('fr-FR');
    return `${formattedPrice} FCFA`;
};

const StatCard = ({ title, value, icon, color, data, dataKey, unit }) => {
    const theme = useTheme();

    return (
        <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column', boxShadow: 3, borderRadius: 3 }}>
            <CardContent sx={{ flexGrow: 1 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <Box sx={{
                        p: 1.5,
                        borderRadius: 2,
                        bgcolor: `${color}20`,
                        color: color,
                        mr: 2,
                        display: 'flex'
                    }}>
                        {icon}
                    </Box>
                    <Box>
                        <Typography color="textSecondary" variant="body2" fontWeight="bold">
                            {title.toUpperCase()}
                        </Typography>
                        <Typography variant="h4" fontWeight="bold">
                            {value}
                        </Typography>
                    </Box>
                </Box>

                <Box sx={{ height: 150, mt: 2, width: '99%', minWidth: 0 }}>
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={data}>
                            <defs>
                                <linearGradient id={`color${dataKey}`} x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor={color} stopOpacity={0.3} />
                                    <stop offset="95%" stopColor={color} stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <Tooltip
                                contentStyle={{ borderRadius: 8, border: 'none', boxShadow: theme.shadows[3] }}
                                formatter={(value) => [unit ? `${value} ${unit}` : value, title]}
                            />
                            <Area
                                type="monotone"
                                dataKey="value"
                                stroke={color}
                                strokeWidth={3}
                                fill={`url(#color${dataKey})`}
                                animationDuration={1000}
                            />
                        </AreaChart>
                    </ResponsiveContainer>
                </Box>
            </CardContent>
        </Card>
    );
};

const AdminDashboard = () => {
    const { token } = useContext(UserContext); // Utilisation directe du token
    const [productStats, setProductStats] = useState(null);
    const [orderStats, setOrderStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchAllStats = async () => {
            try {
                if (!token) {
                    throw new Error('Accès non autorisé. Veuillez vous connecter.');
                }

                const headers = { 'Authorization': `Bearer ${token}` };

                // 1. Fetch Product & Category Stats
                const productUrl = `${import.meta.env.VITE_API_PRODUCT_URL}/api/admin/stats`;
                // console.log("Fetching URL:", productUrl);
                const productRes = await fetch(productUrl, { headers });

                if (!productRes.ok) {
                    const errorMsg = await productRes.text();
                    throw new Error(`Erreur récupération stats produits: ${productRes.status} - ${errorMsg}`);
                }
                const productData = await productRes.json();
                setProductStats(productData);

                // 2. Fetch Order & Sales Stats
                const orderUrl = `${import.meta.env.VITE_API_ORDER_URL}/api/admin/stats`;
                // console.log("Fetching URL:", orderUrl);
                const orderRes = await fetch(orderUrl, { headers });

                if (!orderRes.ok) {
                    const errorMsg = await orderRes.text();
                    throw new Error(`Erreur récupération stats commandes: ${orderRes.status} - ${errorMsg}`);
                }
                const orderData = await orderRes.json();
                setOrderStats(orderData);

            } catch (err) {
                console.error("Dashboard Fetch Error:", err);
                setError(err.message || 'Erreur lors du chargement du tableau de bord');
            } finally {
                setLoading(false);
            }
        };

        // On lance le fetch uniquement si le composant est monté
        if (token) {
            fetchAllStats();
        } else {
            setLoading(false); // Stop loading if no token (should be handled by protected route anyway)
        }
    }, [token]);

    if (loading) {
        return (
            <Box sx={{ height: '80vh', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                <CircularProgress size={60} thickness={4} />
            </Box>
        );
    }

    if (error) {
        return (
            <Box sx={{ p: 4 }}>
                <Alert severity="error" variant="filled">{error}</Alert>
            </Box>
        );
    }

    return (
        <Box sx={{ p: 3, maxWidth: 1600, mx: 'auto' }}>
            <Typography variant="h4" sx={{ mb: 4, fontWeight: 'bold', color: '#1a237e' }}>
                Vue d'ensemble
            </Typography>

            <Grid container spacing={4}>
                {/* Carte Produit */}
                <Grid size={{ xs: 12, md: 6, lg: 4 }}>
                    <StatCard
                        title="Produits Totaux"
                        value={productStats?.total_products || 0}
                        icon={<InventoryIcon fontSize="medium" />}
                        color="#4caf50"
                        data={productStats?.evolution || []}
                        dataKey="value"
                    />
                </Grid>

                {/* Carte Catégories */}
                <Grid size={{ xs: 12, md: 6, lg: 4 }}>
                    <StatCard
                        title="Catégories Actives"
                        value={productStats?.total_categories || 0}
                        icon={<CategoryIcon fontSize="medium" />}
                        color="#ff9800"
                        data={productStats?.evolution_categories || []}
                        dataKey="value"
                    />
                </Grid>

                {/* Carte Ventes */}
                <Grid size={{ xs: 12, md: 6, lg: 4 }}>
                    <StatCard
                        title="Chiffre d'Affaires"
                        value={formatPrice(orderStats?.total_sales || 0)}
                        icon={<MonetizationOnIcon fontSize="medium" />}
                        color="#2196f3"
                        data={orderStats?.evolution || []}
                        dataKey="value"
                        unit="FCFA"
                    />
                </Grid>

                {/* Carte Commandes */}
                <Grid size={{ xs: 12, md: 6, lg: 4 }}>
                    <StatCard
                        title="Commandes Totales"
                        value={orderStats?.total_orders || 0}
                        icon={<ShoppingCartIcon fontSize="medium" />}
                        color="#9c27b0"
                        data={orderStats?.evolution || []}
                        dataKey="value"
                    />
                </Grid>
            </Grid>

            {/* Section Graphique Global */}
            <Typography variant="h5" sx={{ mt: 6, mb: 3, fontWeight: 'bold', color: '#37474f' }}>
                Évolution des Ventes
            </Typography>
            <Paper elevation={3} sx={{ p: 3, borderRadius: 3 }}>
                <Box sx={{ height: 400, width: '99%', minWidth: 0 }}>
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={orderStats?.evolution || []}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} />
                            <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#9fafb8' }} dy={10} />
                            <YAxis axisLine={false} tickLine={false} tick={{ fill: '#9fafb8' }} />
                            <Tooltip contentStyle={{ borderRadius: 8, boxShadow: '0px 4px 20px rgba(0,0,0,0.1)' }} />
                            <Area
                                type="monotone"
                                dataKey="value"
                                stroke="#2196f3"
                                fill="#2196f3"
                                fillOpacity={0.2}
                                name="Ventes (FCFA)"
                            />
                        </AreaChart>
                    </ResponsiveContainer>
                </Box>
            </Paper>
        </Box>
    );
};

export default AdminDashboard;
