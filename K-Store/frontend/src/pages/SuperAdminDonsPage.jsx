import React, { useEffect, useState, useContext } from "react";
import { UserContext } from "../Context/UserContext"; // Assurez-vous que le chemin est correct
import {
    Box,
    Typography,
    Paper,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    CircularProgress,
    Alert
} from "@mui/material";
import VolunteerActivismIcon from '@mui/icons-material/VolunteerActivism';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import { IconButton, Tooltip } from '@mui/material';
import { generateDonationInvoice } from '../utils/invoiceGenerator';

const API_URL = import.meta.env.VITE_API_DONATION_URL;

const SuperAdminDonsPage = () => {
    const { token, isAdmin, isSuperAdmin } = useContext(UserContext);
    const [dons, setDons] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchDons = async () => {
            if (!token) return; // Attendre que le token soit disponible
            try {
                const res = await fetch(`${API_URL}/api/super-admin/don`, {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    }
                });
                if (!res.ok) throw new Error("Erreur lors du chargement des dons");
                const data = await res.json();
                setDons(data);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };
        fetchDons();
    }, [token]);

    return (
        <Box sx={{ p: 4 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                <VolunteerActivismIcon sx={{ color: "#ff6600", fontSize: 40, mr: 2 }} />
                <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#264A67' }}>
                    Dons des Utilisateurs
                </Typography>
            </Box>
            {loading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', mt: 6 }}>
                    <CircularProgress color="primary" />
                </Box>
            ) : error ? (
                <Alert severity="error">{error}</Alert>
            ) : (
                <TableContainer component={Paper} sx={{ boxShadow: 3 }}>
                    <Table>
                        <TableHead>
                            <TableRow sx={{ bgcolor: "#264A67" }}>
                                <TableCell sx={{ color: "#fff", fontWeight: "bold" }}>Nom</TableCell>
                                <TableCell sx={{ color: "#fff", fontWeight: "bold" }}>Email</TableCell>
                                <TableCell sx={{ color: "#fff", fontWeight: "bold" }}>Montant (FCFA)</TableCell>
                                <TableCell sx={{ color: "#fff", fontWeight: "bold" }}>Message</TableCell>
                                <TableCell sx={{ color: "#fff", fontWeight: "bold" }}>Date</TableCell>
                                <TableCell sx={{ color: "#fff", fontWeight: "bold" }}>Facture</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {dons.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={5} align="center">Aucun don enregistré.</TableCell>
                                </TableRow>
                            ) : (
                                dons.map((don) => (
                                    <TableRow key={don.id}>
                                        <TableCell>{don.nom || "Anonyme"}</TableCell>
                                        <TableCell>{don.email || "-"}</TableCell>
                                        <TableCell>{don.montant}</TableCell>
                                        <TableCell>{don.message || "-"}</TableCell>
                                        <TableCell>{don.date_creation ? new Date(don.date_creation).toLocaleString() : "-"}</TableCell>
                                        <TableCell>
                                            <Tooltip title="Télécharger le reçu">
                                                <IconButton
                                                    onClick={() => generateDonationInvoice(don, { token, is_admin: isAdmin || isSuperAdmin })}
                                                    color="primary"
                                                >
                                                    <PictureAsPdfIcon />
                                                </IconButton>
                                            </Tooltip>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>
            )}
        </Box>
    );
};

export default SuperAdminDonsPage;
