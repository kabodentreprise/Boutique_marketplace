import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { UserContext } from '../Context/UserContext';
import {
    Box,
    Typography,
    TextField,
    Button,
    Paper,
    CircularProgress,
    Alert
} from '@mui/material';
import VolunteerActivismIcon from '@mui/icons-material/VolunteerActivism';

const FEDAPAY_PUBLIC_KEY = import.meta.env.VITE_FEDAPAY_PUBLIC_KEY;
const API_DONATION_URL = import.meta.env.VITE_API_DONATION_URL;
import { generateDonationInvoice } from '../utils/invoiceGenerator';

const DonPage = () => {
    const navigate = useNavigate();
    const { token, user } = useContext(UserContext);
    const [amount, setAmount] = useState('');
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState('');
    const [error, setError] = useState('');
    const [lastDonation, setLastDonation] = useState(null);

    // Pré-remplir les informations si l'utilisateur est connecté
    useEffect(() => {
        if (user) {
            if (!name) setName(`${user.prenoms || ''} ${user.nom || ''}`.trim());
            if (!email) setEmail(user.email || '');
        }
    }, [user]);

    // Charger le script Fedapay au montage
    useEffect(() => {
        if (!window.FedaPay) {
            const script = document.createElement("script");
            script.src = "https://cdn.fedapay.com/checkout.js";
            script.async = true;
            document.body.appendChild(script);
        }
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setSuccess('');

        // Le token est déjà récupéré via useContext

        // Préparer la config Fedapay
        const config = {
            public_key: FEDAPAY_PUBLIC_KEY,
            transaction: {
                amount: parseFloat(amount),
                description: `Don K-Store - ${name || 'Anonyme'}${message ? ' : ' + message : ''}`,
                currency: { iso: "XOF" }
            },
            customer: {
                firstname: user?.prenoms || name.split(' ')[0] || 'Donateur',
                lastname: user?.nom || name.split(' ').slice(1).join(' ') || 'Anonyme',
                email: user?.email || email,
                phone_number: {
                    number: (user?.telephone || user?.phone_number || '').replace(/\D/g, ''),
                    country: "bj"
                }
            },
            metadata: {
                donateur: name,
                don_message: message
            },
            trigger: "manual",
            onComplete: async function (response) {
                setLoading(false);
                if (response?.transaction?.status === "approved") {
                    // Enregistrement du don côté backend
                    try {
                        const res = await fetch(API_DONATION_URL + '/api/user/don', {
                            method: 'POST',
                            headers: {
                                'Content-Type': 'application/json',
                                ...(token && { 'Authorization': `Bearer ${token}` })
                            },
                            body: JSON.stringify({
                                montant: parseFloat(amount),
                                nom: name,
                                email: email,
                                message: message
                            })
                        });
                        const donationData = await res.json();
                        if (!res.ok) {
                            throw new Error(donationData?.detail || "Erreur lors de l'enregistrement du don.");
                        }
                        setLastDonation(donationData);
                        setSuccess('Merci pour votre don !');
                        setAmount('');
                        setName('');
                        setEmail('');
                        setMessage('');

                        // Redirection après un court délai pour que l'utilisateur voit le message
                        setTimeout(() => {
                            navigate('/my-donations');
                        }, 2000);
                    } catch (err) {
                        setError(err.message);
                    }
                } else {
                    setError("Paiement non validé.");
                }
            },
            onClose: function () {
                setLoading(false);
            }
        };

        // Ouvrir le widget Fedapay
        if (window.FedaPay) {
            const instance = window.FedaPay.init(config);
            if (Array.isArray(instance)) instance.forEach(el => el.open());
            else instance.open();
        } else {
            setError("FedaPay non chargé !");
            setLoading(false);
        }
    };

    return (
        <Box sx={{ maxWidth: 500, mx: 'auto', py: { xs: 2.5, md: 6 }, px: { xs: 1.5, md: 0 } }}>
            <Paper sx={{ p: { xs: 2.5, md: 4 }, boxShadow: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <VolunteerActivismIcon sx={{ color: '#ff6600', fontSize: 40, mr: 2 }} />
                    <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#264A67' }}>
                        Faire un don
                    </Typography>
                </Box>
                <Typography sx={{ mb: 3 }}>
                    Soutenez K-Store et aidez-nous à continuer notre mission !<br />
                    Remplissez le formulaire ci-dessous pour faire un don.
                </Typography>
                <form onSubmit={handleSubmit}>
                    <TextField
                        label="Montant du don (FCFA)"
                        type="number"
                        required
                        fullWidth
                        value={amount}
                        onChange={e => setAmount(e.target.value)}
                        sx={{ mb: 2 }}
                        inputProps={{ min: 100, inputMode: 'numeric' }}
                    />
                    <TextField
                        label="Votre nom *"
                        required
                        fullWidth
                        value={name}
                        onChange={e => setName(e.target.value)}
                        sx={{ mb: 2 }}
                        inputProps={{ minLength: 2, maxLength: 100 }}
                    />
                    <TextField
                        label="Votre email (optionnel)"
                        fullWidth
                        type="email"
                        value={email}
                        onChange={e => setEmail(e.target.value)}
                        sx={{ mb: 2 }}
                    />
                    <TextField
                        label="Message *"
                        fullWidth
                        required
                        multiline
                        rows={3}
                        value={message}
                        onChange={e => setMessage(e.target.value)}
                        sx={{ mb: 2 }}
                        inputProps={{ maxLength: 1000 }}
                    />
                    <Button
                        type="submit"
                        variant="contained"
                        color="primary"
                        sx={{ background: '#264A67', fontWeight: 'bold', width: '100%', py: 1.5, minHeight: 44 }}
                        disabled={loading}
                    >
                        {loading ? <CircularProgress size={24} color="inherit" /> : 'Faire le don'}
                    </Button>
                </form>
                {success && (
                    <Box sx={{ mt: 2 }}>
                        <Alert severity="success">{success}</Alert>
                        {lastDonation && (
                            <Button
                                variant="outlined"
                                color="primary"
                                sx={{ mt: 1, minHeight: 40, width: { xs: '100%', sm: 'auto' } }}
                                onClick={() => generateDonationInvoice(lastDonation, { token, ...user })}
                            >
                                Télécharger le reçu
                            </Button>
                        )}
                    </Box>
                )}
                {error && <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert>}
            </Paper>
        </Box>
    );
};

export default DonPage;
