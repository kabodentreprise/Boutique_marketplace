import React, { useEffect, useState, useContext } from "react";
import axios from "axios";
import { UserContext } from "../Context/UserContext";
import {
  Box, Typography, Paper, Alert, CircularProgress, List, ListItem,
  ListItemText, ListItemIcon, Button, Divider, Table, TableBody,
  TableCell, TableContainer, TableHead, TableRow
} from "@mui/material";
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import ListAltIcon from '@mui/icons-material/ListAlt';
import { generateInvoice } from "../utils/invoiceGenerator";

const API_ORDER_URL = import.meta.env.VITE_API_ORDER_URL;

// Fonction pour obtenir le nom d'affichage du statut
const getStatusDisplayName = (status) => {
  switch (status) {
    case 'en_attente': return 'En attente';
    case 'payé': return 'Payée';
    case 'prêt': return 'Prête à livrer';
    case 'en_chemin': return 'En cours de livraison';
    case 'livré': return 'Livrée';
    case 'annulée': return 'Annulée';
    case 'remboursée': return 'Remboursée';
    default: return status;
  }
};

const MyOrdershistoryPage = () => {
  const { user, loading } = useContext(UserContext);
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState("");
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        console.log("Fetching orders for history...");
        const res = await axios.get(`${API_ORDER_URL}/api/users/orders`, {
          headers: { Authorization: `Bearer ${user?.token}` }
        });
        console.log("Orders fetched:", res.data);
        setOrders(res.data);
      } catch (err) {
        console.error("Error fetching history:", err);
        setError("Impossible de charger l'historique des commandes.");
      } finally {
        setFetching(false);
      }
    };

    if (user?.token) {
      fetchOrders();
    } else if (!loading && !user?.token) {
      setFetching(false);
    }
  }, [user, loading]);

  if (loading || fetching) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', flexDirection: 'column' }}>
        <CircularProgress size={60} sx={{ color: '#264A67' }} />
        <Typography variant="h6" sx={{ mt: 3, color: '#264A67' }}>
          Chargement de votre historique...
        </Typography>
      </Box>
    );
  }

  if (!user) {
    return <Alert severity="error">Veuillez vous connecter pour voir vos commandes.</Alert>;
  }

  const historyStatuses = ["payé", "paye", "prêt", "pret", "en_chemin", "livré", "livre"];

  const paidOrders = orders.filter(
    order => order.status && historyStatuses.includes(order.status.toLowerCase())
  );

  return (
    <Box sx={{ maxWidth: 1000, mx: "auto", mt: 4, mb: 10, px: 2 }}>
      <Typography variant="h4" sx={{ mb: 4, fontWeight: "bold", color: '#264A67' }}>
        Mon Historique de Commandes
      </Typography>

      {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

      {paidOrders.length === 0 ? (
        <Paper sx={{ p: 4, textAlign: 'center' }}>
          <Typography variant="h6" color="text.secondary">Aucune commande validée pour le moment.</Typography>
        </Paper>
      ) : (
        <Box>
          {paidOrders.map((order) => (
            <Paper key={order.id} sx={{ mb: 4, p: 0, borderRadius: 2, overflow: 'hidden', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
              {/* Header de la commande */}
              <Box sx={{ bgcolor: '#f8f9fa', p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #eee' }}>
                <Box>
                  <Typography variant="subtitle1" sx={{ fontWeight: 'bold' }}>
                    Commande #{order.id.slice(0, 8)}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Passée le {new Date(order.created_at).toLocaleString()}
                  </Typography>
                </Box>
                <Box sx={{ textAlign: 'right' }}>
                  <Typography variant="body2" sx={{
                    px: 2, py: 0.5, borderRadius: 10, bgcolor: order.status === 'livré' ? '#e6fffa' : '#fff9db',
                    color: order.status === 'livré' ? '#2c7a7b' : '#975a16', fontWeight: 'bold', fontSize: '0.75rem'
                  }}>
                    {getStatusDisplayName(order.status)}
                  </Typography>
                </Box>
              </Box>

              <Box sx={{ p: 3 }}>
                <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 4, mb: 3 }}>
                  {/* Info Livraison */}
                  <Box>
                    <Typography variant="subtitle2" color="text.secondary" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
                      <LocalShippingIcon sx={{ fontSize: 18, mr: 1 }} /> Informations de Livraison
                    </Typography>
                    <Typography variant="body2"><strong>Adresse :</strong> {order.delivery_address || "Non spécifiée"}</Typography>
                    {order.livreur_user && (
                      <Typography variant="body2" sx={{ mt: 1 }}>
                        <strong>Livreur :</strong> {order.livreur_user.prenoms} {order.livreur_user.nom}
                      </Typography>
                    )}
                  </Box>

                  {/* Info Paiement */}
                  <Box sx={{ textAlign: { md: 'right' } }}>
                    <Typography variant="h5" color="primary" sx={{ fontWeight: 'bold' }}>
                      {parseInt(order.total).toLocaleString()} FCFA
                    </Typography>
                    <Button
                      variant="contained"
                      size="small"
                      startIcon={<PictureAsPdfIcon />}
                      onClick={() => generateInvoice(order, user)}
                      sx={{ mt: 2, bgcolor: '#264A67' }}
                    >
                      Télécharger la facture
                    </Button>
                  </Box>
                </Box>

                <Divider sx={{ my: 2 }} />

                {/* Articles */}
                <Typography variant="subtitle2" color="text.secondary" gutterBottom sx={{ mt: 2, display: 'flex', alignItems: 'center' }}>
                  <ListAltIcon sx={{ fontSize: 18, mr: 1 }} /> Articles commandés
                </Typography>

                <TableContainer component={Box} sx={{ mt: 1 }}>
                  <Table size="small">
                    <TableHead>
                      <TableRow sx={{ bgcolor: '#fdfdfd' }}>
                        <TableCell sx={{ fontWeight: 'bold' }}>Produit</TableCell>
                        <TableCell align="center" sx={{ fontWeight: 'bold' }}>Qté</TableCell>
                        <TableCell align="right" sx={{ fontWeight: 'bold' }}>Prix Unit.</TableCell>
                        <TableCell align="right" sx={{ fontWeight: 'bold' }}>Total</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {order.items && order.items.map((item, idx) => (
                        <TableRow key={idx}>
                          <TableCell>{item.produit?.name || "Produit inconnu"}</TableCell>
                          <TableCell align="center">{item.quantity}</TableCell>
                          <TableCell align="right">{parseInt(item.produit?.price || 0).toLocaleString()} FCFA</TableCell>
                          <TableCell align="right">{(item.quantity * (item.produit?.price || 0)).toLocaleString()} FCFA</TableCell>
                        </TableRow>
                      ))}
                      {/* Ligne Livraison */}
                      <TableRow sx={{ bgcolor: '#f9f9f9' }}>
                        <TableCell colSpan={3} sx={{ fontWeight: 'bold' }}>Frais de Livraison</TableCell>
                        <TableCell align="right" sx={{ fontWeight: 'bold' }}>{parseInt(order.shipping_cost || 0).toLocaleString()} FCFA</TableCell>
                      </TableRow>
                      {/* Ligne Total Final */}
                      <TableRow sx={{ bgcolor: '#eee' }}>
                        <TableCell colSpan={3} sx={{ fontWeight: 'bold', fontSize: '1rem' }}>TOTAL PAYÉ</TableCell>
                        <TableCell align="right" sx={{ fontWeight: 'bold', fontSize: '1rem', color: '#264A67' }}>
                          {parseInt(order.total).toLocaleString()} FCFA
                        </TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                </TableContainer>
              </Box>
            </Paper>
          ))}
        </Box>
      )}
    </Box>
  );
};

export default MyOrdershistoryPage;
