import React, { useEffect, useState, useContext } from "react";
import axios from "axios";
import { UserContext } from "../Context/UserContext";
import {
    Box, Typography, Paper, Alert, CircularProgress, Button, Divider,
    Table, TableBody, TableCell, TableContainer, TableHead, TableRow
} from "@mui/material";
import VolunteerActivismIcon from '@mui/icons-material/VolunteerActivism';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import { generateDonationInvoice } from "../utils/invoiceGenerator";

const API_DONATION_URL = import.meta.env.VITE_API_DONATION_URL;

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
                console.error("Error fetching donations history:", err);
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
        <Box sx={{ maxWidth: 900, mx: "auto", mt: 4, mb: 10, px: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 4 }}>
                <VolunteerActivismIcon sx={{ color: "#ff6600", fontSize: 40, mr: 2 }} />
                <Typography variant="h4" sx={{ fontWeight: "bold", color: '#264A67' }}>
                    Mon Historique de Dons
                </Typography>
            </Box>

            {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

            {donations.length === 0 ? (
                <Paper sx={{ p: 4, textAlign: 'center' }}>
                    <Typography variant="h6" color="text.secondary">Vous n'avez pas encore effectué de don.</Typography>
                    <Button
                        variant="contained"
                        sx={{ mt: 2, bgcolor: '#264A67' }}
                        onClick={() => window.location.href = '/don'}
                    >
                        Faire un don maintenant
                    </Button>
                </Paper>
            ) : (
                <TableContainer component={Paper} sx={{ boxShadow: '0 4px 12px rgba(0,0,0,0.1)', borderRadius: 2 }}>
                    <Table>
                        <TableHead>
                            <TableRow sx={{ bgcolor: '#f8f9fa' }}>
                                <TableCell sx={{ fontWeight: 'bold' }}>Date</TableCell>
                                <TableCell sx={{ fontWeight: 'bold' }}>Montant</TableCell>
                                <TableCell sx={{ fontWeight: 'bold' }}>Message</TableCell>
                                <TableCell align="center" sx={{ fontWeight: 'bold' }}>Action</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {donations.map((donation) => (
                                <TableRow key={donation.id} hover>
                                    <TableCell>
                                        {new Date(donation.date_creation).toLocaleDateString()}
                                    </TableCell>
                                    <TableCell sx={{ fontWeight: 'bold', color: '#264A67' }}>
                                        {parseFloat(donation.montant).toLocaleString()} FCFA
                                    </TableCell>
                                    <TableCell>
                                        {donation.message || <Typography variant="caption" color="text.secondary">Pas de message</Typography>}
                                    </TableCell>
                                    <TableCell align="center">
                                        <Button
                                            variant="outlined"
                                            size="small"
                                            startIcon={<PictureAsPdfIcon />}
                                            onClick={() => generateDonationInvoice(donation, { token, ...user })}
                                            sx={{ color: '#264A67', borderColor: '#264A67' }}
                                        >
                                            Reçu
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </TableContainer>
            )}
        </Box>
    );
};

export default MyDonationsHistoryPage;
