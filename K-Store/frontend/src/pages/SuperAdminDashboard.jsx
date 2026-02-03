import React, { useState, useEffect, useContext } from 'react';
import {
    Box,
    Typography,
    Grid,
    Card,
    CardContent,
    CircularProgress,
    Paper,
    Divider,
    Stack,
    LinearProgress,
    Chip,
    Fade,
    Grow,
    Tooltip,
    IconButton
} from '@mui/material';
import {
    PeopleAltOutlined as PeopleIcon,
    LocalShippingOutlined as DeliveryIcon,
    AdminPanelSettingsOutlined as AdminIcon,
    SupervisedUserCircleOutlined as SuperAdminIcon,
    VolunteerActivismOutlined as DonationIcon,
    HealthAndSafetyOutlined as HealthIcon,
    StarOutline as StarIcon,
    ShoppingCartOutlined as CartIcon,
    TrendingUpOutlined,
    Refresh,
    ErrorOutline,
    CheckCircleOutline,
    ArrowUpward,
    ArrowDownward,
    InfoOutlined,
    AutoGraph
} from '@mui/icons-material';
import axios from 'axios';
import { UserContext } from '../Context/UserContext';
import { motion } from 'framer-motion';

// Composant de carte de statistique amélioré
const StatCard = ({ title, value, icon, color, trend, subtitle }) => {
    const [hovered, setHovered] = useState(false);

    return (
        <motion.div
            whileHover={{ y: -5 }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
        >
            <Card
                elevation={hovered ? 8 : 0}
                onMouseEnter={() => setHovered(true)}
                onMouseLeave={() => setHovered(false)}
                sx={{
                    borderRadius: '20px',
                    border: `1px solid ${color}20`,
                    background: 'linear-gradient(135deg, #FFFFFF 0%, #F8FAFF 100%)',
                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                    position: 'relative',
                    overflow: 'hidden',
                    '&:hover': {
                        boxShadow: `0 20px 40px ${color}15`,
                        transform: 'translateY(-4px)'
                    }
                }}
            >
                <Box
                    sx={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        height: '4px',
                        background: `linear-gradient(90deg, ${color}, ${color}80)`,
                        transform: hovered ? 'scaleX(1)' : 'scaleX(0)',
                        transition: 'transform 0.3s ease'
                    }}
                />
                <CardContent sx={{ p: 3 }}>
                    <Stack direction="row" alignItems="flex-start" justifyContent="space-between" spacing={2}>
                        <Box sx={{ flex: 1 }}>
                            <Typography variant="caption" sx={{
                                color: '#707EAE',
                                fontWeight: 700,
                                textTransform: 'uppercase',
                                display: 'block',
                                letterSpacing: '0.5px',
                                fontSize: '0.7rem'
                            }}>
                                {title}
                            </Typography>
                            <Typography variant="h3" sx={{
                                color: '#1B2559',
                                fontWeight: 900,
                                my: 1,
                                background: `linear-gradient(135deg, ${color}, ${color}80)`,
                                WebkitBackgroundClip: 'text',
                                WebkitTextFillColor: 'transparent'
                            }}>
                                {value}
                            </Typography>
                            {subtitle && (
                                <Typography variant="body2" sx={{
                                    color: '#A3AED0',
                                    fontWeight: 500,
                                    fontSize: '0.85rem'
                                }}>
                                    {subtitle}
                                </Typography>
                            )}
                        </Box>

                        <Box sx={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            width: 60,
                            height: 60,
                            borderRadius: '16px',
                            background: `linear-gradient(135deg, ${color}10, ${color}05)`,
                            color: color,
                            transition: 'all 0.3s ease',
                            transform: hovered ? 'scale(1.1) rotate(5deg)' : 'scale(1)',
                            border: `1px solid ${color}20`
                        }}>
                            {icon}
                        </Box>
                    </Stack>

                    {trend && (
                        <Box sx={{ mt: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Chip
                                icon={trend > 0 ? <ArrowUpward /> : <ArrowDownward />}
                                label={`${Math.abs(trend)}%`}
                                size="small"
                                sx={{
                                    bgcolor: trend > 0 ? '#05CD9915' : '#EE5D5015',
                                    color: trend > 0 ? '#05CD99' : '#EE5D50',
                                    fontWeight: 700,
                                    fontSize: '0.7rem'
                                }}
                            />
                            <Typography variant="caption" sx={{ color: '#A3AED0' }}>
                                vs mois dernier
                            </Typography>
                        </Box>
                    )}
                </CardContent>
            </Card>
        </motion.div>
    );
};

// Composant de produit tendance amélioré
const TrendingProductCard = ({ product, index }) => {
    const [hovered, setHovered] = useState(false);

    return (
        <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3, delay: index * 0.1 }}
        >
            <Paper
                onMouseEnter={() => setHovered(true)}
                onMouseLeave={() => setHovered(false)}
                sx={{
                    p: 2.5,
                    borderRadius: '16px',
                    background: hovered ? 'linear-gradient(135deg, #FFFFFF 0%, #F8FAFF 100%)' : '#FFFFFF',
                    border: '1px solid #E0E5F2',
                    transition: 'all 0.3s ease',
                    position: 'relative',
                    overflow: 'hidden',
                    '&:hover': {
                        borderColor: '#4318FF',
                        boxShadow: '0 10px 30px rgba(67, 24, 255, 0.1)'
                    }
                }}
            >
                <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={2}>
                    <Box sx={{ flex: 1 }}>
                        <Stack direction="row" alignItems="center" spacing={1.5} sx={{ mb: 1 }}>
                            <Typography variant="h6" sx={{
                                fontWeight: 800,
                                color: '#1B2559',
                                fontSize: '0.95rem'
                            }}>
                                #{index + 1}
                            </Typography>
                            <Typography variant="body1" sx={{
                                fontWeight: 700,
                                color: '#2B3674',
                                fontSize: '0.95rem'
                            }}>
                                {product.name}
                            </Typography>
                            <Chip
                                label={product.category}
                                size="small"
                                sx={{
                                    bgcolor: '#4318FF10',
                                    color: '#4318FF',
                                    fontWeight: 600,
                                    fontSize: '0.7rem'
                                }}
                            />
                        </Stack>

                        <Box sx={{ position: 'relative', mb: 1 }}>
                            <LinearProgress
                                variant="determinate"
                                value={product.engagement_score}
                                sx={{
                                    height: 8,
                                    borderRadius: 4,
                                    bgcolor: '#F4F7FE',
                                    '& .MuiLinearProgress-bar': {
                                        borderRadius: 4,
                                        background: 'linear-gradient(90deg, #4318FF, #6A52FF)'
                                    }
                                }}
                            />
                            <Box
                                sx={{
                                    position: 'absolute',
                                    right: 0,
                                    top: -24,
                                    background: 'linear-gradient(135deg, #4318FF, #6A52FF)',
                                    color: '#FFFFFF',
                                    px: 1.5,
                                    py: 0.5,
                                    borderRadius: '12px',
                                    fontSize: '0.75rem',
                                    fontWeight: 800,
                                    transform: hovered ? 'translateY(-2px)' : 'translateY(0)',
                                    transition: 'transform 0.3s ease',
                                    boxShadow: '0 4px 12px rgba(67, 24, 255, 0.3)'
                                }}
                            >
                                {product.engagement_score}%
                            </Box>
                        </Box>

                        <Stack direction="row" spacing={3}>
                            <Box>
                                <Typography variant="caption" sx={{ color: '#707EAE', fontWeight: 600 }}>
                                    Ventes
                                </Typography>
                                <Typography variant="body2" sx={{ fontWeight: 700, color: '#1B2559' }}>
                                    {product.sales || 'N/A'}
                                </Typography>
                            </Box>
                            <Box>
                                <Typography variant="caption" sx={{ color: '#707EAE', fontWeight: 600 }}>
                                    Stock
                                </Typography>
                                <Typography variant="body2" sx={{
                                    fontWeight: 700,
                                    color: product.stock < 10 ? '#EE5D50' : '#05CD99'
                                }}>
                                    {product.stock || 'N/A'}
                                </Typography>
                            </Box>
                        </Stack>
                    </Box>

                    <AutoGraph sx={{
                        color: '#4318FF',
                        fontSize: 32,
                        opacity: hovered ? 1 : 0.3,
                        transition: 'opacity 0.3s ease'
                    }} />
                </Stack>
            </Paper>
        </motion.div>
    );
};

const SuperAdminDashboard = () => {
    const { token, isSuperAdmin } = useContext(UserContext);
    const [stats, setStats] = useState({
        products: { total: 0, out_of_stock: 0, low_stock: 0 },
        users: { total: 0, new_30d: 0 },
        engagement: { total_reviews: 0, total_favorites: 0, active_carts: 0 },
        trending_products: [],
        last_updated: null,
        system_health: { status: 'loading', database: 'checking' },
        trends: {
            products_trend: 12,
            users_trend: 8,
            reviews_trend: -5,
            carts_trend: 15
        }
    });
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [lastUpdateTime, setLastUpdateTime] = useState(null);

    const API_FAVORIS_URL = import.meta.env.VITE_API_FAVORIS_URL || 'http://localhost:8004';

    const fetchStats = async () => {
        if (!token || !isSuperAdmin) return;
        try {
            setRefreshing(true);
            const [statsRes, healthRes] = await Promise.all([
                axios.get(`${API_FAVORIS_URL}/api/super-admin/dashboard/stats`, {
                    headers: { Authorization: `Bearer ${token}` }
                }),
                axios.get(`${API_FAVORIS_URL}/api/super-admin/system/health`, {
                    headers: { Authorization: `Bearer ${token}` }
                })
            ]);
            setStats({ ...statsRes.data, system_health: healthRes.data });
            setLastUpdateTime(new Date());
        } catch (error) {
            console.error("Dashboard Error:", error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        fetchStats();
        // Rafraîchissement automatique toutes les 5 minutes
        const interval = setInterval(fetchStats, 300000);
        return () => clearInterval(interval);
    }, [token, isSuperAdmin]);

    if (loading) {
        return (
            <Box sx={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                minHeight: 'calc(100vh - 200px)',
                flexDirection: 'column',
                gap: 3
            }}>
                <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                >
                    <CircularProgress
                        size={60}
                        thickness={4}
                        sx={{
                            color: '#4318FF'
                        }}
                    />
                </motion.div>
                <Typography variant="h6" sx={{
                    color: '#1B2559',
                    fontWeight: 600,
                    textAlign: 'center'
                }}>
                    Chargement du tableau de bord...
                </Typography>
                <Typography variant="body2" sx={{
                    color: '#A3AED0',
                    maxWidth: '400px',
                    textAlign: 'center'
                }}>
                    Préparation des données en temps réel
                </Typography>
            </Box>
        );
    }

    const isHealthy = stats.system_health?.status === 'healthy';

    return (
        <Fade in={!loading} timeout={500}>
            <Box sx={{ maxWidth: '100%', m: '0 auto', px: { xs: 2, sm: 3, md: 4 } }}>
                {/* Header amélioré avec animations */}
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                >
                    <Stack
                        direction={{ xs: 'column', sm: 'row' }}
                        justifyContent="space-between"
                        alignItems={{ xs: 'flex-start', sm: 'center' }}
                        spacing={2}
                        sx={{ mb: 5, pt: 2 }}
                    >
                        <Box>
                            <Typography variant="h3" sx={{
                                fontWeight: 900,
                                color: '#1B2559',
                                letterSpacing: '-0.5px',
                                fontSize: { xs: '2rem', md: '2.5rem' },
                                background: 'linear-gradient(135deg, #1B2559, #4318FF)',
                                WebkitBackgroundClip: 'text',
                                WebkitTextFillColor: 'transparent'
                            }}>
                                Tableau de Bord Super-Admin
                            </Typography>
                            <Typography variant="body1" sx={{
                                color: '#707EAE',
                                fontWeight: 500,
                                maxWidth: '600px',
                                mt: 1
                            }}>
                                Vue d'ensemble complète de votre plateforme e-commerce
                            </Typography>
                        </Box>

                        <Stack direction="row" spacing={2} alignItems="center">
                            <motion.div
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                            >
                                <Paper
                                    elevation={0}
                                    sx={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: 1.5,
                                        px: 3,
                                        py: 1.5,
                                        borderRadius: '16px',
                                        background: isHealthy
                                            ? 'linear-gradient(135deg, #05CD9910, #05CD9905)'
                                            : 'linear-gradient(135deg, #EE5D5010, #EE5D5005)',
                                        border: `2px solid ${isHealthy ? '#05CD9920' : '#EE5D5020'}`,
                                        minWidth: '200px'
                                    }}
                                >
                                    {isHealthy ? (
                                        <CheckCircleOutline sx={{
                                            color: '#05CD99',
                                            fontSize: 24
                                        }} />
                                    ) : (
                                        <ErrorOutline sx={{
                                            color: '#EE5D50',
                                            fontSize: 24
                                        }} />
                                    )}
                                    <Box>
                                        <Typography sx={{
                                            color: isHealthy ? '#05CD99' : '#EE5D50',
                                            fontWeight: 800,
                                            fontSize: '0.9rem',
                                            textTransform: 'uppercase'
                                        }}>
                                            {isHealthy ? 'Système Optimal' : 'Attention Requise'}
                                        </Typography>
                                        <Typography sx={{
                                            color: '#A3AED0',
                                            fontSize: '0.8rem',
                                            fontWeight: 500
                                        }}>
                                            {isHealthy ? 'Tous les services opérationnels' : 'Vérification nécessaire'}
                                        </Typography>
                                    </Box>
                                </Paper>
                            </motion.div>

                            <motion.div
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.9 }}
                            >
                                <Tooltip title="Rafraîchir les données">
                                    <IconButton
                                        onClick={fetchStats}
                                        disabled={refreshing}
                                        sx={{
                                            bgcolor: '#4318FF10',
                                            color: '#4318FF',
                                            width: 48,
                                            height: 48,
                                            borderRadius: '14px',
                                            '&:hover': {
                                                bgcolor: '#4318FF',
                                                color: '#FFFFFF'
                                            }
                                        }}
                                    >
                                        <Refresh sx={{
                                            animation: refreshing ? 'spin 0.5s linear infinite' : 'none',
                                            '@keyframes spin': {
                                                '0%': { transform: 'rotate(0deg)' },
                                                '100%': { transform: 'rotate(360deg)' }
                                            }
                                        }} />
                                    </IconButton>
                                </Tooltip>
                            </motion.div>
                        </Stack>
                    </Stack>
                </motion.div>

                {/* Indicateurs clés avec animations en cascade */}
                <Grid container spacing={3} sx={{ mb: 5 }}>
                    {[
                        {
                            title: "Produits",
                            value: stats.products.total,
                            icon: <AdminIcon sx={{ fontSize: 28 }} />,
                            color: "#4318FF",
                            trend: stats.trends?.products_trend,
                            subtitle: `${stats.products.out_of_stock} ruptures`
                        },
                        {
                            title: "Stocks Alertes",
                            value: stats.products.low_stock,
                            icon: <DeliveryIcon sx={{ fontSize: 28 }} />,
                            color: "#FFB547",
                            subtitle: "Niveau critique"
                        },
                        {
                            title: "Utilisateurs",
                            value: stats.users.total,
                            icon: <PeopleIcon sx={{ fontSize: 28 }} />,
                            color: "#05CD99",
                            trend: stats.trends?.users_trend,
                            subtitle: `${stats.users.new_30d} nouveaux (30j)`
                        },
                        {
                            title: "Paniers Actifs",
                            value: stats.engagement.active_carts,
                            icon: <CartIcon sx={{ fontSize: 28 }} />,
                            color: "#00BCD4",
                            trend: stats.trends?.carts_trend,
                            subtitle: "En cours d'achat"
                        },
                        {
                            title: "Avis Reçus",
                            value: stats.engagement.total_reviews,
                            icon: <DonationIcon sx={{ fontSize: 28 }} />,
                            color: "#9C27B0",
                            trend: stats.trends?.reviews_trend,
                            subtitle: "Retours clients"
                        },
                        {
                            title: "Total Favoris",
                            value: stats.engagement.total_favorites,
                            icon: <StarIcon sx={{ fontSize: 28 }} />,
                            color: "#E91E63",
                            subtitle: "Produits préférés"
                        },
                    ].map((stat, index) => (
                        <Grid item xs={12} sm={6} lg={4} key={index}>
                            <Grow in={!loading} timeout={index * 100 + 300}>
                                <div>
                                    <StatCard {...stat} />
                                </div>
                            </Grow>
                        </Grid>
                    ))}
                </Grid>

                {/* Section Analyse & Status améliorée */}
                <Grid container spacing={3} alignItems="stretch">
                    <Grid item xs={12} lg={8}>
                        <motion.div
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.5, delay: 0.2 }}
                        >
                            <Paper elevation={0} sx={{
                                p: 4,
                                borderRadius: '24px',
                                border: '1px solid #E0E5F2',
                                height: '100%',
                                background: 'linear-gradient(135deg, #FFFFFF 0%, #F8FAFF 100%)',
                                overflow: 'hidden'
                            }}>
                                <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 4 }}>
                                    <Box>
                                        <Typography variant="h5" sx={{
                                            fontWeight: 800,
                                            color: '#1B2559',
                                            mb: 1,
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: 2
                                        }}>
                                            <AutoGraph sx={{
                                                color: '#4318FF',
                                                fontSize: 32
                                            }} />
                                            Produits Tendances
                                        </Typography>
                                        <Typography variant="body2" sx={{ color: '#A3AED0' }}>
                                            Classement basé sur l'engagement et les ventes
                                        </Typography>
                                    </Box>
                                    <Chip
                                        icon={<TrendingUpOutlined />}
                                        label="Live Data"
                                        color="primary"
                                        variant="outlined"
                                    />
                                </Stack>

                                <Stack spacing={2}>
                                    {stats.trending_products?.map((product, index) => (
                                        <TrendingProductCard
                                            key={index}
                                            product={product}
                                            index={index}
                                        />
                                    ))}
                                </Stack>

                                {stats.trending_products?.length === 0 && (
                                    <Box sx={{
                                        textAlign: 'center',
                                        py: 8,
                                        opacity: 0.5
                                    }}>
                                        <TrendingUpOutlined sx={{ fontSize: 64, color: '#E0E5F2', mb: 2 }} />
                                        <Typography variant="h6" color="textSecondary">
                                            Aucune donnée de tendance disponible
                                        </Typography>
                                        <Typography variant="body2" color="textSecondary">
                                            Les données seront disponibles après quelques transactions
                                        </Typography>
                                    </Box>
                                )}
                            </Paper>
                        </motion.div>
                    </Grid>

                    <Grid item xs={12} lg={4}>
                        <motion.div
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.5, delay: 0.3 }}
                        >
                            <Paper elevation={0} sx={{
                                p: 4,
                                borderRadius: '24px',
                                background: 'linear-gradient(135deg, #1B2559 0%, #2B3674 100%)',
                                color: '#fff',
                                height: '100%',
                                border: '1px solid #2B3674',
                                position: 'relative',
                                overflow: 'hidden'
                            }}>
                                <Box sx={{
                                    position: 'absolute',
                                    top: 0,
                                    right: 0,
                                    width: '100px',
                                    height: '100px',
                                    background: 'radial-gradient(circle, #4318FF40 0%, transparent 70%)',
                                    opacity: 0.5
                                }} />

                                <Typography variant="h5" sx={{
                                    fontWeight: 800,
                                    mb: 3,
                                    position: 'relative',
                                    fontSize: '1.5rem'
                                }}>
                                    <SuperAdminIcon sx={{ mr: 1.5, verticalAlign: 'middle' }} />
                                    Système & Données
                                </Typography>
                                <Divider sx={{
                                    bgcolor: 'rgba(255,255,255,0.1)',
                                    mb: 4,
                                    opacity: 0.5
                                }} />

                                <Stack spacing={3}>
                                    <motion.div
                                        whileHover={{ scale: 1.02 }}
                                        transition={{ duration: 0.2 }}
                                    >
                                        <Paper sx={{
                                            p: 2.5,
                                            borderRadius: '16px',
                                            bgcolor: 'rgba(255,255,255,0.05)',
                                            border: '1px solid rgba(255,255,255,0.1)'
                                        }}>
                                            <Typography variant="caption" sx={{
                                                color: '#A3AED0',
                                                display: 'block',
                                                mb: 1,
                                                fontWeight: 600
                                            }}>
                                                DERNIÈRE SYNCHRO
                                            </Typography>
                                            <Typography variant="h6" sx={{
                                                fontWeight: 700,
                                                color: '#FFFFFF'
                                            }}>
                                                {lastUpdateTime ? lastUpdateTime.toLocaleTimeString('fr-FR') : 'En attente'}
                                            </Typography>
                                            <Typography variant="body2" sx={{
                                                color: '#A3AED0',
                                                fontSize: '0.85rem',
                                                mt: 0.5
                                            }}>
                                                {lastUpdateTime?.toLocaleDateString('fr-FR', {
                                                    weekday: 'long',
                                                    year: 'numeric',
                                                    month: 'long',
                                                    day: 'numeric'
                                                })}
                                            </Typography>
                                        </Paper>
                                    </motion.div>

                                    <motion.div
                                        whileHover={{ scale: 1.02 }}
                                        transition={{ duration: 0.2 }}
                                    >
                                        <Paper sx={{
                                            p: 2.5,
                                            borderRadius: '16px',
                                            bgcolor: 'rgba(255,255,255,0.05)',
                                            border: '1px solid rgba(255,255,255,0.1)'
                                        }}>
                                            <Typography variant="caption" sx={{
                                                color: '#A3AED0',
                                                display: 'block',
                                                mb: 1,
                                                fontWeight: 600
                                            }}>
                                                BASE DE DONNÉES
                                            </Typography>
                                            <Stack direction="row" alignItems="center" spacing={1.5}>
                                                <Box sx={{
                                                    width: 10,
                                                    height: 10,
                                                    borderRadius: '50%',
                                                    bgcolor: stats.system_health?.database === 'connected' ? '#05CD99' : '#FFB547'
                                                }} />
                                                <Typography variant="body1" sx={{
                                                    fontWeight: 700,
                                                    color: '#FFFFFF'
                                                }}>
                                                    {stats.system_health?.database === 'connected' ? 'Connectée' : 'En attente'}
                                                </Typography>
                                            </Stack>
                                        </Paper>
                                    </motion.div>

                                    <motion.div
                                        whileHover={{ scale: 1.02 }}
                                        transition={{ duration: 0.2 }}
                                    >
                                        <Paper sx={{
                                            p: 2.5,
                                            borderRadius: '16px',
                                            bgcolor: 'rgba(255,255,255,0.05)',
                                            border: '1px solid rgba(255,255,255,0.1)',
                                            borderLeft: '4px solid #4318FF'
                                        }}>
                                            <Stack direction="row" alignItems="center" spacing={1.5} sx={{ mb: 1 }}>
                                                <InfoOutlined sx={{ color: '#4318FF' }} />
                                                <Typography variant="caption" sx={{
                                                    color: '#4318FF',
                                                    fontWeight: 800,
                                                    textTransform: 'uppercase'
                                                }}>
                                                    Information Technique
                                                </Typography>
                                            </Stack>
                                            <Typography variant="body2" sx={{
                                                fontSize: '0.85rem',
                                                opacity: 0.9,
                                                lineHeight: 1.6
                                            }}>
                                                API Favoris opérationnelle sur le port 8004.
                                                Microservices synchronisés en temps réel.
                                            </Typography>
                                        </Paper>
                                    </motion.div>

                                    <Box sx={{
                                        mt: 2,
                                        pt: 3,
                                        borderTop: '1px dashed rgba(255,255,255,0.1)'
                                    }}>
                                        <Typography variant="caption" sx={{
                                            color: '#A3AED0',
                                            display: 'block',
                                            mb: 1
                                        }}>
                                            STATISTIQUES DE PERFORMANCE
                                        </Typography>
                                        <Grid container spacing={2}>
                                            <Grid item xs={6}>
                                                <Box>
                                                    <Typography variant="body2" sx={{
                                                        color: '#FFFFFF',
                                                        fontWeight: 700,
                                                        fontSize: '1.2rem'
                                                    }}>
                                                        99.8%
                                                    </Typography>
                                                    <Typography variant="caption" sx={{ color: '#A3AED0' }}>
                                                        Uptime
                                                    </Typography>
                                                </Box>
                                            </Grid>
                                            <Grid item xs={6}>
                                                <Box>
                                                    <Typography variant="body2" sx={{
                                                        color: '#FFFFFF',
                                                        fontWeight: 700,
                                                        fontSize: '1.2rem'
                                                    }}>
                                                        {'<'}50ms
                                                    </Typography>
                                                    <Typography variant="caption" sx={{ color: '#A3AED0' }}>
                                                        Latence
                                                    </Typography>
                                                </Box>
                                            </Grid>
                                        </Grid>
                                    </Box>
                                </Stack>
                            </Paper>
                        </motion.div>
                    </Grid>
                </Grid>

                {/* Footer avec informations supplémentaires */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.4 }}
                >
                    <Paper sx={{
                        mt: 4,
                        p: 3,
                        borderRadius: '16px',
                        bgcolor: '#F8FAFF',
                        border: '1px solid #E0E5F2'
                    }}>
                        <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={2}>
                            <Typography variant="body2" sx={{ color: '#707EAE' }}>
                                <Box component="span" sx={{ fontWeight: 700, color: '#4318FF' }}>
                                    {stats.trending_products?.length || 0}
                                </Box> produits suivis en tendance
                            </Typography>
                            <Typography variant="caption" sx={{ color: '#A3AED0' }}>
                                Dashboard mis à jour automatiquement toutes les 5 minutes
                            </Typography>
                        </Stack>
                    </Paper>
                </motion.div>
            </Box>
        </Fade>
    );
};

export default SuperAdminDashboard;