import React, { useState, useContext, useEffect, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { CategoryContext } from '../Context/CategoryContext';
import { CartContext } from '../Context/CartContext';
import { NotificationContext } from '../Context/NotificationContext';
import { UserContext } from '../Context/UserContext';
import { useFavorites } from '../Context/FavoriteContext';
import {
    Box,
    Typography,
    Button,
    Card,
    CardContent,
    CardMedia,
    CircularProgress,
    Chip,
    Container,
    Alert,
    IconButton,
    Tooltip,
    Grid
} from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh';
import AddShoppingCartIcon from '@mui/icons-material/AddShoppingCart';
import FavoriteIcon from '@mui/icons-material/Favorite';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import VisibilityIcon from '@mui/icons-material/Visibility';

// Configuration de l'API
const API_PRODUCT_URL = import.meta.env.VITE_API_PRODUCT_URL;
const API_FAVORITE_URL = import.meta.env.VITE_API_FAVORITE_URL;

// --- COMPOSANTS ---

// Carte produit avec bouton favoris
const ProductCard = ({ product, onAddToCart, onViewDetails, isFavorite, onToggleFavorite, currentUser }) => {
    const hasDiscount = product.originalPrice && product.originalPrice > product.price;
    const [localFavorite, setLocalFavorite] = useState(isFavorite);
    const [isProcessing, setIsProcessing] = useState(false);

    const getImageUrl = () => {
        if (!product.image_url) {
            return 'https://via.placeholder.com/300x200?text=Image+Non+Disponible';
        }
        if (product.image_url.startsWith('http')) {
            return product.image_url;
        }
        return `${API_PRODUCT_URL}/static_images_products/${product.image_url}`;
    };

    const handleToggleFavorite = async (e) => {
        e.stopPropagation();

        if (!currentUser) {
            return;
        }

        setIsProcessing(true);
        setLocalFavorite(!localFavorite); // Feedback visuel immédiat

        try {
            await onToggleFavorite(product.id);
        } catch (error) {
            // Revert if error
            setLocalFavorite(!localFavorite);
            console.error("Error toggling favorite:", error);
        } finally {
            setIsProcessing(false);
        }
    };

    // Update local state when prop changes
    useEffect(() => {
        setLocalFavorite(isFavorite);
    }, [isFavorite]);

    return (
        <Card sx={{
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            transition: 'all 0.3s ease-in-out',
            border: '1px solid #e0e0e0',
            position: 'relative',
            '&:hover': {
                transform: 'translateY(-4px)',
                boxShadow: '0 8px 25px rgba(0,0,0,0.1)',
            }
        }}>
            <Box sx={{ position: 'relative' }}>
                <CardMedia
                    component="img"
                    height="200"
                    image={getImageUrl()}
                    alt={product.name}
                    sx={{
                        objectFit: 'cover',
                        cursor: 'pointer'
                    }}
                    onClick={() => onViewDetails(product)}
                    onError={(e) => {
                        e.target.src = 'https://via.placeholder.com/300x200?text=Image+Non+Disponible';
                    }}
                />

                {/* Bouton favoris */}
                {currentUser && (
                    <Tooltip
                        title={localFavorite ? "Retirer des favoris" : "Ajouter aux favoris"}
                        placement="top"
                    >
                        <IconButton
                            onClick={handleToggleFavorite}
                            disabled={isProcessing}
                            sx={{
                                position: 'absolute',
                                top: 8,
                                right: 8,
                                backgroundColor: 'rgba(255, 255, 255, 0.9)',
                                '&:hover': {
                                    backgroundColor: 'white',
                                },
                                transition: 'all 0.2s'
                            }}
                            size="small"
                        >
                            {isProcessing ? (
                                <CircularProgress size={20} />
                            ) : localFavorite ? (
                                <FavoriteIcon color="error" />
                            ) : (
                                <FavoriteBorderIcon />
                            )}
                        </IconButton>
                    </Tooltip>
                )}

                {hasDiscount && (
                    <Chip
                        label="PROMO"
                        color="error"
                        size="small"
                        sx={{
                            position: 'absolute',
                            top: 8,
                            left: 8,
                            fontWeight: 'bold'
                        }}
                    />
                )}
            </Box>

            <CardContent sx={{ flexGrow: 1, p: 2 }}>
                <Typography
                    variant="h6"
                    sx={{
                        fontWeight: 'bold',
                        mb: 1,
                        fontSize: '1rem',
                        height: '2.6em',
                        overflow: 'hidden',
                        cursor: 'pointer',
                        '&:hover': {
                            color: 'primary.main'
                        }
                    }}
                    onClick={() => onViewDetails(product)}
                >
                    {product.name}
                </Typography>

                <Box sx={{ mb: 1 }}>
                    <Typography
                        sx={{
                            color: 'primary.main',
                            fontWeight: 'bold',
                            fontSize: '1.1rem'
                        }}
                    >
                        {Number(product.price).toLocaleString('fr-FR')} FCFA
                    </Typography>
                    {hasDiscount && (
                        <Typography
                            sx={{
                                color: 'text.secondary',
                                textDecoration: 'line-through',
                                fontSize: '0.9rem'
                            }}
                        >
                            {Number(product.originalPrice).toLocaleString('fr-FR')} FCFA
                        </Typography>
                    )}
                </Box>

                <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{
                        mb: 2,
                        height: '3em',
                        overflow: 'hidden'
                    }}
                >
                    {product.description || 'Description non disponible'}
                </Typography>

                <Typography
                    variant="caption"
                    color={product.quantity > 0 ? 'success.main' : 'error.main'}
                    sx={{ display: 'block', mb: 2 }}
                >
                    {product.quantity > 0 ? 'En stock' : 'Rupture de stock'}
                </Typography>

                <Box sx={{ display: 'flex', gap: 1 }}>
                    <Button
                        variant="outlined"
                        color="primary"
                        onClick={() => onViewDetails(product)}
                        sx={{ flex: 1 }}
                    >
                        <VisibilityIcon sx={{ mr: 1, fontSize: 16 }} />
                        Voir
                    </Button>
                    <Button
                        variant="contained"
                        color="primary"
                        startIcon={<AddShoppingCartIcon />}
                        onClick={() => onAddToCart(product)}
                        disabled={product.quantity === 0}
                        sx={{ flex: 1 }}
                    >
                        Acheter
                    </Button>
                </Box>
            </CardContent>
        </Card>
    );
};

// Bannière d'accueil
const HeroSection = ({ onRefresh, loading, currentUser }) => (
    <Box sx={{
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        color: 'white',
        py: 8,
        mb: 6,
        borderRadius: 2
    }}>
        <Container maxWidth="lg">
            <Box sx={{ textAlign: 'center' }}>
                <Typography
                    variant="h2"
                    component="h1"
                    sx={{
                        fontWeight: 'bold',
                        mb: 3,
                        fontSize: { xs: '2.5rem', md: '3.5rem' }
                    }}
                >
                    Bienvenue sur K-Store
                </Typography>

                <Typography
                    variant="h5"
                    sx={{
                        mb: 4,
                        opacity: 0.9,
                        fontSize: { xs: '1.2rem', md: '1.5rem' }
                    }}
                >
                    {currentUser ? `Bonjour ${currentUser.username} !` : 'Votre destination high-tech de confiance'}
                </Typography>

                <Button
                    variant="contained"
                    size="large"
                    startIcon={loading ? <CircularProgress size={20} color="inherit" /> : <RefreshIcon />}
                    onClick={onRefresh}
                    disabled={loading}
                    sx={{
                        backgroundColor: 'white',
                        color: '#667eea',
                        fontWeight: 'bold',
                        px: 4,
                        py: 1.5,
                        '&:hover': {
                            backgroundColor: '#f5f5f5',
                            transform: 'translateY(-2px)'
                        }
                    }}
                >
                    {loading ? 'Chargement...' : 'Actualiser les produits'}
                </Button>
            </Box>
        </Container>
    </Box>
);

// Section avantages
const FeaturesSection = () => (
    <Container maxWidth="lg" sx={{ mb: 6 }}>
        <Grid container spacing={4}>
            <Grid size={{ xs: 12, md: 3 }}>
                <Box sx={{ textAlign: 'center', p: 2 }}>
                    <Typography variant="h6" gutterBottom color="primary.main">
                        🚚 Livraison Rapide
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        Livraison express sous 24h dans toute la ville
                    </Typography>
                </Box>
            </Grid>
            <Grid size={{ xs: 12, md: 3 }}>
                <Box sx={{ textAlign: 'center', p: 2 }}>
                    <Typography variant="h6" gutterBottom color="primary.main">
                        💯 Qualité Garantie
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        Produits testés et certifiés par nos experts
                    </Typography>
                </Box>
            </Grid>
            <Grid size={{ xs: 12, md: 3 }}>
                <Box sx={{ textAlign: 'center', p: 2 }}>
                    <Typography variant="h6" gutterBottom color="primary.main">
                        🔒 Paiement Sécurisé
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        Transactions 100% sécurisées et cryptées
                    </Typography>
                </Box>
            </Grid>
            <Grid size={{ xs: 12, md: 3 }}>
                <Box sx={{ textAlign: 'center', p: 2 }}>
                    <Typography variant="h6" gutterBottom color="primary.main">
                        📞 Support 7j/7
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        Notre équipe vous accompagne à tout moment
                    </Typography>
                </Box>
            </Grid>
        </Grid>
    </Container>
);

// États de chargement et erreur
const LoadingState = () => (
    <Container maxWidth="lg" sx={{ py: 8, textAlign: 'center' }}>
        <CircularProgress size={60} sx={{ mb: 3, color: 'primary.main' }} />
        <Typography variant="h5" gutterBottom color="primary.main">
            Chargement des produits...
        </Typography>
    </Container>
);

const ErrorState = ({ error, onRetry }) => (
    <Container maxWidth="md" sx={{ py: 8 }}>
        <Alert
            severity="error"
            action={
                <Button color="inherit" size="small" onClick={onRetry}>
                    Réessayer
                </Button>
            }
            sx={{ mb: 2 }}
        >
            {error}
        </Alert>
        <Button
            variant="contained"
            startIcon={<RefreshIcon />}
            onClick={onRetry}
            fullWidth
        >
            Actualiser la page
        </Button>
    </Container>
);

// --- COMPOSANT PRINCIPAL ---
const HomePage = () => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [refreshing, setRefreshing] = useState(false);

    // Contextes
    const { addToCart } = useContext(CartContext);
    const { user: currentUser, isAuthenticated, token } = useContext(UserContext);
    const { toggleFavorite, isFavorite } = useFavorites();
    const { success, error: showError, info } = useContext(NotificationContext);
    const { categories } = useContext(CategoryContext);

    const navigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();

    // Récupération des filtres depuis l'URL
    const categoryName = searchParams.get('category');
    const searchFilter = searchParams.get('search');

    // Récupération des produits
    const fetchProducts = useCallback(async (isRefresh = false) => {
        if (isRefresh) {
            setRefreshing(true);
        } else {
            setLoading(true);
        }
        setError(null);

        try {
            // Construire l'URL avec les paramètres
            let queryParams = new URLSearchParams();
            if (searchFilter) queryParams.append('search', searchFilter);

            if (categoryName) {
                const category = categories.find(c => c.name.toLowerCase() === categoryName.toLowerCase());
                if (category) {
                    queryParams.append('category_id', category.id);
                }
            }

            const url = `${API_PRODUCT_URL}/api/products${queryParams.toString() ? '?' + queryParams.toString() : ''}`;
            console.log('🔄 Chargement des produits depuis:', url);

            const response = await fetch(url);
            if (!response.ok) {
                throw new Error(`Erreur serveur: ${response.status}`);
            }

            const data = await response.json();
            setProducts(Array.isArray(data) ? data : []);

            if (isRefresh) {
                info('Produits actualisés !');
            }

        } catch (err) {
            console.error("Erreur:", err);
            setError(`Impossible de charger les produits: ${err.message}`);
            showError(`Erreur de chargement: ${err.message}`);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, [info, showError, categoryName, searchFilter, categories]);

    // Fonction directe pour gérer les favoris (alternative au contexte)
    const handleToggleFavoriteDirect = async (productId) => {
        if (!isAuthenticated || !token) {
            showError("Connectez-vous pour ajouter aux favoris");
            navigate('/login');
            return false;
        }

        const isCurrentlyFavorite = isFavorite(productId);
        const method = isCurrentlyFavorite ? 'DELETE' : 'POST';
        const endpoint = isCurrentlyFavorite
            ? `/api/favorites/remove/${productId}`
            : `/api/favorites/add/${productId}`;

        try {
            const response = await fetch(`${API_FAVORITE_URL}${endpoint}`, {
                method: method,
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));

                // Gestion spéciale pour "déjà dans les favoris"
                if (response.status === 400 && errorData.detail === "Ce produit est déjà dans vos favoris") {
                    success('Ce produit est déjà dans vos favoris');
                    return true;
                }

                throw new Error(errorData.detail || `Erreur ${response.status}`);
            }

            const result = await response.json();

            if (isCurrentlyFavorite) {
                success('Produit retiré des favoris');
            } else {
                success('Produit ajouté aux favoris !');
            }

            // Rafraîchir la liste des favoris dans le contexte
            if (window.refreshFavorites) {
                window.refreshFavorites();
            }

            return true;

        } catch (error) {
            console.error('Error toggling favorite:', error);
            showError(error.message || "Impossible de mettre à jour les favoris");
            return false;
        }
    };

    useEffect(() => {
        fetchProducts(false);
    }, [fetchProducts]);

    const handleAddToCart = (product) => {
        try {
            addToCart(product);
            success(`"${product.name}" ajouté au panier!`);
        } catch (err) {
            showError("Erreur d'ajout au panier");
        }
    };

    const handleViewDetails = (product) => {
        navigate(`/product/${product.id}`);
    };

    const handleRefresh = () => {
        setSearchParams({});
        fetchProducts(true);
    };

    const handleClearFilter = () => {
        setSearchParams({});
    };

    const handleToggleFavorite = async (productId) => {
        // Utiliser d'abord le contexte, sinon la méthode directe
        if (toggleFavorite) {
            const result = await toggleFavorite(productId);
            return result;
        } else {
            const result = await handleToggleFavoriteDirect(productId);
            return result;
        }
    };

    if (loading) return <LoadingState />;
    if (error) return <ErrorState error={error} onRetry={handleRefresh} />;

    return (
        <Box sx={{ minHeight: '100vh' }}>
            {/* Bannière principale */}
            <HeroSection
                onRefresh={handleRefresh}
                loading={refreshing}
                currentUser={currentUser}
            />

            {/* Section avantages */}
            <FeaturesSection />

            {/* Section produits */}
            <Container maxWidth="xl" sx={{ py: 4 }}>
                <Typography
                    variant="h3"
                    component="h2"
                    sx={{
                        textAlign: 'center',
                        fontWeight: 'bold',
                        mb: 6,
                        color: 'text.primary'
                    }}
                >
                    Nos Produits en Vedette
                </Typography>

                {/* Filtres actifs */}
                {(categoryName || searchFilter) && (
                    <Box sx={{ mb: 4, display: 'flex', justifyContent: 'center', gap: 2, flexWrap: 'wrap' }}>
                        {categoryName && (
                            <Chip
                                label={`Catégorie: ${categoryName}`}
                                onDelete={() => {
                                    const newParams = new URLSearchParams(searchParams);
                                    newParams.delete('category');
                                    setSearchParams(newParams);
                                }}
                                color="primary"
                                variant="outlined"
                            />
                        )}
                        {searchFilter && (
                            <Chip
                                label={`Recherche: ${searchFilter}`}
                                onDelete={() => {
                                    const newParams = new URLSearchParams(searchParams);
                                    newParams.delete('search');
                                    setSearchParams(newParams);
                                }}
                                color="secondary"
                                variant="outlined"
                            />
                        )}
                        <Button size="small" onClick={handleClearFilter} sx={{ textTransform: 'none' }}>
                            Effacer tout
                        </Button>
                    </Box>
                )}

                {products.length > 0 ? (
                    <Grid container spacing={3}>
                        {products.map(product => (
                            <Grid size={{ xs: 12, sm: 6, md: 4, lg: 3 }} key={product.id}>
                                <ProductCard
                                    product={product}
                                    onAddToCart={handleAddToCart}
                                    onViewDetails={handleViewDetails}
                                    isFavorite={isFavorite ? isFavorite(product.id) : false}
                                    onToggleFavorite={handleToggleFavorite}
                                    currentUser={currentUser}
                                />
                            </Grid>
                        ))}
                    </Grid>
                ) : (
                    <Box sx={{ textAlign: 'center', py: 8 }}>
                        <Typography variant="h5" color="text.secondary" gutterBottom>
                            Aucun produit disponible pour le moment
                        </Typography>
                        <Button
                            variant="contained"
                            onClick={handleRefresh}
                            sx={{ mt: 2 }}
                        >
                            Actualiser
                        </Button>
                    </Box>
                )}
            </Container>
        </Box>
    );
};

export default HomePage;