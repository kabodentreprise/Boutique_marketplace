import React, { useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
    Box,
    Typography,
    Button,
    IconButton,
    TextField,
    Card,
    CardContent,
    CardMedia,
    Grid,
    Divider,
    Alert,
    CircularProgress,
    Snackbar
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import AddIcon from '@mui/icons-material/Add';
import RemoveIcon from '@mui/icons-material/Remove';
import { CartContext } from '../Context/CartContext';
import { UserContext } from '../Context/UserContext'; // Gardé si besoin pour isAuthenticated dans le futur

const CartPage = () => {
    const {
        cartItems,
        isLoading,
        updateQuantity,
        removeFromCart,
        clearCart,
        totalAmount,
        incrementItem,
        decrementItem
    } = useContext(CartContext);

    // On garde isAuthenticated pour rediriger si besoin, 
    // ou afficher un message spécifique, mais CartContext gère déjà le localstorage si non connecté.
    const { isAuthenticated } = useContext(UserContext);
    const navigate = useNavigate();

    const handleRemoveFromCart = async (productId) => {
        await removeFromCart(productId);
    };

    const handleClearCart = async () => {
        await clearCart();
    };

    // Helpers pour affichage
    // Le CartContext doit normaliser les items, mais par sécurité :
    const getProductId = (item) => item.product_id || item.id || '';
    const getProductName = (item) => item.name || item.product_name || 'Produit sans nom';
    const getProductPrice = (item) => parseFloat(item.price || 0) || 0;
    const getProductImage = (item) => item.image_url || item.image || 'https://via.placeholder.com/100x100?text=Image+Non+Disponible';


    if (isLoading) {
        return (
            <Box sx={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                flexDirection: 'column',
                minHeight: '50vh'
            }}>
                <CircularProgress color="primary" size={60} />
                <Typography variant="h6" sx={{ mt: 2, color: '#264A67' }}>
                    Chargement du panier...
                </Typography>
            </Box>
        );
    }

    if (!cartItems || cartItems.length === 0) {
        return (
            <Box sx={{ maxWidth: 600, mx: 'auto', mt: 6, p: 3 }}>
                <Typography variant="h4" sx={{ mb: 2, textAlign: 'center', color: '#264A67', fontWeight: 'bold' }}>
                    <ShoppingCartIcon sx={{ mr: 1, verticalAlign: 'middle', color: '#ff6600' }} />
                    Votre Panier
                </Typography>
                <Alert severity="info" sx={{ mb: 3, textAlign: 'center' }}>
                    Votre panier est vide.
                </Alert>
                <Box sx={{ display: 'flex', justifyContent: 'center', gap: 2 }}>
                    <Button
                        component={Link}
                        to="/"
                        variant="contained"
                        sx={{ backgroundColor: '#264A67', fontWeight: 'bold' }}
                    >
                        Voir les produits
                    </Button>
                    <Button
                        component={Link}
                        to="/"
                        variant="outlined"
                    >
                        Page d'accueil
                    </Button>
                </Box>
            </Box>
        );
    }

    return (
        <Box sx={{ maxWidth: 1200, mx: 'auto', mt: 4, p: 3 }}>
            <Typography variant="h4" sx={{ mb: 4, textAlign: 'center', color: '#264A67', fontWeight: 'bold' }}>
                <ShoppingCartIcon sx={{ mr: 1, verticalAlign: 'middle', color: '#ff6600' }} />
                Votre Panier
            </Typography>

            <Grid container spacing={3}>
                {cartItems.map((item, index) => {
                    const productId = getProductId(item);
                    const productName = getProductName(item);
                    const productPrice = getProductPrice(item);
                    const productImage = getProductImage(item);
                    const quantity = item.quantity || 1;
                    const itemTotal = productPrice * quantity;

                    return (
                        <Grid size={{ xs: 12 }} key={item.id || index}>
                            <Card sx={{
                                display: 'flex',
                                boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                                borderRadius: 3,
                                transition: '0.3s',
                                '&:hover': { boxShadow: '0 6px 16px rgba(0,0,0,0.15)' },
                                overflow: 'visible'
                            }}>
                                <CardMedia
                                    component="img"
                                    image={productImage}
                                    alt={productName}
                                    sx={{
                                        width: 140,
                                        height: 140,
                                        objectFit: 'cover',
                                        m: 2,
                                        borderRadius: 2,
                                        boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
                                    }}
                                />
                                <CardContent sx={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', py: 3 }}>
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                        <Box>
                                            <Typography variant="h6" sx={{ color: '#264A67', fontWeight: '800', mb: 0.5, fontSize: '1.1rem' }}>
                                                {productName}
                                            </Typography>
                                            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                                                Réf: {productId.substring(0, 8).toUpperCase()}
                                            </Typography>
                                        </Box>
                                        <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#264A67' }}>
                                            {productPrice.toLocaleString('fr-FR')} FCFA
                                        </Typography>
                                    </Box>

                                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mt: 2 }}>
                                        {/* Contrôle Quantité Professionnel */}
                                        <Box sx={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            border: '1px solid #e0e0e0',
                                            borderRadius: '50px',
                                            padding: '4px',
                                            backgroundColor: '#f9f9f9'
                                        }}>
                                            <IconButton
                                                size="small"
                                                onClick={() => decrementItem(productId)}
                                                disabled={quantity <= 1}
                                                sx={{
                                                    color: quantity <= 1 ? '#ccc' : '#264A67',
                                                    '&:hover': { backgroundColor: 'rgba(38, 74, 103, 0.1)' }
                                                }}
                                            >
                                                <RemoveIcon fontSize="small" />
                                            </IconButton>

                                            <Typography sx={{
                                                mx: 2,
                                                minWidth: '24px',
                                                textAlign: 'center',
                                                fontWeight: 'bold',
                                                color: '#333'
                                            }}>
                                                {quantity}
                                            </Typography>

                                            <IconButton
                                                size="small"
                                                onClick={() => incrementItem(productId)}
                                                sx={{
                                                    color: '#264A67',
                                                    '&:hover': { backgroundColor: 'rgba(38, 74, 103, 0.1)' }
                                                }}
                                            >
                                                <AddIcon fontSize="small" />
                                            </IconButton>
                                        </Box>

                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                                            <Typography variant="subtitle1" sx={{ fontWeight: 'bold', color: '#ff6600', fontSize: '1.1rem' }}>
                                                Total: {itemTotal.toLocaleString('fr-FR')} FCFA
                                            </Typography>

                                            <IconButton
                                                onClick={() => handleRemoveFromCart(productId)}
                                                sx={{
                                                    color: '#999',
                                                    transition: '0.2s',
                                                    '&:hover': { color: '#E74C3C', backgroundColor: 'rgba(231, 76, 60, 0.1)' }
                                                }}
                                            >
                                                <DeleteIcon />
                                            </IconButton>
                                        </Box>
                                    </Box>
                                </CardContent>
                            </Card>
                        </Grid>
                    );
                })}
            </Grid>

            <Divider sx={{ my: 4 }} />

            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h5" sx={{ fontWeight: 'bold', color: '#264A67' }}>
                    Total du panier:
                </Typography>
                <Typography variant="h5" sx={{ fontWeight: 'bold', color: '#ff6600' }}>
                    {totalAmount.toFixed(2)} FCFA
                </Typography>
            </Box>

            <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end', flexWrap: 'wrap' }}>
                <Button
                    variant="outlined"
                    color="error"
                    onClick={handleClearCart}
                    disabled={cartItems.length === 0}
                >
                    Vider le panier
                </Button>
                <Button
                    variant="contained"
                    onClick={() => navigate(isAuthenticated ? '/checkout' : '/login?redirect=checkout')}
                    sx={{
                        backgroundColor: '#264A67',
                        fontWeight: 'bold',
                        minWidth: 200,
                        '&:hover': {
                            backgroundColor: '#1D3A52'
                        }
                    }}
                    disabled={cartItems.length === 0}
                >
                    Passer la commande
                </Button>
            </Box>
        </Box>
    );
};

export default CartPage;
