import React, { useEffect, useState, useContext } from "react";
import axios from "axios";
import { UserContext } from "../Context/UserContext";
import {
    Box,
    Typography,
    Paper,
    Alert,
    Rating,
    Avatar,
    Stack,
    CircularProgress,
    IconButton,
    Tooltip,
    Divider,
    Button,
    Grid,
    Card,
    CardContent,
    Chip,
    Snackbar,
    alpha,
    LinearProgress,
    Badge,
    MenuItem,
    Select,
    FormControl,
    InputLabel,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField
} from "@mui/material";
import {
    Delete as DeleteIcon,
    Refresh as RefreshIcon,
    Gavel as GavelIcon,
    ThumbUp as ThumbUpIcon,
    ThumbDown as ThumbDownIcon,
    Warning as WarningIcon,
    CheckCircle as CheckCircleIcon,
    Error as ErrorIcon,
    Star as StarIcon,
    StarBorder as StarBorderIcon,
    Message as MessageIcon,
    Person as PersonIcon,
    ShoppingBag as ShoppingBagIcon,
    CalendarToday as CalendarTodayIcon,
    TrendingDown as TrendingDownIcon,
    TrendingUp as TrendingUpIcon,
    FilterList as FilterListIcon,
    Download as DownloadIcon,
    Print as PrintIcon,
    Visibility as VisibilityIcon,
    Block as BlockIcon,
    Flag as FlagIcon,
    RateReview as RateReviewIcon
} from "@mui/icons-material";
import { keyframes } from "@emotion/react";

// ==================== ANIMATIONS ====================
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

const shakeAnimation = keyframes`
  0%, 100% { transform: translateX(0); }
  10%, 30%, 50%, 70%, 90% { transform: translateX(-2px); }
  20%, 40%, 60%, 80% { transform: translateX(2px); }
`;

// ==================== STYLED COMPONENTS ====================
const GlassCard = ({ children, sx, ...props }) => (
    <Paper
        {...props}
        sx={{
            background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.95) 0%, rgba(248, 249, 255, 0.95) 100%)',
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(0,0,0,0.05)',
            borderRadius: 3,
            overflow: 'hidden',
            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
            boxShadow: '0 10px 30px rgba(0,0,0,0.05)',
            '&:hover': {
                transform: 'translateY(-5px)',
                boxShadow: '0 20px 40px rgba(0,0,0,0.1)',
            },
            ...sx
        }}
    >
        {children}
    </Paper>
);

const StatsCard = ({ title, value, icon, color, trend, delay = 0 }) => (
    <Box sx={{ height: '100%', opacity: 0, animation: `${fadeInUp} 0.6s ease-out ${delay}ms forwards` }}>
        <Card sx={{
            background: `linear-gradient(135deg, ${color}40 0%, ${color}20 100%)`,
            borderRadius: 3,
            p: 3,
            height: '100%',
            position: 'relative',
            overflow: 'hidden',
            border: `1px solid ${alpha(color, 0.2)}`,
            animation: `${floatAnimation} 3s ease-in-out infinite`,
            animationDelay: `${delay}ms`,
            transition: 'all 0.3s ease',
            '&:hover': {
                transform: 'translateY(-5px)',
                boxShadow: `0 15px 35px ${alpha(color, 0.2)}`,
                animation: 'none'
            }
        }}>
            <Box sx={{
                position: 'absolute',
                top: 0,
                right: 0,
                width: 80,
                height: 80,
                background: `radial-gradient(circle at top right, ${alpha(color, 0.1)} 0%, transparent 70%)`,
            }} />

            <Box sx={{ position: 'relative', zIndex: 1 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                    <Box>
                        <Typography variant="body2" sx={{
                            color: alpha(color, 0.9),
                            fontWeight: 600,
                            mb: 1,
                            textTransform: 'uppercase',
                            letterSpacing: '0.5px'
                        }}>
                            {title}
                        </Typography>
                        <Typography variant="h3" sx={{
                            fontWeight: 900,
                            color: color,
                            lineHeight: 1
                        }}>
                            {value}
                        </Typography>
                    </Box>
                    <Box sx={{
                        p: 1.5,
                        borderRadius: 2,
                        background: alpha(color, 0.1),
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                    }}>
                        {icon}
                    </Box>
                </Box>

                {trend && (
                    <Box sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 0.5,
                        mt: 2
                    }}>
                        {trend.value > 0 ? (
                            <TrendingUpIcon sx={{ fontSize: 14, color: '#4caf50' }} />
                        ) : (
                            <TrendingDownIcon sx={{ fontSize: 14, color: '#f44336' }} />
                        )}
                        <Typography variant="caption" sx={{
                            color: trend.value > 0 ? '#4caf50' : '#f44336',
                            fontWeight: 600
                        }}>
                            {trend.value > 0 ? '+' : ''}{trend.value}% {trend.label}
                        </Typography>
                    </Box>
                )}
            </Box>
        </Card>
    </Box>
);

// ==================== MAIN COMPONENT ====================
const AdminReviewsPage = () => {
    const { user, isAdmin } = useContext(UserContext);
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [stats, setStats] = useState({
        totalReviews: 0,
        criticalReviews: 0,
        avgRating: 0,
        pendingModeration: 0,
        deletedThisWeek: 0,
        satisfactionRate: 0
    });
    const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
    const [reviewToDelete, setReviewToDelete] = useState(null);
    const [deleting, setDeleting] = useState(false);
    const [filterRating, setFilterRating] = useState("all");
    const [sortBy, setSortBy] = useState("newest");

    const API_REVIEW_URL = import.meta.env.VITE_API_REVIEW_URL || 'http://localhost:8011';

    const fetchModerationQueue = async () => {
        setLoading(true);
        setError("");
        try {
            const res = await axios.get(`${API_REVIEW_URL}/api/admin/reviews/moderation?rating_max=2`, {
                headers: { Authorization: `Bearer ${user?.token || user?.token_access}` }
            });

            const moderationQueue = res.data.moderation_queue || [];
            setReviews(moderationQueue);

            // Calculer les statistiques
            calculateStats(moderationQueue);

        } catch (err) {

            setError("Impossible de charger la file de modération. Vérifiez la connexion au microservice api_reviews.");
        } finally {
            setLoading(false);
        }
    };

    const calculateStats = (reviewsData) => {
        const totalReviews = reviewsData.length;
        const criticalReviews = reviewsData.filter(r => r.rating <= 2).length;
        const avgRating = totalReviews > 0
            ? (reviewsData.reduce((sum, r) => sum + r.rating, 0) / totalReviews).toFixed(1)
            : 0;

        setStats({
            totalReviews,
            criticalReviews,
            avgRating,
            pendingModeration: totalReviews,
            deletedThisWeek: Math.floor(totalReviews * 0.2), // Simulé
            satisfactionRate: totalReviews > 0 ? Math.round((totalReviews - criticalReviews) / totalReviews * 100) : 0
        });
    };

    useEffect(() => {
        if (isAdmin) {
            fetchModerationQueue();
        }
    }, [user, isAdmin]);

    const handleDeleteClick = (review) => {
        setReviewToDelete(review);
        setConfirmDeleteOpen(true);
    };

    const handleConfirmDelete = async () => {
        if (!reviewToDelete) return;

        setDeleting(true);
        try {
            await axios.delete(`${API_REVIEW_URL}/api/admin/review/${reviewToDelete.review_id}`, {
                headers: { Authorization: `Bearer ${user?.token || user?.token_access}` }
            });

            setReviews(prev => prev.filter(r => r.review_id !== reviewToDelete.review_id));
            setSuccess(`🗑️ Avis de "${reviewToDelete.user.username}" supprimé avec succès !`);

            // Mettre à jour les statistiques
            calculateStats(reviews.filter(r => r.review_id !== reviewToDelete.review_id));

        } catch (err) {

            setError("Erreur lors de la suppression de l'avis.");
        } finally {
            setDeleting(false);
            setConfirmDeleteOpen(false);
            setReviewToDelete(null);
        }
    };

    const handleCancelDelete = () => {
        setConfirmDeleteOpen(false);
        setReviewToDelete(null);
    };

    const handleApproveReview = async (reviewId) => {
        // À implémenter si le backend le permet
        setSuccess("✅ Fonctionnalité d'approbation à implémenter");
    };

    const handleExportCSV = () => {
        const csvContent = "data:text/csv;charset=utf-8,"
            + ["ID,Auteur,Produit,Note,Commentaire,Date,Statut"]
                .concat(reviews.map(rev =>
                    `"${rev.review_id}","${rev.user.username}","${rev.product.name}",${rev.rating},"${rev.comment}","${new Date(rev.created_at).toLocaleString()}","${rev.rating <= 2 ? 'Critique' : 'Modéré'}"`
                ).join("\n"));

        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", `avis_moderation_${new Date().toISOString().split('T')[0]}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        setSuccess("📄 Export CSV généré avec succès !");
    };

    const handlePrintReport = () => {
        window.print();
        setSuccess("🖨️ Rapport de modération en cours d'impression...");
    };

    const getRatingColor = (rating) => {
        if (rating <= 1) return "#f44336";
        if (rating <= 2) return "#ff9800";
        if (rating <= 3) return "#ffc107";
        if (rating <= 4) return "#8bc34a";
        return "#4caf50";
    };

    const getRatingLabel = (rating) => {
        if (rating <= 1) return "Très mauvais";
        if (rating <= 2) return "Mauvais";
        if (rating <= 3) return "Moyen";
        if (rating <= 4) return "Bon";
        return "Excellent";
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('fr-FR', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const getInitials = (username) => {
        if (!username) return "?";
        return username.charAt(0).toUpperCase();
    };

    // Filtrer et trier les avis
    const filteredReviews = reviews
        .filter(rev => {
            if (filterRating === "all") return true;
            if (filterRating === "critical") return rev.rating <= 2;
            return rev.rating === parseInt(filterRating);
        })
        .sort((a, b) => {
            if (sortBy === "newest") return new Date(b.created_at) - new Date(a.created_at);
            if (sortBy === "oldest") return new Date(a.created_at) - new Date(b.created_at);
            if (sortBy === "lowest") return a.rating - b.rating;
            if (sortBy === "highest") return b.rating - a.rating;
            return 0;
        });

    if (!isAdmin) {
        return (
            <Box sx={{ maxWidth: 600, mx: "auto", mt: 8, p: 3 }}>
                <GlassCard sx={{
                    p: 4,
                    textAlign: 'center',
                    border: '2px solid rgba(244, 67, 54, 0.2)'
                }}>
                    <ErrorIcon sx={{ fontSize: 60, color: '#f44336', mb: 2, opacity: 0.8 }} />
                    <Typography variant="h4" sx={{ mb: 2, color: '#f44336', fontWeight: 'bold' }}>
                        ⚠️ Accès Restreint
                    </Typography>
                    <Typography variant="body1" sx={{ mb: 3, color: 'text.secondary' }}>
                        Cette section est réservée aux administrateurs.
                    </Typography>
                </GlassCard>
            </Box>
        );
    }

    return (
        <Box sx={{
            p: { xs: 1.25, sm: 2.5, md: 4 },
            maxWidth: 1400,
            mx: 'auto',
            minHeight: '100vh',
            background: 'linear-gradient(135deg, #f8f9ff 0%, #f0f2fc 100%)'
        }}>
            {/* Header Section */}
            <GlassCard sx={{
                p: { xs: 2, sm: 3, md: 4 },
                mb: { xs: 3, md: 5 },
                background: 'linear-gradient(135deg, #264A67 0%, #3A6D8C 100%)',
                color: 'white',
                position: 'relative',
                overflow: 'hidden'
            }}>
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
                        gap: 3,
                        mb: 3
                    }}>
                        <Box>
                            <Typography variant="h3" sx={{
                                fontWeight: 900,
                                mb: 1,
                                fontSize: { xs: '2rem', md: '2.5rem' },
                                display: 'flex',
                                alignItems: 'center',
                                gap: 2
                            }}>
                                <GavelIcon sx={{ fontSize: 40 }} />
                                ⚖️ Modération des Avis
                            </Typography>
                            <Typography variant="body1" sx={{
                                opacity: 0.9,
                                maxWidth: 600
                            }}>
                                Gestion des retours clients • Contrôle qualité • Amélioration continue
                            </Typography>
                        </Box>

                        <Stack direction="row" spacing={1.25} flexWrap="wrap">
                            <Tooltip title="Actualiser les données">
                                <IconButton
                                    onClick={fetchModerationQueue}
                                    sx={{
                                        bgcolor: 'rgba(255,255,255,0.2)',
                                        color: 'white',
                                        '&:hover': {
                                            bgcolor: 'rgba(255,255,255,0.3)',
                                            transform: 'rotate(180deg)'
                                        },
                                        transition: 'all 0.3s ease'
                                    }}
                                >
                                    <RefreshIcon />
                                </IconButton>
                            </Tooltip>
                            <Tooltip title="Exporter en CSV">
                                <IconButton
                                    onClick={handleExportCSV}
                                    sx={{
                                        bgcolor: 'rgba(255,255,255,0.2)',
                                        color: 'white',
                                        '&:hover': {
                                            bgcolor: 'rgba(255,255,255,0.3)',
                                            transform: 'translateY(-2px)'
                                        }
                                    }}
                                >
                                    <DownloadIcon />
                                </IconButton>
                            </Tooltip>
                            <Tooltip title="Imprimer le rapport">
                                <IconButton
                                    onClick={handlePrintReport}
                                    sx={{
                                        bgcolor: 'rgba(255,255,255,0.2)',
                                        color: 'white',
                                        '&:hover': {
                                            bgcolor: 'rgba(255,255,255,0.3)',
                                            transform: 'translateY(-2px)'
                                        }
                                    }}
                                >
                                    <PrintIcon />
                                </IconButton>
                            </Tooltip>
                        </Stack>
                    </Box>
                </Box>
            </GlassCard>

            {/* Stats Cards */}
            <Grid container spacing={3} sx={{ mb: 5 }}>
                {[
                    {
                        title: "Avis en Attente",
                        value: stats.pendingModeration,
                        icon: <WarningIcon sx={{ fontSize: 28, color: "#ff9800" }} />,
                        color: "#ff9800",
                        trend: { value: -15, label: "vs semaine dernière" }
                    },
                    {
                        title: "Avis Critiques",
                        value: stats.criticalReviews,
                        icon: <ThumbDownIcon sx={{ fontSize: 28, color: "#f44336" }} />,
                        color: "#f44336",
                        trend: { value: 8, label: "augmentation" }
                    },
                    {
                        title: "Note Moyenne",
                        value: `${stats.avgRating}/5`,
                        icon: <StarIcon sx={{ fontSize: 28, color: "#ffc107" }} />,
                        color: "#ffc107",
                        trend: { value: 2, label: "amélioration" }
                    },
                    {
                        title: "Taux de Satisfaction",
                        value: `${stats.satisfactionRate}%`,
                        icon: <ThumbUpIcon sx={{ fontSize: 28, color: "#4caf50" }} />,
                        color: "#4caf50",
                        trend: { value: 5, label: "progression" }
                    },
                    {
                        title: "Supprimés (7j)",
                        value: stats.deletedThisWeek,
                        icon: <DeleteIcon sx={{ fontSize: 28, color: "#9c27b0" }} />,
                        color: "#9c27b0",
                        trend: { value: -3, label: "diminution" }
                    },
                    {
                        title: "Total Analysés",
                        value: stats.totalReviews,
                        icon: <RateReviewIcon sx={{ fontSize: 28, color: "#2196f3" }} />,
                        color: "#2196f3",
                        trend: { value: 12, label: "ce mois" }
                    }
                ].map((stat, index) => (
                    <Grid item xs={12} sm={6} md={4} lg={2} key={index}>
                        <StatsCard {...stat} delay={index * 100} />
                    </Grid>
                ))}
            </Grid>

            {/* Controls Bar */}
            <GlassCard sx={{
                p: { xs: 2, sm: 3 },
                mb: 4,
                opacity: 0,
                animation: `${fadeInUp} 0.6s ease-out forwards`
            }}>
                <Grid container spacing={2} alignItems="center">
                    <Grid item xs={12} md={8}>
                        <Stack direction="row" spacing={2} alignItems="center" flexWrap="wrap" useFlexGap>
                            <FormControl size="small" sx={{ minWidth: { xs: '100%', sm: 180 } }}>
                                <InputLabel>Filtrer par note</InputLabel>
                                <Select
                                    value={filterRating}
                                    label="Filtrer par note"
                                    onChange={e => setFilterRating(e.target.value)}
                                    startAdornment={
                                        <FilterListIcon sx={{ fontSize: 18, mr: 1, color: alpha('#264A67', 0.7) }} />
                                    }
                                >
                                    <MenuItem value="all">Toutes les notes</MenuItem>
                                    <MenuItem value="critical">Critiques (≤ 2⭐)</MenuItem>
                                    <MenuItem value="1">1 étoile</MenuItem>
                                    <MenuItem value="2">2 étoiles</MenuItem>
                                </Select>
                            </FormControl>

                            <FormControl size="small" sx={{ minWidth: { xs: '100%', sm: 180 } }}>
                                <InputLabel>Trier par</InputLabel>
                                <Select
                                    value={sortBy}
                                    label="Trier par"
                                    onChange={e => setSortBy(e.target.value)}
                                >
                                    <MenuItem value="newest">Plus récent</MenuItem>
                                    <MenuItem value="oldest">Plus ancien</MenuItem>
                                    <MenuItem value="lowest">Note la plus basse</MenuItem>
                                    <MenuItem value="highest">Note la plus haute</MenuItem>
                                </Select>
                            </FormControl>

                            <Chip
                                label="Seulement avis critiques"
                                color="warning"
                                variant={filterRating === "critical" ? "filled" : "outlined"}
                                onClick={() => setFilterRating(filterRating === "critical" ? "all" : "critical")}
                                icon={<WarningIcon />}
                                sx={{ borderRadius: 2, fontWeight: 600 }}
                            />
                        </Stack>
                    </Grid>

                    <Grid item xs={12} md={4}>
                        <Box sx={{ display: 'flex', justifyContent: { xs: 'flex-start', md: 'flex-end' }, gap: 1 }}>
                            <Alert severity="info" sx={{
                                borderRadius: 2,
                                py: 0.5,
                                '& .MuiAlert-message': { fontSize: '0.85rem' }
                            }}>
                                {filteredReviews.length} avis filtrés
                            </Alert>
                        </Box>
                    </Grid>
                </Grid>
            </GlassCard>

            {/* Alerts */}
            <Snackbar
                open={!!success}
                autoHideDuration={4000}
                onClose={() => setSuccess("")}
                anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
            >
                <Alert
                    onClose={() => setSuccess("")}
                    severity="success"
                    icon={<CheckCircleIcon sx={{ fontSize: 24 }} />}
                    sx={{
                        borderRadius: 2,
                        boxShadow: '0 8px 30px rgba(76, 175, 80, 0.2)',
                        alignItems: 'center',
                        fontSize: '0.95rem'
                    }}
                >
                    {success}
                </Alert>
            </Snackbar>

            <Snackbar
                open={!!error}
                autoHideDuration={6000}
                onClose={() => setError("")}
                anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
            >
                <Alert
                    onClose={() => setError("")}
                    severity="error"
                    icon={<ErrorIcon sx={{ fontSize: 24 }} />}
                    sx={{
                        borderRadius: 2,
                        boxShadow: '0 8px 30px rgba(244, 67, 54, 0.2)',
                        alignItems: 'center',
                        fontSize: '0.95rem'
                    }}
                >
                    {error}
                </Alert>
            </Snackbar>

            {/* Reviews List */}
            <GlassCard sx={{
                opacity: 0,
                animation: `${fadeInUp} 0.6s ease-out 0.2s forwards`
            }}>
                <Box sx={{
                    p: { xs: 2, sm: 3 },
                    borderBottom: `1px solid ${alpha('#000', 0.05)}`,
                    display: 'flex',
                    alignItems: { xs: 'flex-start', sm: 'center' },
                    justifyContent: 'space-between',
                    flexDirection: { xs: 'column', sm: 'row' },
                    gap: 1
                }}>
                    <Typography variant="h6" sx={{
                        fontWeight: 700,
                        color: '#264A67',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1
                    }}>
                        <GavelIcon sx={{ color: '#ff9800' }} />
                        File de Modération ({filteredReviews.length} avis)
                    </Typography>
                    <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                        Seulement les avis avec ≤ 2 étoiles
                    </Typography>
                </Box>

                {loading ? (
                    <Box sx={{ p: 10, textAlign: 'center' }}>
                        <CircularProgress size={60} thickness={4} sx={{ color: '#264A67', mb: 3 }} />
                        <Typography variant="h6" sx={{ color: '#264A67', fontWeight: 600 }}>
                            Analyse des avis en cours...
                        </Typography>
                        <Typography variant="body2" sx={{ color: 'text.secondary', mt: 1 }}>
                            Récupération des données de modération
                        </Typography>
                    </Box>
                ) : filteredReviews.length === 0 ? (
                    <Box sx={{ p: 10, textAlign: 'center' }}>
                        <CheckCircleIcon sx={{ fontSize: 100, color: alpha('#4caf50', 0.4), mb: 3 }} />
                        <Typography variant="h4" sx={{ mb: 2, color: 'text.secondary', fontWeight: 700 }}>
                            🎉 Aucun avis en attente de modération !
                        </Typography>
                        <Typography variant="body2" sx={{ color: 'text.secondary', opacity: 0.7, mb: 4, maxWidth: 500, mx: 'auto' }}>
                            Tous les avis récents respectent les standards de qualité.
                            La communauté contribue positivement à l'amélioration de l'expérience client.
                        </Typography>
                        <Button
                            variant="outlined"
                            startIcon={<RefreshIcon />}
                            onClick={fetchModerationQueue}
                            sx={{
                                borderColor: '#4caf50',
                                color: '#4caf50',
                                borderRadius: 2,
                                px: 4,
                                py: 1.5,
                                fontWeight: 600,
                                '&:hover': {
                                    borderColor: '#388e3c',
                                    bgcolor: alpha('#4caf50', 0.04)
                                }
                            }}
                        >
                            Vérifier à nouveau
                        </Button>
                    </Box>
                ) : (
                    <Box sx={{ p: { xs: 2, sm: 3 } }}>
                        <Grid container spacing={3}>
                            {filteredReviews.map((rev, index) => {
                                const ratingColor = getRatingColor(rev.rating);
                                const isCritical = rev.rating <= 2;

                                return (
                                    <Grid item xs={12} key={rev.review_id}>
                                        <GlassCard sx={{
                                            border: `2px solid ${isCritical ? alpha(ratingColor, 0.3) : alpha('#4caf50', 0.1)}`,
                                            animation: `${fadeInUp} 0.6s ease-out ${index * 0.1}s both`,
                                            '&:hover': {
                                                animation: isCritical ? `${shakeAnimation} 0.5s ease-in-out` : 'none',
                                                borderColor: isCritical ? ratingColor : '#4caf50'
                                            }
                                        }}>
                                            <Box sx={{ p: 3 }}>
                                                {/* Review Header */}
                                                <Box sx={{
                                                    display: 'flex',
                                                    justifyContent: 'space-between',
                                                    alignItems: 'flex-start',
                                                    mb: 3
                                                }}>
                                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                                        <Badge
                                                            overlap="circular"
                                                            anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                                                            badgeContent={
                                                                <Box sx={{
                                                                    width: 24,
                                                                    height: 24,
                                                                    borderRadius: '50%',
                                                                    bgcolor: ratingColor,
                                                                    color: 'white',
                                                                    display: 'flex',
                                                                    alignItems: 'center',
                                                                    justifyContent: 'center',
                                                                    fontSize: '0.75rem',
                                                                    fontWeight: 'bold'
                                                                }}>
                                                                    {rev.rating}
                                                                </Box>
                                                            }
                                                        >
                                                            <Avatar sx={{
                                                                width: 60,
                                                                height: 60,
                                                                bgcolor: alpha(ratingColor, 0.2),
                                                                color: ratingColor,
                                                                fontWeight: 'bold',
                                                                fontSize: 20
                                                            }}>
                                                                {getInitials(rev.user.username)}
                                                            </Avatar>
                                                        </Badge>

                                                        <Box>
                                                            <Typography variant="h6" sx={{
                                                                fontWeight: 700,
                                                                color: '#264A67',
                                                                display: 'flex',
                                                                alignItems: 'center',
                                                                gap: 1
                                                            }}>
                                                                {rev.user.username}
                                                                <Chip
                                                                    label={getRatingLabel(rev.rating)}
                                                                    size="small"
                                                                    sx={{
                                                                        bgcolor: alpha(ratingColor, 0.1),
                                                                        color: ratingColor,
                                                                        fontWeight: 'bold',
                                                                        fontSize: '0.7rem'
                                                                    }}
                                                                />
                                                            </Typography>
                                                            <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
                                                                <CalendarTodayIcon sx={{ fontSize: 14, mr: 0.5, verticalAlign: 'middle' }} />
                                                                {formatDate(rev.created_at)}
                                                            </Typography>
                                                        </Box>
                                                    </Box>

                                                    <Stack direction="row" spacing={1}>
                                                        <Tooltip title="Voir le produit">
                                                            <IconButton
                                                                size="small"
                                                                sx={{
                                                                    bgcolor: alpha('#2196f3', 0.1),
                                                                    color: '#2196f3',
                                                                    '&:hover': { bgcolor: '#2196f3', color: 'white' }
                                                                }}
                                                            >
                                                                <ShoppingBagIcon />
                                                            </IconButton>
                                                        </Tooltip>
                                                        <Tooltip title="Supprimer cet avis">
                                                            <IconButton
                                                                size="small"
                                                                onClick={() => handleDeleteClick(rev)}
                                                                sx={{
                                                                    bgcolor: alpha('#f44336', 0.1),
                                                                    color: '#f44336',
                                                                    '&:hover': {
                                                                        bgcolor: '#f44336',
                                                                        color: 'white',
                                                                        animation: `${pulseAnimation} 0.5s ease-in-out`
                                                                    }
                                                                }}
                                                            >
                                                                <DeleteIcon />
                                                            </IconButton>
                                                        </Tooltip>
                                                    </Stack>
                                                </Box>

                                                <Divider sx={{ mb: 3 }} />

                                                {/* Review Content */}
                                                <Grid container spacing={3}>
                                                    {/* Product Info */}
                                                    <Grid item xs={12} md={4}>
                                                        <Card sx={{
                                                            p: 2,
                                                            borderRadius: 2,
                                                            bgcolor: alpha('#2196f3', 0.03),
                                                            border: `1px solid ${alpha('#2196f3', 0.1)}`
                                                        }}>
                                                            <Typography variant="subtitle2" sx={{
                                                                fontWeight: 600,
                                                                color: '#2196f3',
                                                                mb: 1,
                                                                display: 'flex',
                                                                alignItems: 'center',
                                                                gap: 1
                                                            }}>
                                                                <ShoppingBagIcon sx={{ fontSize: 16 }} />
                                                                Produit concerné
                                                            </Typography>
                                                            <Typography variant="body1" sx={{ fontWeight: 600, color: '#264A67' }}>
                                                                {rev.product.name}
                                                            </Typography>
                                                            <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mt: 1 }}>
                                                                ID: {rev.product.id}
                                                            </Typography>
                                                        </Card>

                                                        {/* Rating Display */}
                                                        <Card sx={{
                                                            p: 2,
                                                            borderRadius: 2,
                                                            bgcolor: alpha(ratingColor, 0.03),
                                                            border: `1px solid ${alpha(ratingColor, 0.1)}`,
                                                            mt: 2
                                                        }}>
                                                            <Typography variant="subtitle2" sx={{
                                                                fontWeight: 600,
                                                                color: ratingColor,
                                                                mb: 1,
                                                                display: 'flex',
                                                                alignItems: 'center',
                                                                gap: 1
                                                            }}>
                                                                <StarIcon sx={{ fontSize: 16 }} />
                                                                Évaluation
                                                            </Typography>
                                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                                                <Rating
                                                                    value={rev.rating}
                                                                    readOnly
                                                                    precision={0.5}
                                                                    icon={<StarIcon fontSize="inherit" sx={{ color: ratingColor }} />}
                                                                    emptyIcon={<StarBorderIcon fontSize="inherit" sx={{ color: alpha(ratingColor, 0.3) }} />}
                                                                    sx={{ fontSize: 28 }}
                                                                />
                                                                <Typography variant="h4" sx={{
                                                                    fontWeight: 900,
                                                                    color: ratingColor
                                                                }}>
                                                                    {rev.rating}/5
                                                                </Typography>
                                                            </Box>
                                                            <LinearProgress
                                                                variant="determinate"
                                                                value={(rev.rating / 5) * 100}
                                                                sx={{
                                                                    mt: 1,
                                                                    height: 6,
                                                                    borderRadius: 3,
                                                                    bgcolor: alpha(ratingColor, 0.2),
                                                                    '& .MuiLinearProgress-bar': {
                                                                        bgcolor: ratingColor,
                                                                        borderRadius: 3
                                                                    }
                                                                }}
                                                            />
                                                        </Card>
                                                    </Grid>

                                                    {/* Comment */}
                                                    <Grid item xs={12} md={8}>
                                                        <Card sx={{
                                                            p: 3,
                                                            borderRadius: 2,
                                                            bgcolor: isCritical ? alpha('#fff4e5', 0.5) : alpha('#f5f5f5', 0.5),
                                                            border: `1px solid ${isCritical ? alpha('#ff9800', 0.2) : alpha('#e0e0e0', 0.5)}`,
                                                            height: '100%'
                                                        }}>
                                                            <Typography variant="subtitle2" sx={{
                                                                fontWeight: 600,
                                                                color: isCritical ? '#ff9800' : '#757575',
                                                                mb: 2,
                                                                display: 'flex',
                                                                alignItems: 'center',
                                                                gap: 1
                                                            }}>
                                                                <MessageIcon sx={{ fontSize: 16 }} />
                                                                Commentaire du client
                                                                {isCritical && (
                                                                    <Chip
                                                                        label="AVIS CRITIQUE"
                                                                        size="small"
                                                                        icon={<WarningIcon />}
                                                                        sx={{
                                                                            ml: 1,
                                                                            bgcolor: alpha('#ff9800', 0.1),
                                                                            color: '#ff9800',
                                                                            fontWeight: 'bold',
                                                                            fontSize: '0.7rem'
                                                                        }}
                                                                    />
                                                                )}
                                                            </Typography>

                                                            <Typography variant="body1" sx={{
                                                                color: isCritical ? '#d84315' : '#424242',
                                                                fontStyle: isCritical ? 'italic' : 'normal',
                                                                lineHeight: 1.7,
                                                                whiteSpace: 'pre-wrap'
                                                            }}>
                                                                "{rev.comment}"
                                                            </Typography>

                                                            {isCritical && (
                                                                <Box sx={{
                                                                    mt: 3,
                                                                    p: 2,
                                                                    borderRadius: 2,
                                                                    bgcolor: alpha('#ff9800', 0.05),
                                                                    border: `1px dashed ${alpha('#ff9800', 0.3)}`
                                                                }}>
                                                                    <Typography variant="caption" sx={{
                                                                        color: '#ff9800',
                                                                        fontWeight: 600,
                                                                        display: 'flex',
                                                                        alignItems: 'center',
                                                                        gap: 1
                                                                    }}>
                                                                        <WarningIcon sx={{ fontSize: 14 }} />
                                                                        Cet avis nécessite une attention particulière.
                                                                        Considérez contacter le client pour résoudre le problème.
                                                                    </Typography>
                                                                </Box>
                                                            )}
                                                        </Card>
                                                    </Grid>
                                                </Grid>

                                                {/* Action Buttons */}
                                                <Box sx={{
                                                    mt: 3,
                                                    pt: 2,
                                                    borderTop: `1px solid ${alpha('#000', 0.1)}`,
                                                    display: 'flex',
                                                    justifyContent: 'flex-end',
                                                    flexDirection: { xs: 'column', sm: 'row' },
                                                    gap: 2
                                                }}>
                                                    <Button
                                                        variant="outlined"
                                                        startIcon={<VisibilityIcon />}
                                                        sx={{
                                                            borderColor: '#2196f3',
                                                            color: '#2196f3',
                                                            borderRadius: 2,
                                                            width: { xs: '100%', sm: 'auto' },
                                                            px: 3,
                                                            '&:hover': {
                                                                borderColor: '#1976d2',
                                                                bgcolor: alpha('#2196f3', 0.04)
                                                            }
                                                        }}
                                                    >
                                                        Détails du produit
                                                    </Button>
                                                    <Button
                                                        variant="contained"
                                                        startIcon={<BlockIcon />}
                                                        onClick={() => handleDeleteClick(rev)}
                                                        sx={{
                                                            background: 'linear-gradient(135deg, #f44336 0%, #d32f2f 100%)',
                                                            color: 'white',
                                                            borderRadius: 2,
                                                            width: { xs: '100%', sm: 'auto' },
                                                            px: 3,
                                                            fontWeight: 'bold',
                                                            '&:hover': {
                                                                background: 'linear-gradient(135deg, #d32f2f 0%, #c62828 100%)',
                                                                transform: 'translateY(-2px)',
                                                                boxShadow: '0 8px 25px rgba(244, 67, 54, 0.3)',
                                                            }
                                                        }}
                                                    >
                                                        Supprimer l'avis
                                                    </Button>
                                                </Box>
                                            </Box>
                                        </GlassCard>
                                    </Grid>
                                );
                            })}
                        </Grid>
                    </Box>
                )}
            </GlassCard>

            {/* Footer Stats */}
            <Box sx={{
                mt: 5,
                textAlign: 'center',
                opacity: 0,
                animation: `${fadeInUp} 0.6s ease-out 0.4s forwards`
            }}>
                <Typography variant="body2" sx={{
                    color: 'text.secondary',
                    opacity: 0.7,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 1,
                    flexWrap: 'wrap'
                }}>
                    <RefreshIcon sx={{ fontSize: 14 }} />
                    Système de modération intelligent •
                    {stats.satisfactionRate}% de satisfaction client •
                    Analyse en temps réel des retours
                </Typography>
            </Box>

            {/* Confirmation Dialog for Delete */}
            <Dialog
                open={confirmDeleteOpen}
                onClose={handleCancelDelete}
                PaperProps={{
                    sx: {
                        borderRadius: 3,
                        overflow: 'hidden'
                    }
                }}
            >
                <DialogTitle sx={{
                    background: 'linear-gradient(135deg, #f44336 0%, #d32f2f 100%)',
                    color: 'white',
                    fontWeight: 700,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1
                }}>
                    <WarningIcon />
                    Confirmer la suppression
                </DialogTitle>
                <DialogContent sx={{ p: { xs: 2, sm: 4 } }}>
                    {reviewToDelete && (
                        <>
                            <Typography variant="body1" sx={{ mb: 2 }}>
                                Êtes-vous sûr de vouloir supprimer cet avis ? Cette action est irréversible.
                            </Typography>

                            <Box sx={{
                                p: 3,
                                bgcolor: alpha('#f44336', 0.05),
                                borderRadius: 2,
                                mb: 3
                            }}>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                                    <Avatar sx={{
                                        bgcolor: alpha(getRatingColor(reviewToDelete.rating), 0.2),
                                        color: getRatingColor(reviewToDelete.rating)
                                    }}>
                                        {getInitials(reviewToDelete.user.username)}
                                    </Avatar>
                                    <Box>
                                        <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                                            {reviewToDelete.user.username}
                                        </Typography>
                                        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                                            sur {reviewToDelete.product.name}
                                        </Typography>
                                    </Box>
                                </Box>

                                <Rating value={reviewToDelete.rating} readOnly size="small" />

                                <Typography variant="body2" sx={{
                                    mt: 2,
                                    p: 2,
                                    bgcolor: alpha('#000', 0.03),
                                    borderRadius: 1,
                                    fontStyle: 'italic'
                                }}>
                                    "{reviewToDelete.comment}"
                                </Typography>
                            </Box>

                            <Alert severity="warning" sx={{ mb: 2 }}>
                                Cet avis a une note de {reviewToDelete.rating}/5 et sera définitivement supprimé.
                                Le client ne sera pas notifié de cette suppression.
                            </Alert>
                        </>
                    )}
                </DialogContent>
                <DialogActions sx={{ p: { xs: 2, sm: 3 }, borderTop: '1px solid rgba(0,0,0,0.1)', flexDirection: { xs: 'column', sm: 'row' } }}>
                    <Button
                        onClick={handleCancelDelete}
                        sx={{
                            color: 'text.secondary',
                            fontWeight: 600,
                            borderRadius: 2,
                            width: { xs: '100%', sm: 'auto' },
                            px: 4,
                            py: 1
                        }}
                        disabled={deleting}
                    >
                        Annuler
                    </Button>
                    <Button
                        onClick={handleConfirmDelete}
                        variant="contained"
                        startIcon={deleting ? <CircularProgress size={20} color="inherit" /> : <DeleteIcon />}
                        disabled={deleting}
                        sx={{
                            background: 'linear-gradient(135deg, #f44336 0%, #d32f2f 100%)',
                            color: 'white',
                            fontWeight: 'bold',
                            width: { xs: '100%', sm: 'auto' },
                            px: 4,
                            py: 1,
                            borderRadius: 2,
                            '&:hover': {
                                background: 'linear-gradient(135deg, #d32f2f 0%, #c62828 100%)',
                                transform: 'translateY(-2px)',
                                boxShadow: '0 8px 25px rgba(244, 67, 54, 0.3)',
                            },
                            '&:disabled': {
                                background: 'linear-gradient(135deg, #cccccc 0%, #999999 100%)',
                                transform: 'none',
                                boxShadow: 'none'
                            }
                        }}
                    >
                        {deleting ? 'Suppression...' : 'Confirmer la suppression'}
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default AdminReviewsPage;
