import React, { useState, useContext, useEffect } from 'react';
import { CartContext } from '../Context/CartContext';
import { UserContext } from '../Context/UserContext';
import { useNavigate } from 'react-router-dom';
import {
    Box,
    Typography,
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
    Grow,
    alpha,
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
    FormControl,
    InputLabel,
    Select,
    MenuItem
} from '@mui/material';
import Grid from '@mui/material/GridLegacy';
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
    LocalShipping as ShippingIcon,
    Smartphone as SmartphoneIcon,
    Lock as LockIcon,
    VerifiedUser as VerifiedUserIcon,
    ArrowForward as ArrowForwardIcon,
    Security as SecurityIcon,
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
const OrderSummaryTable = ({
    cartItems,
    shippingCost,
    onEditCart,
    tvaRate,
    isTvaActive
}) => {
    const isMobile = useMediaQuery('(max-width:768px)');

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
                borderRadius: 3.5,
                border: '1px solid',
                borderColor: alpha('#667eea', 0.15),
                boxShadow: '0 12px 28px rgba(25, 35, 126, 0.12)',
                backgroundColor: '#ffffff',
                mb: 3,
                overflow: 'hidden'
            }}>
                <CardContent sx={{ p: { xs: 2, md: 3 } }}>
                    <Box sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        mb: 2.25
                    }}>
                        <Typography variant="h6" sx={{
                            fontWeight: 800,
                            color: '#1a237e',
                            display: 'flex',
                            alignItems: 'center',
                            gap: 1
                        }}>
                            <ReceiptIcon sx={{ color: '#667eea', fontSize: 22 }} />
                            Votre commande
                        </Typography>
                        <Button
                            size="small"
                            variant="text"
                            onClick={onEditCart}
                            sx={{
                                color: '#667eea',
                                fontWeight: 700,
                                minHeight: 36,
                                px: 1
                            }}
                        >
                            Panier
                        </Button>
                    </Box>

                    {/* Liste des articles en mobile */}
                    {cartItems.map((item, index) => (
                        <Box key={item.id || index} sx={{
                            mb: 1.5,
                            p: 1.5,
                            borderRadius: 2,
                            backgroundColor: alpha('#667eea', 0.03),
                            border: `1px solid ${alpha('#667eea', 0.08)}`
                        }}>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 1, mb: 1 }}>
                                <Box sx={{ minWidth: 0, flex: 1 }}>
                                    <Typography
                                        variant="subtitle2"
                                        noWrap
                                        sx={{ fontWeight: 700, color: '#1a237e', fontSize: '0.95rem' }}
                                    >
                                        {item.name || item.product_name}
                                    </Typography>
                                    <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.8rem' }}>
                                        {Number(item.price || 0).toLocaleString('fr-FR')} FCFA × {item.quantity || 1}
                                    </Typography>
                                </Box>
                                <Typography variant="subtitle2" sx={{ fontWeight: 800, color: '#1a237e', whiteSpace: 'nowrap' }}>
                                    {((item.price || 0) * (item.quantity || 1)).toLocaleString('fr-FR')} FCFA
                                </Typography>
                            </Box>
                            <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                                <Typography
                                    variant="caption"
                                    sx={{
                                        color: '#1a237e',
                                        fontWeight: 700,
                                        borderRadius: 999,
                                        border: `1px solid ${alpha('#667eea', 0.2)}`,
                                        backgroundColor: alpha('#ffffff', 0.95),
                                        px: 1.2,
                                        py: 0.45
                                    }}
                                >
                                    Quantité: {item.quantity || 1}
                                </Typography>
                            </Box>
                        </Box>
                    ))}

                    <Box sx={{
                        p: 1.2,
                        borderRadius: 2,
                        backgroundColor: alpha('#667eea', 0.045),
                        border: `1px solid ${alpha('#667eea', 0.12)}`,
                        mb: 0.8
                    }}>
                        <Typography sx={{ fontSize: '0.82rem', color: alpha('#1a237e', 0.78), mb: 1 }}>
                            Pour modifier la quantité, retournez dans votre panier.
                        </Typography>
                        <Button
                            variant="outlined"
                            fullWidth
                            onClick={onEditCart}
                            sx={{
                                minHeight: 42,
                                borderRadius: 2,
                                borderColor: alpha('#667eea', 0.34),
                                color: '#667eea',
                                fontWeight: 700
                            }}
                        >
                            Modifier dans le panier
                        </Button>
                    </Box>

                    {/* Totaux mobile */}
                    <Stack spacing={1.5} sx={{ mt: 2.5, pt: 2, borderTop: `1px solid ${alpha('#667eea', 0.12)}` }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                            <Typography color="text.secondary" sx={{ fontSize: '0.92rem' }}>Sous-total</Typography>
                            <Typography fontWeight={700} sx={{ fontSize: '0.95rem' }}>{itemsTotal.toLocaleString('fr-FR')} FCFA</Typography>
                        </Box>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                            <Typography color="text.secondary" sx={{ fontSize: '0.92rem' }}>Livraison</Typography>
                            <Typography fontWeight={700} sx={{ fontSize: '0.95rem' }}>{shippingCost.toLocaleString('fr-FR')} FCFA</Typography>
                        </Box>
                        {isTvaActive && (
                            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                <Typography color="text.secondary" sx={{ fontSize: '0.92rem' }}>TVA ({tvaRate}%)</Typography>
                                <Typography fontWeight={700} sx={{ fontSize: '0.95rem' }}>{taxAmount.toLocaleString('fr-FR')} FCFA</Typography>
                            </Box>
                        )}
                        <Divider />
                        <Box sx={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            backgroundColor: alpha('#667eea', 0.08),
                            p: 1.5,
                            borderRadius: 2.5
                        }}>
                            <Typography variant="subtitle1" fontWeight={800} sx={{ color: '#1a237e' }}>Total</Typography>
                            <Typography variant="h6" fontWeight={900} sx={{ color: '#1a237e' }}>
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
                                                <Typography variant="body1" sx={{ minWidth: 30, textAlign: 'center', fontWeight: 700 }}>
                                                    {item.quantity || 1}
                                                </Typography>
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
    const { cartItems, clearCart, tvaRate, isTvaActive } = useContext(CartContext);
    const { token, user } = useContext(UserContext);
    const isMobile = useMediaQuery('(max-width:768px)');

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
    const getStepValidationState = (step) => {
        switch (step) {
            case 0: // Livraison
                const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                const phoneRegex = /^(?:\+229|00229)?\d{8}$/;
                if (formData.firstName.trim().length < 2) {
                    return { valid: false, message: 'Prénom invalide (minimum 2 caractères).' };
                }
                if (formData.lastName.trim().length < 2) {
                    return { valid: false, message: 'Nom invalide (minimum 2 caractères).' };
                }
                if (!emailRegex.test(formData.email)) {
                    return { valid: false, message: 'Email invalide.' };
                }
                if (formData.addressDetail.trim().length < 5) {
                    return { valid: false, message: 'Adresse trop courte (minimum 5 caractères).' };
                }
                if (!phoneRegex.test(formData.phoneNumber.replace(/\s/g, ''))) {
                    return { valid: false, message: 'Téléphone invalide (format Bénin attendu).' };
                }
                if (!selectedShipping) {
                    return { valid: false, message: 'Veuillez choisir une ville de livraison.' };
                }
                return { valid: true };
            case 1: // Paiement
                return { valid: true }; // FedaPay uniquement
            default:
                return { valid: true };
        }
    };

    // Mise à jour des données du formulaire
    const handleFormUpdate = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    // Navigation entre les étapes
    const handleNext = () => {
        const validation = getStepValidationState(activeStep);
        if (validation.valid) {
            setActiveStep((prev) => Math.min(prev + 1, steps.length - 1));
        } else {
            showNotification(validation.message || 'Veuillez remplir tous les champs obligatoires', 'error');
            document.getElementById('checkout-form-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    };

    // Finalisation de la commande avec FedaPay
    const handlePlaceOrder = async () => {
        const validation = getStepValidationState(activeStep);
        if (!validation.valid) {
            showNotification(validation.message || 'Veuillez vérifier vos informations', 'error');
            document.getElementById('checkout-form-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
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
    const currentStepLabel = steps[activeStep]?.label || '';

    const formFieldSx = {
        '& .MuiInputLabel-root': {
            fontWeight: 600,
            color: alpha('#1a237e', 0.75),
            fontSize: { xs: '0.94rem', md: '1rem' }
        },
        '& .MuiInputLabel-root.Mui-focused': {
            color: '#667eea'
        },
        '& .MuiOutlinedInput-root': {
            borderRadius: 2.5,
            minHeight: { xs: 52, md: 56 },
            backgroundColor: '#ffffff',
            transition: 'all 0.2s ease',
            '& fieldset': {
                borderColor: alpha('#667eea', 0.22)
            },
            '&:hover fieldset': {
                borderColor: alpha('#667eea', 0.4)
            },
            '&.Mui-focused fieldset': {
                borderColor: '#667eea',
                borderWidth: 2
            }
        },
        '& .MuiOutlinedInput-input': {
            fontSize: { xs: '0.96rem', md: '1rem' },
            py: { xs: 1.45, md: 1.7 }
        },
        '& .MuiInputAdornment-root': {
            mr: 0.6
        }
    };

    const multilineFieldSx = {
        ...formFieldSx,
        '& .MuiOutlinedInput-root': {
            ...formFieldSx['& .MuiOutlinedInput-root'],
            alignItems: 'flex-start',
            minHeight: { xs: 112, md: 104 }
        },
        '& .MuiInputAdornment-root': {
            alignSelf: 'flex-start',
            mt: 1.1,
            mr: 0.8
        }
    };

    const shippingSelectSx = {
        borderRadius: 2.5,
        minHeight: { xs: 52, md: 56 },
        backgroundColor: '#ffffff',
        '& fieldset': {
            borderColor: alpha('#667eea', 0.22)
        },
        '&:hover fieldset': {
            borderColor: alpha('#667eea', 0.4)
        },
        '&.Mui-focused fieldset': {
            borderColor: '#667eea',
            borderWidth: 2
        }
    };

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
                            width: { xs: '100%', sm: 'auto' },
                            px: 4,
                            py: 1.5,
                            minHeight: 44,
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
            background: 'linear-gradient(180deg, #f3f5ff 0%, #f8f9ff 35%, #f8f9ff 100%)'
        }}>
            {/* En-tête */}
            <Box sx={{
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                color: 'white',
                py: { xs: 2, md: 4 }
            }}>
                <Container maxWidth="xl">
                    <Box sx={{
                        display: 'flex',
                        flexDirection: isMobile ? 'column' : 'row',
                        justifyContent: 'space-between',
                        alignItems: isMobile ? 'stretch' : 'center',
                        gap: { xs: 1.5, md: 2 }
                    }}>
                        <Box sx={{ animation: `${fadeInUp} 0.6s ease-out` }}>
                            <Typography
                                variant="h3"
                                sx={{
                                    fontWeight: 900,
                                    letterSpacing: '-0.01em',
                                    fontSize: { xs: '1.45rem', md: '2.5rem' },
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 1.2
                                }}
                            >
                                <PaymentIcon sx={{ fontSize: { xs: 26, md: 40 } }} />
                                Finaliser la commande
                            </Typography>
                            <Typography
                                variant="body1"
                                sx={{
                                    opacity: 0.9,
                                    fontWeight: 400,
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
                                alignSelf: { xs: 'center', md: 'auto' },
                                '& .MuiBadge-badge': {
                                    fontSize: '0.9rem',
                                    fontWeight: 'bold',
                                    padding: '0 6px',
                                    height: 22,
                                    minWidth: 22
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
                                    borderRadius: 2.5,
                                    width: { xs: 'auto', sm: 'auto' },
                                    px: 2.5,
                                    py: 0.95,
                                    minHeight: 44,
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
            <Container maxWidth="xl" sx={{ mt: { xs: 2, md: 4 }, mb: { xs: 2.5, md: 6 } }}>
                <Paper
                    elevation={0}
                    sx={{
                        p: { xs: 1.3, md: 2 },
                        borderRadius: 3,
                        border: `1px solid ${alpha('#667eea', 0.12)}`,
                        backgroundColor: '#ffffff'
                    }}
                >
                    <Stepper
                        activeStep={activeStep}
                        alternativeLabel={!isMobile}
                        sx={{
                            overflowX: { xs: 'auto', md: 'visible' },
                            px: { xs: 0.5, md: 0 },
                            '& .MuiStepLabel-root .Mui-completed': {
                                color: '#4caf50'
                            },
                            '& .MuiStepLabel-root .Mui-active': {
                                color: '#667eea'
                            }
                        }}
                    >
                        {steps.map((step, index) => (
                            <Step key={step.label}>
                                <StepLabel
                                    icon={
                                        <Box sx={{
                                            width: { xs: 32, md: 40 },
                                            height: { xs: 32, md: 40 },
                                            borderRadius: '50%',
                                            backgroundColor: activeStep >= index ? '#667eea' : '#e0e0e0',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            color: 'white',
                                            fontWeight: 'bold'
                                        }}>
                                            {activeStep > index ? <CheckCircleIcon sx={{ fontSize: { xs: 18, md: 22 } }} /> : step.icon}
                                        </Box>
                                    }
                                >
                                    <Typography
                                        variant="subtitle1"
                                        fontWeight={700}
                                        sx={{
                                            fontSize: { xs: '0.78rem', md: '1rem' },
                                            display: { xs: 'none', sm: 'block' }
                                        }}
                                    >
                                        {step.label}
                                    </Typography>
                                </StepLabel>
                            </Step>
                        ))}
                    </Stepper>
                </Paper>
            </Container>

            {/* Contenu principal - UNE PAGE UNIQUE */}
            <Container maxWidth="xl">
                <Grid container spacing={{ xs: 2.5, md: 4 }}>
                    {/* Colonne gauche : Formulaire */}
                    <Grid item xs={12} lg={8}>
                        <Paper
                            id="checkout-form-section"
                            elevation={0}
                            sx={{
                                p: { xs: 2.1, md: 4 },
                                borderRadius: 3.2,
                                border: '1px solid',
                                borderColor: alpha('#667eea', 0.14),
                                background: 'linear-gradient(180deg, #ffffff 0%, #fcfcff 100%)',
                                boxShadow: '0 14px 35px rgba(25, 35, 126, 0.07)',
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

                            <Box
                                sx={{
                                    mb: { xs: 2.2, md: 3 },
                                    p: { xs: 1.25, md: 1.5 },
                                    borderRadius: 2.5,
                                    border: `1px solid ${alpha('#667eea', 0.15)}`,
                                    backgroundColor: alpha('#667eea', 0.04),
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    gap: 1
                                }}
                            >
                                <Typography sx={{ fontSize: '0.84rem', fontWeight: 700, color: '#667eea' }}>
                                    Étape {activeStep + 1}/{steps.length}
                                </Typography>
                                <Typography sx={{ fontSize: { xs: '0.9rem', md: '1rem' }, fontWeight: 700, color: '#1a237e' }}>
                                    {currentStepLabel}
                                </Typography>
                            </Box>

                            {/* Étape 1 : Livraison */}
                            {activeStep === 0 && (
                                <Box>
                                    <Typography variant="h5" sx={{
                                        fontWeight: 800,
                                        mb: 0.7,
                                        color: '#1a237e',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: 1
                                    }}>
                                        <LocationIcon sx={{ color: '#667eea' }} />
                                        Informations de livraison
                                    </Typography>
                                    <Typography sx={{
                                        mb: 2.4,
                                        color: alpha('#1a237e', 0.68),
                                        fontSize: { xs: '0.9rem', md: '0.98rem' }
                                    }}>
                                        Vérifiez vos coordonnées pour une livraison sans erreur.
                                    </Typography>

                                    <Grid container spacing={{ xs: 2, md: 3 }}>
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
                                                sx={formFieldSx}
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
                                                sx={formFieldSx}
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
                                                autoComplete="email"
                                                InputProps={{
                                                    startAdornment: (
                                                        <InputAdornment position="start">
                                                            <EmailIcon sx={{ color: alpha('#667eea', 0.7) }} />
                                                        </InputAdornment>
                                                    )
                                                }}
                                                sx={formFieldSx}
                                            />
                                        </Grid>

                                        <Grid item xs={12} sm={6}>
                                            <TextField
                                                label="Téléphone"
                                                value={formData.phoneNumber}
                                                onChange={(e) => handleFormUpdate('phoneNumber', e.target.value)}
                                                required
                                                fullWidth
                                                inputProps={{ inputMode: 'tel', pattern: '[0-9]*' }}
                                                InputProps={{
                                                    startAdornment: (
                                                        <InputAdornment position="start">
                                                            <PhoneIcon sx={{ color: alpha('#667eea', 0.7) }} />
                                                        </InputAdornment>
                                                    )
                                                }}
                                                sx={formFieldSx}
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
                                                rows={isMobile ? 3 : 2}
                                                InputProps={{
                                                    startAdornment: (
                                                        <InputAdornment position="start">
                                                            <LocationIcon sx={{ color: alpha('#667eea', 0.7) }} />
                                                        </InputAdornment>
                                                    )
                                                }}
                                                sx={multilineFieldSx}
                                            />
                                        </Grid>

                                        <Grid item xs={12}>
                                            <Typography variant="subtitle1" sx={{
                                                fontWeight: 700,
                                                mb: 1.2,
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
                                                    sx={shippingSelectSx}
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
                                        fontWeight: 800,
                                        mb: 0.7,
                                        color: '#1a237e',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: 1
                                    }}>
                                        <PaymentIcon sx={{ color: '#667eea' }} />
                                        Paiement par mobile
                                    </Typography>
                                    <Typography sx={{
                                        mb: 2.4,
                                        color: alpha('#1a237e', 0.68),
                                        fontSize: { xs: '0.9rem', md: '0.98rem' }
                                    }}>
                                        Vous allez être redirigé vers une passerelle certifiée.
                                    </Typography>

                                    <Card sx={{
                                        border: '1px solid',
                                        borderColor: alpha('#2196f3', 0.26),
                                        background: `linear-gradient(180deg, ${alpha('#2196f3', 0.08)} 0%, ${alpha('#ffffff', 0.97)} 100%)`,
                                        borderRadius: 2.6,
                                        p: { xs: 2, md: 3 },
                                        mb: 3
                                    }}>
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1.7 }}>
                                            <SmartphoneIcon sx={{ fontSize: 34, color: '#2196f3' }} />
                                            <Box>
                                                <Typography variant="h6" sx={{ fontWeight: 800, color: '#1a237e', fontSize: { xs: '1rem', md: '1.2rem' } }}>
                                                    FedaPay - Paiement Mobile
                                                </Typography>
                                                <Typography variant="body2" color="text.secondary" sx={{ fontSize: { xs: '0.86rem', md: '0.95rem' } }}>
                                                    Payer avec Flooz, TMoney, Moov Money
                                                </Typography>
                                            </Box>
                                        </Box>
                                        <Typography variant="body2" sx={{ mb: 1.8, color: alpha('#1a237e', 0.78), fontSize: { xs: '0.89rem', md: '0.95rem' } }}>
                                            Vous serez redirigé vers l'interface sécurisée de FedaPay pour finaliser votre paiement.
                                        </Typography>
                                        <Alert severity="info" sx={{ borderRadius: 2.2, fontSize: { xs: '0.85rem', md: '0.95rem' } }}>
                                            Le paiement est 100% sécurisé et crypté. Aucune information bancaire n'est stockée sur nos serveurs.
                                        </Alert>
                                    </Card>

                                    {/* Informations récapitulatives */}
                                    <Box sx={{
                                        p: { xs: 1.6, md: 2 },
                                        borderRadius: 2.5,
                                        backgroundColor: alpha('#4caf50', 0.05),
                                        border: `1px solid ${alpha('#4caf50', 0.1)}`
                                    }}>
                                        <Grid container spacing={1.2}>
                                            <Grid item xs={12} sm={4}>
                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.9 }}>
                                                    <LockIcon sx={{ color: '#4caf50', fontSize: 20 }} />
                                                    <Typography variant="caption" fontWeight={700} sx={{ fontSize: '0.8rem' }}>
                                                        Cryptage SSL
                                                    </Typography>
                                                </Box>
                                            </Grid>
                                            <Grid item xs={12} sm={4}>
                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.9 }}>
                                                    <VerifiedUserIcon sx={{ color: '#2196f3', fontSize: 20 }} />
                                                    <Typography variant="caption" fontWeight={700} sx={{ fontSize: '0.8rem' }}>
                                                        FedaPay certifié
                                                    </Typography>
                                                </Box>
                                            </Grid>
                                            <Grid item xs={12} sm={4}>
                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.9 }}>
                                                    <SecurityIcon sx={{ color: '#ff9800', fontSize: 20 }} />
                                                    <Typography variant="caption" fontWeight={700} sx={{ fontSize: '0.8rem' }}>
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
                                <Box sx={{ textAlign: 'center', py: { xs: 2, md: 4 } }}>
                                    <CheckCircleIcon sx={{ fontSize: { xs: 62, md: 80 }, color: '#4caf50', mb: 2 }} />
                                    <Typography variant="h4" sx={{ fontWeight: 800, mb: 1.4, color: '#1a237e', fontSize: { xs: '1.5rem', md: '2rem' } }}>
                                        Confirmer votre commande
                                    </Typography>
                                    <Typography variant="body1" color="text.secondary" sx={{ mb: 2.3, maxWidth: 600, mx: 'auto', fontSize: { xs: '0.92rem', md: '1rem' } }}>
                                        Vérifiez vos informations avant de finaliser. Vous recevrez un email de confirmation.
                                    </Typography>
                                    <Alert severity="info" sx={{ mb: 2.5, maxWidth: 600, mx: 'auto', textAlign: 'left', borderRadius: 2.2 }}>
                                        Cliquez sur "Payer maintenant" pour être redirigé vers FedaPay.
                                    </Alert>
                                </Box>
                            )}

                        </Paper>
                    </Grid>

                    {/* Colonne droite : Récapitulatif horizontal */}
                    <Grid item xs={12} lg={4}>
                        <OrderSummaryTable
                            cartItems={cartItems}
                            shippingCost={shippingCost}
                            onEditCart={() => navigate('/cart')}
                            tvaRate={tvaRate}
                            isTvaActive={isTvaActive}
                        />
                        <Button
                            variant="contained"
                            fullWidth
                            onClick={activeStep < steps.length - 1 ? handleNext : handlePlaceOrder}
                            disabled={loading}
                            endIcon={
                                activeStep < steps.length - 1
                                    ? <ArrowForwardIcon />
                                    : (loading ? <CircularProgress size={18} color="inherit" /> : <PaymentIcon />)
                            }
                            sx={{
                                mt: { xs: -1, md: -2 },
                                minHeight: 48,
                                borderRadius: 2.3,
                                fontWeight: 800,
                                backgroundColor: activeStep < steps.length - 1 ? '#667eea' : '#4caf50',
                                boxShadow: activeStep < steps.length - 1
                                    ? '0 8px 25px rgba(102, 126, 234, 0.3)'
                                    : '0 8px 25px rgba(76, 175, 80, 0.3)',
                                '&:hover': {
                                    backgroundColor: activeStep < steps.length - 1 ? '#5a67d8' : '#43a047'
                                }
                            }}
                        >
                            {activeStep < steps.length - 1 ? 'Continuer' : (loading ? 'Redirection...' : 'Payer maintenant')}
                        </Button>
                    </Grid>
                </Grid>
            </Container>

            {/* Boîte de dialogue de succès */}
            <Dialog
                open={showSuccessDialog}
                maxWidth="sm"
                fullWidth
                fullScreen={isMobile}
                TransitionComponent={Fade}
            >
                <DialogTitle sx={{
                    textAlign: 'center',
                    pt: { xs: 3, md: 4 },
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
                    <Typography variant="h4" fontWeight={900} sx={{ color: '#1a237e', fontSize: { xs: '1.6rem', md: '2.125rem' } }}>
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
                            px: { xs: 2, md: 4 },
                            py: 1.5,
                            minHeight: 44,
                            width: { xs: '100%', sm: 'auto' },
                            minWidth: { xs: 0, sm: 200 }
                        }}
                    >
                        Voir ma commande
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Espace en bas */}
            <Box sx={{ height: { xs: 40, md: 100 } }} />
        </Box>
    );
};

export default CheckoutPage;
