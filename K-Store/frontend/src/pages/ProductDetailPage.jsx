import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { UserContext } from '../Context/UserContext';
import { useFavorites } from '../Context/FavoriteContext';
import {
  Box,
  Typography,
  Button,
  IconButton,
  Card,
  CardContent,
  CardMedia,
  Grid,
  CircularProgress,
  Alert,
  TextField,
  Rating,
  Divider,
  Paper,
  Snackbar,
  Chip,
  Avatar
} from '@mui/material';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import FavoriteIcon from '@mui/icons-material/Favorite';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import StarIcon from '@mui/icons-material/Star';

// Fonction utilitaire pour formater le prix en FCFA
const formatPrice = (price) => {
  if (typeof price !== 'number') {
    price = parseFloat(price);
  }
  if (isNaN(price)) {
    return 'Prix non disponible';
  }
  const formattedPrice = Math.round(price).toLocaleString('fr-FR');
  return `${formattedPrice} FCFA`;
};

const ProductDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [newReview, setNewReview] = useState({ rating: 0, comment: '' });
  const [submittingReview, setSubmittingReview] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const { user, token } = useContext(UserContext);
  const { isFavorite, toggleFavorite, loading: favoriteLoading } = useFavorites();

  const API_PRODUCT_URL = import.meta.env.VITE_API_PRODUCT_URL;
  const API_CART_URL = import.meta.env.VITE_API_CART_URL;
  const API_FAVORITE_URL = import.meta.env.VITE_API_FAVORITE_URL;
  const API_REVIEW_URL = import.meta.env.VITE_API_REVIEW_URL;

  // Calculer la note moyenne
  const averageRating = reviews.length > 0 
    ? (reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length).toFixed(1)
    : 0;

  // Distribution des notes
  const ratingDistribution = {
    5: reviews.filter(r => r.rating === 5).length,
    4: reviews.filter(r => r.rating === 4).length,
    3: reviews.filter(r => r.rating === 3).length,
    2: reviews.filter(r => r.rating === 2).length,
    1: reviews.filter(r => r.rating === 1).length
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);

        console.log("🔄 Chargement du produit ID:", id);

        // Vérifier d'abord si le serveur est accessible
        try {
          const healthCheck = await fetch(`${API_CART_URL}/health`);
          console.log("Serveur cart accessible:", healthCheck.ok);
        } catch (healthError) {
          console.error("Serveur cart inaccessible:", healthError);
          throw new Error(`Serveur indisponible: ${API_CART_URL}`);
        }

        // Récupérer les détails du produit
        const productResponse = await fetch(`${API_PRODUCT_URL}/api/products/${id}`);
        
        if (!productResponse.ok) {
          if (productResponse.status === 404) {
            throw new Error('Produit non trouvé');
          }
          throw new Error(`Erreur ${productResponse.status}: Impossible de charger le produit`);
        }
        
        const productData = await productResponse.json();
        console.log("Produit chargé:", productData);
        setProduct(productData);

        // Charger les avis
        try {
          console.log("Chargement des avis depuis:", `${API_REVIEW_URL}/api/user/reviews/product/${id}`);
          const reviewsResponse = await fetch(`${API_REVIEW_URL}/api/user/reviews/product/${id}`);
          
          if (reviewsResponse.ok) {
            const reviewsData = await reviewsResponse.json();
            console.log("Avis chargés:", reviewsData);
            
            // Gérer les différents formats de réponse
            if (reviewsData.reviews && Array.isArray(reviewsData.reviews)) {
              setReviews(reviewsData.reviews);
            } else if (Array.isArray(reviewsData)) {
              setReviews(reviewsData);
            } else {
              setReviews([]);
            }
          } else {
            console.warn("Avis non disponibles, statut:", reviewsResponse.status);
            setReviews([]);
          }
        } catch (reviewsError) {
          console.warn("Erreur chargement avis:", reviewsError.message);
          setReviews([]);
        }

      } catch (err) {
        console.error("Erreur chargement produit:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id, API_PRODUCT_URL, API_CART_URL]);

  const getImageUrl = (url) => {
    if (!url) {
      return 'https://via.placeholder.com/500x500/ffffff/666666?text=Image+Non+Disponible';
    }
    if (url.startsWith('http')) {
      return url;
    }
    
    let imageUrl = url;
    if (!url.includes('/') && !url.startsWith('static_')) {
      imageUrl = `static_images_products/${url}`;
    }
    
    const baseUrl = API_PRODUCT_URL;
    return `${baseUrl}/${imageUrl}`;
  };

  const handleFavoriteToggle = async () => {
    if (!user) {
      showSnackbar('Veuillez vous connecter pour gérer vos favoris', 'warning');
      return;
    }
    
    try {
      const success = await toggleFavorite(id);
      if (success) {
        showSnackbar(
          isFavorite(id) ? 'Produit retiré des favoris' : 'Produit ajouté aux favoris', 
          'success'
        );
      }
    } catch (err) {
      console.error("Erreur favoris:", err);
      showSnackbar('Erreur lors de la modification des favoris', 'error');
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    
    if (newReview.rating === 0) {
      showSnackbar('Veuillez sélectionner une note', 'warning');
      return;
    }
    
    if (!user) {
      showSnackbar('Veuillez vous connecter pour laisser un avis', 'warning');
      return;
    }

    setSubmittingReview(true);
    
    try {
      console.log("Envoi de l'avis à:", `${API_REVIEW_URL}/api/user/reviews/add`);
      
      const response = await fetch(`${API_REVIEW_URL}/api/user/reviews/add`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ 
          product_id: id, 
          rating: newReview.rating, 
          comment: newReview.comment 
        })
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || `Erreur ${response.status} lors de l'envoi de l'avis`);
      }

      const reviewData = await response.json();
      
      // Ajouter le nouvel avis à la liste
      const newReviewWithUser = {
        ...reviewData.review,
        user_name: user.username,
        user_email: user.email
      };
      
      setReviews(prev => [newReviewWithUser, ...prev]);
      setNewReview({ rating: 0, comment: '' });
      showSnackbar('Votre avis a été publié avec succès !', 'success');
      
    } catch (err) {
      console.error("Erreur envoi avis:", err);
      
      let errorMessage = err.message;
      if (err.message.includes('Failed to fetch')) {
        errorMessage = `Impossible de se connecter au serveur. Vérifiez que ${API_REVIEW_URL} est accessible.`;
      }
      
      showSnackbar(errorMessage, 'error');
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleAddToCart = () => {
    if (!user) {
      showSnackbar('Veuillez vous connecter pour ajouter au panier', 'warning');
      return;
    }
    
    if (!product.quantity || product.quantity === 0) {
      showSnackbar('Ce produit est en rupture de stock', 'warning');
      return;
    }
    
    navigate('/cart');
  };

  const showSnackbar = (message, severity = 'success') => {
    setSnackbar({ open: true, message, severity });
  };

  const handleCloseSnackbar = () => {
    setSnackbar(prev => ({ ...prev, open: false }));
  };

  // États de chargement et d'erreur
  if (error && error.includes('Serveur indisponible')) {
    return (
      <Box sx={{ mt: 6, maxWidth: 600, mx: 'auto', p: 3 }}>
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
        <Typography variant="body2" sx={{ mb: 2 }}>
          Vérifiez que les services backend sont démarrés :
        </Typography>
        <Box component="ul" sx={{ pl: 2 }}>
          <li>Service Produits: {API_PRODUCT_URL}</li>
          <li>Service Panier: {API_CART_URL}</li>
          <li>Service Avis: {API_REVIEW_URL}</li>
        </Box>
        <Button 
          variant="contained" 
          onClick={() => window.location.reload()}
          sx={{ mt: 2, backgroundColor: '#264A67' }}
        >
          Réessayer
        </Button>
      </Box>
    );
  }

  if (loading) {
    return (
      <Box sx={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        minHeight: '50vh',
        flexDirection: 'column',
        gap: 3
      }}>
        <CircularProgress size={60} sx={{ color: '#264A67' }} />
        <Typography variant="h6" sx={{ color: '#264A67', fontWeight: 500 }}>
          Chargement du produit...
        </Typography>
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={{ mt: 6, maxWidth: 600, mx: 'auto', p: 3 }}>
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
        <Button 
          variant="contained" 
          onClick={() => navigate('/products')}
          sx={{ backgroundColor: '#264A67' }}
        >
          Retour aux produits
        </Button>
      </Box>
    );
  }

  if (!product) {
    return (
      <Box sx={{ mt: 6, maxWidth: 600, mx: 'auto', p: 3 }}>
        <Alert severity="info">
          Produit non trouvé.
        </Alert>
        <Button 
          variant="contained" 
          onClick={() => navigate('/products')}
          sx={{ mt: 2, backgroundColor: '#264A67' }}
        >
          Retour à la liste
        </Button>
      </Box>
    );
  }

  return (
    <Box sx={{ maxWidth: 1200, mx: 'auto', py: 4, px: { xs: 2, md: 4 } }}>
      {/* Grille principale - CORRECTION: Utiliser Grid2 avec system props */}
      <Grid container spacing={4}>
        {/* Image du produit */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Card sx={{ 
            boxShadow: 3, 
            borderRadius: 3, 
            overflow: 'hidden',
            transition: 'transform 0.2s',
            '&:hover': { transform: 'scale(1.02)' }
          }}>
            <CardMedia
              component="img"
              image={getImageUrl(product.image_url)}
              alt={product.name}
              sx={{ 
                height: { xs: 300, md: 400 }, 
                objectFit: 'cover',
                background: 'linear-gradient(45deg, #f5f5f5, #e0e0e0)'
              }}
              onError={(e) => {
                e.target.src = 'https://via.placeholder.com/500x500/ffffff/666666?text=Image+Non+Disponible';
              }}
            />
          </Card>
        </Grid>

        {/* Détails du produit */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Card sx={{ 
            boxShadow: 3, 
            borderRadius: 3, 
            p: 3,
            height: 'fit-content'
          }}>
            <CardContent sx={{ p: 0 }}>
              {/* En-tête avec favoris */}
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                <Typography variant="h4" sx={{ 
                  fontWeight: 'bold', 
                  color: '#264A67',
                  flex: 1
                }}>
                  {product.name}
                </Typography>
                
                {user && (
                  <IconButton
                    onClick={handleFavoriteToggle}
                    color={isFavorite(id) ? "error" : "default"}
                    disabled={favoriteLoading}
                    aria-label={isFavorite(id) ? 'Retirer des favoris' : 'Ajouter aux favoris'}
                    sx={{ 
                      border: '2px solid',
                      borderColor: isFavorite(id) ? 'error.main' : 'grey.400',
                      p: 1.5,
                      ml: 2
                    }}
                  >
                    {favoriteLoading ? (
                      <CircularProgress size={20} />
                    ) : isFavorite(id) ? (
                      <FavoriteIcon />
                    ) : (
                      <FavoriteBorderIcon />
                    )}
                  </IconButton>
                )}
              </Box>
              
              {/* Prix */}
              <Typography variant="h4" sx={{ 
                color: '#ff6600', 
                fontWeight: 'bold', 
                mb: 3,
                fontSize: { xs: '1.75rem', md: '2.125rem' }
              }}>
                {formatPrice(product.price)}
              </Typography>
              
              {/* Description */}
              <Typography variant="body1" sx={{ 
                mb: 3, 
                lineHeight: 1.6,
                color: 'text.secondary'
              }}>
                {product.description || 'Aucune description disponible pour ce produit.'}
              </Typography>
              
              {/* Informations supplémentaires */}
              <Box sx={{ mb: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                  <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
                    Catégorie:
                  </Typography>
                  <Chip 
                    label={product.categories?.name || product.category?.name || 'Non renseignée'}
                    size="small"
                    color="primary"
                    variant="outlined"
                  />
                </Box>
                
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
                    Stock:
                  </Typography>
                  <Chip 
                    label={product.quantity > 0 ? `${product.quantity} disponible(s)` : 'Rupture de stock'}
                    color={product.quantity > 0 ? 'success' : 'error'}
                    variant="filled"
                    size="small"
                  />
                </Box>
              </Box>

              {/* Note moyenne */}
              {reviews.length > 0 && (
                <Box sx={{ mb: 3, display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Rating value={parseFloat(averageRating)} readOnly precision={0.1} />
                  <Typography variant="body2" color="text.secondary">
                    ({averageRating}) • {reviews.length} avis
                  </Typography>
                </Box>
              )}

              {/* Actions */}
              <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', flexWrap: 'wrap' }}>
                <Button
                  variant="contained"
                  size="large"
                  startIcon={<ShoppingCartIcon />}
                  sx={{ 
                    backgroundColor: '#264A67', 
                    fontWeight: 'bold',
                    px: 4,
                    py: 1.5,
                    flex: 1,
                    minWidth: '200px',
                    '&:hover': {
                      backgroundColor: '#1a365d'
                    }
                  }}
                  onClick={handleAddToCart}
                  disabled={!product.quantity || product.quantity === 0}
                >
                  {(!product.quantity || product.quantity === 0) ? "Rupture de stock" : "Ajouter au panier"}
                </Button>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Divider sx={{ my: 6 }} />

      {/* Section des avis */}
      <Box sx={{ mb: 6 }}>
        <Typography variant="h5" sx={{ 
          mb: 3, 
          fontWeight: 'bold', 
          color: '#264A67',
          display: 'flex',
          alignItems: 'center',
          gap: 1
        }}>
          <StarIcon color="primary" />
          Avis des clients ({reviews.length})
        </Typography>
        
        {/* Résumé des notes */}
        {reviews.length > 0 && (
          <Paper sx={{ p: 3, mb: 3, borderRadius: 2 }}>
            <Grid container spacing={3}>
              <Grid size={{ xs: 12, md: 6 }}>
                <Box sx={{ textAlign: 'center' }}>
                  <Typography variant="h3" sx={{ fontWeight: 'bold', color: '#264A67' }}>
                    {averageRating}
                  </Typography>
                  <Rating value={parseFloat(averageRating)} readOnly precision={0.1} size="large" />
                  <Typography variant="body2" color="text.secondary">
                    Sur {reviews.length} avis
                  </Typography>
                </Box>
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                  {[5, 4, 3, 2, 1].map(rating => (
                    <Box key={rating} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Typography variant="body2" sx={{ minWidth: 20 }}>
                        {rating}
                      </Typography>
                      <StarIcon sx={{ color: 'gold', fontSize: 16 }} />
                      <Box sx={{ flex: 1, bgcolor: 'grey.200', borderRadius: 1, height: 8 }}>
                        <Box 
                          sx={{ 
                            bgcolor: 'gold', 
                            height: '100%', 
                            borderRadius: 1,
                            width: `${(ratingDistribution[rating] / reviews.length) * 100}%`
                          }} 
                        />
                      </Box>
                      <Typography variant="body2" sx={{ minWidth: 30 }}>
                        ({ratingDistribution[rating]})
                      </Typography>
                    </Box>
                  ))}
                </Box>
              </Grid>
            </Grid>
          </Paper>
        )}
        
        {/* Liste des avis */}
        {reviews.length > 0 ? (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {reviews.map((review, index) => (
              <Paper key={review.id || index} sx={{ p: 3, borderRadius: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Avatar sx={{ width: 32, height: 32, bgcolor: '#264A67' }}>
                      {review.user_name?.charAt(0)?.toUpperCase() || 'U'}
                    </Avatar>
                    <Box>
                      <Typography sx={{ fontWeight: 'bold' }}>
                        {review.user_name || review.user?.username || 'Utilisateur Anonyme'}
                      </Typography>
                      <Rating value={review.rating} readOnly size="small" />
                    </Box>
                  </Box>
                  <Typography variant="caption" color="text.secondary">
                    {review.created_at ? new Date(review.created_at).toLocaleDateString('fr-FR') : 'Date inconnue'}
                  </Typography>
                </Box>
                <Typography variant="body2" sx={{ mt: 1 }}>
                  {review.comment || 'Aucun commentaire.'}
                </Typography>
              </Paper>
            ))}
          </Box>
        ) : (
          <Alert severity="info">
            Il n'y a pas encore d'avis pour ce produit. Soyez le premier à donner votre avis !
          </Alert>
        )}
      </Box>

      {/* Formulaire d'avis */}
      {user && (
        <Box sx={{ mb: 4 }}>
          <Typography variant="h5" sx={{ 
            mb: 3, 
            fontWeight: 'bold', 
            color: '#264A67',
            display: 'flex',
            alignItems: 'center',
            gap: 1
          }}>
            💬 Donner votre avis
          </Typography>
          <Paper sx={{ p: 3, borderRadius: 2 }}>
            <Box component="form" onSubmit={handleReviewSubmit}>
              <Box sx={{ mb: 2 }}>
                <Typography variant="body1" sx={{ mb: 1, fontWeight: 'medium' }}>Votre note :</Typography>
                <Rating
                  name="rating"
                  value={newReview.rating}
                  onChange={(_, value) => setNewReview({ ...newReview, rating: value || 0 })}
                  size="large"
                />
              </Box>
              <TextField
                label="Votre commentaire"
                multiline
                rows={4}
                value={newReview.comment}
                onChange={e => setNewReview({ ...newReview, comment: e.target.value })}
                fullWidth
                sx={{ mb: 3 }}
                placeholder="Partagez votre expérience avec ce produit..."
                variant="outlined"
              />
              <Button 
                type="submit" 
                variant="contained" 
                size="large"
                disabled={submittingReview || newReview.rating === 0}
                sx={{ 
                  backgroundColor: '#264A67', 
                  fontWeight: 'bold',
                  px: 4,
                  '&:disabled': {
                    backgroundColor: 'grey.300'
                  }
                }}
              >
                {submittingReview ? (
                  <CircularProgress size={24} color="inherit" />
                ) : (
                  'Publier mon avis'
                )}
              </Button>
            </Box>
          </Paper>
        </Box>
      )}

      {/* Snackbar pour les notifications */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={handleCloseSnackbar}
        message={snackbar.message}
        sx={{
          '& .MuiSnackbarContent-root': {
            backgroundColor: 
              snackbar.severity === 'error' ? '#f44336' :
              snackbar.severity === 'warning' ? '#ff9800' : '#4caf50'
          }
        }}
      />
    </Box>
  );
};

export default ProductDetailPage;