import React, { useContext, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
    Box,
    Typography,
    Button,
    IconButton,
    Card,
    CardContent,
    CardMedia,
    Grid,
    Divider,
    Container,
    Stack,
    Chip,
    Fade,
    Slide,
    Grow,
    Zoom,
    alpha,
    useTheme,
    useMediaQuery,
    Badge,
    Tooltip,
    CircularProgress
} from '@mui/material';
import {
    Delete as DeleteIcon,
    ShoppingCart as ShoppingCartIcon,
    Add as AddIcon,
    Remove as RemoveIcon,
    ArrowBack as ArrowBackIcon,
    LocalShipping as LocalShippingIcon,
    Security as SecurityIcon,
    CheckCircle as CheckCircleIcon,
    RemoveShoppingCart as RemoveShoppingCartIcon,
    ShoppingBag as ShoppingBagIcon,
    FavoriteBorder as FavoriteBorderIcon,
    Share as ShareIcon,
    Home as HomeIcon,
    TrendingFlat as TrendingFlatIcon,
    Verified as VerifiedIcon,
    Percent as PercentIcon
} from '@mui/icons-material';
import { keyframes } from '@emotion/react';
import { CartContext } from '../Context/CartContext';
import { UserContext } from '../Context/UserContext';
import { NotificationContext } from '../Context/NotificationContext';

// ========== ANIMATIONS ==========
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

const pulseAnimation = keyframes`
  0% { transform: scale(1); }
  50% { transform: scale(1.02); }
  100% { transform: scale(1); }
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

const bounceIn = keyframes`
  0% { transform: scale(0.3); opacity: 0; }
  50% { transform: scale(1.05); opacity: 1; }
  70% { transform: scale(0.9); }
  100% { transform: scale(1); opacity: 1; }
`;

const shimmerAnimation = keyframes`
  0% { background-position: -1000px 0; }
  100% { background-position: 1000px 0; }
`;

// ========== COMPOSANT ITEM PANIER ==========
const CartItem = ({ item, index, onUpdate, onRemove, onIncrement, onDecrement }) => {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
    const [isHovered, setIsHovered] = useState(false);
    const [isRemoving, setIsRemoving] = useState(false);

    const productId = item.product_id || item.id || '';
    const productName = item.name || item.product_name || 'Produit sans nom';
    const productPrice = parseFloat(item.price || 0) || 0;
    const productImage = item.image_url || item.image || 'https://images.unsplash.com/photo-1556656793-08538906a9f8?w=200&h=200&fit=crop';
    const quantity = item.quantity || 1;
    const itemTotal = productPrice * quantity;

    const getImageUrl = (url) => {
        if (url.startsWith('http')) return url;
        return `${import.meta.env.VITE_API_PRODUCT_URL || ''}/static_images_products/${url}`;
    };

    const handleRemove = async () => {
        setIsRemoving(true);
        setTimeout(() => {
            onRemove(productId);
        }, 300);
    };

    if (isRemoving) {
        return (
            <Fade out timeout={300}>
                <div></div>
            </Fade>
        );
    }

    return (
        <Grow in timeout={300 + index * 100}>
            <Card
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
                sx={{
                    mb: 2,
                    borderRadius: 3,
                    border: '1px solid',
                    borderColor: alpha('#667eea', 0.1),
                    boxShadow: '0 4px 20px rgba(0,0,0,0.05)',
                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                    transform: isHovered ? 'translateY(-4px)' : 'translateY(0)',
                    animation: `${fadeInUp} 0.5s ease-out ${index * 0.1}s both`,
                    overflow: 'hidden',
                    position: 'relative',
                    '&::before': {
                        content: '""',
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        height: 4,
                        background: 'linear-gradient(90deg, #667eea 0%, #764ba2 100%)',
                        opacity: 0.8
                    }
                }}
            >
                <CardContent sx={{ p: 3 }}>
                    <Grid container spacing={3} alignItems="center">
                        {/* Image du produit */}
                        <Grid item xs={12} sm={3} md={2}>
                            <Box sx={{
                                position: 'relative',
                                borderRadius: 2,
                                overflow: 'hidden',
                                boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
                            }}>
                                <CardMedia
                                    component="img"
                                    image={getImageUrl(productImage)}
                                    alt={productName}
                                    sx={{
                                        width: '100%',
                                        height: 140,
                                        objectFit: 'cover',
                                        transition: 'transform 0.3s ease',
                                        transform: isHovered ? 'scale(1.05)' : 'scale(1)'
                                    }}
                                />
                                <Chip
                                    label={`${quantity} ×`}
                                    size="small"
                                    sx={{
                                        position: 'absolute',
                                        top: 8,
                                        left: 8,
                                        backgroundColor: 'rgba(102, 126, 234, 0.9)',
                                        color: 'white',
                                        fontWeight: 'bold',
                                        fontSize: '0.75rem'
                                    }}
                                />
                            </Box>
                        </Grid>

                        {/* Informations produit */}
                        <Grid item xs={12} sm={9} md={10}>
                            <Grid container spacing={2} alignItems="center">
                                {/* Nom et description */}
                                <Grid item xs={12} md={6}>
                                    <Typography
                                        variant="h6"
                                        sx={{
                                            fontWeight: 700,
                                            color: '#1a237e',
                                            mb: 1,
                                            fontSize: { xs: '1rem', md: '1.1rem' },
                                            lineHeight: 1.3
                                        }}
                                    >
                                        {productName}
                                    </Typography>
                                    <Typography
                                        variant="body2"
                                        color="text.secondary"
                                        sx={{ mb: 1 }}
                                    >
                                        Référence: {productId.substring(0, 8).toUpperCase()}
                                    </Typography>
                                    <Stack direction="row" spacing={1} sx={{ mb: 2 }}>
                                        <Chip
                                            icon={<VerifiedIcon sx={{ fontSize: 14 }} />}
                                            label="En stock"
                                            size="small"
                                            sx={{
                                                backgroundColor: alpha('#4caf50', 0.1),
                                                color: '#2e7d32',
                                                fontSize: '0.7rem'
                                            }}
                                        />
                                        <Chip
                                            icon={<LocalShippingIcon sx={{ fontSize: 14 }} />}
                                            label="Livraison gratuite"
                                            size="small"
                                            sx={{
                                                backgroundColor: alpha('#2196f3', 0.1),
                                                color: '#1565c0',
                                                fontSize: '0.7rem'
                                            }}
                                        />
                                    </Stack>
                                </Grid>

                                {/* Contrôle quantité */}
                                <Grid item xs={12} md={3}>
                                    <Box sx={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        border: '1px solid',
                                        borderColor: alpha('#667eea', 0.2),
                                        borderRadius: 3,
                                        backgroundColor: '#f8f9ff',
                                        py: 0.5,
                                        px: 1
                                    }}>
                                        <IconButton
                                            size="small"
                                            onClick={() => onDecrement(productId)}
                                            disabled={quantity <= 1}
                                            sx={{
                                                color: quantity <= 1 ? '#bdbdbd' : '#667eea',
                                                '&:hover': {
                                                    backgroundColor: alpha('#667eea', 0.1)
                                                }
                                            }}
                                        >
                                            <RemoveIcon fontSize="small" />
                                        </IconButton>

                                        <Typography
                                            variant="h6"
                                            sx={{
                                                mx: 2,
                                                minWidth: 24,
                                                textAlign: 'center',
                                                fontWeight: 700,
                                                color: '#1a237e'
                                            }}
                                        >
                                            {quantity}
                                        </Typography>

                                        <IconButton
                                            size="small"
                                            onClick={() => onIncrement(productId)}
                                            sx={{
                                                color: '#667eea',
                                                '&:hover': {
                                                    backgroundColor: alpha('#667eea', 0.1)
                                                }
                                            }}
                                        >
                                            <AddIcon fontSize="small" />
                                        </IconButton>
                                    </Box>
                                </Grid>

                                {/* Prix et actions */}
                                <Grid item xs={12} md={3}>
                                    <Box sx={{ textAlign: { xs: 'left', md: 'right' } }}>
                                        <Typography
                                            variant="h5"
                                            sx={{
                                                fontWeight: 800,
                                                color: '#1a237e',
                                                mb: 1
                                            }}
                                        >
                                            {itemTotal.toLocaleString('fr-FR')} FCFA
                                        </Typography>
                                        <Typography
                                            variant="body2"
                                            color="text.secondary"
                                            sx={{ mb: 2 }}
                                        >
                                            {productPrice.toLocaleString('fr-FR')} FCFA × {quantity}
                                        </Typography>

                                        <Stack direction="row" spacing={1} justifyContent={{ xs: 'flex-start', md: 'flex-end' }}>
                                            <Tooltip title="Supprimer">
                                                <IconButton
                                                    onClick={handleRemove}
                                                    size="small"
                                                    sx={{
                                                        color: '#ff4757',
                                                        backgroundColor: alpha('#ff4757', 0.1),
                                                        '&:hover': {
                                                            backgroundColor: alpha('#ff4757', 0.2)
                                                        }
                                                    }}
                                                >
                                                    <DeleteIcon fontSize="small" />
                                                </IconButton>
                                            </Tooltip>
                                            <Tooltip title="Ajouter aux favoris">
                                                <IconButton
                                                    size="small"
                                                    sx={{
                                                        color: '#667eea',
                                                        backgroundColor: alpha('#667eea', 0.1),
                                                        '&:hover': {
                                                            backgroundColor: alpha('#667eea', 0.2)
                                                        }
                                                    }}
                                                >
                                                    <FavoriteBorderIcon fontSize="small" />
                                                </IconButton>
                                            </Tooltip>
                                            <Tooltip title="Partager">
                                                <IconButton
                                                    size="small"
                                                    sx={{
                                                        color: '#4caf50',
                                                        backgroundColor: alpha('#4caf50', 0.1),
                                                        '&:hover': {
                                                            backgroundColor: alpha('#4caf50', 0.2)
                                                        }
                                                    }}
                                                >
                                                    <ShareIcon fontSize="small" />
                                                </IconButton>
                                            </Tooltip>
                                        </Stack>
                                    </Box>
                                </Grid>
                            </Grid>
                        </Grid>
                    </Grid>
                </CardContent>
            </Card>
        </Grow>
    );
};

// ========== COMPOSANT PANIER VIDE ==========
const EmptyCartState = () => {
    const navigate = useNavigate();

    return (
        <Container maxWidth="md" sx={{ py: 8 }}>
            <Box sx={{
                textAlign: 'center',
                animation: `${fadeInUp} 0.8s ease-out`
            }}>
                <Box sx={{
                    width: 120,
                    height: 120,
                    borderRadius: '50%',
                    backgroundColor: alpha('#667eea', 0.1),
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    mx: 'auto',
                    mb: 4,
                    animation: `${bounceIn} 0.8s ease-out`
                }}>
                    <ShoppingCartIcon sx={{ fontSize: 60, color: '#667eea' }} />
                </Box>

                <Typography
                    variant="h3"
                    sx={{
                        fontWeight: 800,
                        mb: 2,
                        color: '#1a237e',
                        fontSize: { xs: '2rem', md: '2.5rem' }
                    }}
                >
                    Votre panier est vide
                </Typography>

                <Typography
                    variant="h6"
                    color="text.secondary"
                    sx={{
                        mb: 4,
                        maxWidth: 500,
                        mx: 'auto',
                        fontWeight: 300
                    }}
                >
                    Commencez votre shopping et découvrez nos produits exceptionnels
                </Typography>

                <Stack
                    direction={{ xs: 'column', sm: 'row' }}
                    spacing={2}
                    sx={{
                        justifyContent: 'center',
                        alignItems: 'center'
                    }}
                >
                    <Button
                        variant="contained"
                        size="large"
                        startIcon={<HomeIcon />}
                        onClick={() => navigate('/')}
                        sx={{
                            backgroundColor: '#667eea',
                            color: 'white',
                            fontWeight: 700,
                            px: 4,
                            py: 1.5,
                            borderRadius: 2,
                            boxShadow: '0 8px 25px rgba(102, 126, 234, 0.3)',
                            transition: 'all 0.3s ease',
                            '&:hover': {
                                backgroundColor: '#5a67d8',
                                transform: 'translateY(-2px)',
                                boxShadow: '0 12px 30px rgba(102, 126, 234, 0.4)'
                            }
                        }}
                    >
                        Retour à l'accueil
                    </Button>

                    <Button
                        variant="outlined"
                        size="large"
                        startIcon={<ShoppingBagIcon />}
                        onClick={() => navigate('/products')}
                        sx={{
                            borderColor: '#667eea',
                            color: '#667eea',
                            fontWeight: 700,
                            px: 4,
                            py: 1.5,
                            borderRadius: 2,
                            '&:hover': {
                                backgroundColor: alpha('#667eea', 0.1),
                                borderColor: '#5a67d8'
                            }
                        }}
                    >
                        Voir les produits
                    </Button>
                </Stack>
            </Box>
        </Container>
    );
};

// ========== SECTION RÉSUMÉ COMMANDE ==========
const OrderSummary = ({ cartItems, totalAmount, onClearCart, onCheckout }) => {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
    const { isAuthenticated } = useContext(UserContext);
    const { success, error } = useContext(NotificationContext);
    const navigate = useNavigate();

    const subtotal = totalAmount;
    const shipping = 0; // Livraison gratuite
    const tax = subtotal * 0.18; // 18% de TVA (exemple)
    const grandTotal = subtotal + shipping + tax;

    const handleProceedToCheckout = () => {
        if (cartItems.length === 0) {
            error('Votre panier est vide');
            return;
        }

        if (isAuthenticated) {
            navigate('/checkout');
        } else {
            success('Connectez-vous pour finaliser votre commande');
            navigate('/login?redirect=checkout');
        }
    };

    return (
        <Slide direction="right" in timeout={500}>
            <Card sx={{
                borderRadius: 3,
                border: '1px solid',
                borderColor: alpha('#667eea', 0.1),
                boxShadow: '0 8px 32px rgba(102, 126, 234, 0.1)',
                backgroundColor: '#ffffff'
            }}>
                <CardContent sx={{ p: 3 }}>
                    <Typography
                        variant="h5"
                        sx={{
                            fontWeight: 800,
                            mb: 3,
                            color: '#1a237e',
                            display: 'flex',
                            alignItems: 'center',
                            gap: 1
                        }}
                    >
                        <CheckCircleIcon sx={{ color: '#4caf50' }} />
                        Récapitulatif de commande
                    </Typography>

                    <Stack spacing={2} sx={{ mb: 3 }}>
                        <Box sx={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center'
                        }}>
                            <Typography color="text.secondary">
                                Sous-total ({cartItems.length} articles)
                            </Typography>
                            <Typography fontWeight={600}>
                                {subtotal.toLocaleString('fr-FR')} FCFA
                            </Typography>
                        </Box>

                        <Box sx={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center'
                        }}>
                            <Typography color="text.secondary">
                                Livraison
                            </Typography>
                            <Typography
                                fontWeight={600}
                                sx={{ color: '#4caf50' }}
                            >
                                GRATUIT
                            </Typography>
                        </Box>

                        <Box sx={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center'
                        }}>
                            <Typography color="text.secondary">
                                TVA (18%)
                            </Typography>
                            <Typography fontWeight={600}>
                                {tax.toLocaleString('fr-FR')} FCFA
                            </Typography>
                        </Box>

                        <Divider sx={{ my: 1 }} />

                        <Box sx={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center'
                        }}>
                            <Typography variant="h6" fontWeight={800}>
                                Total à payer
                            </Typography>
                            <Typography
                                variant="h5"
                                fontWeight={900}
                                sx={{ color: '#1a237e' }}
                            >
                                {grandTotal.toLocaleString('fr-FR')} FCFA
                            </Typography>
                        </Box>
                    </Stack>

                    {/* Avantages */}
                    <Box sx={{
                        backgroundColor: alpha('#4caf50', 0.05),
                        borderRadius: 2,
                        p: 2,
                        mb: 3,
                        border: `1px solid ${alpha('#4caf50', 0.1)}`
                    }}>
                        <Stack spacing={1}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <SecurityIcon sx={{ fontSize: 16, color: '#4caf50' }} />
                                <Typography variant="caption" color="text.secondary">
                                    Paiement 100% sécurisé
                                </Typography>
                            </Box>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <LocalShippingIcon sx={{ fontSize: 16, color: '#4caf50' }} />
                                <Typography variant="caption" color="text.secondary">
                                    Livraison en 24-48h
                                </Typography>
                            </Box>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <CheckCircleIcon sx={{ fontSize: 16, color: '#4caf50' }} />
                                <Typography variant="caption" color="text.secondary">
                                    Garantie satisfaction
                                </Typography>
                            </Box>
                        </Stack>
                    </Box>

                    {/* Boutons d'action */}
                    <Stack spacing={2}>
                        <Button
                            variant="contained"
                            size="large"
                            fullWidth
                            onClick={handleProceedToCheckout}
                            disabled={cartItems.length === 0}
                            startIcon={<TrendingFlatIcon />}
                            sx={{
                                backgroundColor: '#667eea',
                                color: 'white',
                                fontWeight: 700,
                                py: 1.5,
                                borderRadius: 2,
                                boxShadow: '0 8px 25px rgba(102, 126, 234, 0.3)',
                                transition: 'all 0.3s ease',
                                animation: cartItems.length > 0 ? `${pulseAnimation} 2s infinite` : 'none',
                                '&:hover': {
                                    backgroundColor: '#5a67d8',
                                    transform: 'translateY(-2px)',
                                    boxShadow: '0 12px 30px rgba(102, 126, 234, 0.4)'
                                },
                                '&:disabled': {
                                    backgroundColor: '#e0e0e0',
                                    color: '#9e9e9e'
                                }
                            }}
                        >
                            {isAuthenticated
                                ? 'Finaliser la commande'
                                : 'Se connecter pour commander'
                            }
                        </Button>

                        <Button
                            variant="outlined"
                            size="large"
                            fullWidth
                            onClick={onClearCart}
                            disabled={cartItems.length === 0}
                            startIcon={<RemoveShoppingCartIcon />}
                            sx={{
                                borderColor: '#ff4757',
                                color: '#ff4757',
                                fontWeight: 600,
                                py: 1.5,
                                borderRadius: 2,
                                '&:hover': {
                                    backgroundColor: alpha('#ff4757', 0.1),
                                    borderColor: '#ff4757'
                                },
                                '&:disabled': {
                                    borderColor: '#e0e0e0',
                                    color: '#bdbdbd'
                                }
                            }}
                        >
                            Vider le panier
                        </Button>

                        <Button
                            variant="text"
                            size="large"
                            fullWidth
                            startIcon={<ArrowBackIcon />}
                            onClick={() => navigate('/')}
                            sx={{
                                color: '#667eea',
                                fontWeight: 600,
                                py: 1.5,
                                borderRadius: 2,
                                '&:hover': {
                                    backgroundColor: alpha('#667eea', 0.1)
                                }
                            }}
                        >
                            Continuer mes achats
                        </Button>
                    </Stack>
                </CardContent>
            </Card>
        </Slide>
    );
};

// ========== PAGE PANIER PRINCIPALE ==========
const CartPage = () => {
    const {
        cartItems,
        isLoading,
        removeFromCart,
        clearCart,
        totalAmount,
        incrementItem,
        decrementItem
    } = useContext(CartContext);

    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('md'));
    const [isClearing, setIsClearing] = useState(false);

    const handleRemoveFromCart = async (productId) => {
        await removeFromCart(productId);
    };

    const handleClearCart = async () => {
        setIsClearing(true);
        await clearCart();
        setTimeout(() => setIsClearing(false), 500);
    };

    if (isLoading) {
        return (
            <Container maxWidth="lg" sx={{
                py: 10,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center'
            }}>
                <CircularProgress
                    size={60}
                    sx={{
                        color: '#667eea',
                        mb: 3
                    }}
                />
                <Typography
                    variant="h5"
                    sx={{
                        fontWeight: 700,
                        color: '#1a237e',
                        textAlign: 'center'
                    }}
                >
                    Chargement de votre panier...
                </Typography>
                <Typography
                    variant="body1"
                    color="text.secondary"
                    sx={{
                        textAlign: 'center',
                        maxWidth: 400,
                        mt: 2
                    }}
                >
                    Nous préparons vos articles
                </Typography>
            </Container>
        );
    }

    if (!cartItems || cartItems.length === 0) {
        return <EmptyCartState />;
    }

    return (
        <Box sx={{
            minHeight: '100vh',
            backgroundColor: '#f8f9ff',
            pb: 8
        }}>
            {/* En-tête */}
            <Box sx={{
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                color: 'white',
                py: 4,
                mb: 4
            }}>
                <Container maxWidth="xl">
                    <Box sx={{
                        display: 'flex',
                        flexDirection: isMobile ? 'column' : 'row',
                        justifyContent: 'space-between',
                        alignItems: isMobile ? 'flex-start' : 'center',
                        gap: 2
                    }}>
                        <Box sx={{ animation: `${fadeInUp} 0.6s ease-out` }}>
                            <Typography
                                variant="h3"
                                sx={{
                                    fontWeight: 900,
                                    fontSize: { xs: '1.8rem', md: '2.5rem' },
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 2
                                }}
                            >
                                <Badge
                                    badgeContent={cartItems.length}
                                    color="secondary"
                                    sx={{
                                        '& .MuiBadge-badge': {
                                            fontSize: '0.8rem',
                                            fontWeight: 'bold'
                                        }
                                    }}
                                >
                                    <ShoppingCartIcon sx={{ fontSize: { xs: 32, md: 40 } }} />
                                </Badge>
                                Mon Panier
                            </Typography>
                            <Typography
                                variant="h6"
                                sx={{
                                    opacity: 0.9,
                                    fontWeight: 300,
                                    mt: 1
                                }}
                            >
                                {cartItems.length} article{cartItems.length > 1 ? 's' : ''} dans votre panier
                            </Typography>
                        </Box>

                        <Button
                            variant="contained"
                            startIcon={<ArrowBackIcon />}
                            onClick={() => window.history.back()}
                            sx={{
                                backgroundColor: 'rgba(255, 255, 255, 0.2)',
                                color: 'white',
                                fontWeight: 600,
                                borderRadius: 2,
                                px: 3,
                                py: 1,
                                backdropFilter: 'blur(10px)',
                                '&:hover': {
                                    backgroundColor: 'rgba(255, 255, 255, 0.3)'
                                }
                            }}
                        >
                            Retour
                        </Button>
                    </Box>
                </Container>
            </Box>

            {/* Contenu principal */}
            <Container maxWidth="xl">
                <Grid container spacing={4}>
                    {/* Liste des articles */}
                    <Grid item xs={12} lg={8}>
                        <Fade in timeout={500}>
                            <Box>
                                <Typography
                                    variant="h5"
                                    sx={{
                                        fontWeight: 700,
                                        mb: 3,
                                        color: '#1a237e',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: 1
                                    }}
                                >
                                    <ShoppingBagIcon sx={{ color: '#667eea' }} />
                                    Vos articles ({cartItems.length})
                                </Typography>

                                {cartItems.map((item, index) => (
                                    <CartItem
                                        key={item.id || item.product_id || index}
                                        item={item}
                                        index={index}
                                        onUpdate={() => { }}
                                        onRemove={handleRemoveFromCart}
                                        onIncrement={incrementItem}
                                        onDecrement={decrementItem}
                                    />
                                ))}

                                {/* Code promo */}
                                <Card sx={{
                                    borderRadius: 3,
                                    backgroundColor: alpha('#4caf50', 0.05),
                                    border: `1px solid ${alpha('#4caf50', 0.1)}`,
                                    mt: 3,
                                    animation: `${slideInRight} 0.6s ease-out 0.3s both`
                                }}>
                                    <CardContent sx={{ p: 3 }}>
                                        <Box sx={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: 2,
                                            flexDirection: { xs: 'column', sm: 'row' }
                                        }}>
                                            <Box sx={{
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: 1
                                            }}>
                                                <PercentIcon sx={{ color: '#4caf50', fontSize: 28 }} />
                                                <Typography variant="h6" sx={{ fontWeight: 700, color: '#2e7d32' }}>
                                                    Code promo disponible
                                                </Typography>
                                            </Box>
                                            <Typography variant="body2" color="text.secondary" sx={{ flex: 1 }}>
                                                Entrez votre code promo à l'étape suivante pour bénéficier d'une réduction
                                            </Typography>
                                        </Box>
                                    </CardContent>
                                </Card>
                            </Box>
                        </Fade>
                    </Grid>

                    {/* Récapitulatif commande */}
                    <Grid item xs={12} lg={4}>
                        <OrderSummary
                            cartItems={cartItems}
                            totalAmount={totalAmount}
                            onClearCart={handleClearCart}
                            onCheckout={() => { }}
                        />
                    </Grid>
                </Grid>
            </Container>

            {/* Information sécurité */}
            <Container maxWidth="xl" sx={{ mt: 6 }}>
                <Fade in timeout={800}>
                    <Box sx={{
                        backgroundColor: '#ffffff',
                        borderRadius: 3,
                        p: 3,
                        border: '1px solid',
                        borderColor: alpha('#667eea', 0.1),
                        boxShadow: '0 4px 20px rgba(0,0,0,0.05)'
                    }}>
                        <Grid container spacing={2} alignItems="center">
                            <Grid item xs={12} md={4}>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                    <SecurityIcon sx={{ color: '#4caf50', fontSize: 24 }} />
                                    <Typography variant="subtitle1" fontWeight={600}>
                                        Paiement sécurisé SSL
                                    </Typography>
                                </Box>
                            </Grid>
                            <Grid item xs={12} md={4}>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                    <LocalShippingIcon sx={{ color: '#2196f3', fontSize: 24 }} />
                                    <Typography variant="subtitle1" fontWeight={600}>
                                        Livraison garantie
                                    </Typography>
                                </Box>
                            </Grid>
                            <Grid item xs={12} md={4}>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                    <CheckCircleIcon sx={{ color: '#ff9800', fontSize: 24 }} />
                                    <Typography variant="subtitle1" fontWeight={600}>
                                        Satisfaction 100%
                                    </Typography>
                                </Box>
                            </Grid>
                        </Grid>
                    </Box>
                </Fade>
            </Container>
        </Box>
    );
};

export default CartPage;