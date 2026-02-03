import React, { useEffect, useState, useContext } from "react";
import { UserContext } from "../Context/UserContext";
import { useFavorites } from "../Context/FavoriteContext";
import { NotificationContext } from "../Context/NotificationContext";
import { CartContext } from "../Context/CartContext";
import {
  Box,
  Typography,
  Paper,
  Alert,
  CircularProgress,
  Grid,
  IconButton,
  Card,
  CardContent,
  CardMedia,
  Button,
  Snackbar,
  Container
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import FavoriteIcon from '@mui/icons-material/Favorite';
import DeleteIcon from '@mui/icons-material/Delete';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import VisibilityIcon from '@mui/icons-material/Visibility';

// Configuration de l'API
const API_FAVORITE_URL = import.meta.env.VITE_API_FAVORITE_URL;
const API_PRODUCT_URL = import.meta.env.VITE_API_PRODUCT_URL;

const MyFavoritesPage = () => {
  const { user, isAuthenticated } = useContext(UserContext);
  const { toggleFavorite, isFavorite, refreshFavorites } = useFavorites();
  const { success, error: showError } = useContext(NotificationContext);
  const { addToCart } = useContext(CartContext);

  const [favoritesDetails, setFavoritesDetails] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [snackbar, setSnackbar] = useState({ open: false, message: "", severity: "success" });
  const [removingIds, setRemovingIds] = useState(new Set());

  const navigate = useNavigate();

  // Fonction pour construire l'URL de l'image
  const getImageUrl = (image_filename) => {
    if (!image_filename) {
      return "https://via.placeholder.com/300x200?text=Image+Non+Disponible";
    }

    // Si c'est déjà une URL complète
    if (image_filename.startsWith('http')) {
      return image_filename;
    }

    // Construire l'URL vers le microservice produit
    return `${API_PRODUCT_URL}/static_images_products/${image_filename}`;
  };

  // Récupérer les détails des produits favoris
  useEffect(() => {
    const fetchFavoritesDetails = async () => {
      if (!isAuthenticated || !user?.token) {
        setLoading(false);
        setFavoritesDetails([]);
        return;
      }

      try {
        setLoading(true);
        setError("");

        console.log("🔄 Chargement des favoris...");

        const favoritesResponse = await fetch(`${API_FAVORITE_URL}/api/favorites/`, {
          headers: {
            'Authorization': `Bearer ${user.token}`,
            'Content-Type': 'application/json'
          }
        });

        if (!favoritesResponse.ok) {
          if (favoritesResponse.status === 401) {
            throw new Error('Session expirée. Veuillez vous reconnecter.');
          }
          throw new Error(`Erreur ${favoritesResponse.status}: Impossible de charger les favoris`);
        }

        const favoritesData = await favoritesResponse.json();
        console.log("✅ Données reçues:", favoritesData);

        if (!favoritesData.favorites || favoritesData.favorites.length === 0) {
          setFavoritesDetails([]);
          setLoading(false);
          return;
        }

        // Traiter les produits pour corriger les URLs d'images
        const products = favoritesData.favorites.map(product => ({
          id: product.id,
          name: product.name,
          price: product.price,
          description: product.description || "",
          quantity: product.quantity || 0,
          image_url: getImageUrl(product.image_url), // URL corrigée ici
          category_id: product.category_id
        }));

        setFavoritesDetails(products);

      } catch (err) {
        console.error("❌ Erreur lors du chargement des favoris:", err);

        if (err.message.includes('401') || err.message.includes('Session')) {
          setError("Session expirée. Veuillez vous reconnecter.");
        } else {
          setError(err.message || "Impossible de charger vos produits favoris. Veuillez réessayer.");
        }

        setFavoritesDetails([]);
      } finally {
        setLoading(false);
      }
    };

    fetchFavoritesDetails();
  }, [isAuthenticated, user?.token, refreshFavorites]);

  const handleRemoveFavorite = async (productId) => {
    if (!isAuthenticated || !user?.token) {
      showError('Veuillez vous connecter pour retirer des favoris');
      navigate('/login');
      return;
    }

    try {
      setRemovingIds(prev => new Set(prev).add(productId));

      const successToggle = await toggleFavorite(productId);

      if (successToggle) {
        // Mettre à jour la liste locale
        setFavoritesDetails(prev => prev.filter(product => product.id !== productId));

        setSnackbar({
          open: true,
          message: "Produit retiré des favoris",
          severity: "success"
        });

        success("Produit retiré des favoris");
      }
    } catch (err) {
      console.error("❌ Erreur lors de la suppression du favori:", err);

      setError("Impossible de retirer ce produit des favoris. Veuillez réessayer.");
      showError("Impossible de retirer ce produit des favoris");
    } finally {
      setRemovingIds(prev => {
        const newSet = new Set(prev);
        newSet.delete(productId);
        return newSet;
      });
    }
  };

  const handleAddToCart = (productId) => {
    const product = favoritesDetails.find(p => p.id === productId);
    if (product) {
      addToCart(product);
    }
  };

  const handleViewProduct = (productId) => {
    navigate(`/product/${productId}`);
  };

  const handleCloseSnackbar = () => {
    setSnackbar(prev => ({ ...prev, open: false }));
  };

  const handleExploreProducts = () => {
    navigate('/');
  };

  const handleRefresh = () => {
    setLoading(true);
    setError("");
    // Rafraîchir depuis le contexte
    if (refreshFavorites) {
      refreshFavorites();
    }
    // Simuler un rechargement
    setTimeout(() => {
      window.location.reload();
    }, 500);
  };

  // États de chargement
  if (loading) {
    return (
      <Box sx={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '60vh',
        flexDirection: 'column',
        gap: 3
      }}>
        <CircularProgress size={60} sx={{ color: '#264A67' }} />
        <Typography variant="h6" sx={{ color: '#264A67', fontWeight: 500 }}>
          Chargement de vos favoris...
        </Typography>
      </Box>
    );
  }

  if (!isAuthenticated) {
    return (
      <Container maxWidth="md" sx={{ mt: 4, p: 3 }}>
        <Alert
          severity="warning"
          sx={{
            mb: 3,
            '& .MuiAlert-message': { width: '100%' }
          }}
        >
          <Typography variant="h6" sx={{ mb: 1 }}>
            Connexion requise
          </Typography>
          <Typography sx={{ mb: 2 }}>
            Veuillez vous connecter pour accéder à vos produits favoris.
          </Typography>
          <Button
            variant="contained"
            onClick={() => navigate('/login')}
            sx={{
              backgroundColor: '#264A67',
              '&:hover': { backgroundColor: '#1a3550' }
            }}
          >
            Se connecter
          </Button>
        </Alert>
      </Container>
    );
  }

  return (
    <Container maxWidth="xl" sx={{ mt: 4, mb: 8, p: 3 }}>
      {/* En-tête */}
      <Box sx={{ mb: 6, textAlign: 'center' }}>
        <FavoriteIcon
          sx={{
            fontSize: 48,
            color: '#ff4444',
            mb: 2
          }}
        />
        <Typography
          variant="h4"
          sx={{
            mb: 2,
            fontWeight: "bold",
            background: 'linear-gradient(45deg, #264A67, #ff4444)',
            backgroundClip: 'text',
            WebkitBackgroundClip: 'text',
            color: 'transparent'
          }}
        >
          Mes Produits Favoris
        </Typography>

        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 2, mb: 2 }}>
          <Typography
            variant="h6"
            sx={{
              color: 'text.secondary',
            }}
          >
            {favoritesDetails.length} produit(s) dans vos favoris
          </Typography>

          <Button
            variant="outlined"
            size="small"
            onClick={handleRefresh}
            startIcon={<FavoriteIcon />}
          >
            Actualiser
          </Button>
        </Box>
      </Box>

      {/* Message d'erreur */}
      {error && (
        <Alert
          severity="error"
          sx={{ mb: 3 }}
          action={
            <Button color="inherit" size="small" onClick={handleRefresh}>
              Réessayer
            </Button>
          }
        >
          {error}
        </Alert>
      )}

      {/* Liste des favoris */}
      {favoritesDetails.length === 0 ? (
        <Paper
          sx={{
            p: 6,
            textAlign: 'center',
            backgroundColor: 'background.default',
            maxWidth: 600,
            mx: 'auto'
          }}
        >
          <FavoriteIcon
            sx={{
              fontSize: 64,
              color: 'text.disabled',
              mb: 2
            }}
          />
          <Typography variant="h5" sx={{ mb: 2, color: 'text.secondary' }}>
            Aucun produit favori
          </Typography>
          <Typography variant="body1" sx={{ mb: 3, color: 'text.secondary' }}>
            Explorez notre catalogue et ajoutez vos produits préférés ici !
          </Typography>
          <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center' }}>
            <Button
              variant="contained"
              onClick={handleExploreProducts}
              sx={{
                backgroundColor: '#264A67',
                '&:hover': { backgroundColor: '#1a3550' }
              }}
            >
              Découvrir les produits
            </Button>
            <Button
              variant="outlined"
              onClick={handleRefresh}
            >
              Actualiser
            </Button>
          </Box>
        </Paper>
      ) : (
        <Grid container spacing={3}>
          {favoritesDetails.map((product) => (
            <Grid size={{ xs: 12, sm: 6, md: 4, lg: 3 }} key={product.id}>
              <Card
                sx={{
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: 6
                  },
                  position: 'relative'
                }}
              >
                {/* Bouton de suppression */}
                <IconButton
                  aria-label="Retirer des favoris"
                  onClick={() => handleRemoveFavorite(product.id)}
                  disabled={removingIds.has(product.id)}
                  sx={{
                    position: "absolute",
                    top: 8,
                    right: 8,
                    backgroundColor: 'rgba(255,255,255,0.9)',
                    '&:hover': {
                      backgroundColor: 'rgba(255,255,255,1)'
                    },
                    zIndex: 2
                  }}
                >
                  {removingIds.has(product.id) ? (
                    <CircularProgress size={20} />
                  ) : (
                    <DeleteIcon color="error" />
                  )}
                </IconButton>

                {/* Image du produit */}
                <CardMedia
                  component="img"
                  height="200"
                  image={product.image_url}
                  alt={product.name}
                  sx={{
                    objectFit: "cover",
                    cursor: 'pointer'
                  }}
                  onClick={() => handleViewProduct(product.id)}
                  onError={(e) => {
                    e.target.src = "https://via.placeholder.com/300x200?text=Image+Non+Disponible";
                  }}
                />

                <CardContent sx={{ flexGrow: 1, p: 2 }}>
                  {/* Nom du produit */}
                  <Typography
                    variant="h6"
                    sx={{
                      mb: 1,
                      fontWeight: 600,
                      cursor: 'pointer',
                      '&:hover': { color: '#264A67' },
                      height: '2.6em',
                      overflow: 'hidden'
                    }}
                    onClick={() => handleViewProduct(product.id)}
                  >
                    {product.name}
                  </Typography>

                  {/* Description */}
                  {product.description && (
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{
                        mb: 2,
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden'
                      }}
                    >
                      {product.description}
                    </Typography>
                  )}

                  {/* Prix et stock */}
                  <Box sx={{ mb: 2 }}>
                    <Typography
                      variant="h6"
                      sx={{
                        color: '#264A67',
                        fontWeight: 'bold'
                      }}
                    >
                      {Number(product.price || 0).toLocaleString('fr-FR')} FCFA
                    </Typography>
                    <Typography
                      variant="body2"
                      color={product.quantity > 0 ? 'success.main' : 'error.main'}
                    >
                      {product.quantity > 0
                        ? `${product.quantity} en stock`
                        : 'Rupture de stock'
                      }
                    </Typography>
                  </Box>

                  {/* Actions */}
                  <Box sx={{ display: 'flex', gap: 1, mt: 'auto' }}>
                    <Button
                      variant="outlined"
                      fullWidth
                      startIcon={<VisibilityIcon />}
                      onClick={() => handleViewProduct(product.id)}
                    >
                      Voir
                    </Button>
                    <Button
                      variant="contained"
                      fullWidth
                      startIcon={<ShoppingCartIcon />}
                      onClick={() => handleAddToCart(product.id)}
                      disabled={product.quantity === 0}
                      sx={{
                        backgroundColor: '#264A67',
                        '&:hover': { backgroundColor: '#1a3550' },
                        '&:disabled': { backgroundColor: 'grey.300' }
                      }}
                    >
                      Panier
                    </Button>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      {/* Snackbar pour les notifications */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={handleCloseSnackbar}
        message={snackbar.message}
        sx={{
          '& .MuiSnackbarContent-root': {
            backgroundColor: snackbar.severity === 'error' ? '#f44336' : '#4caf50'
          }
        }}
      />
    </Container>
  );
};

export default MyFavoritesPage;
