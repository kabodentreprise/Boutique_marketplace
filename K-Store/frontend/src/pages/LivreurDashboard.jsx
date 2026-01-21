import React, { useEffect, useState, useContext } from "react";
import axios from "axios";
import { UserContext } from "../Context/UserContext";
import { Box, Typography, Paper, Alert, CircularProgress, List, ListItem, ListItemText, ListItemIcon, Button } from "@mui/material";
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import TakeoutDiningIcon from '@mui/icons-material/TakeoutDining';

const API_URL = import.meta.env.VITE_API_ORDER_URL;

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

const LivreurDashboard = () => {
  const { user, isLivreur, loading } = useContext(UserContext);
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState("");
  const [fetching, setFetching] = useState(true);

  const fetchOrders = async () => {
    console.log("🚀 Tentative de récupération des commandes pour le livreur...");
    try {
      const res = await axios.get(`${API_URL}/api/livreur/orders/my-current`, {
        headers: { Authorization: `Bearer ${user?.token}` }
      });
      console.log("✅ Commandes récupérées:", res.data);
      if (Array.isArray(res.data)) {
        setOrders(res.data);
      } else {
        setOrders([]);
      }
    } catch (err) {
      console.error("❌ Erreur lors du chargement des commandes:", err);
      setError("Impossible de charger les commandes.");
    } finally {
      setFetching(false);
    }
  };

  useEffect(() => {
    if (isLivreur && user?.token) {
      fetchOrders();
    } else if (!loading && !user?.token) {
      setFetching(false);
    }
  }, [user, isLivreur, loading]);

  const handleTakeOrder = async (orderId) => {
    try {
      await axios.put(`${API_URL}/api/livreur/orders/${orderId}/take`, {}, {
        headers: { Authorization: `Bearer ${user?.token}` }
      });
      fetchOrders(); // Rafraîchir
    } catch (err) {
      setError("Impossible de prendre en charge cette commande.");
    }
  };

  if (loading || (fetching && isLivreur)) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', flexDirection: 'column' }}>
        <CircularProgress size={60} sx={{ color: '#264A67' }} />
        <Typography variant="h6" sx={{ mt: 3, color: '#264A67' }}>
          Chargement des missions...
        </Typography>
      </Box>
    );
  }

  if (!isLivreur) {
    return (
      <Box sx={{ mt: 4, px: 2 }}>
        <Alert severity="error">Accès réservé aux livreurs.</Alert>
      </Box>
    );
  }

  return (
    <Box sx={{ maxWidth: 1000, mx: "auto", mt: 4, mb: 8, px: 2 }}>
      <Typography variant="h4" sx={{ mb: 4, fontWeight: "bold", color: '#264A67' }}>
        Mes missions de livraison
      </Typography>
      {error && <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError("")}>{error}</Alert>}

      {orders.length === 0 ? (
        <Paper sx={{ p: 4, textAlign: 'center', borderRadius: 2 }}>
          <Typography variant="h6" color="text.secondary">
            Aucune mission assignée.
          </Typography>
        </Paper>
      ) : (
        <List sx={{ width: '100%' }}>
          {orders.map((order) => (
            <Paper key={order.id} sx={{ mb: 3, p: 0, borderRadius: 2, overflow: 'hidden', borderLeft: order.status === 'en_chemin' ? '6px solid #2196F3' : '6px solid #FFD700', boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }}>
              <ListItem sx={{ alignItems: 'flex-start', py: 2 }}>
                <ListItemIcon sx={{ mt: 1, minWidth: 45 }}>
                  {order.status === 'en_chemin' ? <LocalShippingIcon sx={{ color: '#2196F3', fontSize: 30 }} /> : <TakeoutDiningIcon sx={{ color: '#FFD700', fontSize: 30 }} />}
                </ListItemIcon>
                <ListItemText
                  primary={
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                      <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#264A67' }}>
                        Commande #{order.id}
                      </Typography>
                      <Typography
                        sx={{
                          bgcolor: order.status === 'en_chemin' ? '#E3F2FD' : '#FFF9C4',
                          color: order.status === 'en_chemin' ? '#1976D2' : '#FBC02D',
                          px: 2, py: 0.5, borderRadius: 10, fontSize: '0.75rem', fontWeight: 'bold', textTransform: 'uppercase'
                        }}
                      >
                        {getStatusDisplayName(order.status)}
                      </Typography>
                    </Box>
                  }
                  secondary={
                    <Box sx={{ mt: 1 }}>
                      <Typography variant="body1" sx={{ fontWeight: 600, color: '#333', mb: 0.5 }}>
                        Client : {order.user ? `${order.user.prenoms} ${order.user.nom}` : "Non spécifié"}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', mb: 0.5 }}>
                        📍 {order.delivery_address || "Pas d'adresse spécifiée"}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        📅 Prise le : {new Date(order.created_at).toLocaleString()}
                      </Typography>

                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', mt: 2 }}>
                        <Typography variant="h6" sx={{ color: '#264A67', fontWeight: 'bold' }}>
                          {parseFloat(order.total).toLocaleString()} FCFA
                        </Typography>

                        {order.status === 'prêt' && (
                          <Button
                            variant="contained"
                            color="warning"
                            startIcon={<TakeoutDiningIcon />}
                            onClick={() => handleTakeOrder(order.id)}
                            sx={{ fontWeight: 'bold' }}
                          >
                            Prendre en charge
                          </Button>
                        )}

                        {order.status === 'en_chemin' && (
                          <Typography variant="body2" sx={{ color: '#1976D2', fontWeight: 'bold', fontStyle: 'italic' }}>
                            En cours de livraison...
                          </Typography>
                        )}
                      </Box>
                    </Box>
                  }
                />
              </ListItem>
            </Paper>
          ))}
        </List>
      )}
    </Box>
  );
};


export default LivreurDashboard;
