import React, { useContext, useState } from 'react';
import { useNavigate } from 'react-router-dom';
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
    alpha,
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
    Verified as VerifiedIcon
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

const bounceIn = keyframes`
  0% { transform: scale(0.3); opacity: 0; }
  50% { transform: scale(1.05); opacity: 1; }
  70% { transform: scale(0.9); }
  100% { transform: scale(1); opacity: 1; }
`;

// ========== COMPOSANT ITEM PANIER ==========
const CartItem = ({ item, index, onUpdate, onRemove, onIncrement, onDecrement }) => {
    const isMobile = useMediaQuery('(max-width:768px)');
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

    if (isMobile) {
        return (
            <Grow in timeout={300 + index * 100}>
                <Card
                    sx={{
                        mb: 1.75,
                        borderRadius: 3,
                        width: '100%',
                        maxWidth: 520,
                        mx: 'auto',
                        border: '1px solid',
                        borderColor: alpha('#1a237e', 0.1),
                        boxShadow: '0 6px 18px rgba(17, 24, 39, 0.06)',
                        overflow: 'hidden',
                        backgroundColor: '#fff'
                    }}
                >
                    <CardContent sx={{ p: 1.5 }}>
                        <Box sx={{ display: 'flex', gap: 1.25, alignItems: 'stretch' }}>
                            <Box sx={{ position: 'relative', flexShrink: 0 }}>
                                <CardMedia
                                    component="img"
                                    image={getImageUrl(productImage)}
                                    alt={productName}
                                    sx={{
                                        width: 104,
                                        height: 104,
                                        borderRadius: 2,
                                        objectFit: 'cover',
                                        border: `1px solid ${alpha('#1a237e', 0.1)}`
                                    }}
                                />
                                <Chip
                                    label={`x${quantity}`}
                                    size="small"
                                    sx={{
                                        position: 'absolute',
                                        top: 4,
                                        left: 4,
                                        backgroundColor: '#5a67d8',
                                        color: 'white',
                                        fontWeight: 700,
                                        fontSize: '0.66rem',
                                        height: 20
                                    }}
                                />
                            </Box>

                            <Box sx={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                                <Typography
                                    sx={{
                                        fontWeight: 700,
                                        color: '#1a237e',
                                        fontSize: '0.96rem',
                                        lineHeight: 1.28,
                                        mb: 0.3,
                                        overflow: 'hidden',
                                        textOverflow: 'ellipsis',
                                        display: '-webkit-box',
                                        WebkitLineClamp: 1,
                                        WebkitBoxOrient: 'vertical'
                                    }}
                                >
                                    {productName}
                                </Typography>

                                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5, fontSize: '0.72rem' }}>
                                    Réf: {productId.substring(0, 8).toUpperCase()}
                                </Typography>

                                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', lineHeight: 1.2 }}>
                                    {productPrice.toLocaleString('fr-FR')} FCFA × {quantity}
                                </Typography>
                                <Typography sx={{ fontWeight: 800, color: '#1a237e', fontSize: '1.15rem', lineHeight: 1.2, mt: 0.2 }}>
                                    {itemTotal.toLocaleString('fr-FR')} FCFA
                                </Typography>

                                <Box sx={{ mt: 0.7, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 0.75 }}>
                                    <Box sx={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        border: '1px solid',
                                        borderColor: alpha('#1a237e', 0.15),
                                        borderRadius: 2.5,
                                        backgroundColor: '#f7f9fc',
                                        px: 0.25
                                    }}>
                                        <IconButton
                                            onClick={() => onDecrement(productId)}
                                            disabled={quantity <= 1}
                                            sx={{ width: 32, height: 32, color: quantity <= 1 ? '#c4c4c4' : '#4f5fcf' }}
                                        >
                                            <RemoveIcon fontSize="small" />
                                        </IconButton>
                                        <Typography sx={{ minWidth: 20, textAlign: 'center', fontWeight: 700, color: '#1a237e', fontSize: '0.9rem' }}>
                                            {quantity}
                                        </Typography>
                                        <IconButton
                                            onClick={() => onIncrement(productId)}
                                            sx={{ width: 32, height: 32, color: '#4f5fcf' }}
                                        >
                                            <AddIcon fontSize="small" />
                                        </IconButton>
                                    </Box>

                                    <Button
                                        onClick={handleRemove}
                                        startIcon={<DeleteIcon fontSize="small" />}
                                        sx={{
                                            minHeight: 34,
                                            px: 1.1,
                                            borderRadius: 999,
                                            color: '#e53935',
                                            fontWeight: 600,
                                            fontSize: '0.74rem',
                                            backgroundColor: alpha('#e53935', 0.1),
                                            '&:hover': {
                                                backgroundColor: alpha('#e53935', 0.17)
                                            }
                                        }}
                                    >
                                        Retirer
                                    </Button>
                                </Box>
                            </Box>
                        </Box>
                    </CardContent>
                </Card>
            </Grow>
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
                    transform: !isMobile && isHovered ? 'translateY(-4px)' : 'translateY(0)',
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
                <CardContent sx={{ p: { xs: 2, md: 3 } }}>
                    <Grid container spacing={{ xs: 2, md: 3 }} alignItems="center">
                        {/* Image du produit */}
                        <Grid size={{ xs: 12, sm: 3, md: 2 }}>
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
                                        height: { xs: 180, sm: 140 },
                                        objectFit: 'cover',
                                        transition: 'transform 0.3s ease',
                                        transform: !isMobile && isHovered ? 'scale(1.05)' : 'scale(1)'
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
                        <Grid size={{ xs: 12, sm: 9, md: 10 }}>
                            <Grid container spacing={2} alignItems="center">
                                {/* Nom et description */}
                                <Grid size={{ xs: 12, md: 6 }}>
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
                                    <Stack direction="row" spacing={1} sx={{ mb: 2, flexWrap: 'wrap' }}>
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
                                <Grid size={{ xs: 12, md: 3 }}>
                                    <Box sx={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        border: '1px solid',
                                        borderColor: alpha('#667eea', 0.2),
                                        borderRadius: 3,
                                        backgroundColor: '#f8f9ff',
                                        width: { xs: '100%', md: 'auto' },
                                        py: 0.5,
                                        px: 1
                                    }}>
                                        <IconButton
                                            onClick={() => onDecrement(productId)}
                                            disabled={quantity <= 1}
                                            sx={{
                                                width: 40,
                                                height: 40,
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
                                                minWidth: 28,
                                                textAlign: 'center',
                                                fontWeight: 700,
                                                color: '#1a237e'
                                            }}
                                        >
                                            {quantity}
                                        </Typography>

                                        <IconButton
                                            onClick={() => onIncrement(productId)}
                                            sx={{
                                                width: 40,
                                                height: 40,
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
                                <Grid size={{ xs: 12, md: 3 }}>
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
                                                    sx={{
                                                        width: 40,
                                                        height: 40,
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
                                                    sx={{
                                                        width: 40,
                                                        height: 40,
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
                                                    sx={{
                                                        width: 40,
                                                        height: 40,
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
                            width: { xs: '100%', sm: 'auto' },
                            px: 4,
                            py: 1.5,
                            minHeight: 44,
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
                        onClick={() => navigate('/')}
                        sx={{
                            borderColor: '#667eea',
                            color: '#667eea',
                            fontWeight: 700,
                            width: { xs: '100%', sm: 'auto' },
                            px: 4,
                            py: 1.5,
                            minHeight: 44,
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
    const isMobile = useMediaQuery('(max-width:768px)');
    const { isAuthenticated } = useContext(UserContext);
    const { success, error } = useContext(NotificationContext);
    const navigate = useNavigate();

    const subtotal = totalAmount;
    const shipping = 0; // Livraison gratuite

    const grandTotal = subtotal;


    return (
        <Slide direction="right" in timeout={500}>
            <Card sx={{
                borderRadius: 3,
                border: '1px solid',
                borderColor: alpha('#667eea', 0.1),
                boxShadow: '0 8px 32px rgba(102, 126, 234, 0.1)',
                backgroundColor: '#ffffff'
            }}>
                <CardContent sx={{ p: { xs: 2, md: 3 } }}>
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
                                sx={{ color: '#1a237e', fontSize: { xs: '1.25rem', md: '1.5rem' } }}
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
                            onClick={onCheckout}
                            disabled={cartItems.length === 0}
                            startIcon={<TrendingFlatIcon />}
                            sx={{
                                backgroundColor: '#667eea',
                                color: 'white',
                                fontWeight: 700,
                                py: 1.5,
                                minHeight: 44,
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
                                minHeight: 44,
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
                                minHeight: 44,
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
    const navigate = useNavigate();
    const { success, error } = useContext(NotificationContext);
    const { isAuthenticated } = useContext(UserContext);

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

    const isMobile = useMediaQuery('(max-width:768px)');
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
            pb: { xs: 4, md: 8 }
        }}>
            {/* En-tête */}
            <Box sx={{
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                color: 'white',
                py: { xs: 2.5, md: 4 },
                mb: { xs: 2.5, md: 4 }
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
                                width: { xs: '100%', sm: 'auto' },
                                minHeight: 44,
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
                <Grid container spacing={{ xs: 2.5, md: 4 }}>
                    {/* Liste des articles */}
                    <Grid size={{ xs: 12, lg: 8 }}>
                        <Fade in timeout={500}>
                            <Box sx={{ width: '100%', maxWidth: { xs: 560, lg: '100%' }, mx: { xs: 'auto', lg: 0 } }}>
                                <Typography
                                    variant="h5"
                                    sx={{
                                        fontWeight: 700,
                                        mb: 3,
                                        color: '#1a237e',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: 1,
                                        justifyContent: { xs: 'center', lg: 'flex-start' },
                                        textAlign: { xs: 'center', lg: 'left' }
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

                            </Box>
                        </Fade>
                    </Grid>

                    {/* Récapitulatif commande */}
                    <Grid size={{ xs: 12, lg: 4 }}>
                        <OrderSummary
                            cartItems={cartItems}
                            totalAmount={totalAmount}
                            onClearCart={handleClearCart}
                            onCheckout={handleProceedToCheckout}
                        />
                    </Grid>
                </Grid>
            </Container>

            {/* Information sécurité */}
            <Container maxWidth="xl" sx={{ mt: { xs: 3, md: 6 } }}>
                <Fade in timeout={800}>
                    <Box sx={{
                        backgroundColor: '#ffffff',
                        borderRadius: 3,
                        p: { xs: 2, md: 3 },
                        border: '1px solid',
                        borderColor: alpha('#667eea', 0.1),
                        boxShadow: '0 4px 20px rgba(0,0,0,0.05)'
                    }}>
                        <Grid container spacing={2} alignItems="center">
                            <Grid size={{ xs: 12, md: 4 }}>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                    <SecurityIcon sx={{ color: '#4caf50', fontSize: 24 }} />
                                    <Typography variant="subtitle1" fontWeight={600}>
                                        Paiement sécurisé SSL
                                    </Typography>
                                </Box>
                            </Grid>
                            <Grid size={{ xs: 12, md: 4 }}>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                    <LocalShippingIcon sx={{ color: '#2196f3', fontSize: 24 }} />
                                    <Typography variant="subtitle1" fontWeight={600}>
                                        Livraison garantie
                                    </Typography>
                                </Box>
                            </Grid>
                            <Grid size={{ xs: 12, md: 4 }}>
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
