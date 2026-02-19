import React, { useEffect, useState, useContext } from "react";
import axios from "axios";
import { UserContext } from "../Context/UserContext";
import {
  Box,
  Typography,
  Paper,
  Alert,
  CircularProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Button,
  Stack,
  Snackbar,
  Tooltip,
  alpha,
  InputAdornment,
  Grid,
  Card,
  CardContent,
  Avatar,
  Badge,
  IconButton,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  LinearProgress,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Divider
} from "@mui/material";
import {
  Edit as EditIcon,
  LocalShipping as LocalShippingIcon,
  Refresh as RefreshIcon,
  CheckCircle as CheckCircleIcon,
  Error as ErrorIcon,
  AttachMoney as AttachMoneyIcon,
  Person as PersonIcon,
  LocationOn as LocationOnIcon,
  CalendarToday as CalendarTodayIcon,
  ShoppingCart as ShoppingCartIcon,
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  Download as DownloadIcon,
  Print as PrintIcon,
  Visibility as VisibilityIcon,
  ArrowForward as ArrowForwardIcon,
  Speed as SpeedIcon,
  Store as StoreIcon,
  DeliveryDining as DeliveryDiningIcon,
  Timer as TimerIcon,
  Phone as PhoneIcon,
  Email as EmailIcon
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

const slideInRight = keyframes`
  from {
    opacity: 0;
    transform: translateX(30px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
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

// Fonction utilitaire pour formater le statut
const getStatusDisplayName = (status) => {
  switch (status) {
    case 'en_attente': return 'En attente';
    case 'payé': return 'Payée';
    case 'prêt': return 'Prête à livrer';
    case 'en_chemin': return 'En chemin';
    case 'livré': return 'Livrée';
    case 'annulée': return 'Annulée';
    case 'remboursée': return 'Remboursée';
    default: return status;
  }
};

const getStatusColor = (status) => {
  switch (status) {
    case 'en_attente': return '#ff9800';
    case 'payé': return '#2196f3';
    case 'prêt': return '#9c27b0';
    case 'en_chemin': return '#673ab7';
    case 'livré': return '#4caf50';
    case 'annulée': return '#f44336';
    case 'remboursée': return '#795548';
    default: return '#757575';
  }
};

const getStatusIcon = (status) => {
  switch (status) {
    case 'en_attente': return <TimerIcon sx={{ fontSize: 16 }} />;
    case 'payé': return <CheckCircleIcon sx={{ fontSize: 16 }} />;
    case 'prêt': return <LocalShippingIcon sx={{ fontSize: 16 }} />;
    case 'en_chemin': return <SpeedIcon sx={{ fontSize: 16 }} />;
    case 'livré': return <DeliveryDiningIcon sx={{ fontSize: 16 }} />;
    case 'annulée': return <ErrorIcon sx={{ fontSize: 16 }} />;
    case 'remboursée': return <AttachMoneyIcon sx={{ fontSize: 16 }} />;
    default: return <ShoppingCartIcon sx={{ fontSize: 16 }} />;
  }
};

// ==================== MAIN COMPONENT ====================
const AdminOrderPage = () => {
  const { user, isAdmin, loading: userLoading } = useContext(UserContext);
  const [orders, setOrders] = useState([]);
  const [allOrders, setAllOrders] = useState([]);
  const [livreurs, setLivreurs] = useState([]);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [fetching, setFetching] = useState(true);
  const [assigning, setAssigning] = useState(false);
  const [selectedLivreur, setSelectedLivreur] = useState({});
  const [updatingOrderId, setUpdatingOrderId] = useState(null);
  const [stats, setStats] = useState({
    totalOrders: 0,
    paidOrders: 0,
    totalRevenue: 0,
    avgOrderValue: 0,
    readyForDelivery: 0,
    deliveredToday: 0
  });
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [orderDetailsOpen, setOrderDetailsOpen] = useState(false);
  const [viewMode, setViewMode] = useState("list"); // 'list' or 'table'
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const API_ORDER_URL = import.meta.env.VITE_API_ORDER_URL;
  const API_GATEWAY_URL = import.meta.env.VITE_API_GATEWAY_URL;

  useEffect(() => {
    const fetchOrdersAndLivreurs = async () => {
      try {
        setFetching(true);

        // Récupérer toutes les commandes
        const ordersRes = await axios.get(`${API_ORDER_URL}/api/admin/orders`, {
          headers: { Authorization: `Bearer ${user?.token}` }
        });

        const allOrdersData = Array.isArray(ordersRes.data) ? ordersRes.data : [];
        setAllOrders(allOrdersData);

        // Filtrer les commandes payées (hors statut "prêt")
        const filteredOrders = allOrdersData.filter(order => order.status === "payé");
        setOrders(filteredOrders);

        // Récupérer tous les livreurs
        const livreursRes = await axios.get(`${API_GATEWAY_URL}/api/admin/livreurs`, {
          headers: { Authorization: `Bearer ${user?.token}` }
        });
        setLivreurs(Array.isArray(livreursRes.data) ? livreursRes.data : []);

        // Calculer les statistiques
        calculateStats(allOrdersData);

        setError("");
      } catch (err) {

        setError("Impossible de charger les commandes ou les livreurs.");
      } finally {
        setFetching(false);
      }
    };

    if (userLoading) return;

    if (isAdmin && user?.token) {
      fetchOrdersAndLivreurs();
    } else {
      setFetching(false);
    }
  }, [user, isAdmin, userLoading]);

  const calculateStats = (ordersData) => {
    const totalOrders = ordersData.length;
    const paidOrders = ordersData.filter(order => order.status === "payé").length;
    const readyForDelivery = ordersData.filter(order => order.status === "prêt").length;

    const today = new Date().toISOString().split('T')[0];
    const deliveredToday = ordersData.filter(order =>
      order.status === "livré" &&
      order.updated_at &&
      order.updated_at.split('T')[0] === today
    ).length;

    const totalRevenue = ordersData.reduce((sum, order) => sum + (order.total || 0), 0);
    const avgOrderValue = totalOrders > 0 ? Math.round(totalRevenue / totalOrders) : 0;

    setStats({
      totalOrders,
      paidOrders,
      totalRevenue,
      avgOrderValue,
      readyForDelivery,
      deliveredToday
    });
  };

  const handleAssignLivreur = async (orderId) => {
    if (!selectedLivreur[orderId]) {
      setError("Veuillez sélectionner un livreur.");
      return;
    }

    setAssigning(true);
    setUpdatingOrderId(orderId);

    try {
      // Assigner le livreur à la commande
      await axios.put(
        `${API_ORDER_URL}/api/admin/order/${orderId}/assign-livreur`,
        { livreur_id: selectedLivreur[orderId] },
        { headers: { Authorization: `Bearer ${user?.token}` } }
      );

      // Passer la commande au statut "prêt"
      await axios.put(
        `${API_ORDER_URL}/api/admin/order/${orderId}/status`,
        { status: "prêt" },
        { headers: { Authorization: `Bearer ${user?.token}` } }
      );

      // Retirer la commande de la liste
      const updatedOrders = orders.filter(order => order.id !== orderId);
      setOrders(updatedOrders);

      // Mettre à jour toutes les commandes
      const updatedAllOrders = allOrders.map(order =>
        order.id === orderId ? { ...order, status: "prêt" } : order
      );
      setAllOrders(updatedAllOrders);

      // Recalculer les stats
      calculateStats(updatedAllOrders);

      setSuccess(`✅ Commande #${orderId} assignée et passée au statut "Prêt" !`);
      setSelectedLivreur(prev => ({ ...prev, [orderId]: "" }));
      setError("");

    } catch (err) {

      setError("Impossible d'assigner le livreur ou de mettre à jour le statut.");
    } finally {
      setAssigning(false);
      setUpdatingOrderId(null);
    }
  };

  const handleViewOrderDetails = (order) => {
    setSelectedOrder(order);
    setOrderDetailsOpen(true);
  };

  const handleExportCSV = () => {
    const csvContent = "data:text/csv;charset=utf-8,"
      + ["ID,Client,Statut,Montant Total,Date,Livreur,Adresse"]
        .concat(orders.map(order =>
          `"${order.id}","${order.client_name || order.user?.prenoms + ' ' + order.user?.nom || 'Inconnu'}","${getStatusDisplayName(order.status)}",${order.total || 0},"${new Date(order.created_at).toLocaleString()}","${order.livreur_id ? 'Assigné' : 'Non assigné'}","${order.delivery_address || 'Non spécifiée'}"`
        ).join("\n"));

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `commandes_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setSuccess("📄 Export CSV généré avec succès !");
  };

  const handlePrintReport = () => {
    window.print();
    setSuccess("🖨️ Rapport en cours d'impression...");
  };

  const formatDate = (dateString) => {
    if (!dateString) return "Date inconnue";
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const calculateItemsTotal = (items) => {
    if (!Array.isArray(items)) return 0;
    return items.reduce((acc, item) => acc + (item.quantity * (item.produit?.price || 0)), 0);
  };

  const calculateDeliveryFee = (order) => {
    const itemsTotal = calculateItemsTotal(order.items);
    return (order.total || 0) - itemsTotal;
  };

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
            Chargement des commandes
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', opacity: 0.8 }}>
            Analyse des données en cours...
          </Typography>
        </Box>
      </Box>
    );
  }

  // Permission check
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
          <Button
            variant="contained"
            startIcon={<ArrowForwardIcon />}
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
                <ShoppingCartIcon sx={{ fontSize: 40 }} />
                🚚 Gestion des Commandes
              </Typography>
              <Typography variant="body1" sx={{
                opacity: 0.9,
                maxWidth: 600
              }}>
                Assignation de livreurs et suivi des commandes payées • Traitement en temps réel
              </Typography>
            </Box>

            <Stack direction="row" spacing={1.25} flexWrap="wrap">
              <Tooltip title="Actualiser les données">
                <IconButton
                  onClick={() => window.location.reload()}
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
            title: "Commandes Totales",
            value: stats.totalOrders,
            icon: <ShoppingCartIcon sx={{ fontSize: 28, color: "#2196f3" }} />,
            color: "#2196f3",
            trend: { value: 15, label: "vs semaine dernière" }
          },
          {
            title: "À Traiter",
            value: stats.paidOrders,
            icon: <TimerIcon sx={{ fontSize: 28, color: "#ff9800" }} />,
            color: "#ff9800",
            trend: { value: -8, label: "en attente" }
          },
          {
            title: "Chiffre d'Affaires",
            value: `${stats.totalRevenue.toLocaleString()} FCFA`,
            icon: <AttachMoneyIcon sx={{ fontSize: 28, color: "#4caf50" }} />,
            color: "#4caf50",
            trend: { value: 22, label: "croissance" }
          },
          {
            title: "Valeur Moyenne",
            value: `${stats.avgOrderValue.toLocaleString()} FCFA`,
            icon: <TrendingUpIcon sx={{ fontSize: 28, color: "#9c27b0" }} />,
            color: "#9c27b0",
            trend: { value: 5, label: "par commande" }
          },
          {
            title: "Prêtes à Livrer",
            value: stats.readyForDelivery,
            icon: <LocalShippingIcon sx={{ fontSize: 28, color: "#673ab7" }} />,
            color: "#673ab7",
            trend: { value: 12, label: "en attente" }
          },
          {
            title: "Livrées Aujourd'hui",
            value: stats.deliveredToday,
            icon: <DeliveryDiningIcon sx={{ fontSize: 28, color: "#00bcd4" }} />,
            color: "#00bcd4",
            trend: { value: 8, label: "succès" }
          }
        ].map((stat, index) => (
          <Grid item xs={12} sm={6} md={4} lg={2} key={index}>
            <StatsCard {...stat} delay={index * 100} />
          </Grid>
        ))}
      </Grid>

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

      {/* Orders List */}
      <GlassCard sx={{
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
            <ShoppingCartIcon sx={{ color: '#ff9800' }} />
            Commandes Payées à Traiter ({orders.length})
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            Dernière mise à jour: {new Date().toLocaleTimeString()}
          </Typography>
        </Box>

        {orders.length === 0 ? (
          <Box sx={{ p: 8, textAlign: 'center' }}>
            <CheckCircleIcon sx={{ fontSize: 80, color: alpha('#4caf50', 0.4), mb: 3 }} />
            <Typography variant="h5" sx={{ mb: 2, color: 'text.secondary', fontWeight: 700 }}>
              ✅ Toutes les commandes sont traitées !
            </Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary', opacity: 0.7, mb: 4 }}>
              Aucune commande payée n'est en attente d'assignation.
              Les nouvelles commandes apparaîtront ici automatiquement.
            </Typography>
            <Button
              variant="outlined"
              startIcon={<RefreshIcon />}
              onClick={() => window.location.reload()}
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
              Actualiser la page
            </Button>
          </Box>
        ) : (
          <List sx={{ p: 0 }}>
            {orders.map((order, index) => {
              const itemsTotal = calculateItemsTotal(order.items);
              const deliveryFee = calculateDeliveryFee(order);
              const livreurName = order.livreur_id ?
                livreurs.find(l => l.id === order.livreur_id)?.nom + ' ' +
                livreurs.find(l => l.id === order.livreur_id)?.prenom :
                null;

              return (
                <Box key={order.id} sx={{
                  animation: `${slideInRight} 0.6s ease-out ${index * 0.1}s both`,
                  '&:hover': {
                    '& .order-card': {
                      transform: 'translateX(5px)'
                    }
                  }
                }}>
                  <GlassCard className="order-card" sx={{
                    m: { xs: 1.25, sm: 2, md: 3 },
                    mt: index === 0 ? 3 : 0,
                    mb: { xs: 1.25, md: 2 },
                    transition: 'all 0.3s ease'
                  }}>
                    {/* Order Header */}
                    <Box sx={{
                      p: { xs: 2, sm: 3 },
                      borderBottom: `1px solid ${alpha('#000', 0.05)}`,
                      display: 'flex',
                      alignItems: { xs: 'flex-start', sm: 'center' },
                      justifyContent: 'space-between',
                      flexDirection: { xs: 'column', sm: 'row' },
                      gap: 1.25,
                      background: `linear-gradient(90deg, ${alpha(getStatusColor(order.status), 0.05)} 0%, transparent 100%)`
                    }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <Avatar sx={{
                          bgcolor: getStatusColor(order.status),
                          color: 'white',
                          fontWeight: 'bold'
                        }}>
                          #{order.id}
                        </Avatar>
                        <Box>
                          <Typography variant="h6" sx={{
                            fontWeight: 700,
                            color: '#264A67',
                            display: 'flex',
                            alignItems: 'center',
                            gap: 1
                          }}>
                            Commande #{order.id}
                            <Chip
                              label={getStatusDisplayName(order.status)}
                              size="small"
                              icon={getStatusIcon(order.status)}
                              sx={{
                                bgcolor: alpha(getStatusColor(order.status), 0.1),
                                color: getStatusColor(order.status),
                                fontWeight: 'bold',
                                fontSize: '0.75rem'
                              }}
                            />
                          </Typography>
                          <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
                            <CalendarTodayIcon sx={{ fontSize: 14, mr: 0.5, verticalAlign: 'middle' }} />
                            {formatDate(order.created_at)}
                          </Typography>
                        </Box>
                      </Box>

                      <Stack direction="row" spacing={1}>
                        <Tooltip title="Voir les détails">
                          <IconButton
                            size="small"
                            onClick={() => handleViewOrderDetails(order)}
                            sx={{
                              bgcolor: alpha('#2196f3', 0.1),
                              color: '#2196f3',
                              '&:hover': {
                                bgcolor: '#2196f3',
                                color: 'white'
                              }
                            }}
                          >
                            <VisibilityIcon />
                          </IconButton>
                        </Tooltip>
                      </Stack>
                    </Box>

                    {/* Order Content */}
                    <Box sx={{ p: { xs: 2, sm: 3 } }}>
                      <Grid container spacing={3}>
                        {/* Client Information */}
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
                              mb: 2,
                              display: 'flex',
                              alignItems: 'center',
                              gap: 1
                            }}>
                              <PersonIcon sx={{ fontSize: 16 }} />
                              Informations Client
                            </Typography>
                            <Stack spacing={1}>
                              <Typography variant="body2">
                                <strong>Nom:</strong> {order.client_name || (order.user ? `${order.user.prenoms || ''} ${order.user.nom || ''}` : 'Inconnu')}
                              </Typography>
                              {order.user?.telephone && (
                                <Typography variant="body2">
                                  <PhoneIcon sx={{ fontSize: 14, mr: 0.5, verticalAlign: 'middle' }} />
                                  {order.user.telephone}
                                </Typography>
                              )}
                              {order.user?.email && (
                                <Typography variant="body2">
                                  <EmailIcon sx={{ fontSize: 14, mr: 0.5, verticalAlign: 'middle' }} />
                                  {order.user.email}
                                </Typography>
                              )}
                            </Stack>
                          </Card>

                          <Card sx={{
                            p: 2,
                            borderRadius: 2,
                            bgcolor: alpha('#ff9800', 0.03),
                            border: `1px solid ${alpha('#ff9800', 0.1)}`,
                            mt: 2
                          }}>
                            <Typography variant="subtitle2" sx={{
                              fontWeight: 600,
                              color: '#ff9800',
                              mb: 2,
                              display: 'flex',
                              alignItems: 'center',
                              gap: 1
                            }}>
                              <LocationOnIcon sx={{ fontSize: 16 }} />
                              Adresse de Livraison
                            </Typography>
                            <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>
                              {order.delivery_address || 'Non spécifiée'}
                            </Typography>
                          </Card>
                        </Grid>

                        {/* Order Items */}
                        <Grid item xs={12} md={5}>
                          <Card sx={{
                            p: 2,
                            borderRadius: 2,
                            bgcolor: alpha('#4caf50', 0.03),
                            border: `1px solid ${alpha('#4caf50', 0.1)}`,
                            height: '100%'
                          }}>
                            <Typography variant="subtitle2" sx={{
                              fontWeight: 600,
                              color: '#4caf50',
                              mb: 2,
                              display: 'flex',
                              alignItems: 'center',
                              gap: 1
                            }}>
                              <StoreIcon sx={{ fontSize: 16 }} />
                              Articles ({order.items?.length || 0})
                            </Typography>

                            <TableContainer sx={{ overflowX: 'auto' }}>
                              <Table size="small" sx={{ minWidth: 460 }}>
                                <TableHead>
                                  <TableRow>
                                    <TableCell sx={{ fontWeight: 600 }}>Produit</TableCell>
                                    <TableCell align="right" sx={{ fontWeight: 600 }}>Qté</TableCell>
                                    <TableCell align="right" sx={{ fontWeight: 600 }}>Prix</TableCell>
                                    <TableCell align="right" sx={{ fontWeight: 600 }}>Total</TableCell>
                                  </TableRow>
                                </TableHead>
                                <TableBody>
                                  {order.items && order.items.map((item) => (
                                    <TableRow key={item.id}>
                                      <TableCell>
                                        <Typography variant="body2" sx={{ fontWeight: 500 }}>
                                          {item.produit?.name || "Article inconnu"}
                                        </Typography>
                                      </TableCell>
                                      <TableCell align="right">
                                        <Chip label={item.quantity} size="small" />
                                      </TableCell>
                                      <TableCell align="right">
                                        <Typography variant="body2" color="text.secondary">
                                          {(item.produit?.price || 0).toLocaleString()} FCFA
                                        </Typography>
                                      </TableCell>
                                      <TableCell align="right">
                                        <Typography variant="body2" sx={{ fontWeight: 600, color: '#4caf50' }}>
                                          {(item.quantity * (item.produit?.price || 0)).toLocaleString()} FCFA
                                        </Typography>
                                      </TableCell>
                                    </TableRow>
                                  ))}
                                </TableBody>
                              </Table>
                            </TableContainer>

                            {/* Order Summary */}
                            <Box sx={{ mt: 3, pt: 2, borderTop: `1px solid ${alpha('#000', 0.1)}` }}>
                              <Stack spacing={1}>
                                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                  <Typography variant="body2">Sous-total:</Typography>
                                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                    {itemsTotal.toLocaleString()} FCFA
                                  </Typography>
                                </Box>
                                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                  <Typography variant="body2">Frais de livraison:</Typography>
                                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                    {deliveryFee.toLocaleString()} FCFA
                                  </Typography>
                                </Box>
                                <Divider />
                                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                  <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                                    Total:
                                  </Typography>
                                  <Typography variant="h6" sx={{ fontWeight: 900, color: '#264A67' }}>
                                    {order.total?.toLocaleString() || 0} FCFA
                                  </Typography>
                                </Box>
                              </Stack>
                            </Box>
                          </Card>
                        </Grid>

                        {/* Livreur Assignment */}
                        <Grid item xs={12} md={3}>
                          <Card sx={{
                            p: 2,
                            borderRadius: 2,
                            bgcolor: alpha('#9c27b0', 0.03),
                            border: `1px solid ${alpha('#9c27b0', 0.1)}`,
                            height: '100%'
                          }}>
                            <Typography variant="subtitle2" sx={{
                              fontWeight: 600,
                              color: '#9c27b0',
                              mb: 2,
                              display: 'flex',
                              alignItems: 'center',
                              gap: 1
                            }}>
                              <LocalShippingIcon sx={{ fontSize: 16 }} />
                              Assignation Livreur
                            </Typography>

                            <Stack spacing={2}>
                              <FormControl fullWidth size="small">
                                <InputLabel>Sélectionner un livreur</InputLabel>
                                <Select
                                  value={selectedLivreur[order.id] || ""}
                                  label="Sélectionner un livreur"
                                  onChange={e => setSelectedLivreur({ ...selectedLivreur, [order.id]: e.target.value })}
                                  disabled={assigning && updatingOrderId === order.id}
                                >
                                  {livreurs.map(livreur => (
                                    <MenuItem key={livreur.id} value={livreur.id}>
                                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                        <Avatar sx={{ width: 24, height: 24, fontSize: 12 }}>
                                          {livreur.nom?.[0] || ''}{livreur.prenom?.[0] || ''}
                                        </Avatar>
                                        {livreur.nom} {livreur.prenom}
                                      </Box>
                                    </MenuItem>
                                  ))}
                                </Select>
                              </FormControl>

                              <Button
                                variant="contained"
                                startIcon={<EditIcon />}
                                onClick={() => handleAssignLivreur(order.id)}
                                disabled={assigning || !selectedLivreur[order.id]}
                                sx={{
                                  background: 'linear-gradient(135deg, #264A67 0%, #3A6D8C 100%)',
                                  color: 'white',
                                  fontWeight: 'bold',
                                  py: 1.5,
                                  minHeight: 44,
                                  width: '100%',
                                  borderRadius: 2,
                                  transition: 'all 0.3s ease',
                                  '&:hover': {
                                    background: 'linear-gradient(135deg, #3A6D8C 0%, #264A67 100%)',
                                    transform: 'translateY(-2px)',
                                    boxShadow: '0 8px 25px rgba(38, 74, 103, 0.3)',
                                  },
                                  '&:disabled': {
                                    background: 'linear-gradient(135deg, #cccccc 0%, #999999 100%)',
                                    transform: 'none',
                                    boxShadow: 'none'
                                  }
                                }}
                              >
                                {assigning && updatingOrderId === order.id ? (
                                  <>
                                    <CircularProgress size={20} sx={{ color: 'white', mr: 1 }} />
                                    Traitement...
                                  </>
                                ) : (
                                  'Assigner & Passer à "Prêt"'
                                )}
                              </Button>

                              {livreurName && (
                                <Alert severity="info" sx={{ mt: 1 }}>
                                  Déjà assigné à: {livreurName}
                                </Alert>
                              )}
                            </Stack>
                          </Card>
                        </Grid>
                      </Grid>
                    </Box>
                  </GlassCard>
                </Box>
              );
            })}
          </List>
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
          Plateforme de gestion avancée •
          {orders.length} commandes en attente •
          Temps moyen de traitement: 15 minutes
        </Typography>
      </Box>

      {/* Order Details Dialog */}
      <Dialog
        open={orderDetailsOpen}
        onClose={() => setOrderDetailsOpen(false)}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 3,
            overflow: 'hidden'
          }
        }}
      >
        {selectedOrder && (
          <>
            <DialogTitle sx={{
              background: 'linear-gradient(135deg, #264A67 0%, #3A6D8C 100%)',
              color: 'white',
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              gap: 1
            }}>
              <VisibilityIcon />
              Détails Commande #{selectedOrder.id}
            </DialogTitle>
            <DialogContent sx={{ p: { xs: 2, sm: 4 } }}>
              {/* Détails de la commande... */}
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                Fonctionnalité de visualisation détaillée à implémenter
              </Typography>
            </DialogContent>
            <DialogActions sx={{ p: { xs: 2, sm: 3 }, borderTop: '1px solid rgba(0,0,0,0.1)' }}>
              <Button
                onClick={() => setOrderDetailsOpen(false)}
                sx={{
                  color: 'text.secondary',
                  fontWeight: 600,
                  borderRadius: 2,
                  px: 4,
                  py: 1
                }}
              >
                Fermer
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>
    </Box>
  );
};

export default AdminOrderPage;
