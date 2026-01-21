import React, { useEffect, useState, useContext } from "react";
import axios from "axios";
import { UserContext } from "../Context/UserContext";
import {
  Box,
  Typography,
  Paper,
  Alert,
  CircularProgress,
  List,
  ListItem,
  ListItemText,
  IconButton,
  TextField,
  Button,
  Stack
} from "@mui/material";
import EditIcon from '@mui/icons-material/Edit';
import SaveIcon from '@mui/icons-material/Save';

const API_PRODUCT_URL = import.meta.env.VITE_API_PRODUCT_URL;

const StockManager = () => {
  const { user, isAdmin, isSuperAdmin, loading } = useContext(UserContext);
  const [products, setProducts] = useState([]);
  const [error, setError] = useState("");
  const [fetching, setFetching] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [newQuantity, setNewQuantity] = useState("");

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await axios.get(`${API_PRODUCT_URL}/api/admin/products`, {
          headers: { Authorization: `Bearer ${user?.token}` }
        });
        setProducts(res.data);
      } catch (err) {
        setError("Impossible de charger les produits.");
      } finally {
        setFetching(false);
      }
    };

    if ((isAdmin || isSuperAdmin) && user?.token) {
      fetchProducts();
    }
  }, [user?.token, isAdmin, isSuperAdmin]);

  const handleEditClick = (prod) => {
    setEditingId(prod.id);
    setNewQuantity(prod.quantity);
  };

  const handleSaveClick = async (prod) => {
    try {
      await axios.patch(
        `${API_PRODUCT_URL}/api/admin/products/${prod.id}/stock`,
        { quantity: parseInt(newQuantity) },
        { headers: { Authorization: `Bearer ${user?.token}` } }
      );
      setProducts(products.map(p =>
        p.id === prod.id ? { ...p, quantity: newQuantity } : p
      ));
      setEditingId(null);
      setNewQuantity("");
      setError("");
    } catch (err) {
      setError("Impossible de mettre à jour la quantité en stock.");
    }
  };

  if (loading || fetching) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', flexDirection: 'column' }}>
        <CircularProgress size={60} sx={{ color: '#264A67' }} />
        <Typography variant="h6" sx={{ mt: 3, color: '#264A67' }}>
          Chargement des produits...
        </Typography>
      </Box>
    );
  }

  if (!isAdmin && !isSuperAdmin) {
    return <Alert severity="error">Accès réservé aux administrateurs et super administrateurs.</Alert>;
  }

  return (
    <Box sx={{ maxWidth: 700, mx: "auto", mt: 4 }}>
      <Typography variant="h4" sx={{ mb: 4, fontWeight: "bold" }}>
        Gestion du stock des produits
      </Typography>
      {error && <Alert severity="error">{error}</Alert>}
      <Paper sx={{ p: 3 }}>
        <List>
          {products.map(prod => (
            <ListItem key={prod.id}>
              <ListItemText
                primary={prod.name}
                secondary={
                  <Typography variant="body2">
                    Quantité en stock : {editingId === prod.id ? (
                      <TextField
                        type="number"
                        value={newQuantity}
                        onChange={e => setNewQuantity(e.target.value)}
                        size="small"
                        sx={{ width: 80 }}
                      />
                    ) : (
                      prod.quantity
                    )}
                  </Typography>
                }
              />
              {editingId === prod.id ? (
                <IconButton
                  edge="end"
                  aria-label="save"
                  onClick={() => handleSaveClick(prod)}
                  color="primary"
                >
                  <SaveIcon />
                </IconButton>
              ) : (
                <IconButton
                  edge="end"
                  aria-label="edit"
                  onClick={() => handleEditClick(prod)}
                  color="primary"
                >
                  <EditIcon />
                </IconButton>
              )}
            </ListItem>
          ))}
        </List>
      </Paper>
    </Box>
  );
};

export default StockManager;
