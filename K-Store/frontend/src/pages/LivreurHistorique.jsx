import React, { useEffect, useState, useContext } from "react";
import axios from "axios";
import { UserContext } from "../Context/UserContext";
import { Box, Typography, Paper, Alert, CircularProgress, List, ListItem, ListItemText, ListItemIcon } from "@mui/material";
import LocalShippingIcon from '@mui/icons-material/LocalShipping';

const API_URL = import.meta.env.VITE_API_ORDER_URL;

// Fonction pour obtenir le nom d'affichage du statut
const getStatusDisplayName = (status) => {
  switch (status) {
    case 'en_attente': return 'En attente';
    case 'prêt': return 'Prête à livrer';
    case 'en_chemin': return 'En chemin';
    case 'livré': return 'Livrée';
    case 'annulée': return 'Annulée';
    case 'remboursée': return 'Remboursée';
    default: return status;
  }
};

const LivreurHistorique = () => {
  const { user, isLivreur, loading } = useContext(UserContext);
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState("");
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      console.log("🚀 Tentative de récupération de l'historique...");
      try {
        const res = await axios.get(`${API_URL}/api/livreur/orders/history`, {
          headers: { Authorization: `Bearer ${user?.token}` }
        });
        console.log("✅ Historique récupéré:", res.data);
        if (Array.isArray(res.data)) {
          setOrders(res.data);
        } else {
          setOrders([]);
        }
      } catch (err) {
        console.error("❌ Erreur lors du chargement de l'historique:", err);
        setError("Impossible de charger l'historique des commandes.");
      } finally {
        setFetching(false);
      }
    };

    if (isLivreur && user?.token) {
      fetchHistory();
    } else if (!loading && !user?.token) {
      setFetching(false);
    }
  }, [user, isLivreur, loading]);

  if (loading || (fetching && isLivreur)) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', flexDirection: 'column' }}>
        <CircularProgress size={60} sx={{ color: '#264A67' }} />
        <Typography variant="h6" sx={{ mt: 3, color: '#264A67' }}>
          Chargement de l'historique...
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

  // Les commandes sont déjà filtrées par le backend (statut 'livré' ou 'annulé')
  const historyOrders = orders;

  return (
    <Box sx={{ maxWidth: 1000, mx: "auto", mt: 4, mb: 8, px: 2 }}>
      <Typography variant="h4" sx={{ mb: 4, fontWeight: "bold", color: '#264A67' }}>
        Historique de mes livraisons
      </Typography>
      {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}
      {historyOrders.length === 0 ? (
        <Paper sx={{ p: 4, textAlign: 'center', borderRadius: 2 }}>
          <Typography variant="h6" color="text.secondary">
            Aucune livraison enregistrée dans votre historique.
          </Typography>
        </Paper>
      ) : (
        <List sx={{ width: '100%' }}>
          {historyOrders.map((order) => (
            <Paper key={order.id} sx={{ mb: 3, p: 0, borderRadius: 2, overflow: 'hidden', borderLeft: `6px solid ${order.status === 'livré' ? '#4caf50' : '#f44336'}`, boxShadow: '0 4px 20px rgba(0,0,0,0.05)' }}>
              <ListItem sx={{ alignItems: 'flex-start', py: 2 }}>
                <ListItemIcon sx={{ mt: 1, minWidth: 45 }}>
                  <LocalShippingIcon sx={{ color: order.status === 'livré' ? '#4caf50' : '#f44336', fontSize: 30 }} />
                </ListItemIcon>
                <ListItemText
                  primary={
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                      <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#264A67' }}>
                        Commande #{order.id}
                      </Typography>
                      <Typography
                        sx={{
                          bgcolor: order.status === 'livré' ? '#E8F5E9' : '#FFEBEE',
                          color: order.status === 'livré' ? '#2E7D32' : '#C62828',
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
                        📍 {order.delivery_address || "Pas d'adresse"}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        📅 Date : {new Date(order.created_at).toLocaleString()}
                      </Typography>
                      <Typography variant="h6" sx={{ mt: 1.5, color: '#264A67', fontWeight: 'bold', fontSize: '1rem' }}>
                        Montant de la livraison: {parseFloat(order.total).toLocaleString()} FCFA
                      </Typography>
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

export default LivreurHistorique;
