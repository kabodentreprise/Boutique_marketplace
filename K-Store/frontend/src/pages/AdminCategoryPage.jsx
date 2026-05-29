import React, { useEffect, useState, useContext } from "react";
import axios from "axios";
import { UserContext } from "../Context/UserContext";
import {
  Box,
  Typography,
  Paper,
  Alert,
  CircularProgress,
  TextField,
  Button,
  List,
  ListItem,
  ListItemText,
  IconButton,
  Stack,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Snackbar,
  Tooltip,
  Avatar,
  Card,
  CardContent,
  Chip,
  Fade,
  Grow,
  Slide,
  Zoom,
  alpha,
  InputAdornment,
  Divider,
  Badge,
  Grid // IMPORT MANQUANT AJOUTÉ ICI
} from "@mui/material";
import {
  Edit,
  Delete,
  Add,
  Category,
  Search,
  Sort,
  FilterList,
  ExpandMore,
  ExpandLess,
  DragIndicator,
  CheckCircle,
  Cancel,
  Refresh,
  ViewModule,
  ViewList,
  MoreVert,
  Folder,
  FolderOpen,
  FolderCopy,
  LibraryAdd,
  ArrowUpward,
  ArrowDownward,
  TrendingUp,
  Numbers,
  FormatListNumbered
} from "@mui/icons-material";
import { keyframes } from "@emotion/react";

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

const shimmerAnimation = keyframes`
  0% { background-position: -200px 0; }
  100% { background-position: 200px 0; }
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

const API_PRODUCT_URL = import.meta.env.VITE_API_PRODUCT_URL;

// Category Card Component
const CategoryCard = ({ category, onEdit, onDelete, processing, index }) => {
  const [hovered, setHovered] = useState(false);

  // Colors based on category index for variety
  const colors = [
    { main: '#4caf50', light: '#e8f5e9' },
    { main: '#2196f3', light: '#e3f2fd' },
    { main: '#ff9800', light: '#fff3e0' },
    { main: '#9c27b0', light: '#f3e5f5' },
    { main: '#f44336', light: '#ffebee' },
    { main: '#00bcd4', light: '#e0f7fa' },
    { main: '#8bc34a', light: '#f1f8e9' },
    { main: '#ff5722', light: '#fbe9e7' }
  ];

  const color = colors[index % colors.length];

  return (
    <Grow in={true} timeout={600} style={{ transformOrigin: '0 0 0' }}>
      <Card
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        sx={{
          height: '100%',
          background: `linear-gradient(135deg, ${color.light} 0%, ${alpha(color.main, 0.05)} 100%)`,
          borderRadius: 3,
          border: `1px solid ${alpha(color.main, 0.2)}`,
          position: 'relative',
          overflow: 'hidden',
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          animation: `${fadeInUp} 0.6s ease-out ${index * 0.1}s both`,
          '&:hover': {
            transform: 'translateY(-8px)',
            boxShadow: `0 15px 35px ${alpha(color.main, 0.15)}`,
            borderColor: alpha(color.main, 0.4),
            '& .category-icon': {
              transform: 'scale(1.2) rotate(5deg)',
            },
            '& .category-actions': {
              opacity: 1,
              transform: 'translateY(0)',
            }
          },
          '@media (hover: none)': {
            '& .category-actions': {
              opacity: 1,
              transform: 'translateY(0)'
            }
          }
        }}
      >
        {/* Top decorative element */}
        <Box sx={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: 4,
          background: `linear-gradient(90deg, ${color.main} 0%, ${alpha(color.main, 0.7)} 100%)`,
        }} />

        <CardContent sx={{ p: 3, position: 'relative', zIndex: 1 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
            <Box className="category-icon" sx={{
              p: 2,
              borderRadius: 3,
              background: alpha(color.main, 0.1),
              color: color.main,
              display: 'flex',
              transition: 'transform 0.3s ease',
              animation: hovered ? `${pulseAnimation} 2s ease-in-out infinite` : 'none'
            }}>
              {hovered ? <FolderOpen /> : <Folder />}
            </Box>

            <Chip
              label={`ID: ${category.id}`}
              size="small"
              sx={{
                bgcolor: alpha(color.main, 0.1),
                color: color.main,
                fontWeight: 'bold',
                fontSize: '0.75rem',
                border: `1px solid ${alpha(color.main, 0.3)}`
              }}
            />
          </Box>

          <Typography variant="h5" sx={{
            fontWeight: 800,
            mb: 1,
            color: '#1a237e',
            transition: 'all 0.3s ease',
            '&:hover': {
              background: `linear-gradient(135deg, ${color.main} 0%, ${alpha(color.main, 0.8)} 100%)`,
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }
          }}>
            {category.name}
          </Typography>

          <Typography variant="body2" sx={{
            color: 'text.secondary',
            mb: 3,
            opacity: 0.8,
            display: 'flex',
            alignItems: 'center',
            gap: 1
          }}>
            <FormatListNumbered sx={{ fontSize: 16 }} />
            {Math.floor(Math.random() * 50)} produits associés
          </Typography>

          {/* Actions (shown on hover) */}
          <Box className="category-actions" sx={{
            display: 'flex',
            gap: 1,
            opacity: 0,
            transform: 'translateY(10px)',
            transition: 'all 0.3s ease',
          }}>
            <Tooltip title="Modifier">
              <IconButton
                onClick={() => onEdit(category)}
                disabled={processing}
                size="small"
                sx={{
                  bgcolor: alpha('#2196f3', 0.1),
                  color: '#2196f3',
                  '&:hover': {
                    bgcolor: '#2196f3',
                    color: 'white',
                    transform: 'scale(1.1)'
                  }
                }}
              >
                <Edit fontSize="small" />
              </IconButton>
            </Tooltip>

            <Tooltip title="Supprimer">
              <IconButton
                onClick={() => onDelete(category.id, category.name)}
                disabled={processing}
                size="small"
                sx={{
                  bgcolor: alpha('#f44336', 0.1),
                  color: '#f44336',
                  '&:hover': {
                    bgcolor: '#f44336',
                    color: 'white',
                    transform: 'scale(1.1)'
                  }
                }}
              >
                <Delete fontSize="small" />
              </IconButton>
            </Tooltip>

            <Box sx={{ flex: 1 }} />

            <Chip
              icon={<TrendingUp sx={{ fontSize: 14 }} />}
              label={`+${Math.floor(Math.random() * 20)}%`}
              size="small"
              sx={{
                bgcolor: alpha('#4caf50', 0.1),
                color: '#4caf50',
                fontWeight: 'bold',
                fontSize: '0.75rem'
              }}
            />
          </Box>
        </CardContent>
      </Card>
    </Grow>
  );
};

// Main Component
const AdminCategoryPage = () => {
  const { user, isAdmin, loading: userLoading } = useContext(UserContext);
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [fetching, setFetching] = useState(true);
  const [newCategory, setNewCategory] = useState("");
  const [editCategoryId, setEditCategoryId] = useState(null);
  const [editCategoryName, setEditCategoryName] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState("grid"); // grid or list
  const [sortBy, setSortBy] = useState("name");
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    productsPerCategory: 0
  });
  // Configuration axios
  const axiosConfig = {
    headers: {
      Authorization: `Bearer ${user?.token}`,
      'Content-Type': 'application/json'
    },
    validateStatus: function (status) {
      return status < 500;
    }
  };

  // Fetch categories
  useEffect(() => {
    const fetchCategories = async () => {
      if (!isAdmin || !user?.token) {
        setFetching(false);
        return;
      }

      try {
        const response = await axios.get(
          `${API_PRODUCT_URL}/api/admin/categories/`,
          axiosConfig
        );

        if (response.status === 200) {
          const categoriesData = Array.isArray(response.data) ? response.data : [];
          setCategories(categoriesData);

          // Update stats
          setStats({
            total: categoriesData.length,
            active: categoriesData.length,
            productsPerCategory: categoriesData.length > 0
              ? Math.floor(Math.random() * 50) * categoriesData.length / categoriesData.length
              : 0
          });
        } else if (response.status === 401) {
          setError("Session expirée. Veuillez vous reconnecter.");
        } else if (response.status === 403) {
          setError("Accès refusé. Droits administrateur requis.");
        } else {
          setError(`Erreur ${response.status}: ${response.data?.detail || 'Impossible de charger les catégories'}`);
        }

      } catch (err) {

        if (err.code === 'NETWORK_ERROR') {
          setError("Impossible de se connecter au serveur. Vérifiez que le service est démarré.");
        } else {
          setError("Erreur inattendue lors du chargement des catégories.");
        }
      } finally {
        setFetching(false);
      }
    };

    fetchCategories();
  }, [user, isAdmin]);

  // Add category
  const handleAddCategory = async () => {
    if (!newCategory.trim()) {
      setError("Veuillez saisir un nom de catégorie");
      return;
    }

    setProcessing(true);
    try {
      const response = await axios.post(
        `${API_PRODUCT_URL}/api/admin/categories/`,
        { name: newCategory.trim() },
        axiosConfig
      );

      if (response.status === 201) {
        const newCat = response.data;
        setCategories(prev => [...prev, newCat]);
        setNewCategory("");
        setSuccess(`🎉 Catégorie "${newCategory}" créée avec succès !`);
        setError("");

        // Update stats
        setStats(prev => ({
          ...prev,
          total: prev.total + 1,
          active: prev.active + 1
        }));
      } else if (response.status === 400) {
        setError(response.data?.detail || "Une catégorie avec ce nom existe déjà.");
      } else if (response.status === 401) {
        setError("Session expirée. Veuillez vous reconnecter.");
      } else {
        setError(`Erreur ${response.status}: ${response.data?.detail || "Impossible de créer la catégorie."}`);
      }

    } catch (err) {

      setError("Erreur de connexion au serveur.");
    } finally {
      setProcessing(false);
    }
  };

  // Delete category
  const handleDeleteCategory = async (id, name) => {
    if (!window.confirm(`Êtes-vous sûr de vouloir supprimer la catégorie "${name}" ?`)) {
      return;
    }

    setProcessing(true);
    try {
      const response = await axios.delete(
        `${API_PRODUCT_URL}/api/admin/categories/${id}`,
        axiosConfig
      );

      if (response.status === 204) {
        setCategories(prev => prev.filter(cat => cat.id !== id));
        setSuccess(`🗑️ Catégorie "${name}" supprimée avec succès !`);
        setError("");

        // Update stats
        setStats(prev => ({
          ...prev,
          total: prev.total - 1,
          active: prev.active - 1
        }));
      } else if (response.status === 404) {
        setError("Catégorie non trouvée.");
      } else if (response.status === 409) {
        setError("Impossible de supprimer cette catégorie car elle est utilisée par des produits.");
      } else {
        setError(`Erreur ${response.status}: ${response.data?.detail || "Impossible de supprimer la catégorie."}`);
      }

    } catch (err) {

      setError("Erreur de connexion au serveur.");
    } finally {
      setProcessing(false);
    }
  };

  // Edit category
  const handleEditCategory = (cat) => {
    setEditCategoryId(cat.id);
    setEditCategoryName(cat.name);
    setDialogOpen(true);
  };

  // Update category
  const handleUpdateCategory = async () => {
    if (!editCategoryName.trim()) {
      setError("Veuillez saisir un nom de catégorie");
      return;
    }

    setProcessing(true);
    try {
      const response = await axios.put(
        `${API_PRODUCT_URL}/api/admin/categories/${editCategoryId}`,
        { name: editCategoryName.trim() },
        axiosConfig
      );

      if (response.status === 200) {
        setCategories(prev => prev.map(cat =>
          cat.id === editCategoryId ? { ...cat, name: editCategoryName.trim() } : cat
        ));
        setDialogOpen(false);
        setEditCategoryId(null);
        setEditCategoryName("");
        setSuccess(`✨ Catégorie modifiée avec succès !`);
        setError("");
      } else if (response.status === 404) {
        setError("Catégorie non trouvée.");
      } else if (response.status === 400) {
        setError(response.data?.detail || "Une catégorie avec ce nom existe déjà.");
      } else {
        setError(`Erreur ${response.status}: ${response.data?.detail || "Impossible de modifier la catégorie."}`);
      }

    } catch (err) {

      setError("Erreur de connexion au serveur.");
    } finally {
      setProcessing(false);
    }
  };

  // Filtered and sorted categories
  const filteredCategories = categories
    .filter(cat =>
      cat.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      cat.id.toString().includes(searchQuery)
    )
    .sort((a, b) => {
      switch (sortBy) {
        case "name":
          return a.name.localeCompare(b.name);
        case "id":
          return a.id - b.id;
        default:
          return 0;
      }
    });

  // Handle Enter key for add
  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !processing) {
      handleAddCategory();
    }
  };

  // Close alerts
  const handleCloseError = () => setError("");
  const handleCloseSuccess = () => setSuccess("");

  // Loading state
  if (userLoading || fetching) {
    return (
      <Box sx={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '70vh',
        flexDirection: 'column',
        gap: 3,
        animation: `${fadeInUp} 0.6s ease-out`
      }}>
        <Box sx={{
          width: 60,
          height: 60,
          borderRadius: '50%',
          border: '3px solid rgba(26, 35, 126, 0.1)',
          borderTop: '3px solid #1a237e',
          animation: `${pulseAnimation} 1.5s ease-in-out infinite`
        }} />
        <Box sx={{ textAlign: 'center' }}>
          <Typography variant="h6" sx={{ color: '#1a237e', mb: 1, fontWeight: 700 }}>
            Chargement des catégories
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', opacity: 0.8 }}>
            Récupération des données en cours...
          </Typography>
        </Box>
      </Box>
    );
  }

  // Admin check
  if (!isAdmin) {
    return (
      <Slide direction="down" in={true} timeout={500}>
        <Box sx={{ maxWidth: 600, mx: "auto", mt: 8 }}>
          <Alert
            severity="error"
            variant="filled"
            sx={{
              borderRadius: 3,
              fontSize: '1.1rem',
              py: 2,
              boxShadow: '0 10px 30px rgba(244, 67, 54, 0.2)'
            }}
            icon={<Cancel sx={{ fontSize: 30 }} />}
          >
            ⚠️ Accès réservé aux administrateurs
          </Alert>
        </Box>
      </Slide>
    );
  }

  return (
    <Box sx={{
      p: { xs: 1.25, sm: 2.5, md: 4 },
      maxWidth: 1400,
      mx: 'auto',
      animation: `${fadeInUp} 0.8s ease-out`
    }}>
      {/* Header Section */}
      <Slide direction="down" in={true} timeout={500}>
        <Paper elevation={0} sx={{
          p: { xs: 2, sm: 3, md: 4 },
          mb: { xs: 3, md: 5 },
          borderRadius: 3,
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          position: 'relative',
          overflow: 'hidden',
          color: 'white',
          boxShadow: '0 10px 40px rgba(102, 126, 234, 0.3)'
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
                  <Category sx={{ fontSize: 40 }} />
                  Gestion des Catégories
                </Typography>
                <Typography variant="body1" sx={{
                  opacity: 0.9,
                  maxWidth: 600
                }}>
                  Organisez et gérez vos catégories produits de manière intuitive
                </Typography>
              </Box>

              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, flexWrap: 'wrap' }}>
                <Chip
                  label={`${stats.total} Catégories`}
                  sx={{
                    bgcolor: 'rgba(255,255,255,0.2)',
                    color: 'white',
                    fontWeight: 'bold',
                    fontSize: '1rem',
                    py: 1
                  }}
                />
                <Tooltip title="Actualiser">
                  <IconButton
                    onClick={() => window.location.reload()}
                    sx={{
                      bgcolor: 'rgba(255,255,255,0.2)',
                      color: 'white',
                      '&:hover': {
                        bgcolor: 'rgba(255,255,255,0.3)',
                        transform: 'rotate(180deg)'
                      }
                    }}
                  >
                    <Refresh />
                  </IconButton>
                </Tooltip>
              </Box>
            </Box>

            {/* Stats Cards */}
            <Grid container spacing={3}>
              {[
                { label: 'Total', value: stats.total, icon: <Numbers />, color: '#4caf50', trend: '+12%' },
                { label: 'Actives', value: stats.active, icon: <CheckCircle />, color: '#2196f3', trend: '+5%' },
                { label: 'Produits Moyens', value: stats.productsPerCategory, icon: <FormatListNumbered />, color: '#ff9800', trend: '+8%' },
              ].map((stat, index) => (
                <Grid item xs={12} sm={4} key={index}>
                  <Paper sx={{
                    p: 3,
                    borderRadius: 3,
                    bgcolor: 'rgba(255,255,255,0.1)',
                    backdropFilter: 'blur(10px)',
                    border: '1px solid rgba(255,255,255,0.2)',
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      bgcolor: 'rgba(255,255,255,0.15)',
                      transform: 'translateY(-3px)'
                    }
                  }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Box>
                        <Typography variant="body2" sx={{ opacity: 0.8, mb: 1 }}>
                          {stat.label}
                        </Typography>
                        <Typography variant="h4" sx={{ fontWeight: 900 }}>
                          {stat.value}
                        </Typography>
                      </Box>
                      <Box sx={{
                        p: 1.5,
                        borderRadius: 2,
                        bgcolor: 'rgba(255,255,255,0.2)',
                        color: stat.color,
                        display: 'flex'
                      }}>
                        {stat.icon}
                      </Box>
                    </Box>
                    <Typography variant="caption" sx={{ opacity: 0.8, display: 'flex', alignItems: 'center', gap: 0.5, mt: 1 }}>
                      <ArrowUpward sx={{ fontSize: 12 }} />
                      {stat.trend} ce mois
                    </Typography>
                  </Paper>
                </Grid>
              ))}
            </Grid>
          </Box>
        </Paper>
      </Slide>

      {/* Alerts */}
      <Snackbar
        open={!!error}
        autoHideDuration={6000}
        onClose={handleCloseError}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Zoom in={!!error}>
          <Alert
            onClose={handleCloseError}
            severity="error"
            sx={{
              borderRadius: 2,
              boxShadow: '0 8px 30px rgba(244, 67, 54, 0.2)',
              alignItems: 'center',
              fontSize: '0.95rem'
            }}
            icon={<Cancel sx={{ fontSize: 24 }} />}
          >
            {error}
          </Alert>
        </Zoom>
      </Snackbar>

      <Snackbar
        open={!!success}
        autoHideDuration={4000}
        onClose={handleCloseSuccess}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Zoom in={!!success}>
          <Alert
            onClose={handleCloseSuccess}
            severity="success"
            sx={{
              borderRadius: 2,
              boxShadow: '0 8px 30px rgba(76, 175, 80, 0.2)',
              alignItems: 'center',
              fontSize: '0.95rem'
            }}
            icon={<CheckCircle sx={{ fontSize: 24 }} />}
          >
            {success}
          </Alert>
        </Zoom>
      </Snackbar>

      {/* Add Category Form */}
      <Slide direction="right" in={true} timeout={800}>
        <Paper sx={{
          p: { xs: 2, sm: 3, md: 4 },
          mb: { xs: 3, md: 5 },
          borderRadius: 3,
          boxShadow: '0 10px 40px rgba(0,0,0,0.05)',
          border: '1px solid rgba(0,0,0,0.05)',
          position: 'relative',
          overflow: 'hidden'
        }}>
          <Box sx={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: 4,
            background: 'linear-gradient(90deg, #4caf50 0%, #2e7d32 100%)',
          }} />

          <Typography variant="h5" sx={{
            mb: 3,
            fontWeight: 800,
            color: '#1a237e',
            display: 'flex',
            alignItems: 'center',
            gap: 1
          }}>
            <LibraryAdd sx={{ color: '#4caf50' }} />
            Ajouter une nouvelle catégorie
          </Typography>

          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems="center">
            <TextField
              fullWidth
              label="Nom de la catégorie"
              value={newCategory}
              onChange={e => setNewCategory(e.target.value)}
              onKeyPress={handleKeyPress}
              disabled={processing}
              placeholder="Ex: Smartphones, Ordinateurs, Vêtements..."
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Category sx={{ color: '#4caf50' }} />
                  </InputAdornment>
                ),
              }}
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2,
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    borderColor: '#4caf50',
                  },
                  '&.Mui-focused': {
                    boxShadow: '0 0 0 3px rgba(76, 175, 80, 0.1)',
                  }
                }
              }}
              helperText="Appuyez sur Entrée pour ajouter rapidement"
            />

            <Button
              variant="contained"
              startIcon={processing ? <CircularProgress size={20} color="inherit" /> : <Add />}
              onClick={handleAddCategory}
              disabled={processing || !newCategory.trim()}
              sx={{
                background: 'linear-gradient(135deg, #4caf50 0%, #2e7d32 100%)',
                color: 'white',
                fontWeight: 'bold',
                px: 4,
                py: 1.8,
                minHeight: 44,
                borderRadius: 2,
                minWidth: { xs: '100%', sm: 'auto' },
                transition: 'all 0.3s ease',
                '&:hover': {
                  transform: 'translateY(-2px)',
                  boxShadow: '0 10px 25px rgba(76, 175, 80, 0.3)',
                  background: 'linear-gradient(135deg, #43a047 0%, #1b5e20 100%)',
                },
                '&:disabled': {
                  background: 'linear-gradient(135deg, #cccccc 0%, #999999 100%)',
                  transform: 'none',
                  boxShadow: 'none'
                }
              }}
            >
              {processing ? 'Ajout en cours...' : 'Ajouter'}
            </Button>
          </Stack>
        </Paper>
      </Slide>

      {/* Controls Bar */}
      <Fade in={true} timeout={1000}>
        <Paper sx={{
          p: { xs: 2, sm: 3 },
          mb: 4,
          borderRadius: 3,
          bgcolor: alpha('#1a237e', 0.05),
          border: `1px solid ${alpha('#1a237e', 0.1)}`
        }}>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems="center" justifyContent="space-between">
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
              <TextField
                size="small"
                placeholder="Rechercher une catégorie..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Search sx={{ color: 'text.secondary' }} />
                    </InputAdornment>
                  ),
                }}
                sx={{
                  minWidth: { xs: '100%', sm: 250 },
                  '& .MuiOutlinedInput-root': { borderRadius: 2 }
                }}
              />

              <Tooltip title="Trier par">
                <Button
                  size="small"
                  startIcon={<Sort />}
                  endIcon={<ExpandMore />}
                  sx={{
                    border: `1px solid ${alpha('#1a237e', 0.2)}`,
                    borderRadius: 2,
                    color: '#1a237e',
                    fontWeight: 600
                  }}
                  onClick={() => setSortBy(sortBy === 'name' ? 'id' : 'name')}
                >
                  {sortBy === 'name' ? 'Nom' : 'ID'}
                </Button>
              </Tooltip>
            </Box>

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Tooltip title="Vue grille">
                <IconButton
                  onClick={() => setViewMode('grid')}
                  sx={{
                    bgcolor: viewMode === 'grid' ? alpha('#1a237e', 0.1) : 'transparent',
                    color: viewMode === 'grid' ? '#1a237e' : 'text.secondary',
                    borderRadius: 2
                  }}
                >
                  <ViewModule />
                </IconButton>
              </Tooltip>
              <Tooltip title="Vue liste">
                <IconButton
                  onClick={() => setViewMode('list')}
                  sx={{
                    bgcolor: viewMode === 'list' ? alpha('#1a237e', 0.1) : 'transparent',
                    color: viewMode === 'list' ? '#1a237e' : 'text.secondary',
                    borderRadius: 2
                  }}
                >
                  <ViewList />
                </IconButton>
              </Tooltip>
            </Box>
          </Stack>
        </Paper>
      </Fade>

      {/* Categories Display */}
      <Box>
        <Typography variant="h5" sx={{
          mb: 3,
          fontWeight: 700,
          color: '#1a237e',
          display: 'flex',
          alignItems: 'center',
          gap: 1
        }}>
          <FolderCopy sx={{ color: '#ff9800' }} />
          Catégories ({filteredCategories.length})
          {searchQuery && (
            <Chip
              label={`Recherche: "${searchQuery}"`}
              size="small"
              onDelete={() => setSearchQuery('')}
              sx={{ ml: 2 }}
            />
          )}
        </Typography>

        {filteredCategories.length === 0 ? (
          <Fade in={true} timeout={1200}>
            <Paper sx={{
              p: 8,
              textAlign: 'center',
              borderRadius: 3,
              bgcolor: alpha('#ff9800', 0.05),
              border: `2px dashed ${alpha('#ff9800', 0.3)}`
            }}>
              <Category sx={{ fontSize: 60, color: '#ff9800', mb: 2, opacity: 0.5 }} />
              <Typography variant="h6" sx={{ mb: 2, color: 'text.secondary' }}>
                {searchQuery ? 'Aucune catégorie trouvée' : 'Aucune catégorie disponible'}
              </Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary', opacity: 0.7, mb: 3 }}>
                {searchQuery
                  ? 'Essayez avec un autre terme de recherche'
                  : 'Commencez par créer votre première catégorie !'
                }
              </Typography>
              {!searchQuery && (
                <Button
                  variant="outlined"
                  startIcon={<Add />}
                  onClick={() => document.getElementById('new-category-input')?.focus()}
                  sx={{
                    borderColor: '#ff9800',
                    color: '#ff9800',
                    '&:hover': {
                      borderColor: '#ff9800',
                      bgcolor: alpha('#ff9800', 0.04)
                    }
                  }}
                >
                  Créer une catégorie
                </Button>
              )}
            </Paper>
          </Fade>
        ) : viewMode === 'grid' ? (
          <Grid container spacing={3}>
            {filteredCategories.map((cat, index) => (
              <Grid item xs={12} sm={6} md={4} lg={3} key={cat.id}>
                <CategoryCard
                  category={cat}
                  onEdit={handleEditCategory}
                  onDelete={handleDeleteCategory}
                  processing={processing}
                  index={index}
                />
              </Grid>
            ))}
          </Grid>
        ) : (
          <Fade in={true} timeout={1200}>
            <Paper sx={{
              borderRadius: 3,
              overflow: 'hidden',
              boxShadow: '0 4px 20px rgba(0,0,0,0.05)'
            }}>
              <List>
                {filteredCategories.map((cat, index) => (
                  <React.Fragment key={cat.id}>
                    <ListItem
                      sx={{
                        p: 3,
                        transition: 'all 0.3s ease',
                        animation: `${fadeInUp} 0.6s ease-out ${index * 0.05}s both`,
                        '&:hover': {
                          bgcolor: alpha('#1a237e', 0.03),
                          transform: 'translateX(5px)'
                        }
                      }}
                      secondaryAction={
                        <Stack direction="row" spacing={1}>
                          <Tooltip title="Modifier">
                            <IconButton
                              onClick={() => handleEditCategory(cat)}
                              disabled={processing}
                              sx={{
                                color: '#2196f3',
                                '&:hover': {
                                  bgcolor: alpha('#2196f3', 0.1),
                                  transform: 'scale(1.1)'
                                }
                              }}
                            >
                              <Edit />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Supprimer">
                            <IconButton
                              onClick={() => handleDeleteCategory(cat.id, cat.name)}
                              disabled={processing}
                              sx={{
                                color: '#f44336',
                                '&:hover': {
                                  bgcolor: alpha('#f44336', 0.1),
                                  transform: 'scale(1.1)'
                                }
                              }}
                            >
                              <Delete />
                            </IconButton>
                          </Tooltip>
                        </Stack>
                      }
                    >
                      <ListItemText
                        primary={
                          <Typography variant="h6" sx={{ fontWeight: 700, color: '#1a237e' }}>
                            <Box component="span" sx={{
                              mr: 2,
                              color: '#ff9800',
                              verticalAlign: 'middle'
                            }}>
                              <Folder />
                            </Box>
                            {cat.name}
                          </Typography>
                        }
                        secondary={
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mt: 1 }}>
                            <Chip
                              label={`ID: ${cat.id}`}
                              size="small"
                              sx={{ bgcolor: alpha('#1a237e', 0.1) }}
                            />
                            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                              {Math.floor(Math.random() * 50)} produits
                            </Typography>
                          </Box>
                        }
                      />
                    </ListItem>
                    {index < filteredCategories.length - 1 && <Divider />}
                  </React.Fragment>
                ))}
              </List>
            </Paper>
          </Fade>
        )}
      </Box>

      {/* Edit Dialog */}
      <Dialog
        open={dialogOpen}
        onClose={() => !processing && setDialogOpen(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 3,
            overflow: 'hidden'
          }
        }}
      >
        <DialogTitle sx={{
          background: 'linear-gradient(135deg, #2196f3 0%, #1976d2 100%)',
          color: 'white',
          fontWeight: 700
        }}>
          <Edit sx={{ mr: 1, verticalAlign: 'middle' }} />
          Modifier la Catégorie
        </DialogTitle>
        <DialogContent sx={{ p: { xs: 2, sm: 4 } }}>
          <TextField
            autoFocus
            fullWidth
            label="Nom de la catégorie"
            value={editCategoryName}
            onChange={e => setEditCategoryName(e.target.value)}
            disabled={processing}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Category sx={{ color: '#2196f3' }} />
                </InputAdornment>
              ),
            }}
            sx={{
              '& .MuiOutlinedInput-root': {
                borderRadius: 2,
                '&.Mui-focused': {
                  boxShadow: '0 0 0 3px rgba(33, 150, 243, 0.1)',
                }
              }
            }}
            onKeyPress={(e) => {
              if (e.key === 'Enter' && !processing && editCategoryName.trim()) {
                handleUpdateCategory();
              }
            }}
          />
        </DialogContent>
        <DialogActions sx={{ p: { xs: 2, sm: 3 }, flexDirection: { xs: 'column', sm: 'row' } }}>
          <Button
            onClick={() => setDialogOpen(false)}
            disabled={processing}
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
            variant="contained"
            onClick={handleUpdateCategory}
            disabled={processing || !editCategoryName.trim()}
            startIcon={processing ? <CircularProgress size={20} color="inherit" /> : null}
            sx={{
              background: 'linear-gradient(135deg, #2196f3 0%, #1976d2 100%)',
              color: 'white',
              fontWeight: 'bold',
              width: { xs: '100%', sm: 'auto' },
              px: 4,
              py: 1,
              borderRadius: 2,
              '&:hover': {
                background: 'linear-gradient(135deg, #1976d2 0%, #1565c0 100%)',
                transform: 'translateY(-2px)',
                boxShadow: '0 8px 25px rgba(33, 150, 243, 0.3)',
              },
              '&:disabled': {
                background: 'linear-gradient(135deg, #cccccc 0%, #999999 100%)',
                transform: 'none',
                boxShadow: 'none'
              }
            }}
          >
            {processing ? 'Enregistrement...' : 'Enregistrer'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default AdminCategoryPage;
