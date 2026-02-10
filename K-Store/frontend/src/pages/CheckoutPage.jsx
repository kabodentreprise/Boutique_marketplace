import React, { useState, useContext, useEffect } from 'react';
import { CartContext } from '../Context/CartContext';
import { UserContext } from '../Context/UserContext';
import { useNavigate } from 'react-router-dom';
import {
    Box,
    Typography,
    Grid,
    Card,
    CardContent,
    Divider,
    TextField,
    Button,
    Alert,
    CircularProgress,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Stack,
    Paper,
    InputAdornment,
    Fade,
    Slide,
    Grow,
    alpha,
    useTheme,
    useMediaQuery,
    Stepper,
    Step,
    StepLabel,
    Badge,
    Container,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    IconButton,
    Tooltip,
    FormControl,
    InputLabel,
    Select,
    MenuItem
} from '@mui/material';
import {
    ShoppingCart as ShoppingCartIcon,
    Payment as PaymentIcon,
    Person as PersonIcon,
    Email as EmailIcon,
    Phone as PhoneIcon,
    LocationOn as LocationIcon,
    CheckCircle as CheckCircleIcon,
    ArrowBack as ArrowBackIcon,
    ReceiptLong as ReceiptIcon,
    Info as InfoIcon,
    LocalShipping as ShippingIcon,
    Smartphone as SmartphoneIcon,
    Lock as LockIcon,
    VerifiedUser as VerifiedUserIcon,
    ArrowForward as ArrowForwardIcon,
    Security as SecurityIcon,
    Delete as DeleteIcon,
    Add as AddIcon,
    Remove as RemoveIcon
} from '@mui/icons-material';
import { keyframes } from '@emotion/react';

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

// ========== CONFIGURATION API ==========
const ORDER_API_URL = import.meta.env.VITE_API_ORDER_URL;
const LIVRAISON_API_URL = import.meta.env.VITE_API_LIVRAISON_URL;
const PAYEMENT_API_URL = import.meta.env.VITE_API_PAYEMENT_URL;
const FEDA_PUBLIC_KEY = import.meta.env.VITE_FEDAPAY_PUBLIC_KEY || import.meta.env.VITE_FEDA_PUBLIC_KEY;

// ========== COMPOSANT RÉSUMÉ COMMANDE HORIZONTAL ==========
const OrderSummaryTable = ({ cartItems, shippingCost, onEditCart, onUpdateQuantity, tvaRate, isTvaActive }) => {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('md'));

    const itemsTotal = cartItems.reduce(
        (sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 1),
        0
    );

    let taxAmount = 0;
    if (isTvaActive) {
        taxAmount = itemsTotal * (tvaRate / 100);
    }

    const totalAmount = itemsTotal + Number(shippingCost || 0) + taxAmount;

    if (isMobile) {
        return (
            <Card sx={{
                borderRadius: 3,
                border: '1px solid',
                borderColor: alpha('#667eea', 0.1),
                boxShadow: '0 8px 32px rgba(102, 126, 234, 0.1)',
                backgroundColor: '#ffffff',
                mb: 4
            }}>
                <CardContent sx={{ p: 3 }}>
                    <Typography variant="h5" sx={{
                        fontWeight: 800,
                        mb: 3,
                        color: '#1a237e',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1
                    }}>
                        <ReceiptIcon sx={{ color: '#667eea' }} />
                        Votre Commande
                    </Typography>

                    {/* Liste des articles en mobile */}
                    {cartItems.map((item, index) => (
                        <Box key={item.id || index} sx={{
                            mb: 2,
                            p: 2,
                            borderRadius: 2,
                            backgroundColor: alpha('#667eea', 0.03),
                            border: `1px solid ${alpha('#667eea', 0.05)}`
                        }}>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
                                <Typography variant="subtitle2" sx={{ fontWeight: 600, color: '#1a237e' }}>
                                    {item.name || item.product_name}
                                </Typography>
                                <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#1a237e' }}>
                                    {((item.price || 0) * (item.quantity || 1)).toLocaleString('fr-FR')} FCFA
                                </Typography>
                            </Box>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <Typography variant="caption" color="text.secondary">
                                    {Number(item.price || 0).toLocaleString('fr-FR')} FCFA × {item.quantity || 1}
                                </Typography>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                    <IconButton size="small" onClick={() => onUpdateQuantity(item, -1)}>
                                        <RemoveIcon fontSize="small" />
                                    </IconButton>
                                    <Typography variant="body2" sx={{ mx: 1 }}>{item.quantity || 1}</Typography>
                                    <IconButton size="small" onClick={() => onUpdateQuantity(item, 1)}>
                                        <AddIcon fontSize="small" />
                                    </IconButton>
                                </Box>
                            </Box>
                        </Box>
                    ))}

                    {/* Totaux mobile */}
                    <Stack spacing={2} sx={{ mt: 3, pt: 2, borderTop: `1px solid ${alpha('#667eea', 0.1)}` }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                            <Typography color="text.secondary">Sous-total</Typography>
                            <Typography fontWeight={600}>{itemsTotal.toLocaleString('fr-FR')} FCFA</Typography>
                        </Box>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                            <Typography color="text.secondary">Livraison</Typography>
                            <Typography fontWeight={600}>{shippingCost.toLocaleString('fr-FR')} FCFA</Typography>
                        </Box>
                        {isTvaActive && (
                            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                <Typography color="text.secondary">TVA ({tvaRate}%)</Typography>
                                <Typography fontWeight={600}>{taxAmount.toLocaleString('fr-FR')} FCFA</Typography>
                            </Box>
                        )}
                        <Divider />
                        <Box sx={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            backgroundColor: alpha('#667eea', 0.05),
                            p: 2,
                            borderRadius: 2
                        }}>
                            <Typography variant="h6" fontWeight={800}>Total</Typography>
                            <Typography variant="h5" fontWeight={900} sx={{ color: '#1a237e' }}>
                                {totalAmount.toLocaleString('fr-FR')} FCFA
                            </Typography>
                        </Box>
                    </Stack>
                </CardContent>
            </Card>
        );
    }

    // Version desktop - Tableau horizontal
    return (
        <Card sx={{
            borderRadius: 3,
            border: '1px solid',
            borderColor: alpha('#667eea', 0.1),
            boxShadow: '0 8px 32px rgba(102, 126, 234, 0.1)',
            backgroundColor: '#ffffff',
            mb: 4,
            animation: `${slideInRight} 0.6s ease-out`
        }}>
            <CardContent sx={{ p: 3 }}>
                <Typography variant="h5" sx={{
                    fontWeight: 800,
                    mb: 3,
                    color: '#1a237e',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1
                }}>
                    <ReceiptIcon sx={{ color: '#667eea' }} />
                    Récapitulatif de votre commande
                </Typography>

                <TableContainer sx={{ borderRadius: 2, border: `1px solid ${alpha('#667eea', 0.1)}` }}>
                    <Table>
                        <TableHead>
                            <TableRow sx={{ backgroundColor: alpha('#667eea', 0.05) }}>
                                <TableCell sx={{ fontWeight: 700, color: '#1a237e' }}>Produit</TableCell>
                                <TableCell align="center" sx={{ fontWeight: 700, color: '#1a237e' }}>Prix unitaire</TableCell>
                                <TableCell align="center" sx={{ fontWeight: 700, color: '#1a237e' }}>Quantité</TableCell>
                                <TableCell align="center" sx={{ fontWeight: 700, color: '#1a237e' }}>Sous-total</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {cartItems.map((item, index) => (
                                <Grow in timeout={100 + index * 50} key={item.id || index}>
                                    <TableRow
                                        sx={{
                                            '&:hover': { backgroundColor: alpha('#667eea', 0.02) },
                                            transition: 'all 0.3s ease'
                                        }}
                                    >
                                        <TableCell>
                                            <Typography variant="subtitle2" sx={{ fontWeight: 600, color: '#1a237e' }}>
                                                {item.name || item.product_name}
                                            </Typography>
                                        </TableCell>
                                        <TableCell align="center">
                                            <Typography color="text.secondary">
                                                {Number(item.price || 0).toLocaleString('fr-FR')} FCFA
                                            </Typography>
                                        </TableCell>
                                        <TableCell align="center">
                                            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1 }}>
                                                <IconButton
                                                    size="small"
                                                    onClick={() => onUpdateQuantity(item, -1)}
                                                    sx={{
                                                        color: '#667eea',
                                                        '&:hover': { backgroundColor: alpha('#667eea', 0.1) }
                                                    }}
                                                >
                                                    <RemoveIcon fontSize="small" />
                                                </IconButton>
                                                <Typography variant="body1" sx={{ minWidth: 30, textAlign: 'center', fontWeight: 600 }}>
                                                    {item.quantity || 1}
                                                </Typography>
                                                <IconButton
                                                    size="small"
                                                    onClick={() => onUpdateQuantity(item, 1)}
                                                    sx={{
                                                        color: '#667eea',
                                                        '&:hover': { backgroundColor: alpha('#667eea', 0.1) }
                                                    }}
                                                >
                                                    <AddIcon fontSize="small" />
                                                </IconButton>
                                            </Box>
                                        </TableCell>
                                        <TableCell align="center">
                                            <Typography variant="subtitle1" sx={{ fontWeight: 700, color: '#1a237e' }}>
                                                {((item.price || 0) * (item.quantity || 1)).toLocaleString('fr-FR')} FCFA
                                            </Typography>
                                        </TableCell>
                                    </TableRow>
                                </Grow>
                            ))}

                            {/* Ligne des totaux */}
                            <TableRow sx={{ backgroundColor: alpha('#667eea', 0.03) }}>
                                <TableCell colSpan={2}></TableCell>
                                <TableCell align="right" sx={{ fontWeight: 700, color: '#1a237e', py: 2 }}>
                                    Sous-total:
                                </TableCell>
                                <TableCell align="center" sx={{ fontWeight: 700, color: '#1a237e', py: 2 }}>
                                    {itemsTotal.toLocaleString('fr-FR')} FCFA
                                </TableCell>
                            </TableRow>

                            <TableRow sx={{ backgroundColor: alpha('#667eea', 0.03) }}>
                                <TableCell colSpan={2}></TableCell>
                                <TableCell align="right" sx={{ fontWeight: 700, color: '#1a237e', py: 2 }}>
                                    Livraison:
                                </TableCell>
                                <TableCell align="center" sx={{ fontWeight: 700, color: '#1a237e', py: 2 }}>
                                    {shippingCost.toLocaleString('fr-FR')} FCFA
                                </TableCell>
                            </TableRow>

                            {isTvaActive && (
                                <TableRow sx={{ backgroundColor: alpha('#667eea', 0.03) }}>
                                    <TableCell colSpan={2}></TableCell>
                                    <TableCell align="right" sx={{ fontWeight: 700, color: '#1a237e', py: 2 }}>
                                        TVA ({tvaRate}%):
                                    </TableCell>
                                    <TableCell align="center" sx={{ fontWeight: 700, color: '#1a237e', py: 2 }}>
                                        {taxAmount.toLocaleString('fr-FR')} FCFA
                                    </TableCell>
                                </TableRow>
                            )}

                            <TableRow sx={{
                                backgroundColor: alpha('#667eea', 0.08),
                                borderTop: `2px solid ${alpha('#667eea', 0.2)}`
                            }}>
                                <TableCell colSpan={2}></TableCell>
                                <TableCell align="right" sx={{
                                    fontWeight: 800,
                                    color: '#1a237e',
                                    py: 3,
                                    fontSize: '1.1rem'
                                }}>
                                    TOTAL À PAYER:
                                </TableCell>
                                <TableCell align="center" sx={{
                                    fontWeight: 900,
                                    color: '#1a237e',
                                    py: 3,
                                    fontSize: '1.2rem'
                                }}>
                                    {totalAmount.toLocaleString('fr-FR')} FCFA
                                </TableCell>
                            </TableRow>
                        </TableBody>
                    </Table>
                </TableContainer>

                {/* Bouton modifier panier */}
                <Button
                    variant="outlined"
                    fullWidth
                    onClick={onEditCart}
                    startIcon={<ShoppingCartIcon />}
                    sx={{
                        mt: 3,
                        borderRadius: 2,
                        borderColor: alpha('#667eea', 0.3),
                        color: '#667eea',
                        fontWeight: 600,
                        py: 1.5,
                        '&:hover': {
                            backgroundColor: alpha('#667eea', 0.1),
                            borderColor: '#667eea'
                        }
                    }}
                >
                    Modifier mon panier
                </Button>

                {/* Garanties */}
                <Box sx={{
                    mt: 3,
                    p: 2,
                    borderRadius: 2,
                    backgroundColor: alpha('#4caf50', 0.05),
                    border: `1px solid ${alpha('#4caf50', 0.1)}`
                }}>
                    <Grid container spacing={1} alignItems="center">
                        <Grid item xs={12} sm={4}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <LockIcon sx={{ color: '#4caf50', fontSize: 20 }} />
                                <Typography variant="caption" fontWeight={600}>
                                    Paiement sécurisé
                                </Typography>
                            </Box>
                        </Grid>
                        <Grid item xs={12} sm={4}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <ShippingIcon sx={{ color: '#2196f3', fontSize: 20 }} />
                                <Typography variant="caption" fontWeight={600}>
                                    Livraison rapide
                                </Typography>
                            </Box>
                        </Grid>
                        <Grid item xs={12} sm={4}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <VerifiedUserIcon sx={{ color: '#ff9800', fontSize: 20 }} />
                                <Typography variant="caption" fontWeight={600}>
                                    Garantie produit
                                </Typography>
                            </Box>
                        </Grid>
                    </Grid>
                </Box>
            </CardContent>
        </Card>
    );
};

// ========== PAGE DE PAIEMENT PRINCIPALE ==========
const CheckoutPage = () => {
    const navigate = useNavigate();
    const { cartItems, clearCart, updateQuantity, tvaRate, isTvaActive } = useContext(CartContext);
    const { token, user } = useContext(UserContext);
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('md'));

    // États
    const [activeStep, setActiveStep] = useState(0);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(null);
    const [showSuccessDialog, setShowSuccessDialog] = useState(false);
    const [orderId, setOrderId] = useState(null);

    // Données du formulaire
    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        email: '',
        addressDetail: '',
        phoneNumber: '',
        additionalInfo: ''
    });

    const [shippingOptions, setShippingOptions] = useState([]);
    const [selectedShipping, setSelectedShipping] = useState(null);

    // Configuration des étapes
    const steps = [
        { label: 'Livraison', icon: <LocationIcon /> },
        { label: 'Paiement', icon: <PaymentIcon /> },
        { label: 'Confirmation', icon: <CheckCircleIcon /> }
    ];

    // Charger les données utilisateur
    useEffect(() => {
        if (user) {
            setFormData({
                firstName: user.prenoms || user.first_name || '',
                lastName: user.nom || user.last_name || '',
                email: user.email || '',
                addressDetail: user.delivery_address || user.address || '',
                phoneNumber: user.telephone || user.phone_number || '',
                additionalInfo: ''
            });
        }
    }, [user]);

    // Charger les options de livraison
    useEffect(() => {
        const loadShippingOptions = async () => {
            try {
                const response = await fetch(`${LIVRAISON_API_URL}/api/prixlivraison/`);
                if (!response.ok) throw new Error('Erreur de chargement des options de livraison');

                const data = await response.json();
                const availableOptions = data.filter(opt => opt.prix != null);
                setShippingOptions(availableOptions);

                if (availableOptions.length > 0) {
                    setSelectedShipping(availableOptions[0]);
                }
            } catch (error) {
                showNotification(error.message, 'error');
            }
        };
        loadShippingOptions();
    }, []);

    // Charger FedaPay
    useEffect(() => {
        if (!window.FedaPay) {
            const script = document.createElement("script");
            script.src = "https://cdn.fedapay.com/checkout.js";
            script.async = true;
            document.body.appendChild(script);
        }
    }, []);

    // Gestion des notifications
    const showNotification = (message, type = 'info') => {
        if (type === 'error') {
            setError(message);
            setTimeout(() => setError(null), 5000);
        } else {
            setSuccess(message);
            setTimeout(() => setSuccess(null), 5000);
        }
    };

    // Validation du formulaire
    const validateStep = (step) => {
        switch (step) {
            case 0: // Livraison
                const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                const phoneRegex = /^(?:\+229|00229)?\d{8}$/;
                return (
                    formData.firstName.trim().length >= 2 &&
                    formData.lastName.trim().length >= 2 &&
                    emailRegex.test(formData.email) &&
                    formData.addressDetail.trim().length >= 10 &&
                    phoneRegex.test(formData.phoneNumber.replace(/\s/g, '')) &&
                    selectedShipping
                );
            case 1: // Paiement
                return true; // FedaPay uniquement
            default:
                return true;
        }
    };

    // Mise à jour des données du formulaire
    const handleFormUpdate = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    // Mise à jour de la quantité
    const handleUpdateQuantity = (item, change) => {
        const newQuantity = Math.max(1, (item.quantity || 1) + change);
        updateQuantity(item.id || item.product_id, newQuantity);
    };

    // Navigation entre les étapes
    const handleNext = () => {
        if (validateStep(activeStep)) {
            setActiveStep((prev) => Math.min(prev + 1, steps.length - 1));
        } else {
            showNotification('Veuillez remplir tous les champs obligatoires', 'error');
        }
    };

    const handleBack = () => {
        setActiveStep((prev) => Math.max(prev - 1, 0));
    };

    // Finalisation de la commande avec FedaPay
    const handlePlaceOrder = async () => {
        if (!validateStep(activeStep)) {
            showNotification('Veuillez vérifier vos informations', 'error');
            return;
        }

        setLoading(true);

        try {
            // Création de la commande
            const orderPayload = {
                delivery_address: formData.addressDetail,
                shipping_city: selectedShipping.ville,
                shipping_cost: Number(selectedShipping.prix),
                phone_number: formData.phoneNumber,
                items: cartItems.map(item => ({
                    product_id: String(item.id || item.product_id),
                    quantity: Number(item.quantity || 1)
                })),
                status: "en_attente",
                payment_method: "fedapay"
            };

            const response = await fetch(`${ORDER_API_URL}/api/orders/`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(orderPayload)
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.detail || 'Erreur lors de la création de la commande');
            }

            const order = await response.json();
            setOrderId(order.id);

            // Calcul du total pour FedaPay
            const itemsTotal = cartItems.reduce(
                (sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 1),
                0
            );
            const shippingCost = selectedShipping ? Number(selectedShipping.prix) : 0;

            let taxAmount = 0;
            if (isTvaActive) {
                taxAmount = itemsTotal * (tvaRate / 100);
            }

            const totalAmount = Math.round(itemsTotal + shippingCost + taxAmount);

            // Configuration FedaPay
            const config = {
                public_key: FEDA_PUBLIC_KEY,
                transaction: {
                    amount: totalAmount,
                    description: `Commande #${order.id.substring(0, 8)}`,
                    currency: { iso: "XOF" },
                    callback_url: `${window.location.origin}/commande-confirmee`,
                    metadata: {
                        commande_id: order.id,
                        customer_phone: formData.phoneNumber
                    }
                },
                customer: {
                    email: formData.email,
                    lastname: formData.lastName,
                    firstname: formData.firstName,
                    phone_number: {
                        number: formData.phoneNumber.replace(/\D/g, ''),
                        country: "bj"
                    }
                },
                onComplete: async ({ transaction }) => {
                    console.log("Transaction complète:", transaction);
                    if (transaction?.status === 'approved') {
                        try {
                            // Enregistrer le paiement dans la base de données
                            await fetch(`${PAYEMENT_API_URL}/api/payements/`, {
                                method: 'POST',
                                headers: {
                                    'Content-Type': 'application/json',
                                    'Authorization': `Bearer ${token}`
                                },
                                body: JSON.stringify({
                                    order_id: order.id,
                                    status: transaction.status,
                                    transaction_id: String(transaction.id),
                                    amount: Number(transaction.amount),
                                    customer_phone: formData.phoneNumber
                                })
                            });
                            setShowSuccessDialog(true);
                        } catch (err) {
                            console.error("Erreur savePayment:", err);
                            // On affiche quand même le succès car le paiement FedaPay a réussi
                            // Le webhook devrait prendre le relais si l'appel échoue
                            setShowSuccessDialog(true);
                        }
                    } else {
                        showNotification('Paiement annulé ou échoué', 'error');
                    }
                    setLoading(false);
                },
                onClose: () => {
                    showNotification('Paiement annulé', 'info');
                    setLoading(false);
                }
            };

            // Lancer FedaPay
            if (window.FedaPay) {
                const instance = window.FedaPay.init(config);
                instance.open();
            } else {
                throw new Error('Service de paiement non disponible');
            }

        } catch (error) {
            console.error('Erreur:', error);
            showNotification(error.message, 'error');
            setLoading(false);
        }
    };

    // Fermeture de la boîte de dialogue de succès
    const handleCloseSuccessDialog = () => {
        setShowSuccessDialog(false);
        clearCart();
        navigate('/commande-confirmee', { state: { orderId } });
    };

    // Calcul des totaux
    const itemsTotal = cartItems.reduce(
        (sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 1),
        0
    );
    const shippingCost = selectedShipping ? Number(selectedShipping.prix) : 0;

    let taxAmount = 0;
    if (isTvaActive) {
        taxAmount = itemsTotal * (tvaRate / 100);
    }

    const totalAmount = itemsTotal + shippingCost + taxAmount;

    // Si panier vide
    if (!cartItems || cartItems.length === 0) {
        return (
            <Container maxWidth="md" sx={{ py: 10 }}>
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

                    <Typography variant="h3" sx={{
                        fontWeight: 800,
                        mb: 2,
                        color: '#1a237e',
                        fontSize: { xs: '2rem', md: '2.5rem' }
                    }}>
                        Votre panier est vide
                    </Typography>

                    <Typography variant="h6" color="text.secondary" sx={{
                        mb: 4,
                        maxWidth: 500,
                        mx: 'auto',
                        fontWeight: 300
                    }}>
                        Ajoutez des articles à votre panier pour procéder au paiement
                    </Typography>

                    <Button
                        variant="contained"
                        size="large"
                        startIcon={<ArrowBackIcon />}
                        onClick={() => navigate('/cart')}
                        sx={{
                            backgroundColor: '#667eea',
                            color: 'white',
                            fontWeight: 700,
                            px: 4,
                            py: 1.5,
                            borderRadius: 2,
                            boxShadow: '0 8px 25px rgba(102, 126, 234, 0.3)',
                            '&:hover': {
                                backgroundColor: '#5a67d8',
                                transform: 'translateY(-2px)'
                            }
                        }}
                    >
                        Retour au panier
                    </Button>
                </Box>
            </Container>
        );
    }

    return (
        <Box sx={{
            minHeight: '100vh',
            backgroundColor: '#f8f9ff'
        }}>
            {/* En-tête */}
            <Box sx={{
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                color: 'white',
                py: 4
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
                                <PaymentIcon sx={{ fontSize: { xs: 32, md: 40 } }} />
                                Finaliser la commande
                            </Typography>
                            <Typography
                                variant="h6"
                                sx={{
                                    opacity: 0.9,
                                    fontWeight: 300,
                                    mt: 1
                                }}
                            >
                                Dernière étape avant de recevoir vos articles
                            </Typography>
                        </Box>

                        <Badge
                            badgeContent={cartItems.length}
                            color="secondary"
                            sx={{
                                '& .MuiBadge-badge': {
                                    fontSize: '1rem',
                                    fontWeight: 'bold',
                                    padding: '0 8px',
                                    height: 24,
                                    minWidth: 24
                                }
                            }}
                        >
                            <Button
                                variant="outlined"
                                startIcon={<ShoppingCartIcon />}
                                onClick={() => navigate('/cart')}
                                sx={{
                                    borderColor: 'rgba(255, 255, 255, 0.5)',
                                    color: 'white',
                                    fontWeight: 600,
                                    borderRadius: 2,
                                    px: 3,
                                    py: 1,
                                    '&:hover': {
                                        borderColor: 'white',
                                        backgroundColor: 'rgba(255, 255, 255, 0.1)'
                                    }
                                }}
                            >
                                Voir mon panier
                            </Button>
                        </Badge>
                    </Box>
                </Container>
            </Box>

            {/* Barre de progression */}
            <Container maxWidth="xl" sx={{ mt: 4, mb: 6 }}>
                <Stepper
                    activeStep={activeStep}
                    alternativeLabel
                    sx={{
                        '& .MuiStepLabel-root .Mui-completed': {
                            color: '#4caf50',
                        },
                        '& .MuiStepLabel-root .Mui-active': {
                            color: '#667eea',
                        },
                    }}
                >
                    {steps.map((step, index) => (
                        <Step key={step.label}>
                            <StepLabel
                                icon={
                                    <Box sx={{
                                        width: 40,
                                        height: 40,
                                        borderRadius: '50%',
                                        backgroundColor: activeStep >= index ? '#667eea' : '#e0e0e0',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        color: 'white',
                                        fontWeight: 'bold'
                                    }}>
                                        {activeStep > index ? <CheckCircleIcon /> : step.icon}
                                    </Box>
                                }
                            >
                                <Typography variant="subtitle1" fontWeight={600}>
                                    {step.label}
                                </Typography>
                            </StepLabel>
                        </Step>
                    ))}
                </Stepper>
            </Container>

            {/* Contenu principal - UNE PAGE UNIQUE */}
            <Container maxWidth="xl">
                <Grid container spacing={4}>
                    {/* Colonne gauche : Formulaire */}
                    <Grid item xs={12} lg={8}>
                        <Paper
                            elevation={0}
                            sx={{
                                p: 4,
                                borderRadius: 3,
                                border: '1px solid',
                                borderColor: alpha('#667eea', 0.1),
                                backgroundColor: '#ffffff',
                                animation: `${fadeInUp} 0.6s ease-out`
                            }}
                        >
                            {/* Notifications */}
                            <Fade in={!!error || !!success}>
                                <Box sx={{ mb: 3 }}>
                                    {error && (
                                        <Alert
                                            severity="error"
                                            onClose={() => setError(null)}
                                            sx={{ borderRadius: 2 }}
                                        >
                                            {error}
                                        </Alert>
                                    )}
                                    {success && (
                                        <Alert
                                            severity="success"
                                            onClose={() => setSuccess(null)}
                                            sx={{ borderRadius: 2 }}
                                        >
                                            {success}
                                        </Alert>
                                    )}
                                </Box>
                            </Fade>

                            {/* Étape 1 : Livraison */}
                            {activeStep === 0 && (
                                <Box>
                                    <Typography variant="h5" sx={{
                                        fontWeight: 700,
                                        mb: 3,
                                        color: '#1a237e',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: 1
                                    }}>
                                        <LocationIcon sx={{ color: '#667eea' }} />
                                        Informations de livraison
                                    </Typography>

                                    <Grid container spacing={3}>
                                        <Grid item xs={12} sm={6}>
                                            <TextField
                                                label="Prénom"
                                                value={formData.firstName}
                                                onChange={(e) => handleFormUpdate('firstName', e.target.value)}
                                                required
                                                fullWidth
                                                InputProps={{
                                                    startAdornment: (
                                                        <InputAdornment position="start">
                                                            <PersonIcon sx={{ color: alpha('#667eea', 0.7) }} />
                                                        </InputAdornment>
                                                    )
                                                }}
                                                sx={{
                                                    '& .MuiOutlinedInput-root': {
                                                        borderRadius: 2
                                                    }
                                                }}
                                            />
                                        </Grid>

                                        <Grid item xs={12} sm={6}>
                                            <TextField
                                                label="Nom"
                                                value={formData.lastName}
                                                onChange={(e) => handleFormUpdate('lastName', e.target.value)}
                                                required
                                                fullWidth
                                                InputProps={{
                                                    startAdornment: (
                                                        <InputAdornment position="start">
                                                            <PersonIcon sx={{ color: alpha('#667eea', 0.7) }} />
                                                        </InputAdornment>
                                                    )
                                                }}
                                                sx={{
                                                    '& .MuiOutlinedInput-root': {
                                                        borderRadius: 2
                                                    }
                                                }}
                                            />
                                        </Grid>

                                        <Grid item xs={12} sm={6}>
                                            <TextField
                                                label="Email"
                                                type="email"
                                                value={formData.email}
                                                onChange={(e) => handleFormUpdate('email', e.target.value)}
                                                required
                                                fullWidth
                                                InputProps={{
                                                    startAdornment: (
                                                        <InputAdornment position="start">
                                                            <EmailIcon sx={{ color: alpha('#667eea', 0.7) }} />
                                                        </InputAdornment>
                                                    )
                                                }}
                                                sx={{
                                                    '& .MuiOutlinedInput-root': {
                                                        borderRadius: 2
                                                    }
                                                }}
                                            />
                                        </Grid>

                                        <Grid item xs={12} sm={6}>
                                            <TextField
                                                label="Téléphone"
                                                value={formData.phoneNumber}
                                                onChange={(e) => handleFormUpdate('phoneNumber', e.target.value)}
                                                required
                                                fullWidth
                                                InputProps={{
                                                    startAdornment: (
                                                        <InputAdornment position="start">
                                                            <PhoneIcon sx={{ color: alpha('#667eea', 0.7) }} />
                                                        </InputAdornment>
                                                    )
                                                }}
                                                sx={{
                                                    '& .MuiOutlinedInput-root': {
                                                        borderRadius: 2
                                                    }
                                                }}
                                            />
                                        </Grid>

                                        <Grid item xs={12}>
                                            <TextField
                                                label="Adresse complète"
                                                value={formData.addressDetail}
                                                onChange={(e) => handleFormUpdate('addressDetail', e.target.value)}
                                                required
                                                fullWidth
                                                multiline
                                                rows={2}
                                                InputProps={{
                                                    startAdornment: (
                                                        <InputAdornment position="start">
                                                            <LocationIcon sx={{ color: alpha('#667eea', 0.7) }} />
                                                        </InputAdornment>
                                                    )
                                                }}
                                                sx={{
                                                    '& .MuiOutlinedInput-root': {
                                                        borderRadius: 2
                                                    }
                                                }}
                                            />
                                        </Grid>

                                        <Grid item xs={12}>
                                            <Typography variant="subtitle1" sx={{
                                                fontWeight: 600,
                                                mb: 2,
                                                color: '#1a237e',
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: 1
                                            }}>
                                                <ShippingIcon sx={{ color: '#4caf50' }} />
                                                Ville de livraison
                                            </Typography>

                                            <FormControl fullWidth sx={{ mt: 1 }}>
                                                <InputLabel id="shipping-city-label">Choisir votre ville</InputLabel>
                                                <Select
                                                    labelId="shipping-city-label"
                                                    value={selectedShipping?.ville || ''}
                                                    label="Choisir votre ville"
                                                    onChange={(e) => {
                                                        const option = shippingOptions.find(opt => opt.ville === e.target.value);
                                                        setSelectedShipping(option);
                                                    }}
                                                    sx={{ borderRadius: 2 }}
                                                >
                                                    {shippingOptions.map((option) => (
                                                        <MenuItem key={option.ville} value={option.ville}>
                                                            {option.ville} - {Number(option.prix).toLocaleString('fr-FR')} FCFA
                                                        </MenuItem>
                                                    ))}
                                                </Select>
                                            </FormControl>
                                        </Grid>
                                    </Grid>
                                </Box>
                            )}

                            {/* Étape 2 : Paiement (FedaPay uniquement) */}
                            {activeStep === 1 && (
                                <Box>
                                    <Typography variant="h5" sx={{
                                        fontWeight: 700,
                                        mb: 3,
                                        color: '#1a237e',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: 1
                                    }}>
                                        <PaymentIcon sx={{ color: '#667eea' }} />
                                        Paiement par mobile
                                    </Typography>

                                    <Card sx={{
                                        border: '1px solid',
                                        borderColor: alpha('#2196f3', 0.2),
                                        backgroundColor: alpha('#2196f3', 0.05),
                                        borderRadius: 2,
                                        p: 3,
                                        mb: 3
                                    }}>
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                                            <SmartphoneIcon sx={{ fontSize: 40, color: '#2196f3' }} />
                                            <Box>
                                                <Typography variant="h6" sx={{ fontWeight: 700, color: '#1a237e' }}>
                                                    FedaPay - Paiement Mobile
                                                </Typography>
                                                <Typography variant="body2" color="text.secondary">
                                                    Payer avec Flooz, TMoney, Moov Money
                                                </Typography>
                                            </Box>
                                        </Box>
                                        <Typography variant="body2" sx={{ mb: 2 }}>
                                            Vous serez redirigé vers l'interface sécurisée de FedaPay pour finaliser votre paiement.
                                        </Typography>
                                        <Alert severity="info" sx={{ borderRadius: 2 }}>
                                            Le paiement est 100% sécurisé et crypté. Aucune information bancaire n'est stockée sur nos serveurs.
                                        </Alert>
                                    </Card>

                                    {/* Informations récapitulatives */}
                                    <Box sx={{
                                        p: 2,
                                        borderRadius: 2,
                                        backgroundColor: alpha('#4caf50', 0.05),
                                        border: `1px solid ${alpha('#4caf50', 0.1)}`
                                    }}>
                                        <Grid container spacing={2}>
                                            <Grid item xs={12} sm={4}>
                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                    <LockIcon sx={{ color: '#4caf50', fontSize: 20 }} />
                                                    <Typography variant="caption" fontWeight={600}>
                                                        Cryptage SSL
                                                    </Typography>
                                                </Box>
                                            </Grid>
                                            <Grid item xs={12} sm={4}>
                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                    <VerifiedUserIcon sx={{ color: '#2196f3', fontSize: 20 }} />
                                                    <Typography variant="caption" fontWeight={600}>
                                                        FedaPay certifié
                                                    </Typography>
                                                </Box>
                                            </Grid>
                                            <Grid item xs={12} sm={4}>
                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                    <SecurityIcon sx={{ color: '#ff9800', fontSize: 20 }} />
                                                    <Typography variant="caption" fontWeight={600}>
                                                        Sans frais cachés
                                                    </Typography>
                                                </Box>
                                            </Grid>
                                        </Grid>
                                    </Box>
                                </Box>
                            )}

                            {/* Étape 3 : Confirmation */}
                            {activeStep === 2 && (
                                <Box sx={{ textAlign: 'center', py: 4 }}>
                                    <CheckCircleIcon sx={{ fontSize: 80, color: '#4caf50', mb: 3 }} />
                                    <Typography variant="h4" sx={{ fontWeight: 800, mb: 2, color: '#1a237e' }}>
                                        Confirmer votre commande
                                    </Typography>
                                    <Typography variant="body1" color="text.secondary" sx={{ mb: 4, maxWidth: 600, mx: 'auto' }}>
                                        Vérifiez vos informations avant de finaliser. Vous recevrez un email de confirmation.
                                    </Typography>
                                    <Alert severity="info" sx={{ mb: 3, maxWidth: 600, mx: 'auto' }}>
                                        Cliquez sur "Payer maintenant" pour être redirigé vers FedaPay.
                                    </Alert>
                                </Box>
                            )}

                            {/* Navigation */}
                            <Box sx={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                mt: 4,
                                pt: 3,
                                borderTop: `1px solid ${alpha('#667eea', 0.1)}`
                            }}>
                                <Button
                                    variant="outlined"
                                    onClick={handleBack}
                                    disabled={activeStep === 0 || loading}
                                    startIcon={<ArrowBackIcon />}
                                    sx={{
                                        borderRadius: 2,
                                        px: 4,
                                        py: 1.5
                                    }}
                                >
                                    Retour
                                </Button>

                                {activeStep < steps.length - 1 ? (
                                    <Button
                                        variant="contained"
                                        onClick={handleNext}
                                        endIcon={<ArrowForwardIcon />}
                                        sx={{
                                            backgroundColor: '#667eea',
                                            color: 'white',
                                            fontWeight: 700,
                                            borderRadius: 2,
                                            px: 4,
                                            py: 1.5,
                                            boxShadow: '0 8px 25px rgba(102, 126, 234, 0.3)',
                                            '&:hover': {
                                                backgroundColor: '#5a67d8',
                                                transform: 'translateY(-2px)'
                                            }
                                        }}
                                    >
                                        Continuer
                                    </Button>
                                ) : (
                                    <Button
                                        variant="contained"
                                        onClick={handlePlaceOrder}
                                        disabled={loading}
                                        startIcon={loading ? <CircularProgress size={20} color="inherit" /> : <PaymentIcon />}
                                        sx={{
                                            backgroundColor: '#4caf50',
                                            color: 'white',
                                            fontWeight: 700,
                                            borderRadius: 2,
                                            px: 4,
                                            py: 1.5,
                                            boxShadow: '0 8px 25px rgba(76, 175, 80, 0.3)',
                                            animation: loading ? 'none' : `${pulseAnimation} 2s infinite`,
                                            '&:hover': {
                                                backgroundColor: '#43a047',
                                                transform: 'translateY(-2px)'
                                            }
                                        }}
                                    >
                                        {loading ? 'Redirection...' : 'Payer maintenant'}
                                    </Button>
                                )}
                            </Box>
                        </Paper>
                    </Grid>

                    {/* Colonne droite : Récapitulatif horizontal */}
                    <Grid item xs={12} lg={4}>
                        <OrderSummaryTable
                            cartItems={cartItems}
                            shippingCost={shippingCost}
                            onEditCart={() => navigate('/cart')}
                            onUpdateQuantity={handleUpdateQuantity}
                            tvaRate={tvaRate}
                            isTvaActive={isTvaActive}
                        />
                    </Grid>
                </Grid>
            </Container>

            {/* Boîte de dialogue de succès */}
            <Dialog
                open={showSuccessDialog}
                maxWidth="sm"
                fullWidth
                TransitionComponent={Fade}
            >
                <DialogTitle sx={{
                    textAlign: 'center',
                    pt: 4,
                    pb: 2
                }}>
                    <Box sx={{
                        width: 80,
                        height: 80,
                        borderRadius: '50%',
                        backgroundColor: alpha('#4caf50', 0.1),
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        mx: 'auto',
                        mb: 2
                    }}>
                        <CheckCircleIcon sx={{ fontSize: 48, color: '#4caf50' }} />
                    </Box>
                    <Typography variant="h4" fontWeight={900} sx={{ color: '#1a237e' }}>
                        Paiement Réussi !
                    </Typography>
                </DialogTitle>

                <DialogContent>
                    <Typography
                        variant="body1"
                        color="text.secondary"
                        sx={{
                            textAlign: 'center',
                            mb: 3
                        }}
                    >
                        Votre paiement a été effectué avec succès.
                        <br />
                        <strong>Référence: #{orderId?.substring(0, 8).toUpperCase() || 'CMD-XXXX'}</strong>
                    </Typography>

                    <Alert
                        severity="success"
                        icon={<CheckCircleIcon />}
                        sx={{ mb: 3, borderRadius: 2 }}
                    >
                        Votre commande est confirmée. Vous recevrez un email et un SMS de confirmation.
                    </Alert>
                </DialogContent>

                <DialogActions sx={{
                    justifyContent: 'center',
                    pb: 4,
                    px: 3
                }}>
                    <Button
                        variant="contained"
                        onClick={handleCloseSuccessDialog}
                        startIcon={<ReceiptIcon />}
                        sx={{
                            backgroundColor: '#667eea',
                            color: 'white',
                            fontWeight: 700,
                            borderRadius: 2,
                            px: 4,
                            py: 1.5,
                            minWidth: 200
                        }}
                    >
                        Voir ma commande
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Espace en bas */}
            <Box sx={{ height: 100 }} />
        </Box>
    );
};

export default CheckoutPage;