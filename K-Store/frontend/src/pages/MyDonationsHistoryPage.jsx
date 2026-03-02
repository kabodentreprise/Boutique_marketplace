import React, { useEffect, useState, useContext } from "react";
import axios from "axios";
import { UserContext } from "../Context/UserContext";
import {
    Box, Typography, Paper, Alert, CircularProgress, Button,
    Table, TableBody, TableCell, TableContainer, TableHead, TableRow
} from "@mui/material";
import VolunteerActivismIcon from '@mui/icons-material/VolunteerActivism';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import { generateDonationInvoice } from "../utils/invoiceGenerator";

const API_DONATION_URL = import.meta.env.VITE_API_DONATION_URL;

const formatDonationDate = (dateValue) => {
    if (!dateValue) return "--/--/----";
    return new Date(dateValue).toLocaleDateString("fr-FR");
};

const formatDonationAmount = (amount) => {
    const value = Number.parseFloat(amount || 0);
    return `${value.toLocaleString("fr-FR")} FCFA`;
};

const MyDonationsHistoryPage = () => {
    const { user, loading, token } = useContext(UserContext);
    const [donations, setDonations] = useState([]);
    const [error, setError] = useState("");
    const [fetching, setFetching] = useState(true);

    useEffect(() => {
        const fetchDonations = async () => {
            try {
                const res = await axios.get(`${API_DONATION_URL}/api/user/don/me`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setDonations(res.data);
            } catch (err) {

                setError("Impossible de charger l'historique de vos dons.");
            } finally {
                setFetching(false);
            }
        };

        if (token) {
            fetchDonations();
        } else if (!loading && !token) {
            setFetching(false);
        }
    }, [token, loading]);

    if (loading || fetching) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', flexDirection: 'column' }}>
                <CircularProgress size={60} sx={{ color: '#264A67' }} />
                <Typography variant="h6" sx={{ mt: 3, color: '#264A67' }}>
                    Chargement de votre historique de dons...
                </Typography>
            </Box>
        );
    }

    if (!user) {
        return <Alert severity="error">Veuillez vous connecter pour voir vos dons.</Alert>;
    }

    return (
        <Box sx={{ maxWidth: 940, mx: "auto", mt: { xs: 2, md: 4 }, mb: { xs: 4, md: 10 }, px: { xs: 1.25, sm: 2 } }}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: { xs: 2, md: 3 }, gap: 1.5 }}>
                <VolunteerActivismIcon sx={{ color: "#ff6600", fontSize: { xs: 36, md: 40 } }} />
                <Typography variant="h4" sx={{ fontWeight: 800, color: '#264A67', fontSize: { xs: '1.9rem', sm: '2.1rem', md: '2.3rem' }, lineHeight: 1.2 }}>
                    Mon Historique de Dons
                </Typography>
            </Box>

            {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

            {donations.length === 0 ? (
                <Paper sx={{ p: 4, textAlign: 'center' }}>
                    <Typography variant="h6" color="text.secondary">Vous n'avez pas encore effectué de don.</Typography>
                    <Button
                        variant="contained"
                        sx={{ mt: 2, bgcolor: '#264A67', minHeight: 44, width: { xs: '100%', sm: 'auto' } }}
                        onClick={() => window.location.href = '/don'}
                    >
                        Faire un don maintenant
                    </Button>
                </Paper>
            ) : (
                <>
                    <Box sx={{ display: { xs: "grid", sm: "none" }, gap: 1.25 }}>
                        {donations.map((donation) => (
                            <Paper
                                key={donation.id}
                                elevation={0}
                                sx={{
                                    p: 1.5,
                                    borderRadius: 2,
                                    border: '1px solid #d9e2ef',
                                    backgroundColor: '#fff',
                                    boxShadow: '0 3px 10px rgba(24, 61, 92, 0.08)'
                                }}
                            >
                                <Box sx={{ display: "grid", gap: 1 }}>
                                    <Box sx={{ display: "flex", justifyContent: "space-between", gap: 1 }}>
                                        <Typography variant="caption" sx={{ color: "#6b778c", fontWeight: 700 }}>Date</Typography>
                                        <Typography sx={{ color: "#243b53", fontWeight: 700, fontSize: '0.95rem' }}>
                                            {formatDonationDate(donation.date_creation)}
                                        </Typography>
                                    </Box>
                                    <Box sx={{ display: "flex", justifyContent: "space-between", gap: 1 }}>
                                        <Typography variant="caption" sx={{ color: "#6b778c", fontWeight: 700 }}>Montant</Typography>
                                        <Typography sx={{ color: "#0f4c81", fontWeight: 800, fontSize: '1.05rem' }}>
                                            {formatDonationAmount(donation.montant)}
                                        </Typography>
                                    </Box>
                                    <Box>
                                        <Typography variant="caption" sx={{ color: "#6b778c", fontWeight: 700, display: 'block', mb: 0.35 }}>
                                            Message
                                        </Typography>
                                        <Typography sx={{ color: "#3e4c59", fontSize: '0.92rem' }}>
                                            {donation.message || "Pas de message"}
                                        </Typography>
                                    </Box>
                                    <Button
                                        variant="contained"
                                        startIcon={<PictureAsPdfIcon />}
                                        onClick={() => generateDonationInvoice(donation, { token, ...user })}
                                        sx={{
                                            mt: 0.5,
                                            minHeight: 44,
                                            borderRadius: 1.5,
                                            backgroundColor: '#264A67',
                                            fontWeight: 700,
                                            textTransform: "none"
                                        }}
                                    >
                                        Télécharger le reçu
                                    </Button>
                                </Box>
                            </Paper>
                        ))}
                    </Box>

                    <TableContainer
                        component={Paper}
                        sx={{
                            display: { xs: "none", sm: "block" },
                            boxShadow: '0 6px 18px rgba(21, 50, 80, 0.1)',
                            borderRadius: 2.5,
                            border: '1px solid #dce5f2',
                            overflowX: 'auto'
                        }}
                    >
                        <Table sx={{ minWidth: 620 }}>
                            <TableHead>
                                <TableRow sx={{ bgcolor: '#f4f7fb' }}>
                                    <TableCell sx={{ fontWeight: 800, color: "#243b53", py: 1.7 }}>Date</TableCell>
                                    <TableCell sx={{ fontWeight: 800, color: "#243b53", py: 1.7 }}>Montant</TableCell>
                                    <TableCell sx={{ fontWeight: 800, color: "#243b53", py: 1.7 }}>Message</TableCell>
                                    <TableCell align="center" sx={{ fontWeight: 800, color: "#243b53", py: 1.7, minWidth: 180 }}>
                                        Facture
                                    </TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {donations.map((donation) => (
                                    <TableRow key={donation.id} hover>
                                        <TableCell sx={{ color: "#2f3e4d", fontWeight: 600 }}>
                                            {formatDonationDate(donation.date_creation)}
                                        </TableCell>
                                        <TableCell sx={{ fontWeight: 800, color: '#0f4c81' }}>
                                            {formatDonationAmount(donation.montant)}
                                        </TableCell>
                                        <TableCell sx={{ color: "#52606d", maxWidth: 280 }}>
                                            {donation.message || <Typography variant="caption" color="text.secondary">Pas de message</Typography>}
                                        </TableCell>
                                        <TableCell align="center">
                                            <Button
                                                variant="outlined"
                                                startIcon={<PictureAsPdfIcon />}
                                                onClick={() => generateDonationInvoice(donation, { token, ...user })}
                                                sx={{
                                                    color: '#264A67',
                                                    borderColor: '#264A67',
                                                    minHeight: 42,
                                                    textTransform: "none",
                                                    fontWeight: 700,
                                                    px: 2
                                                }}
                                            >
                                                Reçu PDF
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </>
            )}
        </Box>
    );
};

export default MyDonationsHistoryPage;
