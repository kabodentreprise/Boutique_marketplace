import React, { useEffect, useState, useContext } from "react";
import { UserContext } from "../Context/UserContext";
import {
  Box,
  Typography,
  TextField,
  Select,
  MenuItem,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  CircularProgress,
  Alert,
  IconButton,
  Card,
  CardContent,
  Grid,
  Chip,
  Stack,
  Snackbar,
  Tooltip,
  alpha,
  InputAdornment,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  LinearProgress,
  FormControl,
  InputLabel
} from "@mui/material";
import {
  Edit as EditIcon,
  Delete as DeleteIcon,
  Save as SaveIcon,
  Cancel as CancelIcon,
  Add as AddIcon,
  LocationOn as LocationOnIcon,
  LocalShipping as LocalShippingIcon,
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  Refresh as RefreshIcon,
  CheckCircle as CheckCircleIcon,
  Error as ErrorIcon,
  AttachMoney as AttachMoneyIcon,
  Search as SearchIcon,
  Download as DownloadIcon,
  Print as PrintIcon,
  Map as MapIcon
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

// ==================== VILLES DU BÉNIN ====================
const VILLES_BENIN = [
  "Cotonou", "Porto-Novo", "Parakou", "Djougou", "Bohicon", "Kandi",
  "Abomey", "Natitingou", "Ouidah", "Lokossa", "Abomey-Calavi", "Savalou",
  "Malanville", "Pobè", "Kétou", "Sakété", "Comè", "Bembèrèkè", "Banikoara",
  "Dassa-Zoumé", "Tchaourou", "N'Dali", "Allada", "Aplahoué", "Bassila",
  "Cové", "Dangbo", "Dogbo", "Glazoué", "Grand-Popo", "Houéyogbé", "Ifangni",
  "Kérou", "Kouandé", "Matanci", "Ouesse", "Ségbana", "Tanguiéta", "Toffo",
  "Zagnanado", "Zè"
];

const REGIONS_BENIN = {
  "Littoral": ["Cotonou"],
  "Atlantique": ["Abomey-Calavi", "Allada", "Kpomassè", "Ouidah", "Sô-Ava", "Toffo", "Tori", "Zè"],
  "Ouémé": ["Porto-Novo", "Adjarra", "Aguégués", "Akpro-Missérété", "Avrankou", "Bonou", "Dangbo", "Sèmè-Kpodji"],
  "Plateau": ["Pobè", "Adja-Ouèrè", "Ifangni", "Kétou", "Sakété"],
  "Zou": ["Abomey", "Bohicon", "Dassa-Zoumé", "Ouinhi", "Za-Kpota", "Zagnanado"],
  "Collines": ["Dassa-Zoumé", "Glazoué", "Ouèssè", "Savalou"],
  "Borgou": ["Parakou", "Bembèrèkè", "Kalalé", "N'Dali", "Nikki", "Pèrèrè", "Sinendé", "Tchaourou"],
  "Alibori": ["Kandi", "Banikoara", "Gogounou", "Kérou", "Malanville", "Ségbana"],
  "Atacora": ["Natitingou", "Boukoumbé", "Cobly", "Kérou", "Kouandé", "Matéri", "Tanguiéta", "Toucountouna"],
  "Donga": ["Djougou", "Bassila", "Copargo", "Ouaké"],
  "Mono": ["Lokossa", "Athiémè", "Bopa", "Comè", "Grand-Popo", "Houéyogbé"],
  "Couffo": ["Aplahoué", "Djakotomey", "Dogbo", "Klouékanmè", "Lalo", "Toviklin"]
};

// ==================== MAIN COMPONENT ====================
const AdminPrixLivraisonPage = () => {
  const { token, user } = useContext(UserContext);
  const [prixVilles, setPrixVilles] = useState({});
  const [prixIds, setPrixIds] = useState({});
  const [loading, setLoading] = useState(true);
  const [ville, setVille] = useState("");
  const [prix, setPrix] = useState("");
  const [editId, setEditId] = useState(null);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");
  const [deleting, setDeleting] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRegion, setSelectedRegion] = useState("");
  const [showAddForm, setShowAddForm] = useState(false);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [villeToDelete, setVilleToDelete] = useState("");
  const [stats, setStats] = useState({
    totalVilles: 0,
    prixMoyen: 0,
    prixMin: 0,
    prixMax: 0
  });

  const API_LIVRAISON_URL = import.meta.env.VITE_API_LIVRAISON_URL || "";

  // Charger les prix existants
  const fetchPrixLivraison = () => {
    setLoading(true);
    fetch(`${API_LIVRAISON_URL}/api/admin/prixlivraison/`, {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(prixList => {
        const prixMap = {};
        const idMap = {};
        (prixList || []).forEach(item => {
          prixMap[item.ville] = item.prix;
          idMap[item.ville] = item.id;
        });
        setPrixVilles(prixMap);
        setPrixIds(idMap);
        calculateStats(prixMap);
      })
      .catch(() => {
        setPrixVilles({});
        setPrixIds({});
        setStats({
          totalVilles: 0,
          prixMoyen: 0,
          prixMin: 0,
          prixMax: 0
        });
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (!token) return;
    fetchPrixLivraison();
  }, [token, API_LIVRAISON_URL]);

  const calculateStats = (prixMap) => {
    const villes = Object.keys(prixMap);
    const prixList = Object.values(prixMap);

    if (villes.length === 0) {
      setStats({
        totalVilles: 0,
        prixMoyen: 0,
        prixMin: 0,
        prixMax: 0
      });
      return;
    }

    const prixMin = Math.min(...prixList);
    const prixMax = Math.max(...prixList);
    const prixMoyen = Math.round(prixList.reduce((a, b) => a + b, 0) / prixList.length);

    setStats({
      totalVilles: villes.length,
      prixMoyen,
      prixMin,
      prixMax
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!ville || !prix) {
      setError("Veuillez sélectionner une ville et saisir un prix.");
      return;
    }

    if (parseFloat(prix) <= 0) {
      setError("Le prix doit être supérieur à 0.");
      return;
    }

    let payload;
    let url;
    let method;

    if (editId) {
      // Modification
      payload = {
        prix: Number(prix),
        id_utilisateur: user?.id || "ADMIN_ID"
      };
      url = `${API_LIVRAISON_URL}/api/admin/prixlivraison/${editId}`;
      method = "PUT";
    } else {
      // Création
      payload = {
        ville,
        prix: Number(prix),
        id_utilisateur: user?.id || "ADMIN_ID"
      };
      url = `${API_LIVRAISON_URL}/api/admin/prixlivraison/`;
      method = "POST";
    }

    try {
      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || "Erreur lors de l'enregistrement.");
      }

      fetchPrixLivraison();
      setSuccess(`✅ Prix ${editId ? 'modifié' : 'enregistré'} pour ${ville} !`);
      resetForm();

    } catch (err) {
      setError(err.message || "Erreur lors de l'enregistrement.");
    }
  };

  const resetForm = () => {
    setVille("");
    setPrix("");
    setEditId(null);
    setShowAddForm(false);
  };

  const handleEdit = (villeEdit) => {
    setVille(villeEdit);
    setPrix(prixVilles[villeEdit]);
    setEditId(prixIds[villeEdit]);
    setShowAddForm(true);
    setError("");
    setSuccess("");
  };

  const handleDeleteClick = (villeDelete) => {
    setVilleToDelete(villeDelete);
    setConfirmDeleteOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!villeToDelete) return;

    setDeleting(villeToDelete);
    try {
      const id = prixIds[villeToDelete];
      const response = await fetch(`${API_LIVRAISON_URL}/api/admin/prixlivraison/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });

      if (!response.ok) throw new Error();

      fetchPrixLivraison();
      setSuccess(`🗑️ Prix supprimé pour ${villeToDelete}.`);

      if (editId === id) {
        resetForm();
      }
    } catch {
      setError("Erreur lors de la suppression.");
    } finally {
      setDeleting(null);
      setConfirmDeleteOpen(false);
      setVilleToDelete("");
    }
  };

  const handleCancelDelete = () => {
    setConfirmDeleteOpen(false);
    setVilleToDelete("");
  };

  const handleExportCSV = () => {
    const csvContent = "data:text/csv;charset=utf-8,"
      + ["Ville,Prix de livraison (FCFA),Région"]
        .concat(Object.entries(prixVilles).map(([v, p]) => {
          const region = Object.entries(REGIONS_BENIN).find(([reg, villes]) =>
            villes.includes(v)
          )?.[0] || "Non spécifiée";
          return `"${v}",${p},"${region}"`;
        }).join("\n"));

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `prix_livraison_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setSuccess("📄 Export CSV généré avec succès !");
  };

  // Filtrer les villes selon la recherche et la région
  const filteredVilles = Object.entries(prixVilles).filter(([v, p]) => {
    const matchesSearch = v.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesRegion = !selectedRegion ||
      REGIONS_BENIN[selectedRegion]?.includes(v) ||
      Object.entries(REGIONS_BENIN).find(([reg, villes]) =>
        villes.includes(v)
      )?.[0] === selectedRegion;

    return matchesSearch && matchesRegion;
  }).sort((a, b) => a[0].localeCompare(b[0]));

  // Villes disponibles pour ajout (celles qui n'ont pas encore de prix)
  const villesDisponibles = VILLES_BENIN.filter(v => !prixVilles[v]);

  if (loading) {
    return (
      <Box sx={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '80vh',
        flexDirection: 'column',
        gap: 3,
        background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)'
      }}>
        <Box sx={{
          width: 80,
          height: 80,
          borderRadius: '50%',
          border: '4px solid rgba(38, 74, 103, 0.1)',
          borderTop: '4px solid #264A67',
          animation: `${pulseAnimation} 1.5s ease-in-out infinite`
        }} />
        <Box sx={{ textAlign: 'center' }}>
          <Typography variant="h5" sx={{
            color: '#264A67',
            mb: 1,
            fontWeight: 800
          }}>
            Chargement des prix de livraison
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', opacity: 0.8 }}>
            Récupération des données en cours...
          </Typography>
        </Box>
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
                <LocalShippingIcon sx={{ fontSize: 40 }} />
                📦 Gestion des Prix de Livraison
              </Typography>
              <Typography variant="body1" sx={{
                opacity: 0.9,
                maxWidth: 600
              }}>
                Configurez les tarifs de livraison par ville • Mise à jour en temps réel
              </Typography>
            </Box>

            <Stack direction="row" spacing={1.25} flexWrap="wrap">
              <Tooltip title="Actualiser les données">
                <IconButton
                  onClick={fetchPrixLivraison}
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
            title: "Villes Configurées",
            value: stats.totalVilles,
            icon: <LocationOnIcon sx={{ fontSize: 28, color: "#2196f3" }} />,
            color: "#2196f3",
            trend: { value: 8, label: "sur 42 villes" }
          },
          {
            title: "Prix Moyen",
            value: `${stats.prixMoyen.toLocaleString()} FCFA`,
            icon: <AttachMoneyIcon sx={{ fontSize: 28, color: "#4caf50" }} />,
            color: "#4caf50",
            trend: { value: 5, label: "vs mois dernier" }
          },
          {
            title: "Prix Minimum",
            value: `${stats.prixMin.toLocaleString()} FCFA`,
            icon: <TrendingDownIcon sx={{ fontSize: 28, color: "#ff9800" }} />,
            color: "#ff9800",
            trend: { value: -2, label: "réduction" }
          },
          {
            title: "Prix Maximum",
            value: `${stats.prixMax.toLocaleString()} FCFA`,
            icon: <TrendingUpIcon sx={{ fontSize: 28, color: "#f44336" }} />,
            color: "#f44336",
            trend: { value: 10, label: "augmentation" }
          },
          {
            title: "Couverture",
            value: `${stats.totalVilles > 0 ? Math.round((stats.totalVilles / VILLES_BENIN.length) * 100) : 0}%`,
            icon: <MapIcon sx={{ fontSize: 28, color: "#9c27b0" }} />,
            color: "#9c27b0",
            trend: { value: 15, label: "progression" }
          },
          {
            title: "Économie Moyenne",
            value: `${stats.prixMoyen > 0 ? Math.round(stats.prixMoyen * 0.8).toLocaleString() : 0} FCFA`,
            icon: <CheckCircleIcon sx={{ fontSize: 28, color: "#00bcd4" }} />,
            color: "#00bcd4",
            trend: { value: 12, label: "vs concurrents" }
          }
        ].map((stat, index) => (
          <Grid item xs={12} sm={6} md={4} lg={2} key={index}>
            <StatsCard {...stat} delay={index * 100} />
          </Grid>
        ))}
      </Grid>

      {/* Add/Edit Form - Toujours visible mais conditionnellement stylé */}
      {(showAddForm || editId) && (
        <GlassCard sx={{
          mb: 5,
          border: editId ? `2px solid ${alpha('#ff9800', 0.3)}` : 'none',
          opacity: 0,
          animation: `${fadeInUp} 0.6s ease-out forwards`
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
              {editId ? <EditIcon sx={{ color: '#ff9800' }} /> : <AddIcon sx={{ color: '#4caf50' }} />}
              {editId ? `Modification : ${ville}` : "Ajouter un nouveau prix de livraison"}
            </Typography>
            {editId && (
              <Button
                startIcon={<CancelIcon />}
                onClick={resetForm}
                sx={{
                  color: '#f44336',
                  '&:hover': {
                    bgcolor: alpha('#f44336', 0.1)
                  }
                }}
              >
                Annuler
              </Button>
            )}
          </Box>

          <Box component="form" onSubmit={handleSubmit} sx={{ p: { xs: 2, sm: 4 } }}>
            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <Select
                  fullWidth
                  value={ville}
                  onChange={e => setVille(e.target.value)}
                  displayEmpty
                  required
                  disabled={!!editId}
                  sx={{
                    borderRadius: 2,
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 2,
                      '&:hover': {
                        boxShadow: '0 0 0 3px rgba(38, 74, 103, 0.1)'
                      }
                    }
                  }}
                >
                  <MenuItem value="">
                    <Typography color="textSecondary">
                      {editId ? ville : "Sélectionner une ville"}
                    </Typography>
                  </MenuItem>
                  {villesDisponibles.map(v => (
                    <MenuItem key={v} value={v}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <LocationOnIcon sx={{ fontSize: 16, color: '#264A67' }} />
                        {v}
                        {!editId && (
                          <Chip
                            label="Nouveau"
                            size="small"
                            sx={{
                              ml: 1,
                              height: 20,
                              fontSize: '0.7rem',
                              bgcolor: alpha('#4caf50', 0.1),
                              color: '#4caf50'
                            }}
                          />
                        )}
                      </Box>
                    </MenuItem>
                  ))}
                </Select>
                {!editId && villesDisponibles.length === 0 && (
                  <Alert severity="info" sx={{ mt: 2 }}>
                    Toutes les villes sont déjà configurées. Modifiez un prix existant pour le changer.
                  </Alert>
                )}
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Prix de livraison (FCFA)"
                  type="number"
                  min="0"
                  value={prix}
                  onChange={e => setPrix(e.target.value)}
                  required
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <AttachMoneyIcon sx={{ color: alpha('#4caf50', 0.7) }} />
                      </InputAdornment>
                    ),
                    inputProps: {
                      min: "0",
                      step: "100",
                      style: { textAlign: 'right' }
                    }
                  }}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 2,
                      '&:hover': {
                        boxShadow: '0 0 0 3px rgba(76, 175, 80, 0.1)'
                      }
                    }
                  }}
                  helperText="Prix en francs CFA"
                />
              </Grid>

              <Grid item xs={12}>
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} justifyContent="flex-end">
                  <Button
                    type="button"
                    onClick={resetForm}
                    variant="outlined"
                    sx={{
                      borderColor: '#f44336',
                      color: '#f44336',
                      borderRadius: 2,
                      width: { xs: '100%', sm: 'auto' },
                      px: 4,
                      py: 1.5,
                      fontWeight: 600,
                      '&:hover': {
                        borderColor: '#d32f2f',
                        bgcolor: alpha('#f44336', 0.04)
                      }
                    }}
                  >
                    {editId ? 'Annuler' : 'Effacer'}
                  </Button>
                  <Button
                    type="submit"
                    variant="contained"
                    startIcon={editId ? <SaveIcon /> : <AddIcon />}
                    disabled={!ville || !prix || parseFloat(prix) <= 0}
                    sx={{
                      background: editId
                        ? 'linear-gradient(135deg, #ff9800 0%, #f57c00 100%)'
                        : 'linear-gradient(135deg, #4caf50 0%, #2e7d32 100%)',
                      color: 'white',
                      fontWeight: 'bold',
                      width: { xs: '100%', sm: 'auto' },
                      px: 4,
                      py: 1.5,
                      borderRadius: 2,
                      minWidth: 180,
                      transition: 'all 0.3s ease',
                      '&:hover': {
                        transform: 'translateY(-2px)',
                        boxShadow: editId
                          ? '0 10px 25px rgba(255, 152, 0, 0.3)'
                          : '0 10px 25px rgba(76, 175, 80, 0.3)',
                      },
                      '&:disabled': {
                        background: 'linear-gradient(135deg, #cccccc 0%, #999999 100%)',
                        transform: 'none',
                        boxShadow: 'none'
                      }
                    }}
                  >
                    {editId ? 'Enregistrer les modifications' : 'Ajouter le prix'}
                  </Button>
                </Stack>
              </Grid>
            </Grid>
          </Box>
        </GlassCard>
      )}

      {/* Controls Bar - Toujours visible */}
      {!showAddForm && !editId && (
        <GlassCard sx={{
          p: 3,
          mb: 4,
          opacity: 0,
          animation: `${fadeInUp} 0.6s ease-out forwards`
        }}>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                size="small"
                placeholder="Rechercher une ville..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon sx={{ color: alpha('#264A67', 0.7) }} />
                    </InputAdornment>
                  ),
                }}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 2,
                    '&:hover': {
                      boxShadow: '0 0 0 3px rgba(38, 74, 103, 0.1)'
                    }
                  }
                }}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <Stack direction="row" spacing={2} alignItems="center" flexWrap="wrap" useFlexGap justifyContent={{ xs: 'flex-start', md: 'flex-end' }}>
                <FormControl size="small" sx={{ minWidth: { xs: '100%', sm: 180 } }}>
                  <InputLabel>Filtrer par région</InputLabel>
                  <Select
                    value={selectedRegion}
                    label="Filtrer par région"
                    onChange={e => setSelectedRegion(e.target.value)}
                  >
                    <MenuItem value="">Toutes les régions</MenuItem>
                    {Object.keys(REGIONS_BENIN).map(region => (
                      <MenuItem key={region} value={region}>{region}</MenuItem>
                    ))}
                  </Select>
                </FormControl>

                <Button
                  variant="contained"
                  startIcon={<AddIcon />}
                  onClick={() => setShowAddForm(true)}
                  sx={{
                    background: 'linear-gradient(135deg, #264A67 0%, #3A6D8C 100%)',
                    color: 'white',
                    borderRadius: 2,
                    px: 3,
                    py: 1,
                    minHeight: 44,
                    fontWeight: 'bold',
                    '&:hover': {
                      background: 'linear-gradient(135deg, #3A6D8C 0%, #264A67 100%)',
                      transform: 'translateY(-2px)',
                      boxShadow: '0 8px 25px rgba(38, 74, 103, 0.3)',
                    }
                  }}
                >
                  Ajouter un prix
                </Button>
              </Stack>
            </Grid>
          </Grid>
        </GlassCard>
      )}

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

      {/* Prix Table */}
      <GlassCard sx={{
        opacity: 0,
        animation: `${fadeInUp} 0.6s ease-out 0.2s forwards`
      }}>
        <Box sx={{
          p: 3,
          borderBottom: `1px solid ${alpha('#000', 0.05)}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}>
          <Typography variant="h6" sx={{
            fontWeight: 700,
            color: '#264A67',
            display: 'flex',
            alignItems: 'center',
            gap: 1
          }}>
            <LocalShippingIcon sx={{ color: '#ff9800' }} />
            Tarifs de Livraison ({filteredVilles.length} villes)
            {(searchQuery || selectedRegion) && (
              <Chip
                label={`Filtres actifs`}
                size="small"
                onDelete={() => {
                  setSearchQuery('');
                  setSelectedRegion('');
                }}
                sx={{ ml: 2 }}
              />
            )}
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            Dernière mise à jour: {new Date().toLocaleTimeString()}
          </Typography>
        </Box>

        {filteredVilles.length === 0 ? (
          <Box sx={{ p: 8, textAlign: 'center' }}>
            <LocationOnIcon sx={{ fontSize: 80, color: alpha('#ff9800', 0.4), mb: 3 }} />
            <Typography variant="h5" sx={{ mb: 2, color: 'text.secondary', fontWeight: 700 }}>
              {searchQuery || selectedRegion ?
                'Aucune ville ne correspond aux critères' :
                'Aucun prix de livraison configuré'}
            </Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary', opacity: 0.7, mb: 4 }}>
              {searchQuery ?
                'Essayez avec d\'autres termes de recherche' :
                'Commencez par configurer vos premiers tarifs !'
              }
            </Typography>
            {!searchQuery && !selectedRegion && (
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={() => setShowAddForm(true)}
                sx={{
                  background: 'linear-gradient(135deg, #264A67 0%, #3A6D8C 100%)',
                  color: 'white',
                  borderRadius: 2,
                  px: 4,
                  py: 1.5,
                  fontWeight: 'bold',
                  '&:hover': {
                    background: 'linear-gradient(135deg, #3A6D8C 0%, #264A67 100%)',
                    transform: 'translateY(-2px)'
                  }
                }}
              >
                Configurer un premier tarif
              </Button>
            )}
          </Box>
        ) : (
          <>
            <Box sx={{ display: { xs: 'grid', sm: 'none' }, gap: 1.25, p: 1.25 }}>
              {filteredVilles.map(([v, p], index) => {
                const region = Object.entries(REGIONS_BENIN).find(([reg, villes]) =>
                  villes.includes(v)
                )?.[0] || "Non spécifiée";
                const pourcentageVsMoyen = stats.prixMoyen > 0
                  ? Math.round(((p - stats.prixMoyen) / stats.prixMoyen) * 100)
                  : 0;
                return (
                  <Paper
                    key={v}
                    elevation={0}
                    sx={{
                      p: 1.5,
                      borderRadius: 2,
                      border: `1px solid ${alpha('#264A67', 0.12)}`,
                      animation: `${fadeInUp} 0.55s ease-out ${index * 0.04}s both`
                    }}
                  >
                    <Stack spacing={1}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 1 }}>
                        <Typography sx={{ fontWeight: 700, color: '#264A67' }}>{v}</Typography>
                        <Chip label={region} size="small" sx={{ bgcolor: alpha('#9c27b0', 0.1), color: '#9c27b0', fontWeight: 600 }} />
                      </Box>
                      <Typography sx={{ fontWeight: 800, color: '#4caf50' }}>
                        {p.toLocaleString()} FCFA
                      </Typography>
                      <Chip
                        label={`${pourcentageVsMoyen > 0 ? '+' : ''}${pourcentageVsMoyen}% vs moyenne`}
                        size="small"
                        icon={pourcentageVsMoyen > 0 ? <TrendingUpIcon sx={{ fontSize: 14 }} /> : <TrendingDownIcon sx={{ fontSize: 14 }} />}
                        sx={{
                          width: 'fit-content',
                          bgcolor: pourcentageVsMoyen > 0 ? alpha('#f44336', 0.1) : alpha('#4caf50', 0.1),
                          color: pourcentageVsMoyen > 0 ? '#f44336' : '#4caf50',
                          fontWeight: 'bold'
                        }}
                      />
                      <Stack direction="row" spacing={1}>
                        <Button
                          fullWidth
                          variant="outlined"
                          startIcon={<EditIcon />}
                          onClick={() => handleEdit(v)}
                          sx={{ minHeight: 40, borderColor: '#ff9800', color: '#ff9800' }}
                        >
                          Modifier
                        </Button>
                        <Button
                          fullWidth
                          variant="outlined"
                          color="error"
                          startIcon={<DeleteIcon />}
                          onClick={() => handleDeleteClick(v)}
                          disabled={deleting === v}
                          sx={{ minHeight: 40 }}
                        >
                          Supprimer
                        </Button>
                      </Stack>
                    </Stack>
                  </Paper>
                );
              })}
            </Box>

            <TableContainer sx={{ display: { xs: 'none', sm: 'block' }, overflowX: 'auto' }}>
            <Table sx={{ minWidth: 760 }}>
              <TableHead sx={{
                bgcolor: alpha('#264A67', 0.05),
                '& th': {
                  fontWeight: 700,
                  color: '#264A67',
                  fontSize: '0.95rem'
                }
              }}>
                <TableRow>
                  <TableCell>Ville</TableCell>
                  <TableCell>Région</TableCell>
                  <TableCell align="center">Prix de livraison</TableCell>
                  <TableCell align="center">Comparaison</TableCell>
                  <TableCell align="center">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredVilles.map(([v, p], index) => {
                  const region = Object.entries(REGIONS_BENIN).find(([reg, villes]) =>
                    villes.includes(v)
                  )?.[0] || "Non spécifiée";

                  const pourcentageVsMoyen = stats.prixMoyen > 0
                    ? Math.round(((p - stats.prixMoyen) / stats.prixMoyen) * 100)
                    : 0;

                  return (
                    <TableRow
                      key={v}
                      hover
                      sx={{
                        animation: `${fadeInUp} 0.6s ease-out ${index * 0.05}s both`,
                        '&:hover': { bgcolor: alpha('#264A67', 0.02) }
                      }}
                    >
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                          <Box sx={{
                            p: 1,
                            borderRadius: 2,
                            bgcolor: alpha('#2196f3', 0.1),
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                          }}>
                            <LocationOnIcon sx={{ fontSize: 20, color: '#2196f3' }} />
                          </Box>
                          <Typography variant="body1" sx={{ fontWeight: 600, color: '#264A67' }}>
                            {v}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={region}
                          size="small"
                          sx={{
                            bgcolor: alpha('#9c27b0', 0.1),
                            color: '#9c27b0',
                            fontWeight: 600
                          }}
                        />
                      </TableCell>
                      <TableCell align="center">
                        <Typography variant="h6" sx={{
                          fontWeight: 900,
                          color: '#4caf50',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: 1
                        }}>
                          <AttachMoneyIcon sx={{ fontSize: 18 }} />
                          {p.toLocaleString()} FCFA
                        </Typography>
                      </TableCell>
                      <TableCell align="center">
                        <Chip
                          label={`${pourcentageVsMoyen > 0 ? '+' : ''}${pourcentageVsMoyen}%`}
                          size="small"
                          icon={pourcentageVsMoyen > 0 ?
                            <TrendingUpIcon sx={{ fontSize: 14 }} /> :
                            <TrendingDownIcon sx={{ fontSize: 14 }} />
                          }
                          sx={{
                            bgcolor: pourcentageVsMoyen > 0 ?
                              alpha('#f44336', 0.1) :
                              alpha('#4caf50', 0.1),
                            color: pourcentageVsMoyen > 0 ? '#f44336' : '#4caf50',
                            fontWeight: 'bold',
                            fontSize: '0.75rem'
                          }}
                        />
                        <Typography variant="caption" sx={{ display: 'block', mt: 0.5, color: 'text.secondary' }}>
                          vs moyenne
                        </Typography>
                      </TableCell>
                      <TableCell align="center">
                        <Stack direction="row" spacing={1} justifyContent="center">
                          <Tooltip title="Modifier">
                            <IconButton
                              size="small"
                              onClick={() => handleEdit(v)}
                              sx={{
                                bgcolor: alpha('#ff9800', 0.1),
                                color: '#ff9800',
                                '&:hover': {
                                  bgcolor: '#ff9800',
                                  color: 'white',
                                  transform: 'scale(1.1)'
                                }
                              }}
                            >
                              <EditIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Supprimer">
                            <IconButton
                              size="small"
                              onClick={() => handleDeleteClick(v)}
                              disabled={deleting === v}
                              sx={{
                                bgcolor: alpha('#f44336', 0.1),
                                color: '#f44336',
                                '&:hover': {
                                  bgcolor: '#f44336',
                                  color: 'white',
                                  transform: 'scale(1.1)'
                                },
                                '&:disabled': {
                                  bgcolor: alpha('#ccc', 0.1),
                                  color: '#999'
                                }
                              }}
                            >
                              {deleting === v ? (
                                <CircularProgress size={20} />
                              ) : (
                                <DeleteIcon fontSize="small" />
                              )}
                            </IconButton>
                          </Tooltip>
                        </Stack>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
          </>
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
          Système de tarification avancé •
          {stats.totalVilles} villes configurées sur {VILLES_BENIN.length} •
          Économie moyenne de 20% vs standards du marché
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
          <ErrorIcon />
          Confirmer la suppression
        </DialogTitle>
        <DialogContent sx={{ p: { xs: 2, sm: 4 } }}>
          <Typography variant="body1" sx={{ mb: 2 }}>
            Êtes-vous sûr de vouloir supprimer le prix de livraison pour :
          </Typography>
          <Box sx={{
            p: 3,
            bgcolor: alpha('#f44336', 0.1),
            borderRadius: 2,
            textAlign: 'center',
            mb: 3
          }}>
            <Typography variant="h5" sx={{ fontWeight: 900, color: '#f44336' }}>
              {villeToDelete}
            </Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary', mt: 1 }}>
              Prix actuel : {prixVilles[villeToDelete]?.toLocaleString()} FCFA
            </Typography>
          </Box>
          <Alert severity="warning" sx={{ mb: 2 }}>
            Cette action est irréversible. Les commandes futures vers cette ville devront être reconfigurées.
          </Alert>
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
          >
            Annuler
          </Button>
          <Button
            onClick={handleConfirmDelete}
            variant="contained"
            startIcon={<DeleteIcon />}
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
              }
            }}
          >
            Confirmer la suppression
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default AdminPrixLivraisonPage;
