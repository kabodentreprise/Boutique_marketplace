import React, { useEffect, useState, useContext } from "react";
import axios from "axios";
import { UserContext } from "../Context/UserContext";
import {
  Box, Typography, Paper, Alert, CircularProgress, Button, Divider,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow
} from "@mui/material";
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

        const res = await axios.get(`${API_ORDER_URL}/api/users/orders`, {
          headers: { Authorization: `Bearer ${user?.token}` }
        });

        setOrders(res.data);
      } catch (err) {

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
  const formatFcfa = (value) => Number(value || 0).toLocaleString('fr-FR');

  return (
    <Box sx={{ maxWidth: 1000, mx: "auto", mt: { xs: 2, md: 4 }, mb: { xs: 4, md: 10 }, px: { xs: 1.5, md: 2 } }}>
      <Typography variant="h4" sx={{ mb: 3, fontWeight: "bold", color: '#264A67', fontSize: { xs: '1.6rem', md: '2.125rem' } }}>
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
            <Paper
              key={order.id}
              sx={{
                mb: { xs: 3, md: 4.5 },
                p: 0,
                borderRadius: 2.8,
                overflow: 'hidden',
                border: '1px solid #dfe7f0',
                boxShadow: '0 8px 22px rgba(28, 52, 84, 0.11)',
                background: 'linear-gradient(180deg, #ffffff 0%, #fcfdff 100%)'
              }}
            >
              {/* Header de la commande */}
              <Box sx={{ bgcolor: '#f8f9fa', p: { xs: 1.5, md: 2 }, display: 'flex', justifyContent: 'space-between', alignItems: { xs: 'flex-start', md: 'center' }, borderBottom: '1px solid #e6ebf2', gap: 1, flexWrap: 'wrap' }}>
                <Box>
                  <Typography variant="subtitle1" sx={{ fontWeight: 'bold', fontSize: { xs: '1rem', md: '1.05rem' } }}>
                    Commande #{order.id.slice(0, 8)}
                  </Typography>
                  <Typography variant="caption" color="text.secondary" sx={{ fontSize: { xs: '0.73rem', md: '0.78rem' } }}>
                    Passée le {new Date(order.created_at).toLocaleString()}
                  </Typography>
                </Box>
                <Box sx={{ textAlign: { xs: 'left', md: 'right' } }}>
                  <Typography variant="body2" sx={{
                    px: 2, py: 0.5, borderRadius: 10, bgcolor: order.status === 'livré' ? '#e6fffa' : '#fff9db',
                    color: order.status === 'livré' ? '#2c7a7b' : '#975a16', fontWeight: 'bold', fontSize: '0.75rem'
                  }}>
                    {getStatusDisplayName(order.status)}
                  </Typography>
                </Box>
              </Box>

              <Box sx={{ p: { xs: 1.5, md: 3 } }}>
                <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: { xs: 1.5, md: 3 }, mb: { xs: 1.5, md: 2.5 } }}>
                  {/* Info Livraison */}
                  <Box sx={{ p: { xs: 1.2, md: 1.5 }, borderRadius: 2, bgcolor: '#fbfcff', border: '1px solid #edf1f7' }}>
                    <Typography variant="subtitle2" color="text.secondary" gutterBottom sx={{ display: 'flex', alignItems: 'center', fontSize: { xs: '0.84rem', md: '0.9rem' } }}>
                      <LocalShippingIcon sx={{ fontSize: 18, mr: 1 }} /> Informations de Livraison
                    </Typography>
                    <Typography variant="body2" sx={{ fontSize: { xs: '0.9rem', md: '0.95rem' } }}>
                      <strong>Adresse :</strong> {order.delivery_address || "Non spécifiée"}
                    </Typography>
                    {order.livreur_user && (
                      <Typography variant="body2" sx={{ mt: 0.8, fontSize: { xs: '0.88rem', md: '0.95rem' } }}>
                        <strong>Livreur :</strong> {order.livreur_user.prenoms} {order.livreur_user.nom}
                      </Typography>
                    )}
                  </Box>

                  {/* Info Paiement */}
                  <Box sx={{ p: { xs: 1.2, md: 1.5 }, borderRadius: 2, bgcolor: '#fbfcff', border: '1px solid #edf1f7', textAlign: { md: 'right' } }}>
                    <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: { xs: '0.75rem', md: '0.8rem' } }}>
                      Total de la commande
                    </Typography>
                    <Typography variant="h5" color="primary" sx={{ fontWeight: 'bold', fontSize: { xs: '1.7rem', md: '1.95rem' } }}>
                      {formatFcfa(order.total)} FCFA
                    </Typography>
                  </Box>
                </Box>

                <Divider sx={{ my: { xs: 1.5, md: 2 } }} />

                {/* Articles */}
                <Typography variant="subtitle2" color="text.secondary" gutterBottom sx={{ mt: { xs: 1.2, md: 2 }, display: 'flex', alignItems: 'center', fontSize: { xs: '0.85rem', md: '0.9rem' } }}>
                  <ListAltIcon sx={{ fontSize: 18, mr: 1 }} /> Articles commandés
                </Typography>

                <TableContainer
                  component={Box}
                  sx={{
                    mt: 1,
                    border: '1px solid #edf1f7',
                    borderRadius: 2,
                    overflow: 'hidden'
                  }}
                >
                  <Table
                    size="small"
                    sx={{
                      width: '100%',
                      tableLayout: 'fixed',
                      '& .MuiTableCell-root': {
                        borderColor: '#e8edf3'
                      }
                    }}
                  >
                    <TableHead>
                      <TableRow sx={{ bgcolor: '#fdfdfd' }}>
                        <TableCell sx={{ fontWeight: 'bold', py: 1.2, width: { xs: '40%', md: '44%' }, fontSize: { xs: '0.82rem', md: '0.9rem' } }}>Produit</TableCell>
                        <TableCell align="center" sx={{ fontWeight: 'bold', py: 1.2, width: { xs: '12%', md: '12%' }, fontSize: { xs: '0.82rem', md: '0.9rem' } }}>Qté</TableCell>
                        <TableCell align="right" sx={{ fontWeight: 'bold', py: 1.2, width: { xs: '24%', md: '22%' }, fontSize: { xs: '0.82rem', md: '0.9rem' } }}>Prix Unit.</TableCell>
                        <TableCell align="right" sx={{ fontWeight: 'bold', py: 1.2, width: { xs: '24%', md: '22%' }, fontSize: { xs: '0.82rem', md: '0.9rem' } }}>Total</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {order.items && order.items.map((item, idx) => (
                        <TableRow key={idx} sx={{ '&:nth-of-type(odd)': { bgcolor: '#fcfdff' } }}>
                          <TableCell sx={{ py: 1.1 }}>
                            <Typography
                              sx={{
                                fontSize: { xs: '0.84rem', md: '0.92rem' },
                                fontWeight: 600,
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap'
                              }}
                              title={item.produit?.name || "Produit inconnu"}
                            >
                              {item.produit?.name || "Produit inconnu"}
                            </Typography>
                          </TableCell>
                          <TableCell align="center" sx={{ py: 1.1, fontSize: { xs: '0.84rem', md: '0.92rem' } }}>
                            {item.quantity}
                          </TableCell>
                          <TableCell align="right" sx={{ py: 1.1, fontSize: { xs: '0.84rem', md: '0.92rem' } }}>
                            {formatFcfa(item.produit?.price || 0)} FCFA
                          </TableCell>
                          <TableCell align="right" sx={{ py: 1.1, fontWeight: 700, fontSize: { xs: '0.84rem', md: '0.92rem' } }}>
                            {formatFcfa((item.quantity || 0) * Number(item.produit?.price || 0))} FCFA
                          </TableCell>
                        </TableRow>
                      ))}
                      <TableRow sx={{ bgcolor: '#f7f9fc' }}>
                        <TableCell colSpan={3} sx={{ fontWeight: 'bold', py: 1.1, fontSize: { xs: '0.86rem', md: '0.95rem' } }}>Frais de Livraison</TableCell>
                        <TableCell align="right" sx={{ fontWeight: 'bold', py: 1.1, fontSize: { xs: '0.86rem', md: '0.95rem' } }}>
                          {formatFcfa(order.shipping_cost || 0)} FCFA
                        </TableCell>
                      </TableRow>
                      <TableRow sx={{ bgcolor: '#eef3f8' }}>
                        <TableCell colSpan={3} sx={{ fontWeight: 'bold', py: 1.2, fontSize: { xs: '0.95rem', md: '1rem' } }}>TOTAL PAYÉ</TableCell>
                        <TableCell align="right" sx={{ fontWeight: 900, py: 1.2, color: '#264A67', fontSize: { xs: '0.98rem', md: '1.05rem' } }}>
                          {formatFcfa(order.total)} FCFA
                        </TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                </TableContainer>

                <Divider sx={{ my: { xs: 1.6, md: 2 } }} />
                <Box
                  sx={{
                    p: { xs: 1.25, md: 1.6 },
                    borderRadius: 2,
                    border: '1px solid #dfe8f2',
                    bgcolor: '#f9fbff'
                  }}
                >
                  <Typography sx={{ fontSize: { xs: '0.8rem', md: '0.86rem' }, color: 'text.secondary', mb: 1 }}>
                    Facture complète: références de commande, détails de livraison, articles, frais et total.
                  </Typography>
                  <Button
                    variant="contained"
                    startIcon={<PictureAsPdfIcon />}
                    onClick={() => generateInvoice(order, user)}
                    sx={{
                      bgcolor: '#264A67',
                      minHeight: 46,
                      px: { xs: 1.5, md: 2.2 },
                      width: '100%',
                      fontSize: { xs: '0.9rem', md: '0.95rem' },
                      fontWeight: 700,
                      borderRadius: 2,
                      '&:hover': { bgcolor: '#1e3d56' }
                    }}
                  >
                    Télécharger la facture
                  </Button>
                </Box>
              </Box>
            </Paper>
          ))}
        </Box>
      )}
    </Box>
  );
};

export default MyOrdershistoryPage;
