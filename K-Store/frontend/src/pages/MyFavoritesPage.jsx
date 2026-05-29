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
  Container,
  useMediaQuery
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
  const isMobile = useMediaQuery('(max-width:768px)');
  const isSmallMobile = useMediaQuery('(max-width:520px)');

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
    <Container maxWidth="xl" sx={{ mt: { xs: 1.5, md: 4 }, mb: { xs: 4, md: 8 }, px: { xs: 1.25, md: 3 } }}>
      {/* En-tête */}
      <Box sx={{ mb: { xs: 2.5, md: 6 }, textAlign: 'center' }}>
        <FavoriteIcon
          sx={{
            fontSize: { xs: 36, md: 48 },
            color: '#ff4444',
            mb: { xs: 1.2, md: 2 }
          }}
        />
        <Typography
          variant="h4"
          sx={{
            mb: { xs: 1, md: 2 },
            fontWeight: "bold",
            fontSize: { xs: '1.45rem', md: '2rem' },
            background: 'linear-gradient(45deg, #264A67, #ff4444)',
            backgroundClip: 'text',
            WebkitBackgroundClip: 'text',
            color: 'transparent'
          }}
        >
          Mes Produits Favoris
        </Typography>

        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 1, mb: { xs: 1, md: 2 }, flexDirection: { xs: 'column', sm: 'row' } }}>
          <Typography
            variant="h6"
            sx={{
              color: 'text.secondary',
              fontSize: { xs: '0.95rem', md: '1.1rem' }
            }}
          >
            {favoritesDetails.length} produit(s) dans vos favoris
          </Typography>

          <Button
            variant="outlined"
            size="small"
            onClick={handleRefresh}
            startIcon={<FavoriteIcon />}
            sx={{ minHeight: 40 }}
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
            p: { xs: 3, md: 6 },
            textAlign: 'center',
            backgroundColor: 'background.default',
            maxWidth: 600,
            mx: 'auto'
          }}
        >
          <FavoriteIcon
            sx={{
              fontSize: { xs: 48, md: 64 },
              color: 'text.disabled',
              mb: 2
            }}
          />
          <Typography variant="h5" sx={{ mb: 2, color: 'text.secondary', fontSize: { xs: '1.2rem', md: '1.5rem' } }}>
            Aucun produit favori
          </Typography>
          <Typography variant="body1" sx={{ mb: 3, color: 'text.secondary', fontSize: { xs: '0.92rem', md: '1rem' } }}>
            Explorez notre catalogue et ajoutez vos produits préférés ici !
          </Typography>
          <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', flexDirection: { xs: 'column', sm: 'row' } }}>
            <Button
              variant="contained"
              onClick={handleExploreProducts}
              sx={{
                backgroundColor: '#264A67',
                minHeight: 44,
                '&:hover': { backgroundColor: '#1a3550' }
              }}
            >
              Découvrir les produits
            </Button>
            <Button
              variant="outlined"
              onClick={handleRefresh}
              sx={{ minHeight: 44 }}
            >
              Actualiser
            </Button>
          </Box>
        </Paper>
      ) : (
        <Grid container spacing={{ xs: 1.25, sm: 2, md: 3 }}>
          {favoritesDetails.map((product) => (
            <Grid size={{ xs: isSmallMobile ? 12 : 6, sm: 6, md: 4, lg: 3 }} key={product.id}>
              <Card
                className="favorite-card"
                sx={{
                  height: '100%',
                  display: 'flex',
                  flexDirection: isSmallMobile ? 'row' : 'column',
                  transition: 'transform 0.25s ease, box-shadow 0.25s ease, border-color 0.25s ease',
                  borderRadius: { xs: 2, md: 2.5 },
                  border: '1px solid',
                  borderColor: 'divider',
                  overflow: 'hidden',
                  boxShadow: '0 2px 8px rgba(24, 55, 88, 0.08)',
                  '&::after': {
                    content: '""',
                    position: 'absolute',
                    inset: 0,
                    borderRadius: { xs: 2, md: 2.5 },
                    pointerEvents: 'none',
                    opacity: 0,
                    transition: 'opacity 0.25s ease',
                    boxShadow: 'inset 0 0 0 1px rgba(38, 74, 103, 0.14)'
                  },
                  position: 'relative',
                  '@media (hover: hover) and (pointer: fine)': {
                    '&:hover': {
                      transform: 'translateY(-5px)',
                      boxShadow: '0 14px 30px rgba(24, 55, 88, 0.22)',
                      borderColor: 'rgba(38, 74, 103, 0.35)'
                    },
                    '&:hover::after': {
                      opacity: 1
                    },
                    '&:hover .favorite-card-media': {
                      transform: 'scale(1.045)'
                    },
                    '&:hover .favorite-card-title': {
                      color: '#264A67'
                    }
                  }
                }}
              >
                {/* Bouton de suppression */}
                <IconButton
                  aria-label="Retirer des favoris"
                  onClick={() => handleRemoveFavorite(product.id)}
                  disabled={removingIds.has(product.id)}
                  sx={{
                    position: "absolute",
                    top: { xs: 6, md: 8 },
                    right: { xs: 6, md: 8 },
                    width: { xs: 34, md: 40 },
                    height: { xs: 34, md: 40 },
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
                  className="favorite-card-media"
                  component="img"
                  height={isSmallMobile ? 182 : (isMobile ? 116 : 180)}
                  image={product.image_url}
                  alt={product.name}
                  sx={{
                    objectFit: "cover",
                    width: isSmallMobile ? 132 : '100%',
                    minWidth: isSmallMobile ? 132 : 'auto',
                    cursor: 'pointer',
                    transition: 'transform 0.28s ease'
                  }}
                  onClick={() => handleViewProduct(product.id)}
                  onError={(e) => {
                    e.target.src = "https://via.placeholder.com/300x200?text=Image+Non+Disponible";
                  }}
                />

                <CardContent sx={{ flexGrow: 1, p: { xs: 1.2, md: 2 }, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                  {/* Nom du produit */}
                  <Typography
                    className="favorite-card-title"
                    variant="h6"
                    sx={{
                      mb: { xs: 0.4, md: 1 },
                      fontWeight: 600,
                      cursor: 'pointer',
                      fontSize: { xs: '1rem', md: '1.15rem' },
                      transition: 'color 0.22s ease',
                      minHeight: { xs: isSmallMobile ? '1.4em' : '2.5em', md: '2.6em' },
                      overflow: 'hidden',
                      display: '-webkit-box',
                      WebkitLineClamp: isSmallMobile ? 1 : 2,
                      WebkitBoxOrient: 'vertical'
                    }}
                    onClick={() => handleViewProduct(product.id)}
                  >
                    {product.name}
                  </Typography>

                  {/* Description */}
                  {product.description && !isSmallMobile && (
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{
                        mb: { xs: 0.8, md: 2 },
                        fontSize: { xs: '0.78rem', md: '0.875rem' },
                        minHeight: { xs: '1.2em', md: '2.4em' },
                        display: '-webkit-box',
                        WebkitLineClamp: isMobile ? 1 : 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden'
                      }}
                    >
                      {product.description}
                    </Typography>
                  )}

                  {/* Prix et stock */}
                  <Box sx={{ mb: isSmallMobile ? 1.1 : 2 }}>
                    <Typography
                      variant="h6"
                      sx={{
                        color: '#264A67',
                        fontWeight: 'bold',
                        fontSize: { xs: '1.02rem', md: '1.2rem' }
                      }}
                    >
                      {Number(product.price || 0).toLocaleString('fr-FR')} FCFA
                    </Typography>
                    <Typography
                      variant="body2"
                      color={product.quantity > 0 ? 'success.main' : 'error.main'}
                      sx={{ fontSize: { xs: '0.82rem', md: '0.875rem' } }}
                    >
                      {product.quantity > 0
                        ? `${product.quantity} en stock`
                        : 'Rupture de stock'
                      }
                    </Typography>
                  </Box>

                  {/* Actions */}
                  <Box sx={{ display: 'flex', gap: 0.8, mt: 'auto', flexDirection: 'row' }}>
                    <Button
                      variant="outlined"
                      fullWidth
                      startIcon={!isMobile ? <VisibilityIcon /> : undefined}
                      onClick={() => handleViewProduct(product.id)}
                      sx={{ minHeight: 40, fontSize: { xs: '0.78rem', md: '0.875rem' }, px: { xs: 1, md: 1.5 } }}
                    >
                      Voir
                    </Button>
                    <Button
                      variant="contained"
                      fullWidth
                      startIcon={!isMobile ? <ShoppingCartIcon /> : undefined}
                      onClick={() => handleAddToCart(product.id)}
                      disabled={product.quantity === 0}
                      sx={{
                        minHeight: 40,
                        fontSize: { xs: '0.78rem', md: '0.875rem' },
                        px: { xs: 1, md: 1.5 },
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
