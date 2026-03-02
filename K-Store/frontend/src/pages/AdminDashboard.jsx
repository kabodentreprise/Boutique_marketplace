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
    Paper,
    Divider,
    IconButton,
    Tooltip as MuiTooltip,
    Fade,
    Zoom,
    Grow,
    Slide,
    Chip,
    alpha,
    Button,
    Avatar,
    Badge
} from '@mui/material';
import {
    ResponsiveContainer,
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip as RechartsTooltip,
    BarChart,
    Bar,
    Cell,
    PieChart,
    Pie
} from 'recharts';
import {
    Inventory,
    Category,
    MonetizationOn,
    ShoppingCart,
    Refresh,
    TrendingUp,
    People,
    Star,
    ArrowUpward,
    ArrowDownward,
    Timeline,
    MoreVert,
    Assessment,
    TrendingFlat,
    CalendarToday,
    Visibility,
    Download,
    FilterList,
    Add,
    AttachMoney,
    Equalizer,
    AccessTime
} from '@mui/icons-material';
import axios from 'axios';
import { UserContext } from '../Context/UserContext';
import { keyframes } from '@emotion/react';

// Animations
const floatAnimation = keyframes`
  0% { transform: translateY(0px); }
  50% { transform: translateY(-5px); }
  100% { transform: translateY(0px); }
`;

const pulseAnimation = keyframes`
  0% { transform: scale(1); opacity: 1; }
  50% { transform: scale(1.05); opacity: 0.8; }
  100% { transform: scale(1); opacity: 1; }
`;

const fadeInUp = keyframes`
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
`;

const shimmerAnimation = keyframes`
  0% { background-position: -200px 0; }
  100% { background-position: 200px 0; }
`;

// URLs API
const API_PRODUCT_URL = import.meta.env.VITE_API_PRODUCT_URL || 'http://localhost:8010';
const API_ORDER_URL = import.meta.env.VITE_API_ORDER_URL || 'http://localhost:8007';

const formatPrice = (price) => {
    const p = typeof price === 'number' ? price : parseFloat(price) || 0;
    return new Intl.NumberFormat('fr-FR', {
        style: 'currency',
        currency: 'XOF',
        maximumFractionDigits: 0
    }).format(p).replace('XOF', 'FCFA');
};

// Custom StatCard Component
const StatCard = ({ title, value, icon, color, trend, subtitle, delay = 0, onClick }) => {
    const theme = useTheme();

    return (
        <Grow in={true} timeout={600} style={{ transformOrigin: '0 0 0' }}>
            <Card
                onClick={onClick}
                sx={{
                    height: '100%',
                    background: 'linear-gradient(135deg, #ffffff 0%, #f8f9ff 100%)',
                    borderRadius: 3,
                    border: '1px solid',
                    borderColor: alpha(color, 0.2),
                    boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
                    position: 'relative',
                    overflow: 'hidden',
                    cursor: onClick ? 'pointer' : 'default',
                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                    animation: `${fadeInUp} 0.6s ease-out ${delay}s both`,
                    '&:hover': {
                        transform: 'translateY(-4px)',
                        boxShadow: `0 8px 25px ${alpha(color, 0.15)}`,
                        borderColor: alpha(color, 0.4),
                        '& .stat-icon': {
                            transform: 'scale(1.1) rotate(5deg)',
                        },
                        '& .stat-value': {
                            background: `linear-gradient(135deg, ${color} 0%, ${alpha(color, 0.8)} 100%)`,
                            WebkitBackgroundClip: 'text',
                            WebkitTextFillColor: 'transparent',
                        }
                    },
                    '&::before': {
                        content: '""',
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        height: 4,
                        background: `linear-gradient(90deg, ${color} 0%, ${alpha(color, 0.7)} 100%)`,
                        opacity: 0.8
                    }
                }}
            >
                <CardContent sx={{ p: 3 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                        <Box className="stat-icon" sx={{
                            p: 1.5,
                            borderRadius: 2,
                            background: alpha(color, 0.1),
                            color: color,
                            display: 'flex',
                            transition: 'transform 0.3s ease',
                            boxShadow: `0 4px 12px ${alpha(color, 0.2)}`,
                        }}>
                            {icon}
                        </Box>

                        {trend && (
                            <Box sx={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 0.5,
                                px: 1.5,
                                py: 0.5,
                                borderRadius: 2,
                                bgcolor: trend > 0 ? alpha('#4caf50', 0.1) : alpha('#f44336', 0.1),
                                border: `1px solid ${trend > 0 ? alpha('#4caf50', 0.3) : alpha('#f44336', 0.3)}`
                            }}>
                                {trend > 0 ? (
                                    <ArrowUpward sx={{ fontSize: 14, color: '#4caf50' }} />
                                ) : (
                                    <ArrowDownward sx={{ fontSize: 14, color: '#f44336' }} />
                                )}
                                <Typography variant="caption" sx={{
                                    fontWeight: 'bold',
                                    color: trend > 0 ? '#4caf50' : '#f44336'
                                }}>
                                    {Math.abs(trend)}%
                                </Typography>
                            </Box>
                        )}
                    </Box>

                    <Typography variant="caption" sx={{
                        color: 'text.secondary',
                        textTransform: 'uppercase',
                        letterSpacing: 1,
                        fontWeight: 600,
                        display: 'block',
                        mb: 1,
                        opacity: 0.8
                    }}>
                        {title}
                    </Typography>

                    <Typography className="stat-value" variant="h3" sx={{
                        fontWeight: 900,
                        mb: 1,
                        color: '#1a237e',
                        transition: 'all 0.3s ease',
                        fontSize: { xs: '2rem', md: '2.5rem' }
                    }}>
                        {value}
                    </Typography>

                    {subtitle && (
                        <Typography variant="body2" sx={{
                            color: 'text.secondary',
                            opacity: 0.7,
                            display: 'flex',
                            alignItems: 'center',
                            gap: 1,
                            fontSize: '0.875rem'
                        }}>
                            <TrendingFlat sx={{ fontSize: 16 }} />
                            {subtitle}
                        </Typography>
                    )}
                </CardContent>
            </Card>
        </Grow>
    );
};

// Mini Metric Component
const MiniMetric = ({ label, value, icon, color }) => (
    <Fade in={true} timeout={800}>
        <Paper sx={{
            p: 2,
            borderRadius: 2,
            bgcolor: alpha(color, 0.05),
            border: `1px solid ${alpha(color, 0.1)}`,
            transition: 'all 0.3s ease',
            '&:hover': {
                bgcolor: alpha(color, 0.1),
                transform: 'translateY(-2px)',
                boxShadow: `0 4px 12px ${alpha(color, 0.1)}`
            }
        }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Box sx={{
                    p: 1,
                    borderRadius: 2,
                    bgcolor: alpha(color, 0.1),
                    color: color,
                    display: 'flex'
                }}>
                    {icon}
                </Box>
                <Box>
                    <Typography variant="caption" sx={{
                        color: 'text.secondary',
                        display: 'block',
                        fontWeight: 500
                    }}>
                        {label}
                    </Typography>
                    <Typography variant="h6" sx={{
                        fontWeight: 700,
                        color: color
                    }}>
                        {value}
                    </Typography>
                </Box>
            </Box>
        </Paper>
    </Fade>
);

// Main Dashboard Component
const AdminDashboard = () => {
    const { token, user } = useContext(UserContext);
    const [stats, setStats] = useState({
        products: null,
        orders: null
    });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [refreshing, setRefreshing] = useState(false);
    const theme = useTheme();

    const fetchAllStats = async () => {
        setRefreshing(true);
        setError('');
        try {
            const config = { headers: { Authorization: `Bearer ${token}` } };

            const [productRes, orderRes] = await Promise.all([
                axios.get(`${API_PRODUCT_URL}/api/admin/stats`, config),
                axios.get(`${API_ORDER_URL}/api/admin/stats`, config)
            ]);

            // Simuler des données enrichies pour le design
            const enhancedData = {
                products: {
                    ...productRes.data,
                    total_products: productRes.data?.total_products || 2,
                    total_categories: productRes.data?.total_categories || 5,
                    recent_activity: [
                        { name: 'Lun', value: 45 },
                        { name: 'Mar', value: 52 },
                        { name: 'Mer', value: 48 },
                        { name: 'Jeu', value: 67 },
                        { name: 'Ven', value: 59 },
                        { name: 'Sam', value: 72 },
                        { name: 'Dim', value: 65 }
                    ]
                },
                orders: {
                    ...orderRes.data,
                    total_sales: orderRes.data?.total_sales || 125000,
                    total_orders: orderRes.data?.total_orders || 24,
                    recent_orders: [
                        { name: 'Lun', value: 12 },
                        { name: 'Mar', value: 15 },
                        { name: 'Mer', value: 18 },
                        { name: 'Jeu', value: 22 },
                        { name: 'Ven', value: 25 },
                        { name: 'Sam', value: 28 },
                        { name: 'Dim', value: 20 }
                    ],
                    categories: [
                        { name: 'Électronique', value: 42, color: '#2196f3' },
                        { name: 'Mode', value: 28, color: '#ff9800' },
                        { name: 'Maison', value: 18, color: '#4caf50' },
                        { name: 'Autre', value: 12, color: '#9c27b0' }
                    ]
                }
            };

            setStats(enhancedData);
        } catch (err) {

            setError('Impossible de charger les données. Vérifiez votre connexion.');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        if (token) {
            fetchAllStats();
        }
    }, [token]);

    const handleRefresh = () => {
        fetchAllStats();
    };

    if (loading) {
        return (
            <Box sx={{
                height: '60vh',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                flexDirection: 'column',
                gap: 3
            }}>
                <Box sx={{
                    width: 60,
                    height: 60,
                    borderRadius: '50%',
                    border: '3px solid rgba(26, 35, 126, 0.1)',
                    borderTop: '3px solid #1a237e',
                    animation: `${pulseAnimation} 1.5s ease-in-out infinite`
                }} />
                <Typography variant="h6" sx={{ color: 'text.secondary', fontWeight: 600 }}>
                    Chargement des données...
                </Typography>
            </Box>
        );
    }

    return (
        <Box sx={{
            p: { xs: 1.25, sm: 2.5, md: 4 },
            maxWidth: 1600,
            mx: 'auto',
            animation: `${fadeInUp} 0.8s ease-out`
        }}>
            {/* Header Section */}
            <Slide direction="down" in={true} timeout={500}>
                <Box sx={{
                    mb: { xs: 3, md: 5 },
                    p: { xs: 2, sm: 3, md: 4 },
                    borderRadius: 3,
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    position: 'relative',
                    overflow: 'hidden',
                    color: 'white',
                    boxShadow: '0 10px 40px rgba(102, 126, 234, 0.3)'
                }}>
                    {/* Background Effect */}
                    <Box sx={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        background: 'radial-gradient(circle at 20% 50%, rgba(255,255,255,0.1) 0%, transparent 50%)',
                    }} />

                    <Box sx={{ position: 'relative', zIndex: 1 }}>
                        <Box sx={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: { xs: 'flex-start', md: 'center' },
                            flexDirection: { xs: 'column', md: 'row' },
                            gap: 3
                        }}>
                            <Box>
                                <Typography variant="h4" sx={{
                                    fontWeight: 900,
                                    mb: 1,
                                    fontSize: { xs: '1.75rem', md: '2.125rem' }
                                }}>
                                    Console de Gestion
                                </Typography>
                                <Typography variant="body1" sx={{
                                    opacity: 0.9,
                                    maxWidth: 600
                                }}>
                                    Bienvenue, <strong>{user?.prenoms || 'Administrateur'}</strong> • Gestion complète de votre boutique en ligne
                                </Typography>
                            </Box>

                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
                                <Typography variant="body2" sx={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 1,
                                    opacity: 0.9
                                }}>
                                    <AccessTime sx={{ fontSize: 16 }} />
                                    Dernière mise à jour: {new Date().toLocaleTimeString('fr-FR')}
                                </Typography>
                                <MuiTooltip title="Actualiser les données">
                                    <IconButton
                                        onClick={handleRefresh}
                                        disabled={refreshing}
                                        sx={{
                                            bgcolor: 'rgba(255,255,255,0.2)',
                                            color: 'white',
                                            '&:hover': {
                                                bgcolor: 'rgba(255,255,255,0.3)',
                                                transform: 'rotate(180deg)'
                                            },
                                            transition: 'all 0.3s ease',
                                            '&.Mui-disabled': {
                                                animation: `${shimmerAnimation} 2s infinite linear`,
                                                background: 'linear-gradient(90deg, rgba(255,255,255,0.1) 25%, rgba(255,255,255,0.2) 50%, rgba(255,255,255,0.1) 75%)',
                                                backgroundSize: '200px 100%'
                                            }
                                        }}
                                    >
                                        {refreshing ? (
                                            <CircularProgress size={24} color="inherit" />
                                        ) : (
                                            <Refresh />
                                        )}
                                    </IconButton>
                                </MuiTooltip>
                            </Box>
                        </Box>
                    </Box>
                </Box>
            </Slide>

            {/* Error Alert */}
            {error && (
                <Zoom in={true}>
                    <Alert
                        severity="error"
                        variant="filled"
                        sx={{
                            mb: 4,
                            borderRadius: 2,
                            animation: `${pulseAnimation} 2s ease-in-out infinite`
                        }}
                        action={
                            <Button color="inherit" size="small" onClick={handleRefresh}>
                                Réessayer
                            </Button>
                        }
                    >
                        {error}
                    </Alert>
                </Zoom>
            )}

            {/* Stats Grid */}
            <Grid container spacing={3} sx={{ mb: 6 }}>
                {[
                    {
                        title: "PRODUITS ACTIFS",
                        value: stats.products?.total_products || 0,
                        icon: <Inventory />,
                        color: "#4caf50",
                        trend: 12,
                        subtitle: "+15 nouveaux cette semaine",
                        delay: 0.1
                    },
                    {
                        title: "CATÉGORIES",
                        value: stats.products?.total_categories || 0,
                        icon: <Category />,
                        color: "#ff9800",
                        trend: 5,
                        subtitle: "Toutes catégories confondues",
                        delay: 0.2
                    },
                    {
                        title: "CHIFFRE D'AFFAIRES",
                        value: formatPrice(stats.orders?.total_sales || 0),
                        icon: <MonetizationOn />,
                        color: "#2196f3",
                        trend: 8.5,
                        subtitle: "Ce mois",
                        delay: 0.3
                    },
                    {
                        title: "COMMANDES",
                        value: stats.orders?.total_orders || 0,
                        icon: <ShoppingCart />,
                        color: "#9c27b0",
                        trend: 5,
                        subtitle: "En attente: 3",
                        delay: 0.4
                    }
                ].map((stat, index) => (
                    <Grid item xs={12} sm={6} lg={3} key={index}>
                        <StatCard {...stat} />
                    </Grid>
                ))}
            </Grid>

            {/* Charts Section */}
            <Grid container spacing={4} sx={{ mb: 6 }}>
                {/* Sales Chart */}
                <Grid item xs={12} lg={8}>
                    <Slide direction="right" in={true} timeout={800}>
                        <Paper elevation={0} sx={{
                            p: { xs: 2, sm: 3, md: 4 },
                            borderRadius: 3,
                            background: 'white',
                            boxShadow: '0 4px 20px rgba(0,0,0,0.05)',
                            border: '1px solid rgba(0,0,0,0.05)',
                            height: '100%',
                            position: 'relative',
                            overflow: 'hidden',
                            '&::before': {
                                content: '""',
                                position: 'absolute',
                                top: 0,
                                left: 0,
                                right: 0,
                                height: 4,
                                background: 'linear-gradient(90deg, #2196f3 0%, #21cbf3 100%)',
                            }
                        }}>
                            <Box sx={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                mb: 4,
                                flexWrap: 'wrap',
                                gap: 2
                            }}>
                                <Box>
                                    <Typography variant="h6" sx={{
                                        fontWeight: 700,
                                        color: '#1a237e',
                                        mb: 0.5
                                    }}>
                                        Performance des Ventes
                                    </Typography>
                                    <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                                        Suivi hebdomadaire du chiffre d'affaires
                                    </Typography>
                                </Box>
                                <Chip
                                    icon={<Timeline sx={{ fontSize: 16 }} />}
                                    label="7 DERNIERS JOURS"
                                    sx={{
                                        bgcolor: alpha('#2196f3', 0.1),
                                        color: '#2196f3',
                                        fontWeight: 'bold',
                                        border: `1px solid ${alpha('#2196f3', 0.3)}`
                                    }}
                                />
                            </Box>

                            <Box sx={{ height: 300, width: '100%' }}>
                                <ResponsiveContainer width="100%" height="100%">
                                    <AreaChart data={stats.orders?.recent_orders || []}>
                                        <defs>
                                            <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="#2196f3" stopOpacity={0.3} />
                                                <stop offset="95%" stopColor="#2196f3" stopOpacity={0} />
                                            </linearGradient>
                                        </defs>
                                        <CartesianGrid
                                            strokeDasharray="3 3"
                                            vertical={false}
                                            stroke={alpha('#000', 0.05)}
                                        />
                                        <XAxis
                                            dataKey="name"
                                            axisLine={false}
                                            tickLine={false}
                                            tick={{ fill: '#6b7280', fontSize: 12 }}
                                            dy={10}
                                        />
                                        <YAxis
                                            axisLine={false}
                                            tickLine={false}
                                            tick={{ fill: '#6b7280', fontSize: 12 }}
                                            tickFormatter={(value) => `${value}`}
                                        />
                                        <RechartsTooltip
                                            contentStyle={{
                                                borderRadius: 8,
                                                border: 'none',
                                                background: 'rgba(255,255,255,0.95)',
                                                backdropFilter: 'blur(10px)',
                                                boxShadow: '0 8px 32px rgba(0,0,0,0.1)',
                                                padding: '12px 16px'
                                            }}
                                            formatter={(value) => [`${value} commandes`, 'CA']}
                                            labelStyle={{ fontWeight: 'bold', color: '#1a237e' }}
                                        />
                                        <Area
                                            type="monotone"
                                            dataKey="value"
                                            stroke="#2196f3"
                                            strokeWidth={3}
                                            strokeLinecap="round"
                                            fill="url(#colorSales)"
                                            animationDuration={2000}
                                            animationEasing="ease-out"
                                        />
                                    </AreaChart>
                                </ResponsiveContainer>
                            </Box>
                        </Paper>
                    </Slide>
                </Grid>

                {/* Quick Stats */}
                <Grid item xs={12} lg={4}>
                    <Slide direction="left" in={true} timeout={1000}>
                        <Paper elevation={0} sx={{
                            p: { xs: 2, sm: 3, md: 4 },
                            borderRadius: 3,
                            background: 'linear-gradient(135deg, #1a237e 0%, #283593 100%)',
                            color: 'white',
                            height: '100%',
                            display: 'flex',
                            flexDirection: 'column',
                            position: 'relative',
                            overflow: 'hidden',
                            boxShadow: '0 10px 40px rgba(26, 35, 126, 0.3)',
                            '&::before': {
                                content: '""',
                                position: 'absolute',
                                top: 0,
                                right: 0,
                                width: 150,
                                height: 150,
                                background: 'radial-gradient(circle, rgba(255,255,255,0.1) 1%, transparent 70%)',
                                borderRadius: '50%'
                            }
                        }}>
                            <Typography variant="h6" sx={{
                                fontWeight: 700,
                                mb: 3,
                                position: 'relative',
                                zIndex: 1
                            }}>
                                Aperçu Rapide
                            </Typography>
                            <Divider sx={{
                                bgcolor: 'rgba(255,255,255,0.1)',
                                mb: 4,
                                position: 'relative',
                                zIndex: 1
                            }} />

                            <Box sx={{
                                flexGrow: 1,
                                position: 'relative',
                                zIndex: 1
                            }}>
                                <Grid container spacing={2} sx={{ mb: 3 }}>
                                    <Grid item xs={6}>
                                        <MiniMetric
                                            label="Clients Actifs"
                                            value="1,234"
                                            icon={<People />}
                                            color="#ffd700"
                                        />
                                    </Grid>
                                    <Grid item xs={6}>
                                        <MiniMetric
                                            label="Note Moyenne"
                                            value="4.8"
                                            icon={<Star />}
                                            color="#4caf50"
                                        />
                                    </Grid>
                                </Grid>

                                <Typography variant="subtitle2" sx={{
                                    mb: 2,
                                    opacity: 0.9,
                                    fontWeight: 600
                                }}>
                                    Distribution des Ventes
                                </Typography>

                                <Box sx={{ height: 200 }}>
                                    <ResponsiveContainer width="100%" height="100%">
                                        <PieChart>
                                            <Pie
                                                data={stats.orders?.categories || []}
                                                cx="50%"
                                                cy="50%"
                                                innerRadius={40}
                                                outerRadius={70}
                                                paddingAngle={2}
                                                dataKey="value"
                                                animationDuration={1500}
                                            >
                                                {stats.orders?.categories?.map((entry, index) => (
                                                    <Cell
                                                        key={`cell-${index}`}
                                                        fill={entry.color}
                                                        stroke="white"
                                                        strokeWidth={2}
                                                    />
                                                ))}
                                            </Pie>
                                            <RechartsTooltip
                                                contentStyle={{
                                                    borderRadius: 8,
                                                    background: 'rgba(255,255,255,0.95)',
                                                    color: '#1a237e',
                                                    border: 'none',
                                                    boxShadow: '0 4px 20px rgba(0,0,0,0.1)'
                                                }}
                                                formatter={(value) => [`${value}%`, 'Part']}
                                            />
                                        </PieChart>
                                    </ResponsiveContainer>
                                </Box>
                            </Box>
                        </Paper>
                    </Slide>
                </Grid>
            </Grid>

            {/* Recent Activity */}
            <Fade in={true} timeout={1200}>
                <Paper elevation={0} sx={{
                    p: { xs: 2, sm: 3, md: 4 },
                    borderRadius: 3,
                    background: 'white',
                    boxShadow: '0 4px 20px rgba(0,0,0,0.05)',
                    border: '1px solid rgba(0,0,0,0.05)'
                }}>
                    <Box sx={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        mb: 3,
                        flexWrap: 'wrap',
                        gap: 2
                    }}>
                        <Typography variant="h6" sx={{ fontWeight: 700, color: '#1a237e' }}>
                            Activité Récente
                        </Typography>
                        <Button
                            variant="outlined"
                            startIcon={<Visibility />}
                            size="small"
                            sx={{
                                borderColor: alpha('#1a237e', 0.3),
                                color: '#1a237e',
                                fontWeight: 600,
                                '&:hover': {
                                    borderColor: '#1a237e',
                                    bgcolor: alpha('#1a237e', 0.04)
                                }
                            }}
                        >
                            Voir tout
                        </Button>
                    </Box>

                    <Grid container spacing={2}>
                        {[
                            { label: 'Nouvelle commande', value: '#CMD-1254', time: 'Il y a 5 min', color: '#4caf50' },
                            { label: 'Produit ajouté', value: 'iPhone 15 Pro', time: 'Il y a 1h', color: '#2196f3' },
                            { label: 'Avis modéré', value: '4 étoiles', time: 'Il y a 2h', color: '#ff9800' },
                            { label: 'Stock mis à jour', value: 'AirPods Pro', time: 'Il y a 3h', color: '#9c27b0' },
                        ].map((activity, index) => (
                            <Grid item xs={12} sm={6} md={3} key={index}>
                                <Paper sx={{
                                    p: 2,
                                    borderRadius: 2,
                                    border: `1px solid ${alpha(activity.color, 0.2)}`,
                                    bgcolor: alpha(activity.color, 0.05),
                                    transition: 'all 0.3s ease',
                                    '&:hover': {
                                        transform: 'translateY(-2px)',
                                        boxShadow: `0 6px 16px ${alpha(activity.color, 0.1)}`
                                    }
                                }}>
                                    <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2 }}>
                                        <Box sx={{
                                            width: 8,
                                            height: 8,
                                            borderRadius: '50%',
                                            bgcolor: activity.color,
                                            mt: 0.5,
                                            animation: `${pulseAnimation} 2s ease-in-out infinite`
                                        }} />
                                        <Box>
                                            <Typography variant="caption" sx={{
                                                color: 'text.secondary',
                                                display: 'block',
                                                mb: 0.5
                                            }}>
                                                {activity.label}
                                            </Typography>
                                            <Typography variant="body2" sx={{ fontWeight: 600, mb: 0.5 }}>
                                                {activity.value}
                                            </Typography>
                                            <Typography variant="caption" sx={{ color: 'text.secondary', opacity: 0.7 }}>
                                                {activity.time}
                                            </Typography>
                                        </Box>
                                    </Box>
                                </Paper>
                            </Grid>
                        ))}
                    </Grid>
                </Paper>
            </Fade>

            {/* Footer Note */}
            <Fade in={true} timeout={1500}>
                <Box sx={{
                    mt: 4,
                    textAlign: 'center',
                    p: { xs: 1.5, sm: 2 },
                    borderRadius: 2,
                    bgcolor: alpha('#1a237e', 0.05),
                    border: `1px solid ${alpha('#1a237e', 0.1)}`
                }}>
                    <Typography variant="caption" sx={{
                        color: 'text.secondary',
                        opacity: 0.7,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 1
                    }}>
                        <Equalizer sx={{ fontSize: 14 }} />
                        Tableau de bord mis à jour en temps réel • K-Store Admin Pro
                    </Typography>
                </Box>
            </Fade>
        </Box>
    );
};

export default AdminDashboard;
