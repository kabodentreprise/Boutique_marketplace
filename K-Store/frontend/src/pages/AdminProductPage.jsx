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
  Select,
  MenuItem,
  InputLabel,
  FormControl,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Grid,
  Card,
  CardContent,
  CardMedia,
  Chip,
  Fade,
  Grow,
  Slide,
  Zoom,
  alpha,
  InputAdornment,
  Divider,
  Tooltip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Avatar,
  Badge,
  Rating,
  Snackbar, // IMPORT MANQUANT AJOUTÉ ICI
  useTheme,
  useMediaQuery
} from "@mui/material";
import {
  Edit,
  Delete,
  Add,
  AddCircle,
  Search,
  FilterList,
  Sort,
  Visibility,
  Inventory,
  AttachMoney,
  Category,
  Image,
  ShoppingCart,
  Star,
  StarBorder,
  TrendingUp,
  TrendingDown,
  Refresh,
  MoreVert,
  Download,
  Upload,
  Archive,
  LocalOffer,
  Storefront,
  QrCode,
  BarChart,
  ViewModule,
  ViewList,
  ExpandMore,
  CheckCircle,
  Cancel,
  DeleteForever,
  Save,
  Close,
  ArrowUpward,
  ArrowDownward,
  Inventory2,
  Numbers,
  PhotoCamera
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

// Product Card Component
const ProductCard = ({ product, categories, onEdit, onDelete, index }) => {
  const [hovered, setHovered] = useState(false);

  const getCategoryName = (categoryId) => {
    const category = categories.find(cat => cat.id === categoryId);
    return category ? category.name : "Non catégorisé";
  };

  const getStockColor = (quantity) => {
    if (quantity <= 0) return "#f44336";
    if (quantity <= 10) return "#ff9800";
    return "#4caf50";
  };

  const getStockLabel = (quantity) => {
    if (quantity <= 0) return "Rupture";
    if (quantity <= 10) return "Faible";
    return "Disponible";
  };

  return (
    <Grow in={true} timeout={600} style={{ transformOrigin: '0 0 0' }}>
      <Card
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        sx={{
          height: '100%',
          background: 'linear-gradient(135deg, #ffffff 0%, #f8f9ff 100%)',
          borderRadius: 3,
          border: '1px solid rgba(0,0,0,0.05)',
          position: 'relative',
          overflow: 'hidden',
          transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
          animation: `${fadeInUp} 0.6s ease-out ${index * 0.1}s both`,
          '&:hover': {
            transform: 'translateY(-8px)',
            boxShadow: '0 20px 40px rgba(102, 126, 234, 0.15)',
            borderColor: alpha('#667eea', 0.3),
            '& .product-image': {
              transform: 'scale(1.05)',
            },
            '& .product-actions': {
              opacity: 1,
              transform: 'translateY(0)',
            }
          },
          '@media (hover: none)': {
            '& .product-actions': {
              opacity: 1,
              transform: 'translateY(0)',
              background: 'linear-gradient(to top, rgba(0,0,0,0.52), transparent)'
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
          background: 'linear-gradient(90deg, #667eea 0%, #764ba2 100%)',
        }} />

        {/* Image Container */}
        <Box sx={{ position: 'relative', overflow: 'hidden', height: 200 }}>
          {product.image_url ? (
            <CardMedia
              component="img"
              className="product-image"
              image={product.image_url}
              alt={product.name}
              sx={{
                height: '100%',
                width: '100%',
                objectFit: 'cover',
                transition: 'transform 0.5s ease',
              }}
            />
          ) : (
            <Box
              sx={{
                height: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                bgcolor: alpha('#667eea', 0.1),
              }}
            >
              <Image sx={{ fontSize: 60, color: alpha('#667eea', 0.3) }} />
            </Box>
          )}

          {/* Stock Badge */}
          <Chip
            label={getStockLabel(product.quantity || 0)}
            size="small"
            sx={{
              position: 'absolute',
              top: 12,
              right: 12,
              bgcolor: getStockColor(product.quantity || 0),
              color: 'white',
              fontWeight: 'bold',
              boxShadow: '0 3px 10px rgba(0,0,0,0.2)',
            }}
          />

          {/* Quick Actions (shown on hover) */}
          <Box className="product-actions" sx={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            display: 'flex',
            gap: 1,
            p: 2,
            opacity: 0,
            transform: 'translateY(10px)',
            transition: 'all 0.3s ease',
            background: 'linear-gradient(to top, rgba(0,0,0,0.7), transparent)',
          }}>
            <Tooltip title="Voir détails">
              <IconButton
                size="small"
                sx={{
                  bgcolor: 'white',
                  color: '#667eea',
                  '&:hover': {
                    bgcolor: '#667eea',
                    color: 'white',
                  }
                }}
              >
                <Visibility fontSize="small" />
              </IconButton>
            </Tooltip>
            <Tooltip title="Modifier">
              <IconButton
                size="small"
                onClick={() => onEdit(product)}
                sx={{
                  bgcolor: 'white',
                  color: '#2196f3',
                  '&:hover': {
                    bgcolor: '#2196f3',
                    color: 'white',
                  }
                }}
              >
                <Edit fontSize="small" />
              </IconButton>
            </Tooltip>
            <Tooltip title="Supprimer">
              <IconButton
                size="small"
                onClick={() => onDelete(product.id)}
                sx={{
                  bgcolor: 'white',
                  color: '#f44336',
                  '&:hover': {
                    bgcolor: '#f44336',
                    color: 'white',
                  }
                }}
              >
                <Delete fontSize="small" />
              </IconButton>
            </Tooltip>
          </Box>
        </Box>

        <CardContent sx={{ p: 3 }}>
          {/* Category */}
          <Chip
            label={getCategoryName(product.id_categorie)}
            size="small"
            sx={{
              mb: 2,
              bgcolor: alpha('#9c27b0', 0.1),
              color: '#9c27b0',
              fontWeight: 'bold',
              fontSize: '0.75rem'
            }}
          />

          {/* Product Name */}
          <Typography variant="h6" sx={{
            fontWeight: 800,
            mb: 1,
            color: '#1a237e',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
            height: '3em',
            transition: 'all 0.3s ease',
            '&:hover': {
              color: '#667eea',
            }
          }}>
            {product.name}
          </Typography>

          {/* Description */}
          <Typography variant="body2" sx={{
            color: 'text.secondary',
            mb: 2,
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
            height: '2.8em',
            opacity: 0.8
          }}>
            {product.description || "Pas de description"}
          </Typography>

          {/* Price and Rating */}
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Typography variant="h5" sx={{ fontWeight: 900, color: '#1a237e' }}>
              {parseFloat(product.price || 0).toFixed(2)} FCFA
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <Star sx={{ fontSize: 16, color: '#ffb400' }} />
              <Typography variant="body2" sx={{ ml: 0.5, fontWeight: 600 }}>
                {Math.random() > 0.5 ? '4.5' : '5.0'}
              </Typography>
            </Box>
          </Box>

          {/* Stock Info */}
          <Box sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            p: 2,
            borderRadius: 2,
            bgcolor: alpha(getStockColor(product.quantity || 0), 0.1),
            border: `1px solid ${alpha(getStockColor(product.quantity || 0), 0.2)}`,
          }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Inventory sx={{ fontSize: 18, color: getStockColor(product.quantity || 0) }} />
              <Typography variant="body2" sx={{ fontWeight: 600, color: getStockColor(product.quantity || 0) }}>
                Stock: {product.quantity || 0}
              </Typography>
            </Box>
            {product.quantity > 0 && (
              <Chip
                size="small"
                label={`${Math.floor(Math.random() * 100)} vendus`}
                sx={{
                  bgcolor: alpha('#4caf50', 0.1),
                  color: '#4caf50',
                  fontWeight: 'bold',
                  fontSize: '0.7rem'
                }}
              />
            )}
          </Box>
        </CardContent>
      </Card>
    </Grow>
  );
};

// Main Component
const AdminProductPage = () => {
  const { user, isAdmin, loading: userLoading } = useContext(UserContext);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [fetching, setFetching] = useState(true);
  const [viewMode, setViewMode] = useState("grid");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [sortBy, setSortBy] = useState("name");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // New product form
  const [newProduct, setNewProduct] = useState({
    name: "",
    description: "",
    price: "",
    category_id: "",
    image: null,
    quantity: "",
    imagePreview: null
  });

  // Edit product form
  const [editProduct, setEditProduct] = useState({
    name: "",
    description: "",
    price: "",
    category_id: "",
    image: null,
    quantity: "",
    imagePreview: null
  });
  const [editProductId, setEditProductId] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [stats, setStats] = useState({
    total: 0,
    lowStock: 0,
    outOfStock: 0,
    totalValue: 0
  });
  const theme = useTheme();
  const isMobile = useMediaQuery("(max-width:768px)");

  // Configuration axios
  const axiosConfig = {
    headers: {
      Authorization: `Bearer ${user?.token}`,
      'Content-Type': 'application/json'
    }
  };

  // Fetch products and categories
  useEffect(() => {
    const fetchData = async () => {
      if (!isAdmin || !user?.token) {
        setFetching(false);
        return;
      }

      try {
        setFetching(true);
        const [prodRes, catRes] = await Promise.all([
          axios.get(`${API_PRODUCT_URL}/api/admin/products`, {
            headers: { Authorization: `Bearer ${user?.token}` }
          }),
          axios.get(`${API_PRODUCT_URL}/api/categories`, {
            headers: { Authorization: `Bearer ${user?.token}` }
          })
        ]);

        const productsData = Array.isArray(prodRes.data) ? prodRes.data : [];
        const categoriesData = Array.isArray(catRes.data) ? catRes.data : [];

        setProducts(productsData);
        setCategories(categoriesData);

        // Calculate stats
        const lowStock = productsData.filter(p => p.quantity > 0 && p.quantity <= 10).length;
        const outOfStock = productsData.filter(p => p.quantity <= 0).length;
        const totalValue = productsData.reduce((sum, p) => sum + (p.price || 0) * (p.quantity || 0), 0);

        setStats({
          total: productsData.length,
          lowStock,
          outOfStock,
          totalValue
        });

        setError("");
      } catch (err) {

        setError("Impossible de charger les produits ou les catégories.");
      } finally {
        setFetching(false);
      }
    };

    fetchData();
  }, [user, isAdmin]);

  // Handle image upload for new product
  const handleNewImageChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setNewProduct({
        ...newProduct,
        image: file,
        imagePreview: URL.createObjectURL(file)
      });
    }
  };

  // Handle image upload for edit product
  const handleEditImageChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setEditProduct({
        ...editProduct,
        image: file,
        imagePreview: URL.createObjectURL(file)
      });
    }
  };

  // Add product
  const handleAddProduct = async (e) => {
    e.preventDefault();
    if (!newProduct.name || !newProduct.price || !newProduct.category_id || !newProduct.image || newProduct.quantity === "") {
      setError("Tous les champs sont obligatoires, y compris l'image et la quantité en stock.");
      return;
    }

    setProcessing(true);
    try {
      const formData = new FormData();
      formData.append("name", newProduct.name);
      formData.append("description", newProduct.description || "");
      formData.append("price", parseFloat(newProduct.price));
      formData.append("category_id", newProduct.category_id);
      formData.append("image", newProduct.image);
      formData.append("quantity", parseInt(newProduct.quantity, 10));

      const res = await axios.post(`${API_PRODUCT_URL}/api/admin/products`, formData, {
        headers: {
          Authorization: `Bearer ${user?.token}`,
          "Content-Type": "multipart/form-data"
        }
      });

      setProducts([...products, res.data]);
      setNewProduct({
        name: "",
        description: "",
        price: "",
        category_id: "",
        image: null,
        quantity: "",
        imagePreview: null
      });
      setSuccess(`🎉 Produit "${res.data.name}" créé avec succès !`);
      setError("");

      // Update stats
      setStats(prev => ({
        ...prev,
        total: prev.total + 1
      }));
    } catch (err) {
      setError(`Erreur lors de la création du produit: ${err.response?.data?.detail || err.message}`);

    } finally {
      setProcessing(false);
    }
  };

  // Delete product
  const handleDeleteProduct = async (id) => {
    if (!window.confirm("Êtes-vous sûr de vouloir supprimer ce produit ?")) {
      return;
    }

    try {
      await axios.delete(`${API_PRODUCT_URL}/api/admin/products/${id}`, {
        headers: { Authorization: `Bearer ${user?.token}` }
      });
      setProducts(products.filter(prod => prod.id !== id));
      setSuccess("🗑️ Produit supprimé avec succès !");
      setError("");

      // Update stats
      setStats(prev => ({
        ...prev,
        total: prev.total - 1
      }));
    } catch (err) {
      setError(`Erreur lors de la suppression: ${err.response?.data?.detail || err.message}`);

    }
  };

  // Prepare edit product
  const handleEditProduct = (prod) => {
    setEditProduct({
      name: prod.name || "",
      description: prod.description || "",
      price: prod.price || "",
      category_id: prod.id_categorie || "",
      image: null,
      quantity: prod.quantity !== undefined ? String(prod.quantity) : "",
      imagePreview: prod.image_url || null
    });
    setEditProductId(prod.id);
    setDialogOpen(true);
  };

  // Update product
  const handleUpdateProduct = async (e) => {
    e.preventDefault();
    if (!editProductId) {
      setError("Produit à modifier non défini.");
      return;
    }

    setProcessing(true);
    try {
      const formData = new FormData();
      if (editProduct.name) formData.append("name", editProduct.name);
      if (editProduct.description) formData.append("description", editProduct.description);
      if (editProduct.price) formData.append("price", parseFloat(editProduct.price));
      if (editProduct.category_id) formData.append("category_id", editProduct.category_id);
      if (editProduct.quantity !== "") formData.append("quantity", parseInt(editProduct.quantity, 10));
      if (editProduct.image) formData.append("image", editProduct.image);

      const res = await axios.put(`${API_PRODUCT_URL}/api/admin/products/${editProductId}`, formData, {
        headers: {
          Authorization: `Bearer ${user?.token}`,
          "Content-Type": "multipart/form-data"
        }
      });

      setProducts(products.map(prod => prod.id === editProductId ? res.data : prod));
      setDialogOpen(false);
      setEditProductId(null);
      setEditProduct({
        name: "",
        description: "",
        price: "",
        category_id: "",
        image: null,
        quantity: "",
        imagePreview: null
      });
      setSuccess(`✨ Produit "${res.data.name}" modifié avec succès !`);
      setError("");
    } catch (err) {
      setError(`Erreur lors de la modification: ${err.response?.data?.detail || err.message}`);

    } finally {
      setProcessing(false);
    }
  };

  // Filtered products
  const filteredProducts = products
    .filter(product => {
      const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.description?.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = !selectedCategory || product.id_categorie === parseInt(selectedCategory);
      return matchesSearch && matchesCategory;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case "name":
          return a.name.localeCompare(b.name);
        case "price_asc":
          return (a.price || 0) - (b.price || 0);
        case "price_desc":
          return (b.price || 0) - (a.price || 0);
        case "quantity_asc":
          return (a.quantity || 0) - (b.quantity || 0);
        case "quantity_desc":
          return (b.quantity || 0) - (a.quantity || 0);
        default:
          return 0;
      }
    });

  // Pagination
  const paginatedProducts = filteredProducts.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );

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
            Chargement des produits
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
      maxWidth: 1600,
      mx: 'auto',
      animation: `${fadeInUp} 0.8s ease-out`
    }}>
      {/* Header Section */}
      <Slide direction="down" in={true} timeout={500}>
        <Paper elevation={0} sx={{
          p: { xs: 2, sm: 3, md: 4 },
          mb: { xs: 3, md: 5 },
          borderRadius: 3,
          background: 'linear-gradient(135deg, #ff9800 0%, #ff5722 100%)',
          position: 'relative',
          overflow: 'hidden',
          color: 'white',
          boxShadow: '0 10px 40px rgba(255, 152, 0, 0.3)'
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
                  <Storefront sx={{ fontSize: 40 }} />
                  Gestion des Produits
                </Typography>
                <Typography variant="body1" sx={{
                  opacity: 0.9,
                  maxWidth: 600
                }}>
                  Gérez votre catalogue produits, stocks et prix en temps réel
                </Typography>
              </Box>

              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, flexWrap: 'wrap' }}>
                <Chip
                  label={`${stats.total} Produits`}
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
                { label: 'Total', value: stats.total, icon: <Inventory2 />, color: '#4caf50', trend: '+15%' },
                { label: 'Stock Faible', value: stats.lowStock, icon: <TrendingDown />, color: '#ff9800', trend: 'Attention' },
                { label: 'Rupture', value: stats.outOfStock, icon: <Cancel />, color: '#f44336', trend: 'À réapprovisionner' },
                { label: 'Valeur Stock', value: `${stats.totalValue.toFixed(0)} FCFA`, icon: <AttachMoney />, color: '#2196f3', trend: '+8.5%' },
              ].map((stat, index) => (
                <Grid item xs={12} sm={6} md={3} key={index}>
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
                      {stat.label === 'Stock Faible' || stat.label === 'Rupture' ? (
                        <TrendingDown sx={{ fontSize: 12 }} />
                      ) : (
                        <TrendingUp sx={{ fontSize: 12 }} />
                      )}
                      {stat.trend}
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

      {/* Add Product Form */}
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
            <AddCircle sx={{ color: '#4caf50' }} />
            Ajouter un Nouveau Produit
          </Typography>

          <form onSubmit={handleAddProduct}>
            <Grid container spacing={3}>
              {/* Left Column */}
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Nom du produit"
                  value={newProduct.name}
                  onChange={e => setNewProduct({ ...newProduct, name: e.target.value })}
                  required
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Storefront sx={{ color: '#ff9800' }} />
                      </InputAdornment>
                    ),
                  }}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 2,
                      '&.Mui-focused': {
                        boxShadow: '0 0 0 3px rgba(255, 152, 0, 0.1)',
                      }
                    }
                  }}
                />

                <TextField
                  fullWidth
                  label="Description"
                  value={newProduct.description}
                  onChange={e => setNewProduct({ ...newProduct, description: e.target.value })}
                  multiline
                  rows={3}
                  sx={{ mt: 3 }}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Typography sx={{ color: '#9e9e9e', mr: 1 }}>📝</Typography>
                      </InputAdornment>
                    ),
                  }}
                />

                <FormControl fullWidth required sx={{ mt: 3 }}>
                  <InputLabel id="category-select-label">Catégorie</InputLabel>
                  <Select
                    labelId="category-select-label"
                    value={newProduct.category_id}
                    label="Catégorie"
                    onChange={e => setNewProduct({ ...newProduct, category_id: e.target.value })}
                    sx={{ borderRadius: 2 }}
                  >
                    {categories.map(cat => (
                      <MenuItem key={cat.id} value={cat.id}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Category sx={{ fontSize: 16, color: '#9c27b0' }} />
                          {cat.name}
                        </Box>
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              {/* Right Column */}
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Prix (FCFA)"
                  type="number"
                  value={newProduct.price}
                  onChange={e => setNewProduct({ ...newProduct, price: e.target.value })}
                  required
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <AttachMoney sx={{ color: '#4caf50' }} />
                      </InputAdornment>
                    ),
                    inputProps: { step: "0.01", min: "0" }
                  }}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 2,
                      '&.Mui-focused': {
                        boxShadow: '0 0 0 3px rgba(76, 175, 80, 0.1)',
                      }
                    }
                  }}
                />

                <TextField
                  fullWidth
                  label="Quantité en stock"
                  type="number"
                  value={newProduct.quantity}
                  onChange={e => setNewProduct({ ...newProduct, quantity: e.target.value })}
                  required
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Inventory sx={{ color: '#2196f3' }} />
                      </InputAdornment>
                    ),
                    inputProps: { min: "0" }
                  }}
                  sx={{ mt: 3 }}
                />

                {/* Image Upload */}
                <Box sx={{ mt: 3 }}>
                  <input
                    type="file"
                    id="product-image-upload"
                    accept="image/*"
                    onChange={handleNewImageChange}
                    hidden
                  />
                  <label htmlFor="product-image-upload">
                    <Button
                      variant="outlined"
                      component="span"
                      startIcon={<PhotoCamera />}
                      fullWidth
                      sx={{
                        height: 120,
                        borderRadius: 2,
                        border: '2px dashed',
                        borderColor: alpha('#9c27b0', 0.3),
                        color: '#9c27b0',
                        '&:hover': {
                          borderColor: '#9c27b0',
                          bgcolor: alpha('#9c27b0', 0.04)
                        }
                      }}
                    >
                      {newProduct.imagePreview ? (
                        <Box sx={{ textAlign: 'center' }}>
                          <img
                            src={newProduct.imagePreview}
                            alt="Preview"
                            style={{
                              maxHeight: 60,
                              maxWidth: '100%',
                              borderRadius: 4,
                              objectFit: 'cover'
                            }}
                          />
                          <Typography variant="caption" sx={{ display: 'block', mt: 1 }}>
                            Cliquez pour changer
                          </Typography>
                        </Box>
                      ) : (
                        <Box sx={{ textAlign: 'center' }}>
                          <Image sx={{ fontSize: 40, mb: 1, opacity: 0.5 }} />
                          <Typography variant="body2">
                            Cliquez pour ajouter une image
                          </Typography>
                          <Typography variant="caption" sx={{ display: 'block', mt: 1, opacity: 0.7 }}>
                            JPG, PNG, GIF (max 5MB)
                          </Typography>
                        </Box>
                      )}
                    </Button>
                  </label>
                </Box>
              </Grid>

              {/* Submit Button */}
              <Grid item xs={12}>
                <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2, mt: 2 }}>
                  <Button
                    variant="outlined"
                    onClick={() => setNewProduct({
                      name: "",
                      description: "",
                      price: "",
                      category_id: "",
                      image: null,
                      quantity: "",
                      imagePreview: null
                    })}
                    sx={{
                      borderColor: '#f44336',
                      color: '#f44336',
                      borderRadius: 2,
                      px: 4,
                      py: 1.5,
                      fontWeight: 600,
                      '&:hover': {
                        borderColor: '#d32f2f',
                        bgcolor: alpha('#f44336', 0.04)
                      }
                    }}
                  >
                    Effacer
                  </Button>
                  <Button
                    type="submit"
                    variant="contained"
                    startIcon={processing ? <CircularProgress size={20} color="inherit" /> : <Add />}
                    disabled={processing}
                    sx={{
                      background: 'linear-gradient(135deg, #4caf50 0%, #2e7d32 100%)',
                      color: 'white',
                      fontWeight: 'bold',
                      px: 4,
                      py: 1.5,
                      borderRadius: 2,
                      minWidth: 180,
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
                    {processing ? 'Création en cours...' : 'Créer le Produit'}
                  </Button>
                </Box>
              </Grid>
            </Grid>
          </form>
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
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={6}>
              <TextField
                size="small"
                placeholder="Rechercher un produit..."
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
                  width: '100%',
                  '& .MuiOutlinedInput-root': { borderRadius: 2 }
                }}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', justifyContent: { xs: 'flex-start', md: 'flex-end' } }}>
                <FormControl size="small" sx={{ minWidth: { xs: '100%', sm: 150 } }}>
                  <InputLabel>Catégorie</InputLabel>
                  <Select
                    value={selectedCategory}
                    label="Catégorie"
                    onChange={e => setSelectedCategory(e.target.value)}
                    sx={{ borderRadius: 2 }}
                  >
                    <MenuItem value="">Toutes</MenuItem>
                    {categories.map(cat => (
                      <MenuItem key={cat.id} value={cat.id}>{cat.name}</MenuItem>
                    ))}
                  </Select>
                </FormControl>

                <FormControl size="small" sx={{ minWidth: { xs: '100%', sm: 150 } }}>
                  <InputLabel>Trier par</InputLabel>
                  <Select
                    value={sortBy}
                    label="Trier par"
                    onChange={e => setSortBy(e.target.value)}
                    sx={{ borderRadius: 2 }}
                  >
                    <MenuItem value="name">Nom (A-Z)</MenuItem>
                    <MenuItem value="price_asc">Prix (Croissant)</MenuItem>
                    <MenuItem value="price_desc">Prix (Décroissant)</MenuItem>
                    <MenuItem value="quantity_asc">Stock (Croissant)</MenuItem>
                    <MenuItem value="quantity_desc">Stock (Décroissant)</MenuItem>
                  </Select>
                </FormControl>

                <Box sx={{ display: 'flex', gap: 1 }}>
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
                  <Tooltip title="Vue tableau">
                    <IconButton
                      onClick={() => setViewMode('table')}
                      sx={{
                        bgcolor: viewMode === 'table' ? alpha('#1a237e', 0.1) : 'transparent',
                        color: viewMode === 'table' ? '#1a237e' : 'text.secondary',
                        borderRadius: 2
                      }}
                    >
                      <ViewList />
                    </IconButton>
                  </Tooltip>
                </Box>
              </Box>
            </Grid>
          </Grid>
        </Paper>
      </Fade>

      {/* Products Display */}
      <Box>
        <Typography variant="h5" sx={{
          mb: 3,
          fontWeight: 700,
          color: '#1a237e',
          display: 'flex',
          alignItems: 'center',
          gap: 1
        }}>
          <Inventory2 sx={{ color: '#ff9800' }} />
          Catalogue Produits ({filteredProducts.length})
          {searchQuery && (
            <Chip
              label={`Recherche: "${searchQuery}"`}
              size="small"
              onDelete={() => setSearchQuery('')}
              sx={{ ml: 2 }}
            />
          )}
        </Typography>

        {filteredProducts.length === 0 ? (
          <Fade in={true} timeout={1200}>
            <Paper sx={{
              p: 8,
              textAlign: 'center',
              borderRadius: 3,
              bgcolor: alpha('#ff9800', 0.05),
              border: `2px dashed ${alpha('#ff9800', 0.3)}`
            }}>
              <Storefront sx={{ fontSize: 60, color: '#ff9800', mb: 2, opacity: 0.5 }} />
              <Typography variant="h6" sx={{ mb: 2, color: 'text.secondary' }}>
                {searchQuery ? 'Aucun produit trouvé' : 'Aucun produit disponible'}
              </Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary', opacity: 0.7, mb: 3 }}>
                {searchQuery
                  ? 'Essayez avec un autre terme de recherche'
                  : 'Commencez par créer votre premier produit !'
                }
              </Typography>
              {!searchQuery && (
                <Button
                  variant="outlined"
                  startIcon={<Add />}
                  onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                  sx={{
                    borderColor: '#ff9800',
                    color: '#ff9800',
                    '&:hover': {
                      borderColor: '#ff9800',
                      bgcolor: alpha('#ff9800', 0.04)
                    }
                  }}
                >
                  Créer un produit
                </Button>
              )}
            </Paper>
          </Fade>
        ) : viewMode === 'grid' ? (
          <Grid container spacing={3}>
            {paginatedProducts.map((product, index) => (
              <Grid item xs={12} sm={6} md={4} lg={3} key={product.id}>
                <ProductCard
                  product={product}
                  categories={categories}
                  onEdit={handleEditProduct}
                  onDelete={handleDeleteProduct}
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
              <TableContainer sx={{ overflowX: 'auto' }}>
                <Table sx={{ minWidth: 760 }}>
                  <TableHead sx={{ bgcolor: alpha('#1a237e', 0.05) }}>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 700, color: '#1a237e' }}>Produit</TableCell>
                      <TableCell sx={{ fontWeight: 700, color: '#1a237e' }}>Catégorie</TableCell>
                      <TableCell sx={{ fontWeight: 700, color: '#1a237e' }}>Prix</TableCell>
                      <TableCell sx={{ fontWeight: 700, color: '#1a237e' }}>Stock</TableCell>
                      <TableCell sx={{ fontWeight: 700, color: '#1a237e' }}>Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {paginatedProducts.map((product, index) => (
                      <TableRow
                        key={product.id}
                        sx={{
                          animation: `${fadeInUp} 0.6s ease-out ${index * 0.05}s both`,
                          '&:hover': { bgcolor: alpha('#1a237e', 0.02) }
                        }}
                      >
                        <TableCell>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                            {product.image_url ? (
                              <Avatar
                                src={product.image_url}
                                alt={product.name}
                                sx={{ width: 50, height: 50, borderRadius: 2 }}
                              />
                            ) : (
                              <Avatar sx={{ width: 50, height: 50, borderRadius: 2, bgcolor: alpha('#667eea', 0.1) }}>
                                <Image sx={{ color: '#667eea' }} />
                              </Avatar>
                            )}
                            <Box>
                              <Typography variant="body1" sx={{ fontWeight: 600, color: '#1a237e' }}>
                                {product.name}
                              </Typography>
                              <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mt: 0.5 }}>
                                {product.description?.substring(0, 50)}...
                              </Typography>
                            </Box>
                          </Box>
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={categories.find(c => c.id === product.id_categorie)?.name || 'Non catégorisé'}
                            size="small"
                            sx={{ bgcolor: alpha('#9c27b0', 0.1), color: '#9c27b0' }}
                          />
                        </TableCell>
                        <TableCell>
                          <Typography variant="body1" sx={{ fontWeight: 700, color: '#4caf50' }}>
                            {parseFloat(product.price || 0).toFixed(2)} FCFA
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={`${product.quantity || 0} unités`}
                            size="small"
                            sx={{
                              bgcolor: product.quantity <= 0 ? alpha('#f44336', 0.1) :
                                product.quantity <= 10 ? alpha('#ff9800', 0.1) :
                                  alpha('#4caf50', 0.1),
                              color: product.quantity <= 0 ? '#f44336' :
                                product.quantity <= 10 ? '#ff9800' :
                                  '#4caf50',
                              fontWeight: 'bold'
                            }}
                          />
                        </TableCell>
                        <TableCell>
                          <Stack direction="row" spacing={1}>
                            <Tooltip title="Modifier">
                              <IconButton
                                size="small"
                                onClick={() => handleEditProduct(product)}
                                sx={{
                                  color: '#2196f3',
                                  '&:hover': { bgcolor: alpha('#2196f3', 0.1) }
                                }}
                              >
                                <Edit fontSize="small" />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Supprimer">
                              <IconButton
                                size="small"
                                onClick={() => handleDeleteProduct(product.id)}
                                sx={{
                                  color: '#f44336',
                                  '&:hover': { bgcolor: alpha('#f44336', 0.1) }
                                }}
                              >
                                <Delete fontSize="small" />
                              </IconButton>
                            </Tooltip>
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
                sx={{ borderTop: '1px solid rgba(0,0,0,0.05)' }}
              />
            </Paper>
          </Fade>
        )}
      </Box>

      {/* Edit Product Dialog */}
      <Dialog
        open={dialogOpen}
        onClose={() => !processing && setDialogOpen(false)}
        fullScreen={isMobile}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: { xs: 0, sm: 3 },
            height: { xs: '100dvh', sm: 'auto' },
            overflow: 'hidden'
          }
        }}
      >
        <DialogTitle sx={{
          background: 'linear-gradient(135deg, #2196f3 0%, #1976d2 100%)',
          color: 'white',
          fontWeight: 700,
          display: 'flex',
          alignItems: 'center',
          gap: 1
        }}>
          <Edit />
          Modifier le Produit
        </DialogTitle>
        <form onSubmit={handleUpdateProduct} style={{ display: 'flex', flexDirection: 'column', minHeight: 0, height: '100%' }}>
          <DialogContent sx={{ p: { xs: 2, sm: 4 }, overflowY: 'auto' }}>
            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <TextField
                  autoFocus
                  fullWidth
                  label="Nom du produit"
                  value={editProduct.name}
                  onChange={e => setEditProduct({ ...editProduct, name: e.target.value })}
                  disabled={processing}
                  sx={{ mb: 3 }}
                />

                <TextField
                  fullWidth
                  label="Description"
                  value={editProduct.description}
                  onChange={e => setEditProduct({ ...editProduct, description: e.target.value })}
                  multiline
                  rows={3}
                  disabled={processing}
                  sx={{ mb: 3 }}
                />

                <TextField
                  fullWidth
                  label="Prix (FCFA)"
                  type="number"
                  value={editProduct.price}
                  onChange={e => setEditProduct({ ...editProduct, price: e.target.value })}
                  disabled={processing}
                  sx={{ mb: 3 }}
                  inputProps={{ step: "0.01", min: "0" }}
                />

                <TextField
                  fullWidth
                  label="Quantité en stock"
                  type="number"
                  value={editProduct.quantity}
                  onChange={e => setEditProduct({ ...editProduct, quantity: e.target.value })}
                  disabled={processing}
                  inputProps={{ min: "0" }}
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <FormControl fullWidth sx={{ mb: 3 }}>
                  <InputLabel>Catégorie</InputLabel>
                  <Select
                    value={editProduct.category_id}
                    label="Catégorie"
                    onChange={e => setEditProduct({ ...editProduct, category_id: e.target.value })}
                    disabled={processing}
                  >
                    {categories.map(cat => (
                      <MenuItem key={cat.id} value={cat.id}>{cat.name}</MenuItem>
                    ))}
                  </Select>
                </FormControl>

                {/* Image Upload/Preview */}
                <Box sx={{ mb: 3 }}>
                  <Typography variant="subtitle2" sx={{ mb: 2, color: 'text.secondary' }}>
                    Image du produit
                  </Typography>
                  <input
                    type="file"
                    id="edit-product-image-upload"
                    accept="image/*"
                    onChange={handleEditImageChange}
                    hidden
                  />
                  <label htmlFor="edit-product-image-upload">
                    <Paper
                      sx={{
                        p: 3,
                        borderRadius: 2,
                        border: '2px dashed',
                        borderColor: alpha('#9c27b0', 0.3),
                        cursor: 'pointer',
                        textAlign: 'center',
                        transition: 'all 0.3s ease',
                        '&:hover': {
                          borderColor: '#9c27b0',
                          bgcolor: alpha('#9c27b0', 0.04)
                        }
                      }}
                    >
                      {editProduct.imagePreview ? (
                        <Box>
                          <img
                            src={editProduct.imagePreview}
                            alt="Preview"
                            style={{
                              maxHeight: 120,
                              maxWidth: '100%',
                              borderRadius: 4,
                              objectFit: 'cover',
                              marginBottom: 8
                            }}
                          />
                          <Typography variant="body2" sx={{ color: '#9c27b0' }}>
                            Cliquez pour changer l'image
                          </Typography>
                        </Box>
                      ) : (
                        <Box>
                          <Image sx={{ fontSize: 48, mb: 2, color: alpha('#9c27b0', 0.5) }} />
                          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                            Cliquez pour ajouter/modifier l'image
                          </Typography>
                        </Box>
                      )}
                    </Paper>
                  </label>
                </Box>
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions
            sx={{
              p: { xs: 2, sm: 3 },
              borderTop: '1px solid rgba(0,0,0,0.1)',
              flexDirection: { xs: 'column', sm: 'row' },
              position: 'sticky',
              bottom: 0,
              bgcolor: '#fff',
              zIndex: 2
            }}
          >
            <Button
              onClick={() => setDialogOpen(false)}
              disabled={processing}
              sx={{
                color: 'text.secondary',
                fontWeight: 600,
                borderRadius: 2,
                width: { xs: '100%', sm: 'auto' },
                px: 4,
                py: 1,
                minHeight: 44
              }}
            >
              Annuler
            </Button>
            <Button
              type="submit"
              variant="contained"
              disabled={processing}
              startIcon={processing ? <CircularProgress size={20} color="inherit" /> : <Save />}
              sx={{
                background: 'linear-gradient(135deg, #2196f3 0%, #1976d2 100%)',
                color: 'white',
                fontWeight: 'bold',
                width: { xs: '100%', sm: 'auto' },
                px: 4,
                py: 1,
                minHeight: 44,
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
              {processing ? 'Enregistrement...' : 'Enregistrer les modifications'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  );
};

export default AdminProductPage;
