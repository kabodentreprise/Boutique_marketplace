import React, { useEffect, useState, useContext, useCallback } from "react";
import { UserContext } from "../Context/UserContext";
import {
    Box, Typography, Paper, CircularProgress, Alert, Stack,
    Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
    IconButton, Tooltip, Avatar, Chip, Button, TextField, InputAdornment,
    Dialog, DialogTitle, DialogContent, DialogActions, Grid,
    Card, CardContent, Fade, Grow, alpha
} from "@mui/material";
import {
    VolunteerActivism as DonationIcon,
    PictureAsPdf as PdfIcon,
    Message as MessageIcon,
    TrendingUp as TrendingIcon,
    Search as SearchIcon,
    FilterList as FilterIcon,
    Download as DownloadIcon,
    Visibility as ViewIcon,
    Email as EmailIcon,
    CalendarToday as CalendarIcon,
    AttachMoney as MoneyIcon,
    Sort as SortIcon,
    Refresh as RefreshIcon,
    BarChart as ChartIcon,
    CheckCircle as CheckCircleIcon,
    PriorityHigh as PriorityIcon
} from '@mui/icons-material';
import { generateDonationInvoice } from '../utils/invoiceGenerator';
import { motion } from 'framer-motion';

const API_URL = import.meta.env.VITE_API_DONATION_URL || 'http://localhost:8002';

// Composant Carte de Statistique Premium
const StatCard = ({ title, value, icon, color, subtitle, trend }) => {
    const [hovered, setHovered] = useState(false);

    return (
        <motion.div
            whileHover={{ y: -5 }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
        >
            <Card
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
                </CardContent>
            </Card>
        </motion.div>
    );
};

// Composant Carte de Don avec animations
const DonCard = ({ don, onViewDetails, token }) => {
    const [hovered, setHovered] = useState(false);

    const getStatusColor = (amount) => {
        if (amount >= 100000) return '#4318FF'; // Grand don
        if (amount >= 50000) return '#05CD99';  // Don moyen
        return '#FFB547';                       // Petit don
    };

    const statusColor = getStatusColor(don.montant);

    return (
        <motion.div
            whileHover={{ scale: 1.02 }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
        >
            <Paper
                onMouseEnter={() => setHovered(true)}
                onMouseLeave={() => setHovered(false)}
                sx={{
                    p: 3,
                    borderRadius: '20px',
                    background: 'linear-gradient(135deg, #FFFFFF 0%, #F8FAFF 100%)',
                    border: `1px solid ${statusColor}20`,
                    transition: 'all 0.3s ease',
                    position: 'relative',
                    overflow: 'hidden',
                    cursor: 'pointer',
                    '&:hover': {
                        borderColor: statusColor,
                        boxShadow: `0 20px 40px ${statusColor}15`
                    }
                }}
                onClick={() => onViewDetails(don)}
            >
                {/* Effet de fond animé */}
                <Box
                    sx={{
                        position: 'absolute',
                        top: 0,
                        right: 0,
                        width: '100px',
                        height: '100px',
                        background: `radial-gradient(circle, ${statusColor}10 0%, transparent 70%)`,
                        opacity: hovered ? 0.5 : 0.2,
                        transition: 'opacity 0.3s ease'
                    }}
                />

                <Stack spacing={2}>
                    {/* Header avec avatar et nom */}
                    <Stack direction="row" spacing={2} alignItems="center">
                        <Avatar
                            sx={{
                                bgcolor: statusColor,
                                fontSize: '1rem',
                                fontWeight: 700,
                                width: 48,
                                height: 48,
                                transition: 'all 0.3s ease',
                                transform: hovered ? 'scale(1.1)' : 'scale(1)'
                            }}
                        >
                            {(don.nom || "A").charAt(0).toUpperCase()}
                        </Avatar>
                        <Box sx={{ flex: 1 }}>
                            <Typography variant="h6" sx={{ fontWeight: 800, color: '#1B2559' }}>
                                {don.nom || "Anonyme"}
                            </Typography>
                            <Typography variant="body2" sx={{ color: '#A3AED0', display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                <EmailIcon sx={{ fontSize: 14 }} />
                                {don.email || "Non renseigné"}
                            </Typography>
                        </Box>
                        <Chip
                            label={`${don.montant.toLocaleString()} FCFA`}
                            sx={{
                                bgcolor: `${statusColor}15`,
                                color: statusColor,
                                fontWeight: 700,
                                fontSize: '0.8rem'
                            }}
                        />
                    </Stack>

                    {/* Message et date */}
                    {don.message && (
                        <Box sx={{
                            p: 2,
                            bgcolor: '#F8FAFF',
                            borderRadius: '12px',
                            borderLeft: `4px solid ${statusColor}`
                        }}>
                            <Typography variant="body2" sx={{ color: '#707EAE', fontStyle: 'italic' }}>
                                "{don.message.substring(0, 100)}"
                                {don.message.length > 100 && "..."}
                            </Typography>
                        </Box>
                    )}

                    {/* Footer avec actions */}
                    <Stack direction="row" justifyContent="space-between" alignItems="center">
                        <Typography variant="caption" sx={{ color: '#A3AED0', display: 'flex', alignItems: 'center', gap: 0.5 }}>
                            <CalendarIcon sx={{ fontSize: 14 }} />
                            {don.date_creation ? new Date(don.date_creation).toLocaleDateString('fr-FR', {
                                day: 'numeric',
                                month: 'long',
                                year: 'numeric'
                            }) : 'Date inconnue'}
                        </Typography>

                        <Stack direction="row" spacing={1}>
                            <Tooltip title="Générer facture">
                                <IconButton
                                    size="small"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        generateDonationInvoice(don, { token: token });
                                    }}
                                    sx={{
                                        bgcolor: '#4318FF10',
                                        color: '#4318FF',
                                        '&:hover': { bgcolor: '#4318FF', color: '#FFFFFF' }
                                    }}
                                >
                                    <PdfIcon fontSize="small" />
                                </IconButton>
                            </Tooltip>
                            <Tooltip title="Voir détails">
                                <IconButton
                                    size="small"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        onViewDetails(don);
                                    }}
                                    sx={{
                                        bgcolor: '#05CD9910',
                                        color: '#05CD99',
                                        '&:hover': { bgcolor: '#05CD99', color: '#FFFFFF' }
                                    }}
                                >
                                    <ViewIcon fontSize="small" />
                                </IconButton>
                            </Tooltip>
                        </Stack>
                    </Stack>
                </Stack>
            </Paper>
        </motion.div>
    );
};

const SuperAdminDonsPage = () => {
    const { token, isAdmin, isSuperAdmin } = useContext(UserContext);
    const [dons, setDons] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedDon, setSelectedDon] = useState(null);
    const [detailsOpen, setDetailsOpen] = useState(false);
    const [viewMode, setViewMode] = useState('grid'); // 'grid' ou 'table'
    const [refreshing, setRefreshing] = useState(false);

    const fetchDons = useCallback(async () => {
        if (!token) return;
        try {
            setRefreshing(true);
            const res = await fetch(`${API_URL}/api/super-admin/don`, {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            if (!res.ok) {
                const errorData = await res.json().catch(() => ({}));
                throw new Error(errorData.detail || "Impossible de récupérer les dons.");
            }

            const data = await res.json();
            setDons(Array.isArray(data) ? data : []);
            setError("");
        } catch (err) {
            setError(err.message);
            console.error("Fetch error:", err);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, [token]);

    useEffect(() => {
        fetchDons();
    }, [fetchDons]);

    // Filtrage des dons
    const filteredDons = dons.filter(don =>
        don.nom?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        don.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        don.message?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    // Calcul des statistiques
    const totalAmount = dons.reduce((sum, don) => sum + (Number(don.montant) || 0), 0);
    const averageAmount = dons.length > 0 ? totalAmount / dons.length : 0;
    const recentDons = dons.filter(don => {
        if (!don.date_creation) return false;
        const donationDate = new Date(don.date_creation);
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        return donationDate > thirtyDaysAgo;
    });
    const topDonation = dons.length > 0 ? Math.max(...dons.map(d => d.montant || 0)) : 0;

    const handleViewDetails = (don) => {
        setSelectedDon(don);
        setDetailsOpen(true);
    };

    const handleExportAll = () => {
        // Logique d'export de tous les dons
        alert("Export de tous les dons...");
    };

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
                    Chargement des dons...
                </Typography>
                <Typography variant="body2" sx={{
                    color: '#A3AED0',
                    maxWidth: '400px',
                    textAlign: 'center'
                }}>
                    Récupération des données de générosité
                </Typography>
            </Box>
        );
    }

    return (
        <Fade in={!loading} timeout={500}>
            <Box sx={{ maxWidth: '100%', m: '0 auto', px: { xs: 2, sm: 3, md: 4 } }}>
                {/* Header Premium avec animations */}
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                >
                    <Stack
                        direction={{ xs: 'column', md: 'row' }}
                        justifyContent="space-between"
                        alignItems={{ xs: 'flex-start', md: 'center' }}
                        spacing={3}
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
                                Gestion des Dons
                            </Typography>
                            <Typography variant="body1" sx={{
                                color: '#707EAE',
                                fontWeight: 500,
                                maxWidth: '600px',
                                mt: 1
                            }}>
                                Suivi et analyse de la générosité de notre communauté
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
                                        background: 'linear-gradient(135deg, #05CD9910, #05CD9905)',
                                        border: '2px solid #05CD9920',
                                        minWidth: '250px'
                                    }}
                                >
                                    <DonationIcon sx={{
                                        color: '#05CD99',
                                        fontSize: 28
                                    }} />
                                    <Box>
                                        <Typography sx={{
                                            color: '#05CD99',
                                            fontWeight: 800,
                                            fontSize: '0.9rem',
                                            textTransform: 'uppercase'
                                        }}>
                                            TOTAL COLLECTÉ
                                        </Typography>
                                        <Typography sx={{
                                            color: '#1B2559',
                                            fontSize: '1.5rem',
                                            fontWeight: 900
                                        }}>
                                            {totalAmount.toLocaleString()} FCFA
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
                                        onClick={fetchDons}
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
                                        <RefreshIcon sx={{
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

                {/* Statistiques Premium */}
                <Grid container spacing={3} sx={{ mb: 5 }}>
                    {[
                        {
                            title: "Dons Totaux",
                            value: dons.length,
                            icon: <DonationIcon sx={{ fontSize: 28 }} />,
                            color: "#4318FF",
                            subtitle: "Contributions reçues"
                        },
                        {
                            title: "Moyenne/Dons",
                            value: `${Math.round(averageAmount).toLocaleString()} FCFA`,
                            icon: <TrendingIcon sx={{ fontSize: 28 }} />,
                            color: "#05CD99",
                            subtitle: "Valeur moyenne"
                        },
                        {
                            title: "Top Don",
                            value: `${topDonation.toLocaleString()} FCFA`,
                            icon: <MoneyIcon sx={{ fontSize: 28 }} />,
                            color: "#FFB547",
                            subtitle: "Plus grande contribution"
                        },
                        {
                            title: "Dons 30j",
                            value: recentDons.length,
                            icon: <CalendarIcon sx={{ fontSize: 28 }} />,
                            color: "#EE5D50",
                            subtitle: "Dernier mois"
                        }
                    ].map((stat, index) => (
                        <Grid item xs={12} sm={6} lg={3} key={index}>
                            <Grow in={!loading} timeout={index * 100 + 300}>
                                <div>
                                    <StatCard {...stat} />
                                </div>
                            </Grow>
                        </Grid>
                    ))}
                </Grid>

                {/* Barre de recherche et contrôles */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.2 }}
                >
                    <Paper sx={{
                        p: 3,
                        mb: 4,
                        borderRadius: '20px',
                        bgcolor: '#F8FAFF',
                        border: '1px solid #E0E5F2'
                    }}>
                        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems="center" justifyContent="space-between">
                            <TextField
                                placeholder="Rechercher un donateur, email ou message..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                size="small"
                                sx={{
                                    flex: 1,
                                    '& .MuiOutlinedInput-root': {
                                        borderRadius: '12px',
                                        bgcolor: '#FFFFFF'
                                    }
                                }}
                                InputProps={{
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <SearchIcon sx={{ color: '#A3AED0' }} />
                                        </InputAdornment>
                                    )
                                }}
                            />

                            <Stack direction="row" spacing={1}>
                                <Button
                                    variant={viewMode === 'grid' ? 'contained' : 'outlined'}
                                    onClick={() => setViewMode('grid')}
                                    startIcon={<FilterIcon />}
                                    sx={{ borderRadius: '12px', minWidth: '100px' }}
                                >
                                    Grille
                                </Button>
                                <Button
                                    variant={viewMode === 'table' ? 'contained' : 'outlined'}
                                    onClick={() => setViewMode('table')}
                                    startIcon={<SortIcon />}
                                    sx={{ borderRadius: '12px', minWidth: '100px' }}
                                >
                                    Tableau
                                </Button>
                                <Button
                                    variant="outlined"
                                    startIcon={<DownloadIcon />}
                                    onClick={handleExportAll}
                                    sx={{ borderRadius: '12px', minWidth: '100px' }}
                                >
                                    Exporter
                                </Button>
                            </Stack>
                        </Stack>
                    </Paper>
                </motion.div>

                {error && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                    >
                        <Alert
                            severity="error"
                            sx={{
                                mb: 3,
                                borderRadius: '16px',
                                animation: 'shake 0.5s ease-in-out'
                            }}
                            action={
                                <Button color="inherit" size="small" onClick={fetchDons}>
                                    Réessayer
                                </Button>
                            }
                        >
                            {error}
                        </Alert>
                    </motion.div>
                )}

                {/* Affichage selon le mode */}
                {viewMode === 'grid' ? (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.5, delay: 0.3 }}
                    >
                        <Grid container spacing={3}>
                            {filteredDons.length === 0 ? (
                                <Grid item xs={12}>
                                    <Paper sx={{
                                        p: 8,
                                        textAlign: 'center',
                                        borderRadius: '20px',
                                        bgcolor: '#F8FAFF',
                                        border: '1px dashed #E0E5F2'
                                    }}>
                                        <DonationIcon sx={{ fontSize: 64, color: '#E0E5F2', mb: 2 }} />
                                        <Typography variant="h6" sx={{ color: '#A3AED0', mb: 1 }}>
                                            {searchTerm ? "Aucun résultat trouvé" : "Aucun don enregistré"}
                                        </Typography>
                                        <Typography variant="body2" sx={{ color: '#A3AED0' }}>
                                            {searchTerm ? "Essayez avec d'autres termes de recherche" : "Les dons apparaîtront ici une fois reçus"}
                                        </Typography>
                                    </Paper>
                                </Grid>
                            ) : (
                                filteredDons.map((don, index) => (
                                    <Grid item xs={12} sm={6} md={4} key={don.id || index}>
                                        <DonCard don={don} onViewDetails={handleViewDetails} token={token} />
                                    </Grid>
                                ))
                            )}
                        </Grid>
                    </motion.div>
                ) : (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.5, delay: 0.3 }}
                    >
                        <Paper sx={{
                            borderRadius: '20px',
                            border: '1px solid #E0E5F2',
                            overflow: 'hidden',
                            background: 'linear-gradient(135deg, #FFFFFF 0%, #F8FAFF 100%)'
                        }}>
                            <TableContainer>
                                <Table>
                                    <TableHead sx={{ bgcolor: '#F4F7FE' }}>
                                        <TableRow>
                                            <TableCell sx={{ fontWeight: 700, color: '#707EAE', py: 2 }}>Donateur</TableCell>
                                            <TableCell sx={{ fontWeight: 700, color: '#707EAE', py: 2 }}>Montant</TableCell>
                                            <TableCell sx={{ fontWeight: 700, color: '#707EAE', py: 2 }}>Date</TableCell>
                                            <TableCell sx={{ fontWeight: 700, color: '#707EAE', py: 2 }}>Status</TableCell>
                                            <TableCell sx={{ fontWeight: 700, color: '#707EAE', py: 2 }}>Actions</TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {filteredDons.length === 0 ? (
                                            <TableRow>
                                                <TableCell colSpan={5} align="center" sx={{ py: 8 }}>
                                                    <DonationIcon sx={{ fontSize: 48, color: '#E0E5F2', mb: 2 }} />
                                                    <Typography variant="body1" sx={{ color: '#A3AED0' }}>
                                                        {searchTerm ? "Aucun résultat trouvé" : "Aucun don enregistré"}
                                                    </Typography>
                                                </TableCell>
                                            </TableRow>
                                        ) : (
                                            filteredDons.map((don) => (
                                                <TableRow
                                                    key={don.id}
                                                    hover
                                                    sx={{
                                                        '&:hover': { bgcolor: '#F8FAFF' },
                                                        cursor: 'pointer',
                                                        transition: 'background-color 0.2s ease'
                                                    }}
                                                    onClick={() => handleViewDetails(don)}
                                                >
                                                    <TableCell sx={{ py: 2 }}>
                                                        <Stack direction="row" spacing={2} alignItems="center">
                                                            <Avatar sx={{ bgcolor: '#4318FF', width: 36, height: 36 }}>
                                                                {(don.nom || "A").charAt(0).toUpperCase()}
                                                            </Avatar>
                                                            <Box>
                                                                <Typography sx={{ fontWeight: 700, color: '#1B2559' }}>
                                                                    {don.nom || "Anonyme"}
                                                                </Typography>
                                                                <Typography variant="caption" sx={{ color: '#A3AED0' }}>
                                                                    {don.email || "Non renseigné"}
                                                                </Typography>
                                                            </Box>
                                                        </Stack>
                                                    </TableCell>
                                                    <TableCell sx={{ py: 2 }}>
                                                        <Typography sx={{ fontWeight: 800, color: '#4318FF' }}>
                                                            {(don.montant || 0).toLocaleString()} FCFA
                                                        </Typography>
                                                    </TableCell>
                                                    <TableCell sx={{ py: 2 }}>
                                                        <Typography sx={{ color: '#707EAE' }}>
                                                            {don.date_creation ? new Date(don.date_creation).toLocaleDateString('fr-FR') : '-'}
                                                        </Typography>
                                                    </TableCell>
                                                    <TableCell sx={{ py: 2 }}>
                                                        <Chip
                                                            icon={don.montant >= 50000 ? <CheckCircleIcon /> : <PriorityIcon />}
                                                            label={don.montant >= 50000 ? "Important" : "Standard"}
                                                            size="small"
                                                            sx={{
                                                                bgcolor: don.montant >= 50000 ? '#05CD9915' : '#FFB54715',
                                                                color: don.montant >= 50000 ? '#05CD99' : '#FFB547',
                                                                fontWeight: 600
                                                            }}
                                                        />
                                                    </TableCell>
                                                    <TableCell sx={{ py: 2 }}>
                                                        <Stack direction="row" spacing={1}>
                                                            <Tooltip title="Générer facture">
                                                                <IconButton
                                                                    size="small"
                                                                    onClick={(e) => {
                                                                        e.stopPropagation();
                                                                        generateDonationInvoice(don, { token: token });
                                                                    }}
                                                                    sx={{
                                                                        color: '#4318FF',
                                                                        '&:hover': { bgcolor: '#4318FF10' }
                                                                    }}
                                                                >
                                                                    <PdfIcon fontSize="small" />
                                                                </IconButton>
                                                            </Tooltip>
                                                            <Tooltip title="Voir détails">
                                                                <IconButton
                                                                    size="small"
                                                                    onClick={(e) => {
                                                                        e.stopPropagation();
                                                                        handleViewDetails(don);
                                                                    }}
                                                                    sx={{
                                                                        color: '#05CD99',
                                                                        '&:hover': { bgcolor: '#05CD9910' }
                                                                    }}
                                                                >
                                                                    <ViewIcon fontSize="small" />
                                                                </IconButton>
                                                            </Tooltip>
                                                        </Stack>
                                                    </TableCell>
                                                </TableRow>
                                            ))
                                        )}
                                    </TableBody>
                                </Table>
                            </TableContainer>
                        </Paper>
                    </motion.div>
                )}

                {/* Dialog de détails */}
                <Dialog
                    open={detailsOpen}
                    onClose={() => setDetailsOpen(false)}
                    maxWidth="sm"
                    fullWidth
                    PaperProps={{
                        sx: {
                            borderRadius: '24px',
                            background: 'linear-gradient(135deg, #FFFFFF 0%, #F8FAFF 100%)'
                        }
                    }}
                >
                    {selectedDon && (
                        <>
                            <DialogTitle sx={{
                                bgcolor: '#F8FAFF',
                                borderBottom: '1px solid #E0E5F2',
                                fontWeight: 800,
                                color: '#1B2559',
                                py: 3
                            }}>
                                <Stack direction="row" alignItems="center" spacing={2}>
                                    <DonationIcon sx={{ color: '#4318FF' }} />
                                    <span>Détails du Don</span>
                                </Stack>
                            </DialogTitle>
                            <DialogContent sx={{ p: 4 }}>
                                <Stack spacing={4}>
                                    <Stack direction="row" spacing={2} alignItems="center">
                                        <Avatar sx={{
                                            bgcolor: '#4318FF',
                                            width: 64,
                                            height: 64,
                                            fontSize: '1.5rem',
                                            fontWeight: 700
                                        }}>
                                            {(selectedDon.nom || "A").charAt(0).toUpperCase()}
                                        </Avatar>
                                        <Box>
                                            <Typography variant="h5" sx={{ fontWeight: 800, color: '#1B2559' }}>
                                                {selectedDon.nom || "Anonyme"}
                                            </Typography>
                                            <Typography variant="body2" sx={{ color: '#A3AED0', display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                                <EmailIcon sx={{ fontSize: 16 }} />
                                                {selectedDon.email || "Non renseigné"}
                                            </Typography>
                                        </Box>
                                    </Stack>

                                    <Paper sx={{
                                        p: 3,
                                        bgcolor: '#F8FAFF',
                                        borderRadius: '16px',
                                        border: '1px solid #E0E5F2',
                                        position: 'relative',
                                        overflow: 'hidden'
                                    }}>
                                        <Box
                                            sx={{
                                                position: 'absolute',
                                                top: 0,
                                                right: 0,
                                                width: '80px',
                                                height: '80px',
                                                background: 'radial-gradient(circle, #4318FF10 0%, transparent 70%)',
                                                opacity: 0.5
                                            }}
                                        />
                                        <Typography variant="caption" sx={{ color: '#707EAE', fontWeight: 700 }}>
                                            MONTANT DU DON
                                        </Typography>
                                        <Typography variant="h2" sx={{
                                            fontWeight: 900,
                                            color: '#4318FF',
                                            my: 2,
                                            background: 'linear-gradient(135deg, #4318FF, #6A52FF)',
                                            WebkitBackgroundClip: 'text',
                                            WebkitTextFillColor: 'transparent'
                                        }}>
                                            {(selectedDon.montant || 0).toLocaleString()} FCFA
                                        </Typography>
                                    </Paper>

                                    {selectedDon.message && (
                                        <Box>
                                            <Typography variant="caption" sx={{ color: '#707EAE', fontWeight: 700, mb: 2 }}>
                                                MESSAGE PERSONNEL
                                            </Typography>
                                            <Paper sx={{
                                                p: 3,
                                                bgcolor: '#F8FAFF',
                                                borderRadius: '16px',
                                                borderLeft: '4px solid #4318FF'
                                            }}>
                                                <Typography sx={{ color: '#707EAE', lineHeight: 1.6 }}>
                                                    {selectedDon.message}
                                                </Typography>
                                            </Paper>
                                        </Box>
                                    )}

                                    <Grid container spacing={3}>
                                        <Grid item xs={6}>
                                            <Box>
                                                <Typography variant="caption" sx={{ color: '#707EAE', fontWeight: 700, mb: 1 }}>
                                                    DATE
                                                </Typography>
                                                <Paper sx={{ p: 2, bgcolor: '#F8FAFF', borderRadius: '12px' }}>
                                                    <Typography sx={{ color: '#1B2559', fontWeight: 600 }}>
                                                        {selectedDon.date_creation ? new Date(selectedDon.date_creation).toLocaleDateString('fr-FR', {
                                                            weekday: 'long',
                                                            year: 'numeric',
                                                            month: 'long',
                                                            day: 'numeric'
                                                        }) : 'Date inconnue'}
                                                    </Typography>
                                                </Paper>
                                            </Box>
                                        </Grid>
                                        <Grid item xs={6}>
                                            <Box>
                                                <Typography variant="caption" sx={{ color: '#707EAE', fontWeight: 700, mb: 1 }}>
                                                    HEURE
                                                </Typography>
                                                <Paper sx={{ p: 2, bgcolor: '#F8FAFF', borderRadius: '12px' }}>
                                                    <Typography sx={{ color: '#1B2559', fontWeight: 600 }}>
                                                        {selectedDon.date_creation ? new Date(selectedDon.date_creation).toLocaleTimeString('fr-FR') : '-'}
                                                    </Typography>
                                                </Paper>
                                            </Box>
                                        </Grid>
                                    </Grid>
                                </Stack>
                            </DialogContent>
                            <DialogActions sx={{
                                p: 3,
                                borderTop: '1px solid #E0E5F2',
                                bgcolor: '#F8FAFF'
                            }}>
                                <Button
                                    onClick={() => setDetailsOpen(false)}
                                    sx={{
                                        borderRadius: '12px',
                                        px: 3,
                                        border: '1px solid #E0E5F2'
                                    }}
                                >
                                    Fermer
                                </Button>
                                <Button
                                    variant="contained"
                                    startIcon={<PdfIcon />}
                                    onClick={() => {
                                        generateDonationInvoice(selectedDon, { token: token });
                                        setDetailsOpen(false);
                                    }}
                                    sx={{
                                        borderRadius: '12px',
                                        px: 3,
                                        background: 'linear-gradient(135deg, #4318FF, #6A52FF)',
                                        '&:hover': {
                                            background: 'linear-gradient(135deg, #6A52FF, #4318FF)'
                                        }
                                    }}
                                >
                                    Télécharger Facture
                                </Button>
                            </DialogActions>
                        </>
                    )}
                </Dialog>

                {/* Footer avec résumé */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.4 }}
                >
                    <Paper sx={{
                        mt: 4,
                        p: 3,
                        borderRadius: '20px',
                        bgcolor: '#F8FAFF',
                        border: '1px solid #E0E5F2'
                    }}>
                        <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={2}>
                            <Box>
                                <Typography variant="body2" sx={{ color: '#707EAE' }}>
                                    <Box component="span" sx={{ fontWeight: 700, color: '#4318FF' }}>
                                        {filteredDons.length}
                                    </Box> dons affichés sur {dons.length} total
                                </Typography>
                                <Typography variant="caption" sx={{ color: '#A3AED0' }}>
                                    Dernière mise à jour: {new Date().toLocaleTimeString('fr-FR')}
                                </Typography>
                            </Box>
                            <Chip
                                icon={<ChartIcon />}
                                label="Analyse des dons"
                                variant="outlined"
                                sx={{
                                    borderColor: '#4318FF',
                                    color: '#4318FF',
                                    fontWeight: 600
                                }}
                            />
                        </Stack>
                    </Paper>
                </motion.div>
            </Box>
        </Fade>
    );
};

export default SuperAdminDonsPage;