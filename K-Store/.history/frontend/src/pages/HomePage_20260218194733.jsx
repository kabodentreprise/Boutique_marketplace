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
    IconButton,
    Tooltip,
    Stack,
    Skeleton,
    Fade,
    Slide,
    Zoom,
    Grow,
    alpha,
    useTheme,
    useMediaQuery
} from '@mui/material';
import Grid from '@mui/material/GridLegacy';
import {
    Refresh as RefreshIcon,
    AddShoppingCart as AddShoppingCartIcon,
    Favorite as FavoriteIcon,
    FavoriteBorder as FavoriteBorderIcon,
    Visibility as VisibilityIcon,
    LocalShipping as LocalShippingIcon,
    Shield as ShieldIcon,
    CreditCard as CreditCardIcon,
    SupportAgent as SupportAgentIcon,
    Star as StarIcon,
    TrendingUp as TrendingUpIcon,
    Whatshot as WhatshotIcon,
    NewReleases as NewReleasesIcon,
    Discount as DiscountIcon,
    Inventory as InventoryIcon,
    Security as SecurityIcon,
    Speed as SpeedIcon
} from '@mui/icons-material';
import { keyframes } from '@emotion/react';

// ========== ANIMATIONS COMPLÈTES ==========
const floatAnimation = keyframes`
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-8px); }
`;

const shimmerAnimation = keyframes`
  0% { background-position: -1000px 0; }
  100% { background-position: 1000px 0; }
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

const scaleIn = keyframes`
  from {
    opacity: 0;
    transform: scale(0.95);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
`;

const slideInLeft = keyframes`
  from {
    opacity: 0;
    transform: translateX(-30px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
`;

const pulseGlow = keyframes`
  0% { box-shadow: 0 0 0 0 rgba(102, 126, 234, 0.3); }
  70% { box-shadow: 0 0 0 8px rgba(102, 126, 234, 0); }
  100% { box-shadow: 0 0 0 0 rgba(102, 126, 234, 0); }
`;

const pulseAnimation = keyframes`
  0% { transform: scale(1); }
  50% { transform: scale(1.03); }
  100% { transform: scale(1); }
`;

const rotateAnimation = keyframes`
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
`;

const bounceIn = keyframes`
  0% { opacity: 0; transform: scale(0.3); }
  50% { opacity: 1; transform: scale(1.05); }
  70% { transform: scale(0.9); }
  100% { transform: scale(1); }
`;

// Configuration de l'API
const API_PRODUCT_URL = import.meta.env.VITE_API_PRODUCT_URL;
const API_FAVORITE_URL = import.meta.env.VITE_API_FAVORITE_URL;

// ========== COMPOSANT PRODUIT AMÉLIORÉ ==========
const ProductCard = ({ product, onAddToCart, onViewDetails, isFavorite, onToggleFavorite, currentUser, index }) => {
    const theme = useTheme();
    const isMobile = useMediaQuery('(max-width:768px)');
    const isCompactMobile = useMediaQuery('(max-width:480px)');
    const isTablet = useMediaQuery(theme.breakpoints.between('sm', 'md'));

    const hasDiscount = product.originalPrice && product.originalPrice > product.price;
    const [localFavorite, setLocalFavorite] = useState(isFavorite);
    const [isProcessing, setIsProcessing] = useState(false);
    const [isHovered, setIsHovered] = useState(false);
    const [imageLoaded, setImageLoaded] = useState(false);

    const getImageUrl = () => {
        if (!product.image_url) {
            return 'https://images.unsplash.com/photo-1556656793-08538906a9f8?w=400&h=300&fit=crop&auto=format';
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
        setLocalFavorite(!localFavorite);

        try {
            await onToggleFavorite(product.id);
        } catch (error) {
            setLocalFavorite(!localFavorite);

        } finally {
            setIsProcessing(false);
        }
    };

    useEffect(() => {
        setLocalFavorite(isFavorite);
    }, [isFavorite]);

    const discountPercentage = hasDiscount
        ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
        : 0;

    const isNewProduct = () => {
        const createdAt = new Date(product.created_at || Date.now());
        const daysOld = (Date.now() - createdAt) / (1000 * 60 * 60 * 24);
        return daysOld < 7;
    };

    // Calcul de la note moyenne (simulée pour l'exemple)
    const getAverageRating = () => {
        const baseRating = 3.5 + Math.random();
        return Math.min(5, Math.max(1, baseRating)).toFixed(1);
    };

    const getReviewCount = () => {
        return Math.floor(Math.random() * 200) + 20;
    };

    return (
        <Grow in timeout={300 + index * 50}>
            <Card
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
                sx={{
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    transition: 'all 0.3s ease',
                    border: '1px solid',
                    borderColor: alpha('#667eea', 0.08),
                    borderRadius: 2,
                    position: 'relative',
                    overflow: 'hidden',
                    animation: `${fadeInUp} 0.5s ease-out ${index * 0.05}s both`,
                    cursor: 'pointer',
                    backgroundColor: '#ffffff',
                    '&:hover': !isMobile ? {
                        transform: 'translateY(-6px)',
                        boxShadow: '0 12px 24px rgba(102, 126, 234, 0.15)',
                        borderColor: alpha('#667eea', 0.2),
                        '& .product-image': {
                            transform: 'scale(1.08)',
                        }
                    } : undefined
                }}
                onClick={() => onViewDetails(product)}
            >
                {/* Badge promotion */}
                {hasDiscount && (
                    <Chip
                        label={`-${discountPercentage}%`}
                        size="small"
                        sx={{
                            position: 'absolute',
                            top: 10,
                            left: 10,
                            fontWeight: 'bold',
                            backgroundColor: '#ff4757',
                            color: 'white',
                            fontSize: '0.7rem',
                            height: 22,
                            zIndex: 2,
                            boxShadow: '0 3px 6px rgba(255, 71, 87, 0.3)'
                        }}
                    />
                )}

                {/* Badge Nouveau */}
                {isNewProduct() && (
                    <Chip
                        label="NOUVEAU"
                        size="small"
                        sx={{
                            position: 'absolute',
                            top: hasDiscount ? 36 : 10,
                            left: 10,
                            fontWeight: 'bold',
                            backgroundColor: '#4facfe',
                            color: 'white',
                            fontSize: '0.65rem',
                            height: 20,
                            zIndex: 2
                        }}
                    />
                )}

                {/* Bouton favoris */}
                {currentUser && (
                    <Tooltip title={localFavorite ? "Retirer des favoris" : "Ajouter aux favoris"}>
                        <IconButton
                            onClick={handleToggleFavorite}
                            disabled={isProcessing}
                            sx={{
                                position: 'absolute',
                                top: 8,
                                right: 8,
                                backgroundColor: 'rgba(255, 255, 255, 0.95)',
                                width: { xs: 36, md: 32 },
                                height: { xs: 36, md: 32 },
                                zIndex: 2,
                                transition: 'all 0.2s ease',
                                '&:hover': {
                                    backgroundColor: 'white',
                                    transform: 'scale(1.1)'
                                }
                            }}
                        >
                            {isProcessing ? (
                                <CircularProgress size={16} />
                            ) : localFavorite ? (
                                <FavoriteIcon sx={{ color: '#ff4757', fontSize: 18 }} />
                            ) : (
                                <FavoriteBorderIcon sx={{ fontSize: 18, color: '#666' }} />
                            )}
                        </IconButton>
                    </Tooltip>
                )}

                {/* Image produit */}
                <Box sx={{
                    position: 'relative',
                    overflow: 'hidden',
                    height: isCompactMobile ? 96 : isMobile ? 128 : 180,
                    backgroundColor: alpha('#667eea', 0.03)
                }}>
                    {!imageLoaded && (
                        <Skeleton
                            variant="rectangular"
                            width="100%"
                            height="100%"
                            animation="wave"
                        />
                    )}
                    <CardMedia
                        component="img"
                        height={isCompactMobile ? 96 : isMobile ? 128 : 180}
                        image={getImageUrl()}
                        alt={product.name}
                        className="product-image"
                        onLoad={() => setImageLoaded(true)}
                        sx={{
                            objectFit: 'cover',
                            transition: 'transform 0.5s ease',
                            opacity: imageLoaded ? 1 : 0,
                            width: '100%'
                        }}
                        onError={(e) => {
                            e.target.src = 'https://images.unsplash.com/photo-1556656793-08538906a9f8?w=400&h=300&fit=crop&auto=format';
                            setImageLoaded(true);
                        }}
                    />
                </Box>

                {/* Contenu de la carte */}
                <CardContent sx={{
                    flexGrow: 1,
                    p: { xs: 1, md: 2 },
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 0.5
                }}>
                    {/* Nom du produit - SIMPLE ET CLAIR */}
                    <Typography
                        variant="subtitle1"
                        sx={{
                            fontWeight: 600,
                            fontSize: { xs: '0.8rem', md: '0.95rem' },
                            lineHeight: 1.3,
                            height: isCompactMobile ? '1.35em' : '2.5em',
                            overflow: 'hidden',
                            display: '-webkit-box',
                            WebkitLineClamp: isCompactMobile ? 1 : 2,
                            WebkitBoxOrient: 'vertical',
                            color: '#1a237e',
                            textAlign: 'left'
                        }}
                    >
                        {product.name}
                    </Typography>

                    {/* Catégorie */}
                    {!isCompactMobile && (
                        <Typography
                            variant="caption"
                            sx={{
                                color: '#667eea',
                                fontWeight: 500,
                                textAlign: 'left'
                            }}
                        >
                            {product.category || 'Électronique'}
                        </Typography>
                    )}

                    {/* Note et avis */}
                    {!isCompactMobile && (
                        <Box sx={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 0.5,
                            mb: 0.5
                        }}>
                            <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                {[1, 2, 3, 4, 5].map((star) => (
                                    <StarIcon
                                        key={star}
                                        sx={{
                                            fontSize: 14,
                                            color: star <= 4 ? '#ffb400' : '#e0e0e0'
                                        }}
                                    />
                                ))}
                            </Box>
                            <Typography variant="caption" sx={{
                                fontWeight: 600,
                                color: '#666',
                                ml: 0.5
                            }}>
                                {getAverageRating()}
                            </Typography>
                            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                                ({getReviewCount()} avis)
                            </Typography>
                        </Box>
                    )}

                    {/* Prix - CLAIR ET LISIBLE */}
                    <Box sx={{ mt: 'auto' }}>
                        <Stack direction="row" alignItems="center" spacing={1} flexWrap="wrap">
                            <Typography
                                sx={{
                                    color: '#1a237e',
                                    fontWeight: 700,
                                    fontSize: { xs: '0.92rem', md: '1.2rem' }
                                }}
                            >
                                {Number(product.price).toLocaleString('fr-FR')} FCFA
                            </Typography>
                            {hasDiscount && (
                                <Typography
                                    sx={{
                                        color: 'text.secondary',
                                        textDecoration: 'line-through',
                                        fontSize: '0.85rem'
                                    }}
                                >
                                    {Number(product.originalPrice).toLocaleString('fr-FR')}
                                </Typography>
                            )}
                        </Stack>

                        {/* État du stock */}
                        {isCompactMobile ? (
                            <Box sx={{ mt: 0.8, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 0.75 }}>
                                <Typography
                                    variant="caption"
                                    sx={{
                                        color: product.quantity > 0 ? '#2e7d32' : '#c62828',
                                        fontWeight: 600,
                                        fontSize: '0.68rem'
                                    }}
                                >
                                    {product.quantity > 0 ? 'Disponible' : 'Épuisé'}
                                </Typography>
                                <IconButton
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        onAddToCart(product);
                                    }}
                                    disabled={product.quantity === 0}
                                    sx={{
                                        width: 36,
                                        height: 36,
                                        borderRadius: 1.25,
                                        backgroundColor: '#667eea',
                                        color: 'white',
                                        '&:hover': {
                                            backgroundColor: '#5a67d8'
                                        },
                                        '&:disabled': {
                                            backgroundColor: '#e0e0e0',
                                            color: '#9e9e9e'
                                        }
                                    }}
                                >
                                    <AddShoppingCartIcon sx={{ fontSize: 18 }} />
                                </IconButton>
                            </Box>
                        ) : (
                            <Box sx={{
                                display: 'flex',
                                flexDirection: { xs: 'column', sm: 'row' },
                                justifyContent: 'space-between',
                                alignItems: { xs: 'stretch', sm: 'center' },
                                gap: { xs: 1, sm: 0 },
                                mt: 1.1
                            }}>
                                <Chip
                                    icon={<InventoryIcon sx={{ fontSize: 12 }} />}
                                    label={product.quantity > 0 ? 'Disponible' : 'Épuisé'}
                                    size="small"
                                    sx={{
                                        backgroundColor: product.quantity > 0
                                            ? alpha('#4caf50', 0.1)
                                            : alpha('#f44336', 0.1),
                                        color: product.quantity > 0 ? '#2e7d32' : '#c62828',
                                        fontWeight: 500,
                                        fontSize: '0.7rem'
                                    }}
                                />

                                <Button
                                    variant="contained"
                                    size="small"
                                    startIcon={<AddShoppingCartIcon />}
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        onAddToCart(product);
                                    }}
                                    disabled={product.quantity === 0}
                                    sx={{
                                        backgroundColor: '#667eea',
                                        color: 'white',
                                        fontWeight: 600,
                                        fontSize: '0.8rem',
                                        borderRadius: 1.5,
                                        px: 1.5,
                                        py: 0.35,
                                        minWidth: { xs: '100%', sm: 'auto' },
                                        minHeight: 44,
                                        '&:hover': {
                                            backgroundColor: '#5a67d8'
                                        },
                                        '&:disabled': {
                                            backgroundColor: '#e0e0e0',
                                            color: '#9e9e9e'
                                        }
                                    }}
                                >
                                    {isMobile ? 'Acheter' : 'Ajouter'}
                                </Button>
                            </Box>
                        )}
                    </Box>
                </CardContent>
            </Card>
        </Grow>
    );
};

// ========== BANNIÈRE PRINCIPALE ==========
const HeroSection = ({ onRefresh, loading, currentUser }) => {
    const [imageIndex, setImageIndex] = useState(0);
    const heroImages = [
        'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=1600&h=600&fit=crop',
        'https://images.unsplash.com/photo-1556742044-3c52d6e88c62?w=1600&h=600&fit=crop',
        'https://images.unsplash.com/photo-1556742111-a301b5f64d6d?w=1600&h=600&fit=crop'
    ];

    useEffect(() => {
        const interval = setInterval(() => {
            setImageIndex((prev) => (prev + 1) % heroImages.length);
        }, 5000);
        return () => clearInterval(interval);
    }, []);

    return (
        <Box sx={{
            position: 'relative',
            height: { xs: '52vh', md: '70vh' },
            overflow: 'hidden',
            mb: { xs: 4, md: 6 }
        }}>
            {/* Images de fond */}
            {heroImages.map((image, index) => (
                <Box
                    key={index}
                    sx={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        backgroundImage: `url(${image})`,
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                        opacity: index === imageIndex ? 1 : 0,
                        transition: 'opacity 1s ease-in-out',
                        '&::before': {
                            content: '""',
                            position: 'absolute',
                            top: 0,
                            left: 0,
                            right: 0,
                            bottom: 0,
                            background: 'linear-gradient(135deg, rgba(102, 126, 234, 0.85) 0%, rgba(118, 75, 162, 0.75) 100%)'
                        }
                    }}
                />
            ))}

            {/* Contenu centré */}
            <Container maxWidth="lg" sx={{
                height: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center', // CENTRAGE
                position: 'relative',
                zIndex: 2,
                textAlign: 'center' // CENTRAGE DU TEXTE
            }}>
                <Slide direction="right" in timeout={800}>
                    <Box sx={{
                        maxWidth: 800,
                        animation: `${fadeInUp} 1s ease-out`
                    }}>
                        <Chip
                            label="Nouvelle Collection 2024"
                            icon={<NewReleasesIcon />}
                            sx={{
                                backgroundColor: 'rgba(255, 255, 255, 0.2)',
                                color: 'white',
                                fontWeight: 600,
                                mb: 3,
                                animation: `${pulseGlow} 2s infinite`
                            }}
                        />

                        {/* Titre principal centré */}
                        <Typography
                            variant="h1"
                            component="h1"
                            sx={{
                                fontWeight: 800,
                                mb: 2,
                                fontSize: { xs: '2.2rem', md: '3rem' },
                                color: 'white',
                                lineHeight: 1.2,
                                textAlign: 'center' // CENTRAGE
                            }}
                        >
                            Bienvenue chez <span style={{ color: '#FFD700' }}>K-Store</span>
                        </Typography>

                        {/* Sous-titre centré */}
                        <Typography
                            variant="h5"
                            sx={{
                                mb: 4,
                                color: 'rgba(255, 255, 255, 0.9)',
                                fontSize: { xs: '1rem', md: '1.3rem' },
                                fontWeight: 300,
                                textAlign: 'center', // CENTRAGE
                                maxWidth: 600,
                                mx: 'auto' // CENTRAGE HORIZONTAL
                            }}
                        >
                            {currentUser
                                ? `Bonjour ${currentUser.username} ! Découvrez nos nouveautés`
                                : 'Votre boutique en ligne de confiance pour tous vos besoins'}
                        </Typography>

                        {/* Boutons centrés */}
                        <Stack
                            direction={{ xs: 'column', sm: 'row' }}
                            spacing={2}
                            sx={{
                                justifyContent: 'center', // CENTRAGE
                                alignItems: 'center' // CENTRAGE
                            }}
                        >
                            <Button
                                variant="contained"
                                size="large"
                                onClick={onRefresh}
                                disabled={loading}
                                startIcon={loading ? <CircularProgress size={20} color="inherit" /> : <RefreshIcon />}
                            sx={{
                                backgroundColor: 'white',
                                color: '#667eea',
                                fontWeight: 'bold',
                                width: { xs: '100%', sm: 'auto' },
                                px: 4,
                                py: 1.5,
                                minHeight: 44,
                                borderRadius: 2,
                                boxShadow: '0 8px 20px rgba(0,0,0,0.2)',
                                    transition: 'all 0.3s ease',
                                    '&:hover': {
                                        backgroundColor: '#f8f9fa',
                                        transform: 'translateY(-2px)'
                                    }
                                }}
                            >
                                {loading ? 'Chargement...' : 'Explorer les produits'}
                            </Button>
                            <Button
                                variant="outlined"
                                size="large"
                                sx={{
                                    borderColor: 'white',
                                    color: 'white',
                                    fontWeight: 'bold',
                                    width: { xs: '100%', sm: 'auto' },
                                    px: 4,
                                    py: 1.5,
                                    minHeight: 44,
                                    borderRadius: 2,
                                    '&:hover': {
                                        backgroundColor: 'rgba(255, 255, 255, 0.1)'
                                    }
                                }}
                            >
                                Voir les promotions
                            </Button>
                        </Stack>
                    </Box>
                </Slide>
            </Container>

            {/* Indicateurs de slide centrés */}
            <Box sx={{
                position: 'absolute',
                bottom: { xs: 14, md: 30 },
                left: 0,
                right: 0,
                display: 'flex',
                justifyContent: 'center', // CENTRAGE
                gap: 1,
                zIndex: 2
            }}>
                {heroImages.map((_, index) => (
                    <Box
                        key={index}
                        onClick={() => setImageIndex(index)}
                        sx={{
                            width: 10,
                            height: 10,
                            borderRadius: '50%',
                            backgroundColor: index === imageIndex ? 'white' : 'rgba(255, 255, 255, 0.5)',
                            cursor: 'pointer',
                            transition: 'all 0.3s ease',
                            '&:hover': {
                                backgroundColor: 'rgba(255, 255, 255, 0.8)'
                            }
                        }}
                    />
                ))}
            </Box>
        </Box>
    );
};

// ========== SECTION AVANTAGES ==========
const FeaturesSection = () => (
    <Container maxWidth="lg" sx={{ mb: { xs: 5, md: 8 } }}>
        {/* Titre centré */}
        <Typography
            variant="h3"
            component="h2"
            sx={{
                textAlign: 'center', // CENTRAGE
                fontWeight: 700,
                mb: 6,
                color: '#1a237e',
                fontSize: { xs: '1.8rem', md: '2.2rem' },
                animation: `${fadeInUp} 0.8s ease-out`
            }}
        >
            Pourquoi choisir K-Store ?
        </Typography>

        <Grid container spacing={3} justifyContent="center"> {/* CENTRAGE DE LA GRILLE */}
            {[
                {
                    icon: <LocalShippingIcon sx={{ fontSize: 32, color: '#4caf50' }} />,
                    title: "Livraison Rapide",
                    desc: "Recevez vos articles rapidement chez vous"
                },
                {
                    icon: <ShieldIcon sx={{ fontSize: 32, color: '#2196f3' }} />,
                    title: "Garantie Produit",
                    desc: "Tous nos produits sont garantis"
                },
                {
                    icon: <CreditCardIcon sx={{ fontSize: 32, color: '#9c27b0' }} />,
                    title: "Paiement Sécurisé",
                    desc: "Payez en toute sécurité"
                },
                {
                    icon: <SupportAgentIcon sx={{ fontSize: 32, color: '#ff9800' }} />,
                    title: "Support Client",
                    desc: "Nous sommes là pour vous aider"
                }
            ].map((feature, index) => (
                <Grid item xs={12} sm={6} md={3} key={index}>
                    <Grow in timeout={500 + index * 100}>
                        <Card sx={{
                            p: 3,
                            height: '100%',
                            textAlign: 'center', // CENTRAGE
                            borderRadius: 2,
                            border: 'none',
                            boxShadow: '0 5px 15px rgba(0,0,0,0.05)',
                            transition: 'all 0.3s ease',
                            backgroundColor: '#ffffff',
                            '&:hover': {
                                transform: 'translateY(-5px)',
                                boxShadow: '0 10px 25px rgba(0,0,0,0.1)'
                            }
                        }}>
                            <Box sx={{
                                width: 70,
                                height: 70,
                                borderRadius: '50%',
                                backgroundColor: alpha(feature.icon.props.sx.color, 0.1),
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                mx: 'auto', // CENTRAGE
                                mb: 2
                            }}>
                                {feature.icon}
                            </Box>
                            <Typography variant="h6" sx={{
                                fontWeight: 600,
                                mb: 1,
                                color: '#1a237e',
                                fontSize: '1rem'
                            }}>
                                {feature.title}
                            </Typography>
                            <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.5 }}>
                                {feature.desc}
                            </Typography>
                        </Card>
                    </Grow>
                </Grid>
            ))}
        </Grid>
    </Container>
);

// ========== ÉTAT DE CHARGEMENT ==========
const LoadingState = () => (
    <Container maxWidth="lg" sx={{
        py: 10,
        textAlign: 'center', // CENTRAGE
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center', // CENTRAGE
        justifyContent: 'center' // CENTRAGE
    }}>
        <Box sx={{
            width: 60,
            height: 60,
            borderRadius: '50%',
            border: '3px solid rgba(102, 126, 234, 0.1)',
            borderTop: '3px solid #667eea',
            animation: `${rotateAnimation} 1.5s linear infinite`,
            mb: 3
        }} />
        <Typography variant="h5" gutterBottom sx={{
            color: '#667eea',
            fontWeight: 700,
            mb: 2,
            textAlign: 'center' // CENTRAGE
        }}>
            Chargement des produits...
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{
            textAlign: 'center', // CENTRAGE
            maxWidth: 400
        }}>
            Nous préparons les meilleurs articles pour vous
        </Typography>
    </Container>
);

// ========== ÉTAT D'ERREUR ==========
const ErrorState = ({ error, onRetry }) => (
    <Container maxWidth="sm" sx={{
        py: 10,
        textAlign: 'center', // CENTRAGE
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center' // CENTRAGE
    }}>
        <Fade in timeout={500}>
            <Card sx={{
                p: 4,
                textAlign: 'center', // CENTRAGE
                borderRadius: 2,
                width: '100%',
                maxWidth: 500
            }}>
                <Box sx={{
                    width: 60,
                    height: 60,
                    borderRadius: '50%',
                    backgroundColor: alpha('#f44336', 0.1),
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    mx: 'auto', // CENTRAGE
                    mb: 3
                }}>
                    <Typography variant="h4" sx={{ color: '#f44336' }}>⚠️</Typography>
                </Box>
                <Typography variant="h6" gutterBottom sx={{
                    color: '#f44336',
                    fontWeight: 700,
                    mb: 2,
                    textAlign: 'center' // CENTRAGE
                }}>
                    Oups ! Problème de connexion
                </Typography>
                <Typography variant="body1" color="text.secondary" sx={{
                    mb: 4,
                    textAlign: 'center' // CENTRAGE
                }}>
                    Impossible de charger les produits. Vérifiez votre connexion internet.
                </Typography>
                <Button
                    variant="contained"
                    startIcon={<RefreshIcon />}
                    onClick={onRetry}
                    sx={{
                        backgroundColor: '#667eea',
                        borderRadius: 2,
                        fontWeight: 600,
                        px: 4
                    }}
                >
                    Réessayer
                </Button>
            </Card>
        </Fade>
    </Container>
);

// ========== COMPOSANT PRINCIPAL ==========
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
    const theme = useTheme();
    const isMobile = useMediaQuery('(max-width:768px)');
    const isTablet = useMediaQuery(theme.breakpoints.between('sm', 'md'));

    // Récupération des filtres
    const categoryName = searchParams.get('category');
    const searchFilter = searchParams.get('search');

    const fetchProducts = useCallback(async (isRefresh = false) => {
        if (isRefresh) {
            setRefreshing(true);
        } else {
            setLoading(true);
        }
        setError(null);

        try {
            let queryParams = new URLSearchParams();
            if (searchFilter) queryParams.append('search', searchFilter);

            if (categoryName) {
                const category = categories.find(c => c.name.toLowerCase() === categoryName.toLowerCase());
                if (category) {
                    queryParams.append('category_id', category.id);
                }
            }

            const url = `${API_PRODUCT_URL}/api/products${queryParams.toString() ? '?' + queryParams.toString() : ''}`;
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

            setError(`Impossible de charger les produits: ${err.message}`);
            showError(`Erreur de chargement: ${err.message}`);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, [info, showError, categoryName, searchFilter, categories]);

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
                throw new Error(errorData.detail || `Erreur ${response.status}`);
            }

            if (isCurrentlyFavorite) {
                info('Retiré des favoris');
            } else {
                success('Ajouté aux favoris !');
            }

            if (window.refreshFavorites) {
                window.refreshFavorites();
            }

            return true;

        } catch (error) {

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
            success(`${product.name} ajouté au panier !`);
        } catch (err) {
            showError("Erreur lors de l'ajout au panier");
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
        <Box sx={{
            minHeight: '100vh',
            backgroundColor: '#f8f9fa'
        }}>
            {/* Bannière principale */}
            <HeroSection
                onRefresh={handleRefresh}
                loading={refreshing}
                currentUser={currentUser}
            />

            {/* Section avantages */}
            <FeaturesSection />

            {/* Section produits */}
            <Container maxWidth="xl">
                {/* Titre section produits - CENTRÉ */}
                <Box sx={{
                    textAlign: 'center', // CENTRAGE
                    mb: 6
                }}>
                    <Typography
                        variant="h2"
                        component="h2"
                        sx={{
                            fontWeight: 700,
                            mb: 1,
                            color: '#1a237e',
                            fontSize: { xs: '1.8rem', md: '2.2rem' },
                            textAlign: 'center' // CENTRAGE
                        }}
                    >
                        Nos Produits
                    </Typography>
                    <Typography variant="body1" color="text.secondary" sx={{
                        textAlign: 'center', // CENTRAGE
                        maxWidth: 600,
                        mx: 'auto' // CENTRAGE HORIZONTAL
                    }}>
                        Découvrez notre sélection de produits de qualité
                    </Typography>
                </Box>

                {/* Filtres actifs - CENTRÉS */}
                {(categoryName || searchFilter) && (
                    <Fade in timeout={500}>
                        <Box sx={{
                            mb: 4,
                            display: 'flex',
                            justifyContent: 'center', // CENTRAGE
                            alignItems: 'center',
                            gap: 1,
                            flexWrap: 'wrap'
                        }}>
                            {categoryName && (
                                <Chip
                                    icon={<TrendingUpIcon />}
                                    label={`Catégorie: ${categoryName}`}
                                    onDelete={() => {
                                        const newParams = new URLSearchParams(searchParams);
                                        newParams.delete('category');
                                        setSearchParams(newParams);
                                    }}
                                    sx={{
                                        fontWeight: 500,
                                        backgroundColor: alpha('#667eea', 0.1),
                                        color: '#667eea'
                                    }}
                                />
                            )}
                            {searchFilter && (
                                <Chip
                                    icon={<WhatshotIcon />}
                                    label={`Recherche: "${searchFilter}"`}
                                    onDelete={() => {
                                        const newParams = new URLSearchParams(searchParams);
                                        newParams.delete('search');
                                        setSearchParams(newParams);
                                    }}
                                    sx={{
                                        fontWeight: 500,
                                        backgroundColor: alpha('#ff9800', 0.1),
                                        color: '#ff9800'
                                    }}
                                />
                            )}
                            <Button
                                size="small"
                                onClick={handleClearFilter}
                                sx={{
                                    fontWeight: 500,
                                    color: '#667eea'
                                }}
                            >
                                Effacer les filtres
                            </Button>
                        </Box>
                    </Fade>
                )}

                {/* Grille de produits - ALIGNEMENT CORRECT */}
                {products.length > 0 ? (
                    <Grid
                        container
                        spacing={isMobile ? 1.25 : 3}
                        justifyContent="flex-start"
                    >
                        {products.map((product, index) => (
                            // ALIGNEMENT RESPONSIVE DES CARTES
                            <Grid
                                item
                                xs={6}
                                sm={6}
                                md={4}
                                lg={3}
                                xl={2.4}
                                key={product.id}
                                sx={{
                                    display: 'flex',
                                    justifyContent: 'stretch'
                                }}
                            >
                                <Box sx={{ width: '100%', maxWidth: { xs: '100%', sm: 280 } }}>
                                    <ProductCard
                                        product={product}
                                        onAddToCart={handleAddToCart}
                                        onViewDetails={handleViewDetails}
                                        isFavorite={isFavorite ? isFavorite(product.id) : false}
                                        onToggleFavorite={handleToggleFavorite}
                                        currentUser={currentUser}
                                        index={index}
                                    />
                                </Box>
                            </Grid>
                        ))}
                    </Grid>
                ) : (
                    <Fade in timeout={500}>
                        <Box sx={{
                            textAlign: 'center', // CENTRAGE
                            py: 10,
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center' // CENTRAGE
                        }}>
                            <Box sx={{
                                width: 100,
                                height: 100,
                                borderRadius: '50%',
                                backgroundColor: alpha('#667eea', 0.1),
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                mb: 3
                            }}>
                                <Typography variant="h2">🔍</Typography>
                            </Box>
                            <Typography variant="h5" gutterBottom sx={{
                                fontWeight: 700,
                                color: '#1a237e',
                                mb: 2,
                                textAlign: 'center' // CENTRAGE
                            }}>
                                Aucun produit trouvé
                            </Typography>
                            <Typography variant="body1" color="text.secondary" sx={{
                                mb: 4,
                                maxWidth: 400,
                                textAlign: 'center' // CENTRAGE
                            }}>
                                Essayez avec d'autres critères de recherche ou explorez notre catalogue
                            </Typography>
                            <Button
                                variant="contained"
                                onClick={handleRefresh}
                                startIcon={<RefreshIcon />}
                                sx={{
                                    backgroundColor: '#667eea',
                                    borderRadius: 2,
                                    fontWeight: 600,
                                    px: 4
                                }}
                            >
                                Voir tous les produits
                            </Button>
                        </Box>
                    </Fade>
                )}
            </Container>

            {/* Espace en bas */}
            <Box sx={{ height: 50 }} />
        </Box>
    );
};

export default HomePage;
