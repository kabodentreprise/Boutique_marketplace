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
    Radio,
    RadioGroup,
    FormControlLabel,
    FormControl,
    Alert,
    CircularProgress,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogContentText,
    Stack,
    Paper,
    InputAdornment,
    Fade,
    Chip,
    Avatar,
    DialogActions,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow
} from '@mui/material';
import {
    ShoppingCart,
    Payment,
    Person,
    Email,
    Phone,
    LocationOn,
    CheckCircle,
    Error as ErrorIcon,
    ArrowBack,
    ReceiptLong,
    Info as InfoIcon
} from '@mui/icons-material';

const ORDER_API_URL = import.meta.env.VITE_API_ORDER_URL;
const LIVRAISON_API_URL = import.meta.env.VITE_API_LIVRAISON_URL;
const API_GATEWAY_URL = import.meta.env.VITE_API_GATEWAY_URL;
const FEDA_PUBLIC_KEY = import.meta.env.VITE_FEDAPAY_PUBLIC_KEY || import.meta.env.VITE_FEDA_PUBLIC_KEY;

const CheckoutPage = () => {
    const navigate = useNavigate();
    const { cartItems, clearCart } = useContext(CartContext);
    const { token, user } = useContext(UserContext);

    // États locaux pour les notifications
    const [localError, setLocalError] = useState(null);
    const [localSuccess, setLocalSuccess] = useState(null);
    const [loading, setLoading] = useState(false);
    const [formValid, setFormValid] = useState(false);

    // Informations utilisateur
    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        email: '',
        addressDetail: '',
        phoneNumber: '',
        city: '',
        additionalInfo: ''
    });

    const [shippingOptions, setShippingOptions] = useState([]);
    const [selectedShipping, setSelectedShipping] = useState(null);
    const [showSuccessDialog, setShowSuccessDialog] = useState(false);
    const [orderId, setOrderId] = useState(null);
    const [orderData, setOrderData] = useState(null);
    const [paymentMethod, setPaymentMethod] = useState('fedapay'); // Default method

    // Validation des champs
    const validateForm = () => {
        const { firstName, lastName, email, addressDetail, phoneNumber } = formData;
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        const phoneRegex = /^(?:(?:\+|00)229)?[0-9]{8}$/;

        return (
            firstName.trim().length >= 2 &&
            lastName.trim().length >= 2 &&
            emailRegex.test(email) &&
            addressDetail.trim().length >= 10 &&
            phoneRegex.test(phoneNumber.replace(/\s/g, '')) &&
            selectedShipping
        );
    };

    // Charger les informations utilisateur
    useEffect(() => {
        const loadUserData = async () => {
            try {
                if (user) {
                    setFormData({
                        firstName: user.prenoms || '',
                        lastName: user.nom || '',
                        email: user.email || '',
                        addressDetail: user.delivery_address || '',
                        phoneNumber: user.telephone || '',
                        city: user.city || '',
                        additionalInfo: ''
                    });
                } else if (token) {
                    const response = await fetch(`${API_GATEWAY_URL}/api/users/me/info`, {
                        headers: { 'Authorization': `Bearer ${token}` }
                    });
                    if (response.ok) {
                        const data = await response.json();
                        setFormData(prev => ({
                            ...prev,
                            firstName: data.first_name || '',
                            lastName: data.last_name || '',
                            email: data.email || '',
                            phoneNumber: data.phone_number || ''
                        }));
                    }
                }
            } catch (error) {
                console.error('Erreur chargement utilisateur:', error);
            }
        };
        loadUserData();
    }, [token, user]);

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

    // Charger le script FedaPay
    useEffect(() => {
        if (!window.FedaPay) {
            const script = document.createElement("script");
            script.src = "https://cdn.fedapay.com/checkout.js";
            script.async = true;
            document.body.appendChild(script);
        }
    }, []);

    // Validation dynamique du formulaire
    useEffect(() => {
        setFormValid(validateForm());
    }, [formData, selectedShipping]);

    const showNotification = (message, type = 'info') => {
        if (type === 'error') {
            setLocalError(message);
            setLocalSuccess(null);
            setTimeout(() => setLocalError(null), 5000);
        } else {
            setLocalSuccess(message);
            setLocalError(null);
            setTimeout(() => setLocalSuccess(null), 5000);
        }
    };

    const handleInputChange = (field) => (event) => {
        setFormData(prev => ({
            ...prev,
            [field]: event.target.value
        }));
    };

    const handleShippingChange = (event) => {
        const selectedOption = shippingOptions.find(opt => opt.ville === event.target.value);
        setSelectedShipping(selectedOption);
    };

    // Calcul des totaux
    const itemsTotal = cartItems.reduce(
        (sum, item) => sum + Number(item.price) * Number(item.quantity),
        0
    );

    const shippingCost = selectedShipping ? Number(selectedShipping.prix) : 0;
    const totalAmount = itemsTotal + shippingCost;
    const taxAmount = totalAmount * 0.18; // 18% de TVA (simulé ou inclus, à voir selon la logique métier)
    // NOTE: Si le grand total est juste totalAmount, alors grandTotal = totalAmount.
    // Si la taxe est en plus : grandTotal = totalAmount + taxAmount.
    // D'après le code précédent, grandTotal incluait la taxe.
    const grandTotal = totalAmount; // Modifié pour simplifier ou correspondre au backend si le back ne gère pas la taxe explicite. Restauration logique précédente si besoin.

    const handlePlaceOrder = async () => {
        if (!formValid) {
            showNotification('Veuillez remplir tous les champs obligatoires (Livraison)', 'error');
            // Scroll to top or form
            window.scrollTo({ top: 0, behavior: 'smooth' });
            return;
        }

        if (paymentMethod === 'fedapay') {
            if (!FEDA_PUBLIC_KEY) {
                showNotification("Configuration FedaPay manquante (Clé publique).", "error");
                return;
            }
            if (!window.FedaPay) {
                showNotification("Le système de paiement charge encore, veuillez patienter...", "error");
                return;
            }
        }

        setLoading(true);
        try {
            // 1. Création de la commande (Backend)
            const orderPayload = {
                delivery_address: formData.addressDetail,
                shipping_city: selectedShipping.ville,
                shipping_cost: Number(selectedShipping.prix),
                phone_number: formData.phoneNumber,
                items: cartItems.map(item => ({
                    product_id: String(item.id || item.product_id),
                    quantity: Number(item.quantity)
                })),
                status: "en_attente"
            };

            const response = await fetch(`${ORDER_API_URL}/api/orders/`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(orderPayload)
            });

            if (!response.ok) throw new Error("Erreur lors de la création de la commande");

            const order = await response.json();
            const createdOrderId = order.id;
            setOrderData(order);

            // 2. Traitement du paiement
            if (paymentMethod === 'fedapay') {
                const config = {
                    public_key: FEDA_PUBLIC_KEY,
                    transaction: {
                        amount: Math.round(grandTotal),
                        description: `Commande #${createdOrderId.slice(0, 8)}`,
                        currency: { iso: "XOF" },
                        callback_url: `${import.meta.env.VITE_API_PAYEMENT_URL}/api/payements/callback`,
                        metadata: {
                            commande_id: createdOrderId,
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
                    trigger: "manual",
                    onComplete: async ({ reason, transaction }) => {
                        console.log("FedaPay Complete:", reason, transaction);
                        if (transaction?.status === 'approved') {
                            try {
                                await fetch(`${import.meta.env.VITE_API_PAYEMENT_URL}/api/payements/callback`, {
                                    method: "POST",
                                    headers: { "Content-Type": "application/json" },
                                    body: JSON.stringify({
                                        transaction_id: String(transaction.id),
                                        amount: transaction.amount,
                                        status: transaction.status,
                                        commande_id: createdOrderId,
                                        customer_phone: formData.phoneNumber
                                    })
                                });

                                setOrderId(createdOrderId);
                                setShowSuccessDialog(true);
                                setLoading(false);
                            } catch (err) {
                                console.error("Callback Error:", err);
                                showNotification("Paiement validé mais erreur lors de la confirmation serveur.", "warning");
                                setOrderId(createdOrderId);
                                setShowSuccessDialog(true);
                                setLoading(false);
                            }
                        } else {
                            showNotification("Paiement non validé ou annulé.", "info");
                            setLoading(false);
                        }
                    },
                    onClose: function () {
                        setLoading(false);
                    }
                };

                if (window.FedaPay) {
                    const instance = window.FedaPay.init(config);
                    if (Array.isArray(instance)) instance.forEach(el => el.open());
                    else instance.open();
                }

            } else {
                // Paiement à la livraison
                setOrderId(createdOrderId);
                setShowSuccessDialog(true);
            }

        } catch (error) {
            console.error(error);
            showNotification(error.message, 'error');
            setLoading(false);
        }
    };

    const handleCloseSuccessDialog = () => {
        setShowSuccessDialog(false);
        clearCart();
        navigate('/commande-confirmee', { state: { orderId: orderId, order: orderData } });
    };

    if (cartItems.length === 0) {
        return (
            <Box sx={{ maxWidth: 800, mx: 'auto', mt: 4, p: 3 }}>
                <Paper elevation={3} sx={{ p: 6, textAlign: 'center', borderRadius: 2 }}>
                    <ShoppingCart sx={{ fontSize: 80, color: 'text.disabled', mb: 3 }} />
                    <Typography variant="h5" sx={{ mb: 2, color: 'text.secondary' }}>
                        Votre panier est vide
                    </Typography>
                    <Button
                        variant="contained"
                        size="large"
                        onClick={() => navigate('/boutique')}
                        startIcon={<ArrowBack />}
                    >
                        Retour à la boutique
                    </Button>
                </Paper>
            </Box>
        );
    }

    return (
        <Box sx={{ maxWidth: 1200, mx: 'auto', py: 4, px: 2 }}>
            <Typography variant="h4" sx={{ mb: 4, fontWeight: 'bold', color: 'primary.dark' }}>
                Finaliser votre commande
            </Typography>

            {/* Notifications */}
            <Fade in={!!localError || !!localSuccess}>
                <Box sx={{ mb: 3 }}>
                    {localError && <Alert severity="error" onClose={() => setLocalError(null)}>{localError}</Alert>}
                    {localSuccess && <Alert severity="success" onClose={() => setLocalSuccess(null)}>{localSuccess}</Alert>}
                </Box>
            </Fade>

            <Grid container spacing={4}>
                {/* Colonne Gauche : Formulaire + Paiement */}
                <Grid item xs={12} md={12}>
                    <Stack spacing={4}>
                        {/* 1. Informations de Livraison */}
                        <Paper elevation={1} sx={{ p: 3, borderRadius: 2 }}>
                            <Typography variant="h6" sx={{ mb: 3, display: 'flex', alignItems: 'center', gap: 1 }}>
                                <LocationOn color="primary" /> Informations de livraison
                            </Typography>
                            <Grid container spacing={3}>
                                <Grid item xs={12} sm={6}>
                                    <TextField
                                        label="Prénom"
                                        value={formData.firstName}
                                        onChange={handleInputChange('firstName')}
                                        required
                                        fullWidth
                                        InputProps={{ startAdornment: <InputAdornment position="start"><Person fontSize="small" /></InputAdornment> }}
                                        error={formData.firstName.length < 2 && formData.firstName.length > 0}
                                    />
                                </Grid>
                                <Grid item xs={12} sm={6}>
                                    <TextField
                                        label="Nom"
                                        value={formData.lastName}
                                        onChange={handleInputChange('lastName')}
                                        required
                                        fullWidth
                                        InputProps={{ startAdornment: <InputAdornment position="start"><Person fontSize="small" /></InputAdornment> }}
                                        error={formData.lastName.length < 2 && formData.lastName.length > 0}
                                    />
                                </Grid>
                                <Grid item xs={12}>
                                    <TextField
                                        label="Email"
                                        type="email"
                                        value={formData.email}
                                        onChange={handleInputChange('email')}
                                        required
                                        fullWidth
                                        InputProps={{ startAdornment: <InputAdornment position="start"><Email fontSize="small" /></InputAdornment> }}
                                        error={!/\S+@\S+\.\S+/.test(formData.email) && formData.email.length > 0}
                                        helperText="Pour recevoir la confirmation de commande"
                                    />
                                </Grid>
                                <Grid item xs={12}>
                                    <TextField
                                        label="Téléphone"
                                        value={formData.phoneNumber}
                                        onChange={handleInputChange('phoneNumber')}
                                        required
                                        fullWidth
                                        InputProps={{ startAdornment: <InputAdornment position="start"><Phone fontSize="small" /></InputAdornment> }}
                                        placeholder="Ex: 97000000"
                                        error={!/^(?:\+229|00229)?\d{8}$/.test(formData.phoneNumber.replace(/\s/g, '')) && formData.phoneNumber.length > 0}
                                        helperText="Pour le livreur et le paiement mobile"
                                    />
                                </Grid>
                                <Grid item xs={12}>
                                    <TextField
                                        label="Adresse de livraison"
                                        value={formData.addressDetail}
                                        onChange={handleInputChange('addressDetail')}
                                        required
                                        fullWidth
                                        multiline
                                        rows={2}
                                        InputProps={{ startAdornment: <InputAdornment position="start"><LocationOn fontSize="small" /></InputAdornment> }}
                                        helperText="Quartier, rue, maison, indications..."
                                    />
                                </Grid>
                                <Grid item xs={12}>
                                    <FormControl fullWidth>
                                        <Typography variant="subtitle2" sx={{ mb: 1, color: 'text.secondary' }}>Ville</Typography>
                                        <RadioGroup value={selectedShipping?.ville || ''} onChange={handleShippingChange}>
                                            <Grid container spacing={2}>
                                                {shippingOptions.map((option) => (
                                                    <Grid item xs={12} sm={6} key={option.ville}>
                                                        <Paper
                                                            variant="outlined"
                                                            sx={{
                                                                p: 2,
                                                                cursor: 'pointer',
                                                                borderColor: selectedShipping?.ville === option.ville ? 'primary.main' : 'divider',
                                                                bgcolor: selectedShipping?.ville === option.ville ? 'primary.50' : 'background.paper'
                                                            }}
                                                            onClick={() => setSelectedShipping(option)}
                                                        >
                                                            <Stack direction="row" justifyContent="space-between" alignItems="center">
                                                                <Typography fontWeight="medium">{option.ville}</Typography>
                                                                <Typography color="primary" fontWeight="bold">{Number(option.prix)} F</Typography>
                                                            </Stack>
                                                        </Paper>
                                                    </Grid>
                                                ))}
                                            </Grid>
                                        </RadioGroup>
                                    </FormControl>
                                </Grid>
                            </Grid>
                        </Paper>
                    </Stack>
                </Grid>

                {/* Colonne Droite : Résumé Panier + Action */}
                <Grid item xs={12} md={12}>
                    <Paper elevation={3} sx={{ p: 3, borderRadius: 2 }}>
                        <Typography variant="h6" sx={{ mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
                            <ShoppingCart color="primary" /> Votre Commande
                        </Typography>

                        <TableContainer component={Paper} elevation={0} sx={{ maxHeight: 400, mb: 3, border: '1px solid #eee' }}>
                            <Table stickyHeader size="small" aria-label="panier table">
                                <TableHead>
                                    <TableRow>
                                        <TableCell>Produit</TableCell>
                                        <TableCell align="center">Qté</TableCell>
                                        <TableCell align="right">Total</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {cartItems.map((item) => (
                                        <TableRow key={item.id || item.product_id} hover>
                                            <TableCell component="th" scope="row">
                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                                                    <Avatar src={item.image_url} variant="rounded" sx={{ width: 40, height: 40 }} />
                                                    <Box>
                                                        <Typography variant="body2" fontWeight="bold" sx={{ lineHeight: 1.2 }}>
                                                            {item.name}
                                                        </Typography>
                                                        <Typography variant="caption" color="text.secondary">
                                                            {Number(item.price).toFixed(0)} F
                                                        </Typography>
                                                    </Box>
                                                </Box>
                                            </TableCell>
                                            <TableCell align="center">{item.quantity}</TableCell>
                                            <TableCell align="right" sx={{ fontWeight: 'bold' }}>
                                                {(item.quantity * item.price).toFixed(0)} F
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </TableContainer>

                        <Divider sx={{ mb: 2 }} />

                        <Stack spacing={1} sx={{ mb: 3 }}>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                <Typography color="text.secondary">Sous-total</Typography>
                                <Typography>{itemsTotal.toFixed(0)} F</Typography>
                            </Box>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                <Typography color="text.secondary">Livraison</Typography>
                                <Typography>{shippingCost.toFixed(0)} F</Typography>
                            </Box>
                            <Divider />
                            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                <Typography variant="h6" fontWeight="bold">Total à payer</Typography>
                                <Typography variant="h5" fontWeight="bold" color="primary">{grandTotal.toFixed(0)} FCFA</Typography>
                            </Box>
                        </Stack>

                        <Button
                            variant="contained"
                            fullWidth
                            size="large"
                            onClick={handlePlaceOrder}
                            disabled={loading || !formValid}
                            sx={{ py: 2, fontSize: '1.1rem', fontWeight: 'bold', mb: 2 }}
                        >
                            {loading ? <CircularProgress size={24} color="inherit" /> : `Confirmer la commande`}
                        </Button>

                        <Alert severity="info" icon={<InfoIcon fontSize="small" />} sx={{ fontSize: '0.8rem' }}>
                            En confirmant, vous acceptez nos conditions générales de vente.
                        </Alert>
                    </Paper>

                </Grid>
            </Grid>

            {/* Dialog Succès */}
            <Dialog open={showSuccessDialog} maxWidth="xs" fullWidth>
                <DialogTitle sx={{ textAlign: 'center', pt: 4 }}>
                    <CheckCircle color="success" sx={{ fontSize: 60, mb: 1 }} />
                    <Typography variant="h5" fontWeight="bold">Commande Validée !</Typography>
                </DialogTitle>
                <DialogContent>
                    <DialogContentText textAlign="center">
                        Merci pour votre achat. Votre commande a été enregistrée avec succès.
                        Vous allez être redirigé vers la confirmation.
                    </DialogContentText>
                </DialogContent>
                <DialogActions sx={{ justifyContent: 'center', pb: 3 }}>
                    <Button onClick={handleCloseSuccessDialog} variant="contained" autoFocus>
                        Voir ma commande
                    </Button>
                </DialogActions>
            </Dialog>
        </Box >
    );
};

export default CheckoutPage;