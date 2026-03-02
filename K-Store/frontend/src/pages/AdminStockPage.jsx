import React, { useEffect, useState, useContext, useRef } from "react";
import axios from "axios";
import { UserContext } from "../Context/UserContext";
import {
  Box,
  Typography,
  Paper,
  Alert,
  CircularProgress,
  List,
  ListItem,
  ListItemText,
  IconButton,
  TextField,
  Tooltip,
  Fade,
  alpha,
  InputAdornment,
  Grid,
  Card,
  CardContent,
  Chip,
  Button,
  Stack,
  Snackbar,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Avatar,
  Badge,
  Select,
  MenuItem,
  InputLabel,
  FormControl,
  LinearProgress
} from "@mui/material";
import {
  Edit as EditIcon,
  Save as SaveIcon,
  Cancel as CancelIcon,
  Search as SearchIcon,
  Inventory as InventoryIcon,
  AttachMoney as AttachMoneyIcon,
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  Refresh as RefreshIcon,
  Warning as WarningIcon,
  CheckCircle as CheckCircleIcon,
  Error as ErrorIcon,
  Download as DownloadIcon,
  Print as PrintIcon,
  Storefront as StorefrontIcon,
  BarChart as BarChartIcon,
  Category as CategoryIcon,
  Inventory2 as Inventory2Icon,
  Visibility as VisibilityIcon,
  Replay as ReplayIcon
} from "@mui/icons-material";
import { keyframes } from "@emotion/react";

// ==================== ANIMATIONS ====================
const floatAnimation = keyframes`
  0% { transform: translateY(0px); }
  50% { transform: translateY(-8px); }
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
      ...sx
    }}
  >
    {children}
  </Paper>
);

const StatsCard = ({ title, value, icon, color, trend, delay = 0 }) => {
  const cardRef = useRef(null);

  return (
    <Box sx={{ height: '100%', opacity: 0, animation: `${fadeInUp} 0.6s ease-out ${delay}ms forwards` }}>
      <Card
        ref={cardRef}
        sx={{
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
        }}
      >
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
};

// ==================== MAIN COMPONENT ====================
const AdminStockPage = () => {
  const { user, isAdmin, isSuperAdmin, loading: userLoading } = useContext(UserContext);
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [fetching, setFetching] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [newQuantity, setNewQuantity] = useState("");

  // Filters and search
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [lowStockOnly, setLowStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState("name");
  const [viewMode, setViewMode] = useState("list");

  // Pagination for table view
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // Stats
  const [stats, setStats] = useState({
    totalProducts: 0,
    lowStockCount: 0,
    outOfStockCount: 0,
    totalStockValue: 0,
    averageStock: 0
  });

  const categories = [
    { id: 1, name: "Électronique" },
    { id: 2, name: "Vêtements" },
    { id: 3, name: "Alimentation" },
    { id: 4, name: "Maison" },
    { id: 5, name: "Sport" }
  ];

  const API_PRODUCT_URL = import.meta.env.VITE_API_PRODUCT_URL;

  // Fetch products
  useEffect(() => {
    const fetchProducts = async () => {
      if (!isAdmin && !isSuperAdmin) {
        setFetching(false);
        return;
      }

      try {
        setRefreshing(true);
        const res = await axios.get(`${API_PRODUCT_URL}/api/admin/products`, {
          headers: { Authorization: `Bearer ${user?.token}` }
        });

        const productsData = Array.isArray(res.data) ? res.data : [];
        setProducts(productsData);
        setFilteredProducts(productsData);

        calculateStats(productsData);
        setError("");
      } catch (err) {

        setError("Impossible de charger les produits.");
      } finally {
        setFetching(false);
        setRefreshing(false);
      }
    };

    if (!userLoading && user?.token) {
      fetchProducts();
    }
  }, [user, isAdmin, isSuperAdmin, userLoading]);

  // Apply filters whenever dependencies change
  useEffect(() => {
    if (products.length === 0) return;

    let filtered = [...products];

    // Search filter
    if (searchQuery) {
      filtered = filtered.filter(product =>
        product.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.description?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Category filter
    if (selectedCategory) {
      filtered = filtered.filter(product =>
        product.id_categorie === parseInt(selectedCategory)
      );
    }

    // Low stock filter
    if (lowStockOnly) {
      filtered = filtered.filter(product =>
        product.quantity <= 10 && product.quantity > 0
      );
    }

    // Sorting
    filtered.sort((a, b) => {
      switch (sortBy) {
        case "name":
          return (a.name || "").localeCompare(b.name || "");
        case "quantity_asc":
          return (a.quantity || 0) - (b.quantity || 0);
        case "quantity_desc":
          return (b.quantity || 0) - (a.quantity || 0);
        case "price_asc":
          return (a.price || 0) - (b.price || 0);
        case "price_desc":
          return (b.price || 0) - (a.price || 0);
        default:
          return 0;
      }
    });

    setFilteredProducts(filtered);
  }, [products, searchQuery, selectedCategory, lowStockOnly, sortBy]);

  // Calculate statistics
  const calculateStats = (productsData) => {
    const lowStockCount = productsData.filter(p => p.quantity > 0 && p.quantity <= 10).length;
    const outOfStockCount = productsData.filter(p => p.quantity <= 0).length;
    const totalStockValue = productsData.reduce((sum, p) => sum + (p.price || 0) * (p.quantity || 0), 0);
    const totalQuantity = productsData.reduce((sum, p) => sum + (p.quantity || 0), 0);
    const averageStock = productsData.length > 0 ? Math.round(totalQuantity / productsData.length) : 0;

    setStats({
      totalProducts: productsData.length,
      lowStockCount,
      outOfStockCount,
      totalStockValue,
      averageStock
    });
  };

  const handleEditClick = (prod) => {
    setEditingId(prod.id);
    setNewQuantity(prod.quantity?.toString() || "0");
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setNewQuantity("");
  };

  const handleSaveClick = async (prod) => {
    const quantityNum = parseInt(newQuantity, 10);
    if (isNaN(quantityNum) || quantityNum < 0) {
      setError("La quantité doit être un nombre positif.");
      return;
    }

    try {
      await axios.patch(
        `${API_PRODUCT_URL}/api/admin/products/${prod.id}/stock`,
        { quantity: quantityNum },
        { headers: { Authorization: `Bearer ${user?.token}` } }
      );

      const updatedProducts = products.map(p =>
        p.id === prod.id ? { ...p, quantity: quantityNum } : p
      );
      setProducts(updatedProducts);
      calculateStats(updatedProducts);

      setEditingId(null);
      setNewQuantity("");
      setError("");
      setSuccess(`✅ Stock de "${prod.name}" mis à jour : ${quantityNum} unités`);

      setTimeout(() => setSuccess(""), 4000);
    } catch (err) {

      setError("Impossible de mettre à jour la quantité en stock.");
    }
  };

  const handleRefresh = () => {
    window.location.reload();
  };

  const handleExportCSV = () => {
    const csvContent = "data:text/csv;charset=utf-8,"
      + ["Nom,Quantité,Prix,Catégorie,Statut"]
        .concat(filteredProducts.map(p =>
          `"${p.name}",${p.quantity || 0},${p.price || 0},"${categories.find(c => c.id === p.id_categorie)?.name || 'N/A'}","${getStockStatus(p.quantity)}"`
        ).join("\n"));

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `stock_export_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setSuccess("📄 Export CSV généré avec succès !");
    setTimeout(() => setSuccess(""), 3000);
  };

  const getStockStatus = (quantity) => {
    quantity = quantity || 0;
    if (quantity <= 0) return "Rupture de stock";
    if (quantity <= 5) return "Stock très faible";
    if (quantity <= 10) return "Stock faible";
    if (quantity <= 20) return "Stock moyen";
    return "Stock bon";
  };

  const getStockColor = (quantity) => {
    quantity = quantity || 0;
    if (quantity <= 0) return "#f44336";
    if (quantity <= 5) return "#ff5722";
    if (quantity <= 10) return "#ff9800";
    if (quantity <= 20) return "#ffc107";
    return "#4caf50";
  };

  const getStockIcon = (quantity) => {
    quantity = quantity || 0;
    if (quantity <= 0) return <ErrorIcon sx={{ color: getStockColor(quantity) }} />;
    if (quantity <= 10) return <WarningIcon sx={{ color: getStockColor(quantity) }} />;
    return <CheckCircleIcon sx={{ color: getStockColor(quantity) }} />;
  };

  // Handle pagination
  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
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
        height: '80vh',
        flexDirection: 'column',
        gap: 3,
        background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)'
      }}>
        <Box sx={{
          width: 80,
          height: 80,
          borderRadius: '50%',
          border: '4px solid rgba(26, 35, 126, 0.1)',
          borderTop: '4px solid #1a237e',
          animation: `${pulseAnimation} 1.5s ease-in-out infinite`
        }} />
        <Box sx={{ textAlign: 'center' }}>
          <Typography variant="h5" sx={{
            color: '#1a237e',
            mb: 1,
            fontWeight: 800
          }}>
            Chargement du dashboard stock
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', opacity: 0.8 }}>
            Analyse des données en cours...
          </Typography>
        </Box>
      </Box>
    );
  }

  // Permission check
  if (!isAdmin && !isSuperAdmin) {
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
            Cette section est réservée aux administrateurs et super administrateurs.
          </Typography>
          <Button
            variant="contained"
            startIcon={<RefreshIcon />}
            onClick={() => window.history.back()}
            sx={{
              background: 'linear-gradient(45deg, #f44336, #d32f2f)',
              borderRadius: 2,
              px: 4,
              py: 1.5,
              fontWeight: 'bold',
              '&:hover': {
                background: 'linear-gradient(45deg, #d32f2f, #c62828)',
                transform: 'translateY(-2px)'
              }
            }}
          >
            Retour à l'accueil
          </Button>
        </GlassCard>
      </Box>
    );
  }

  return (
    <Box sx={{
      p: { xs: 1.25, sm: 2.5, md: 4 },
      maxWidth: 1600,
      mx: 'auto',
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #f8f9ff 0%, #f0f2fc 100%)'
    }}>
      {/* Header Section */}
      <GlassCard sx={{
        p: { xs: 2, sm: 3, md: 4 },
        mb: { xs: 3, md: 5 },
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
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
                <Inventory2Icon sx={{ fontSize: 40 }} />
                📊 Dashboard Stock
              </Typography>
              <Typography variant="body1" sx={{
                opacity: 0.9,
                maxWidth: 600
              }}>
                Gestion et analyse du stock en temps réel • Mise à jour instantanée
              </Typography>
            </Box>

            <Stack direction="row" spacing={1.25} flexWrap="wrap">
              <Tooltip title="Actualiser les données">
                <IconButton
                  onClick={handleRefresh}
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
            title: "Produits Totaux",
            value: stats.totalProducts,
            icon: <InventoryIcon sx={{ fontSize: 28, color: "#2196f3" }} />,
            color: "#2196f3",
            trend: { value: 12, label: "vs mois dernier" }
          },
          {
            title: "Stock Faible",
            value: stats.lowStockCount,
            icon: <WarningIcon sx={{ fontSize: 28, color: "#ff9800" }} />,
            color: "#ff9800",
            trend: { value: -5, label: "nécessite attention" }
          },
          {
            title: "Rupture Stock",
            value: stats.outOfStockCount,
            icon: <ErrorIcon sx={{ fontSize: 28, color: "#f44336" }} />,
            color: "#f44336",
            trend: { value: 3, label: "à réapprovisionner" }
          },
          {
            title: "Valeur Stock",
            value: `${stats.totalStockValue.toFixed(0)} FCFA`,
            icon: <AttachMoneyIcon sx={{ fontSize: 28, color: "#4caf50" }} />,
            color: "#4caf50",
            trend: { value: 8.5, label: "vs mois dernier" }
          },
          {
            title: "Stock Moyen",
            value: stats.averageStock,
            icon: <BarChartIcon sx={{ fontSize: 28, color: "#9c27b0" }} />,
            color: "#9c27b0",
            trend: { value: 2, label: "par produit" }
          },
          {
            title: "État Global",
            value: `${stats.totalProducts > 0 ? Math.round((1 - stats.outOfStockCount / stats.totalProducts) * 100) : 0}%`,
            icon: <CheckCircleIcon sx={{ fontSize: 28, color: "#00bcd4" }} />,
            color: "#00bcd4",
            trend: { value: 4, label: "amélioration" }
          }
        ].map((stat, index) => (
          <Grid item xs={12} sm={6} md={4} lg={2} key={index}>
            <StatsCard {...stat} delay={index * 100} />
          </Grid>
        ))}
      </Grid>

      {/* Controls Bar */}
      <GlassCard sx={{ p: { xs: 2, sm: 3 }, mb: 4 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={4}>
            <TextField
              fullWidth
              size="small"
              placeholder="Rechercher produit..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon sx={{ color: alpha('#667eea', 0.7) }} />
                  </InputAdornment>
                ),
              }}
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2,
                  '&:hover': {
                    boxShadow: '0 0 0 3px rgba(102, 126, 234, 0.1)'
                  }
                }
              }}
            />
          </Grid>

          <Grid item xs={12} md={8}>
            <Stack direction="row" spacing={2} alignItems="center" flexWrap="wrap" useFlexGap>
              <FormControl size="small" sx={{ minWidth: { xs: '100%', sm: 180 } }}>
                <InputLabel>Catégorie</InputLabel>
                <Select
                  value={selectedCategory}
                  label="Catégorie"
                  onChange={e => setSelectedCategory(e.target.value)}
                >
                  <MenuItem value="">Toutes catégories</MenuItem>
                  {categories.map(cat => (
                    <MenuItem key={cat.id} value={cat.id}>{cat.name}</MenuItem>
                  ))}
                </Select>
              </FormControl>

              <FormControl size="small" sx={{ minWidth: { xs: '100%', sm: 180 } }}>
                <InputLabel>Trier par</InputLabel>
                <Select
                  value={sortBy}
                  label="Trier par"
                  onChange={e => setSortBy(e.target.value)}
                >
                  <MenuItem value="name">Nom (A-Z)</MenuItem>
                  <MenuItem value="quantity_asc">Stock (Croissant)</MenuItem>
                  <MenuItem value="quantity_desc">Stock (Décroissant)</MenuItem>
                  <MenuItem value="price_asc">Prix (Croissant)</MenuItem>
                  <MenuItem value="price_desc">Prix (Décroissant)</MenuItem>
                </Select>
              </FormControl>

              <Chip
                label="Stock faible uniquement"
                icon={<WarningIcon />}
                onClick={() => setLowStockOnly(!lowStockOnly)}
                color={lowStockOnly ? "warning" : "default"}
                variant={lowStockOnly ? "filled" : "outlined"}
                sx={{
                  borderRadius: 2,
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              />

              <Box sx={{ display: 'flex', gap: 1, ml: { xs: 0, md: 'auto' } }}>
                <Tooltip title="Vue liste">
                  <IconButton
                    size="small"
                    onClick={() => setViewMode('list')}
                    sx={{
                      bgcolor: viewMode === 'list' ? alpha('#667eea', 0.1) : 'transparent',
                      color: viewMode === 'list' ? '#667eea' : 'text.secondary',
                      borderRadius: 2
                    }}
                  >
                    <VisibilityIcon />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Vue tableau">
                  <IconButton
                    size="small"
                    onClick={() => setViewMode('table')}
                    sx={{
                      bgcolor: viewMode === 'table' ? alpha('#667eea', 0.1) : 'transparent',
                      color: viewMode === 'table' ? '#667eea' : 'text.secondary',
                      borderRadius: 2
                    }}
                  >
                    <InventoryIcon />
                  </IconButton>
                </Tooltip>
              </Box>
            </Stack>
          </Grid>
        </Grid>
      </GlassCard>

      {/* Alerts */}
      <Snackbar
        open={!!error}
        autoHideDuration={6000}
        onClose={handleCloseError}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert
          onClose={handleCloseError}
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

      <Snackbar
        open={!!success}
        autoHideDuration={4000}
        onClose={handleCloseSuccess}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert
          onClose={handleCloseSuccess}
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

      {/* Products List/Table */}
      {filteredProducts.length === 0 ? (
        <GlassCard sx={{
          p: 8,
          textAlign: 'center',
          border: `2px dashed ${alpha('#ff9800', 0.3)}`
        }}>
          <InventoryIcon sx={{ fontSize: 80, color: alpha('#ff9800', 0.4), mb: 3 }} />
          <Typography variant="h5" sx={{ mb: 2, color: 'text.secondary', fontWeight: 700 }}>
            {searchQuery || lowStockOnly || selectedCategory ?
              'Aucun produit correspond aux critères' :
              'Aucun produit disponible'}
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', opacity: 0.7, mb: 4 }}>
            {searchQuery ?
              'Essayez avec d\'autres termes de recherche' :
              'Commencez par ajouter vos produits'}
          </Typography>
          {searchQuery && (
            <Button
              variant="outlined"
              startIcon={<ReplayIcon />}
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('');
                setLowStockOnly(false);
              }}
              sx={{
                borderColor: '#ff9800',
                color: '#ff9800',
                borderRadius: 2,
                px: 4,
                py: 1.5,
                fontWeight: 600,
                '&:hover': {
                  borderColor: '#ff9800',
                  bgcolor: alpha('#ff9800', 0.04)
                }
              }}
            >
              Réinitialiser les filtres
            </Button>
          )}
        </GlassCard>
      ) : viewMode === 'list' ? (
        // List View
        <GlassCard>
          <Box sx={{ p: 3, borderBottom: `1px solid ${alpha('#000', 0.05)}` }}>
            <Typography variant="h6" sx={{
              fontWeight: 700,
              color: '#1a237e',
              display: 'flex',
              alignItems: 'center',
              gap: 1
            }}>
              <InventoryIcon sx={{ color: '#ff9800' }} />
              Liste des Produits ({filteredProducts.length})
            </Typography>
          </Box>

          <List sx={{ p: 0 }}>
            {filteredProducts.map((prod, index) => (
              <ListItem
                key={prod.id}
                sx={{
                  p: { xs: 2, sm: 3 },
                  borderBottom: `1px solid ${alpha('#000', 0.05)}`,
                  animation: `${fadeInUp} 0.6s ease-out ${index * 0.05}s both`,
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    bgcolor: alpha('#667eea', 0.02),
                    transform: 'translateX(5px)'
                  },
                  '&:last-child': {
                    borderBottom: 'none'
                  }
                }}
              >
                <Box sx={{ display: 'flex', alignItems: { xs: 'flex-start', sm: 'center' }, gap: { xs: 1.5, sm: 3 }, width: '100%' }}>
                  {/* Product Image */}
                  <Avatar
                    src={prod.image_url}
                    alt={prod.name}
                    sx={{
                      width: 60,
                      height: 60,
                      borderRadius: 2,
                      boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
                    }}
                  >
                    <StorefrontIcon />
                  </Avatar>

                  {/* Product Info */}
                  <Box sx={{ flex: 1 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1, flexDirection: { xs: 'column', sm: 'row' }, gap: { xs: 1, sm: 0 } }}>
                      <Box>
                        <Typography variant="h6" sx={{
                          fontWeight: 700,
                          color: '#1a237e',
                          display: 'flex',
                          alignItems: 'center',
                          gap: 1
                        }}>
                          {prod.name}
                          {getStockIcon(prod.quantity || 0)}
                        </Typography>
                        <Typography variant="body2" sx={{
                          color: 'text.secondary',
                          display: 'flex',
                          alignItems: 'center',
                          gap: 1,
                          mt: 0.5
                        }}>
                          <CategoryIcon sx={{ fontSize: 14 }} />
                          {categories.find(c => c.id === prod.id_categorie)?.name || 'Non catégorisé'}
                          •
                          <AttachMoneyIcon sx={{ fontSize: 14 }} />
                          {parseFloat(prod.price || 0).toFixed(2)} FCFA
                        </Typography>
                      </Box>

                      <Box sx={{ textAlign: 'right' }}>
                        <Chip
                          label={getStockStatus(prod.quantity || 0)}
                          size="small"
                          sx={{
                            bgcolor: alpha(getStockColor(prod.quantity || 0), 0.1),
                            color: getStockColor(prod.quantity || 0),
                            fontWeight: 'bold',
                            mb: 1
                          }}
                        />
                        <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '0.875rem' }}>
                          Dernière mise à jour: Aujourd'hui
                        </Typography>
                      </Box>
                    </Box>

                    {/* Stock Bar and Actions */}
                    <Box sx={{
                      display: 'flex',
                      alignItems: { xs: 'stretch', sm: 'center' },
                      justifyContent: 'space-between',
                      flexDirection: { xs: 'column', sm: 'row' },
                      gap: 3,
                      mt: 2
                    }}>
                      <Box sx={{ flex: 1 }}>
                        <Box sx={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 2,
                          mb: 1
                        }}>
                          <Typography variant="body1" sx={{
                            fontWeight: 600,
                            color: getStockColor(prod.quantity || 0),
                            minWidth: 100
                          }}>
                            Stock: {editingId === prod.id ? (
                              <TextField
                                type="number"
                                value={newQuantity}
                                onChange={e => setNewQuantity(e.target.value)}
                                size="small"
                                sx={{
                                  width: 100,
                                  ml: 1,
                                  '& .MuiOutlinedInput-root': {
                                    borderRadius: 1
                                  }
                                }}
                                inputProps={{ min: 0 }}
                                autoFocus
                              />
                            ) : (
                              <Typography component="span" sx={{ fontWeight: 900 }}>
                                {prod.quantity || 0} unités
                              </Typography>
                            )}
                          </Typography>

                          <LinearProgress
                            variant="determinate"
                            value={Math.min(((prod.quantity || 0) / 100) * 100, 100)}
                            sx={{
                              flex: 1,
                              height: 8,
                              borderRadius: 4,
                              bgcolor: alpha(getStockColor(prod.quantity || 0), 0.2),
                              '& .MuiLinearProgress-bar': {
                                bgcolor: getStockColor(prod.quantity || 0),
                                borderRadius: 4
                              }
                            }}
                          />
                        </Box>
                      </Box>

                      <Box sx={{ display: 'flex', gap: 1 }}>
                        {editingId === prod.id ? (
                          <>
                            <Tooltip title="Sauvegarder">
                              <IconButton
                                onClick={() => handleSaveClick(prod)}
                                sx={{
                                  bgcolor: '#4caf50',
                                  color: 'white',
                                  '&:hover': {
                                    bgcolor: '#388e3c',
                                    transform: 'scale(1.1)'
                                  }
                                }}
                              >
                                <SaveIcon />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Annuler">
                              <IconButton
                                onClick={handleCancelEdit}
                                sx={{
                                  bgcolor: '#f44336',
                                  color: 'white',
                                  '&:hover': {
                                    bgcolor: '#d32f2f',
                                    transform: 'scale(1.1)'
                                  }
                                }}
                              >
                                <CancelIcon />
                              </IconButton>
                            </Tooltip>
                          </>
                        ) : (
                          <Tooltip title="Modifier le stock">
                            <IconButton
                              onClick={() => handleEditClick(prod)}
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
                              <EditIcon />
                            </IconButton>
                          </Tooltip>
                        )}
                      </Box>
                    </Box>
                  </Box>
                </Box>
              </ListItem>
            ))}
          </List>
        </GlassCard>
      ) : (
        // Table View
        <GlassCard>
          <TableContainer sx={{ overflowX: 'auto' }}>
            <Table sx={{ minWidth: 780 }}>
              <TableHead sx={{
                bgcolor: alpha('#1a237e', 0.05),
                '& th': {
                  fontWeight: 700,
                  color: '#1a237e',
                  fontSize: '0.95rem'
                }
              }}>
                <TableRow>
                  <TableCell>Produit</TableCell>
                  <TableCell align="center">Catégorie</TableCell>
                  <TableCell align="center">Prix</TableCell>
                  <TableCell align="center">Stock Actuel</TableCell>
                  <TableCell align="center">Statut</TableCell>
                  <TableCell align="center">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredProducts.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map((prod, index) => (
                  <TableRow
                    key={prod.id}
                    hover
                    sx={{
                      animation: `${fadeInUp} 0.6s ease-out ${index * 0.05}s both`,
                      '&:hover': { bgcolor: alpha('#667eea', 0.02) }
                    }}
                  >
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <Avatar
                          src={prod.image_url}
                          alt={prod.name}
                          sx={{ width: 50, height: 50, borderRadius: 2 }}
                        >
                          {!prod.image_url && <StorefrontIcon />}
                        </Avatar>
                        <Box>
                          <Typography variant="body1" sx={{ fontWeight: 600, color: '#1a237e' }}>
                            {prod.name}
                          </Typography>
                          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                            {prod.description?.substring(0, 40)}...
                          </Typography>
                        </Box>
                      </Box>
                    </TableCell>
                    <TableCell align="center">
                      <Chip
                        label={categories.find(c => c.id === prod.id_categorie)?.name || 'N/A'}
                        size="small"
                        sx={{
                          bgcolor: alpha('#9c27b0', 0.1),
                          color: '#9c27b0',
                          fontWeight: 600
                        }}
                      />
                    </TableCell>
                    <TableCell align="center">
                      <Typography variant="body1" sx={{ fontWeight: 700, color: '#4caf50' }}>
                        {parseFloat(prod.price || 0).toFixed(2)} FCFA
                      </Typography>
                    </TableCell>
                    <TableCell align="center">
                      {editingId === prod.id ? (
                        <TextField
                          type="number"
                          value={newQuantity}
                          onChange={e => setNewQuantity(e.target.value)}
                          size="small"
                          sx={{ width: 100 }}
                          inputProps={{ min: 0 }}
                          autoFocus
                        />
                      ) : (
                        <Badge
                          badgeContent={getStockIcon(prod.quantity || 0)}
                          color="default"
                          sx={{
                            '& .MuiBadge-badge': {
                              bgcolor: 'transparent',
                              color: getStockColor(prod.quantity || 0),
                              right: -5,
                              top: 5
                            }
                          }}
                        >
                          <Typography variant="h6" sx={{
                            fontWeight: 900,
                            color: getStockColor(prod.quantity || 0)
                          }}>
                            {prod.quantity || 0}
                          </Typography>
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell align="center">
                      <Chip
                        label={getStockStatus(prod.quantity || 0)}
                        size="small"
                        sx={{
                          bgcolor: alpha(getStockColor(prod.quantity || 0), 0.1),
                          color: getStockColor(prod.quantity || 0),
                          fontWeight: 'bold',
                          fontSize: '0.75rem'
                        }}
                      />
                    </TableCell>
                    <TableCell align="center">
                      <Stack direction="row" spacing={1} justifyContent="center">
                        {editingId === prod.id ? (
                          <>
                            <Tooltip title="Sauvegarder">
                              <IconButton
                                size="small"
                                onClick={() => handleSaveClick(prod)}
                                sx={{
                                  bgcolor: '#4caf50',
                                  color: 'white',
                                  '&:hover': { bgcolor: '#388e3c' }
                                }}
                              >
                                <SaveIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Annuler">
                              <IconButton
                                size="small"
                                onClick={handleCancelEdit}
                                sx={{
                                  bgcolor: '#f44336',
                                  color: 'white',
                                  '&:hover': { bgcolor: '#d32f2f' }
                                }}
                              >
                                <CancelIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          </>
                        ) : (
                          <Tooltip title="Modifier le stock">
                            <IconButton
                              size="small"
                              onClick={() => handleEditClick(prod)}
                              sx={{
                                color: '#2196f3',
                                '&:hover': {
                                  bgcolor: alpha('#2196f3', 0.1),
                                  transform: 'scale(1.1)'
                                }
                              }}
                            >
                              <EditIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        )}
                      </Stack>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
          <TablePagination
            component="div"
            count={filteredProducts.length}
            page={page}
            onPageChange={handleChangePage}
            rowsPerPage={rowsPerPage}
            onRowsPerPageChange={handleChangeRowsPerPage}
            rowsPerPageOptions={[5, 10, 25, 50]}
            labelRowsPerPage="Lignes par page:"
            sx={{
              borderTop: `1px solid ${alpha('#000', 0.05)}`,
              '& .MuiTablePagination-toolbar': {
                px: { xs: 1, sm: 2 }
              },
              '& .MuiTablePagination-selectLabel, & .MuiTablePagination-displayedRows': {
                color: '#1a237e',
                fontWeight: 600
              }
            }}
          />
        </GlassCard>
      )}

      {/* Footer Stats */}
      <Box sx={{ mt: 5, textAlign: 'center' }}>
        <Typography variant="body2" sx={{
          color: 'text.secondary',
          opacity: 0.7,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 1
        }}>
          <RefreshIcon sx={{ fontSize: 14 }} />
          Dernière mise à jour: {new Date().toLocaleTimeString()} •
          {filteredProducts.length} produits affichés sur {products.length} •
          Dashboard généré en temps réel
        </Typography>
      </Box>
    </Box>
  );
};

export default AdminStockPage;
