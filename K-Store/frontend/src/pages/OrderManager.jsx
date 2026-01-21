import React, { useEffect, useState, useContext } from "react";
import axios from "axios";
import { UserContext } from "../Context/UserContext";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Box,
  Typography,
  Paper,
  Alert,
  CircularProgress,
  List,
  ListItem,
  ListItemText,
  IconButton,
  Select,
  MenuItem,
  Button,
  FormControl,
  InputLabel,
  Stack,
  ListItemIcon
} from "@mui/material";
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import EditIcon from '@mui/icons-material/Edit';

const API_ORDER_URL = import.meta.env.VITE_API_ORDER_URL;
const API_GATEWAY_URL = import.meta.env.VITE_API_GATEWAY_URL;

// Fonction utilitaire pour formater le statut
const getStatusDisplayName = (status) => {
  switch (status) {
    case 'en_attente': return 'En attente';
    case 'payé': return 'Payée';
    case 'prêt': return 'Prête à livrer';
    case 'en_chemin': return 'En chemin';
    case 'livré': return 'Livrée';
    case 'annulée': return 'Annulée';
    case 'remboursée': return 'Remboursée';
    default: return status;
  }
};

const OrderManager = () => {
  const { user, isAdmin, loading } = useContext(UserContext);
  const [orders, setOrders] = useState([]);
  const [livreurs, setLivreurs] = useState([]);
  const [error, setError] = useState("");
  const [fetching, setFetching] = useState(true);
  const [assigning, setAssigning] = useState(false);
  const [selectedLivreur, setSelectedLivreur] = useState({});
  const [updatingOrderId, setUpdatingOrderId] = useState(null);

  useEffect(() => {
    const fetchOrdersAndLivreurs = async () => {
      try {
        // Récupérer les commandes payées (hors statut "prêt")
        const ordersRes = await axios.get(`${API_ORDER_URL}/api/admin/orders`, {
          headers: { Authorization: `Bearer ${user?.token}` }
        });
        const filteredOrders = ordersRes.data.filter(order => order.status === "payé");
        setOrders(filteredOrders);

        // Récupérer tous les livreurs
        const livreursRes = await axios.get(`${API_GATEWAY_URL}/api/admin/livreurs`, {
          headers: { Authorization: `Bearer ${user?.token}` }
        });
        setLivreurs(livreursRes.data);
      } catch (err) {
        setError("Impossible de charger les commandes ou les livreurs.");
      } finally {
        setFetching(false);
      }
    };

    if (loading) return;

    if (isAdmin && user?.token) {
      fetchOrdersAndLivreurs();
    } else {
      setFetching(false);
    }
  }, [user, isAdmin, loading]);

  const handleAssignLivreur = async (orderId) => {
    if (!selectedLivreur[orderId]) return;
    setAssigning(true);
    try {
      // Assigner le livreur à la commande
      await axios.put(
        `${API_ORDER_URL}/api/admin/order/${orderId}/assign-livreur`,
        { livreur_id: selectedLivreur[orderId] },
        { headers: { Authorization: `Bearer ${user?.token}` } }
      );
      // Passer la commande au statut "prêt"
      await axios.put(
        `${API_ORDER_URL}/api/admin/order/${orderId}/status`,
        { status: "prêt" },
        { headers: { Authorization: `Bearer ${user?.token}` } }
      );
      // Retirer la commande de la liste (elle ne doit plus s'afficher)
      setOrders(prev => prev.filter(order => order.id !== orderId));
      setError("");
    } catch (err) {
      setError("Impossible d'assigner le livreur ou de mettre à jour le statut.");
    } finally {
      setAssigning(false);
      setUpdatingOrderId(null);
    }
  };

  if (loading || fetching) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', flexDirection: 'column' }}>
        <CircularProgress size={60} sx={{ color: '#264A67' }} />
        <Typography variant="h6" sx={{ mt: 3, color: '#264A67' }}>
          Chargement des commandes payées...
        </Typography>
      </Box>
    );
  }

  if (!isAdmin) {
    return <Alert severity="error">Accès réservé aux administrateurs.</Alert>;
  }

  return (
    <Box sx={{ maxWidth: 900, mx: "auto", mt: 4 }}>
      <Typography variant="h4" sx={{ mb: 4, fontWeight: "bold" }}>
        Gestion des commandes payées
      </Typography>
      {error && <Alert severity="error">{error}</Alert>}
      {orders.length === 0 ? (
        <Typography>Aucune commande payée à traiter.</Typography>
      ) : (
        <List>
          {orders.map((order) => (
            <Paper key={order.id} sx={{ mb: 2, p: 2 }}>
              <ListItem>
                <ListItemIcon>
                  <LocalShippingIcon color="primary" />
                </ListItemIcon>
                <ListItemText
                  primary={`Commande #${order.id}`}
                  secondary={
                    <Box sx={{ mt: 1 }}>
                      <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
                        Client : {order.client_name ? order.client_name : (order.user ? `${order.user.prenoms || ''} ${order.user.nom || ''}` : 'Inconnu')}
                      </Typography>
                      <Typography variant="body2">
                        Adresse : {order.delivery_address || 'Non spécifiée'}
                      </Typography>
                      <Typography variant="body2">
                        Statut : <strong>{getStatusDisplayName(order.status)}</strong>
                      </Typography>
                      <Typography variant="body2" sx={{ mb: 2 }}>
                        Date : {new Date(order.created_at).toLocaleString()}
                      </Typography>

                      <Table size="small" sx={{ mb: 2, border: '1px solid #eee' }}>
                        <TableHead sx={{ bgcolor: '#f5f5f5' }}>
                          <TableRow>
                            <TableCell>Produit</TableCell>
                            <TableCell align="right">Qté</TableCell>
                            <TableCell align="right">P.U.</TableCell>
                            <TableCell align="right">Total</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {order.items && order.items.map((item) => (
                            <TableRow key={item.id}>
                              <TableCell>{item.produit?.name || "Article inconnu"}</TableCell>
                              <TableCell align="right">{item.quantity}</TableCell>
                              <TableCell align="right">{item.produit?.price} FCFA</TableCell>
                              <TableCell align="right">{(item.quantity * (item.produit?.price || 0))} FCFA</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>

                      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 0.5 }}>
                        <Typography variant="body2">
                          Sous-total (Articles) : <strong>{order.items?.reduce((acc, item) => acc + (item.quantity * (item.produit?.price || 0)), 0)} FCFA</strong>
                        </Typography>
                        <Typography variant="body2">
                          Frais de Livraison : <strong>{(order.total || 0) - (order.items?.reduce((acc, item) => acc + (item.quantity * (item.produit?.price || 0)), 0))} FCFA</strong>
                        </Typography>
                        <Typography variant="subtitle1" sx={{ fontWeight: 'bold', color: '#264A67' }}>
                          Montant Total Payé : {order.total || 0} FCFA
                        </Typography>
                      </Box>
                    </Box>
                  }
                />
              </ListItem>
              <Stack direction="row" spacing={2} alignItems="center" sx={{ mt: 2 }}>
                <FormControl sx={{ minWidth: 180 }}>
                  <InputLabel id={`livreur-select-label-${order.id}`}>Assigner un livreur</InputLabel>
                  <Select
                    labelId={`livreur-select-label-${order.id}`}
                    value={selectedLivreur[order.id] || ""}
                    label="Assigner un livreur"
                    onChange={e => setSelectedLivreur({ ...selectedLivreur, [order.id]: e.target.value })}
                    disabled={assigning && updatingOrderId === order.id}
                  >
                    {livreurs.map(livreur => (
                      <MenuItem key={livreur.id} value={livreur.id}>
                        {livreur.nom} {livreur.prenom}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
                <Button
                  variant="contained"
                  startIcon={<EditIcon />}
                  onClick={() => { setUpdatingOrderId(order.id); handleAssignLivreur(order.id); }}
                  disabled={assigning || !selectedLivreur[order.id]}
                  sx={{
                    backgroundColor: '#264A67',
                    color: '#FFD700',
                    fontWeight: 'bold',
                    '&:hover': { backgroundColor: '#ff6600', color: '#fff' }
                  }}
                >
                  Assigner & Passer à "Prêt"
                </Button>
              </Stack>
            </Paper>
          ))}
        </List>
      )}
    </Box>
  );
};

export default OrderManager;
