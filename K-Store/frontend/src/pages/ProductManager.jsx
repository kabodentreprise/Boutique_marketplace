import React, { useEffect, useState, useContext } from "react";
import axios from "axios";
import { UserContext } from "../Context/UserContext";
import {
  Box,
  Typography,
  Paper,
  Alert,
  CircularProgress,
  TextField,
  Button,
  List,
  ListItem,
  ListItemText,
  IconButton,
  Stack,
  Select,
  MenuItem,
  InputLabel,
  FormControl,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions
} from "@mui/material";
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import AddCircleIcon from '@mui/icons-material/AddCircle';

const API_PRODUCT_URL = import.meta.env.VITE_API_PRODUCT_URL;

const ProductManager = () => {
  const { user, isAdmin, loading } = useContext(UserContext);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState("");
  const [fetching, setFetching] = useState(true);

  // Champs pour création produit
  const [newProduct, setNewProduct] = useState({
    name: "",
    description: "",
    price: "",
    category_id: "",
    image: null,
    quantity: ""
  });

  // Champs pour modification produit
  const [editProduct, setEditProduct] = useState({
    name: "",
    description: "",
    price: "",
    category_id: "",
    image: null,
    quantity: ""
  });
  const [editProductId, setEditProductId] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  useEffect(() => {
    const fetchProductsAndCategories = async () => {
      try {
        const prodRes = await axios.get(`${API_PRODUCT_URL}/api/admin/products`, {
          headers: { Authorization: `Bearer ${user?.token}` }
        });
        setProducts(prodRes.data);

        const catRes = await axios.get(`${API_PRODUCT_URL}/api/categories`, {
          headers: { Authorization: `Bearer ${user?.token}` }
        });
        setCategories(catRes.data);
      } catch (err) {
        setError("Impossible de charger les produits ou les catégories.");
        console.error(err);
      } finally {
        setFetching(false);
      }
    };

    if (isAdmin && user?.token) {
      fetchProductsAndCategories();
    }
  }, [user, isAdmin]);

  // Création produit
  const handleAddProduct = async (e) => {
    e.preventDefault();
    if (!newProduct.name || !newProduct.price || !newProduct.category_id || !newProduct.image || newProduct.quantity === "") {
      setError("Tous les champs sont obligatoires, y compris l'image et la quantité en stock.");
      return;
    }
    try {
      const formData = new FormData();
      formData.append("name", newProduct.name);
      formData.append("description", newProduct.description || "");
      formData.append("price", parseFloat(newProduct.price));
      formData.append("category_id", newProduct.category_id);
      formData.append("image", newProduct.image);
      formData.append("quantity", parseInt(newProduct.quantity, 10));

      const res = await axios.post(`${API_PRODUCT_URL}/api/admin/products`, formData, {
        headers: {
          Authorization: `Bearer ${user?.token}`,
          "Content-Type": "multipart/form-data"
        }
      });
      setProducts([...products, res.data]);
      setNewProduct({
        name: "",
        description: "",
        price: "",
        category_id: "",
        image: null,
        quantity: ""
      });
      setError("");
    } catch (err) {
      setError(`Erreur lors de la création du produit: ${err.response?.data?.detail || err.message}`);
      console.error(err);
    }
  };

  // Suppression produit
  const handleDeleteProduct = async (id) => {
    try {
      await axios.delete(`${API_PRODUCT_URL}/api/admin/products/${id}`, {
        headers: { Authorization: `Bearer ${user?.token}` }
      });
      setProducts(products.filter(prod => prod.id !== id));
      setError("");
    } catch (err) {
      setError(`Erreur lors de la suppression: ${err.response?.data?.detail || err.message}`);
      console.error(err);
    }
  };

  // Préparation modification produit
  const handleEditProduct = (prod) => {
    setEditProduct({
      name: prod.name || "",
      description: prod.description || "",
      price: prod.price || "",
      category_id: prod.category_id || "",
      image: null,
      quantity: prod.quantity !== undefined ? String(prod.quantity) : ""
    });
    setEditProductId(prod.id);
    setDialogOpen(true);
  };

  // Modification produit
  const handleUpdateProduct = async (e) => {
    e.preventDefault();
    if (!editProductId) {
      setError("Produit à modifier non défini.");
      return;
    }
    try {
      const formData = new FormData();
      if (editProduct.name) formData.append("name", editProduct.name);
      if (editProduct.description) formData.append("description", editProduct.description);
      if (editProduct.price) formData.append("price", parseFloat(editProduct.price));
      if (editProduct.category_id) formData.append("category_id", editProduct.category_id);
      if (editProduct.quantity !== "") formData.append("quantity", parseInt(editProduct.quantity, 10));
      if (editProduct.image) formData.append("image", editProduct.image);

      const res = await axios.put(`${API_PRODUCT_URL}/api/admin/products/${editProductId}`, formData, {
        headers: {
          Authorization: `Bearer ${user?.token}`,
          "Content-Type": "multipart/form-data"
        }
      });
      setProducts(products.map(prod => prod.id === editProductId ? res.data : prod));
      setDialogOpen(false);
      setEditProductId(null);
      setEditProduct({
        name: "",
        description: "",
        price: "",
        category_id: "",
        image: null,
        quantity: ""
      });
      setError("");
    } catch (err) {
      setError(`Erreur lors de la modification: ${err.response?.data?.detail || err.message}`);
      console.error(err);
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

  if (!isAdmin) {
    return <Alert severity="error">Accès réservé aux administrateurs.</Alert>;
  }

  return (
    <Box sx={{ maxWidth: 900, mx: "auto", mt: 4, mb: 4 }}>
      <Typography variant="h4" sx={{ mb: 4, fontWeight: "bold" }}>
        Gestion des produits
      </Typography>
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      
      <Paper sx={{ p: 3, mb: 4 }}>
        <Typography variant="h6" sx={{ mb: 2, fontWeight: "bold" }}>
          Ajouter un nouveau produit
        </Typography>
        <form onSubmit={handleAddProduct}>
          <Stack spacing={2}>
            <TextField
              label="Nom du produit"
              value={newProduct.name}
              onChange={e => setNewProduct({ ...newProduct, name: e.target.value })}
              required
              fullWidth
            />
            <TextField
              label="Description"
              value={newProduct.description}
              onChange={e => setNewProduct({ ...newProduct, description: e.target.value })}
              multiline
              rows={2}
              fullWidth
            />
            <TextField
              label="Prix"
              type="number"
              value={newProduct.price}
              onChange={e => setNewProduct({ ...newProduct, price: e.target.value })}
              required
              fullWidth
              inputProps={{ step: "0.01", min: "0" }}
            />
            <TextField
              label="Quantité en stock"
              type="number"
              value={newProduct.quantity}
              onChange={e => setNewProduct({ ...newProduct, quantity: e.target.value })}
              required
              fullWidth
              inputProps={{ min: "0" }}
            />
            <FormControl required fullWidth>
              <InputLabel id="category-select-label">Catégorie</InputLabel>
              <Select
                labelId="category-select-label"
                value={newProduct.category_id}
                label="Catégorie"
                onChange={e => setNewProduct({ ...newProduct, category_id: e.target.value })}
              >
                {categories.map(cat => (
                  <MenuItem key={cat.id} value={cat.id}>
                    {cat.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <Button
              variant="contained"
              component="label"
              sx={{
                backgroundColor: '#264A67',
                color: '#FFD700',
                fontWeight: 'bold',
                '&:hover': { backgroundColor: '#ff6600', color: '#fff' }
              }}
            >
              Ajouter une image
              <input
                type="file"
                hidden
                accept="image/*"
                onChange={e => setNewProduct({ ...newProduct, image: e.target.files?.[0] || null })}
              />
            </Button>
            {newProduct.image && (
              <Typography variant="body2" sx={{ color: '#264A67' }}>
                ✓ Image sélectionnée: {newProduct.image.name}
              </Typography>
            )}
            <Button
              type="submit"
              variant="contained"
              startIcon={<AddCircleIcon />}
              sx={{
                backgroundColor: '#264A67',
                color: '#FFD700',
                fontWeight: 'bold',
                '&:hover': { backgroundColor: '#ff6600', color: '#fff' }
              }}
            >
              Créer le produit
            </Button>
          </Stack>
        </form>
      </Paper>

      <Paper sx={{ p: 3 }}>
        <Typography variant="h6" sx={{ mb: 2, fontWeight: "bold" }}>
          Liste des produits ({products.length})
        </Typography>
        {products.length === 0 ? (
          <Typography variant="body2" sx={{ color: '#666' }}>
            Aucun produit trouvé.
          </Typography>
        ) : (
          <List>
            {products.map(prod => (
              <ListItem
                key={prod.id}
                secondaryAction={
                  <Stack direction="row" spacing={1}>
                    <IconButton edge="end" aria-label="edit" onClick={() => handleEditProduct(prod)}>
                      <EditIcon color="primary" />
                    </IconButton>
                    <IconButton edge="end" aria-label="delete" onClick={() => handleDeleteProduct(prod.id)}>
                      <DeleteIcon color="error" />
                    </IconButton>
                  </Stack>
                }
                sx={{ mb: 2, border: '1px solid #ddd', borderRadius: 1, p: 2 }}
              >
                {prod.image_url && (
                  <img
                    src={prod.image_url}
                    alt={prod.name}
                    style={{ width: 80, height: 80, objectFit: "cover", borderRadius: 8, marginRight: 16 }}
                  />
                )}
                <ListItemText
                  primary={prod.name}
                  secondary={
                    <>
                      <Typography variant="body2">{prod.description}</Typography>
                      <Typography variant="body2" sx={{ fontWeight: "bold", mt: 1 }}>
                        Prix : {parseFloat(prod.price).toFixed(2)} FCFA
                      </Typography>
                      <Typography variant="body2" sx={{ fontWeight: "bold" }}>
                        Stock : {prod.quantity ?? 0}
                      </Typography>
                      <Typography variant="body2">
                        Catégorie : {categories.find(cat => cat.id === prod.id_categorie)?.name || "Non défini"}
                      </Typography>
                    </>
                  }
                />
              </ListItem>
            ))}
          </List>
        )}
      </Paper>

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Modifier le produit</DialogTitle>
        <form onSubmit={handleUpdateProduct}>
          <DialogContent>
            <Stack spacing={2} sx={{ mt: 1 }}>
              <TextField
                label="Nom du produit"
                value={editProduct.name}
                onChange={e => setEditProduct({ ...editProduct, name: e.target.value })}
                fullWidth
              />
              <TextField
                label="Description"
                value={editProduct.description}
                onChange={e => setEditProduct({ ...editProduct, description: e.target.value })}
                multiline
                rows={2}
                fullWidth
              />
              <TextField
                label="Prix"
                type="number"
                value={editProduct.price}
                onChange={e => setEditProduct({ ...editProduct, price: e.target.value })}
                fullWidth
                inputProps={{ step: "0.01", min: "0" }}
              />
              <TextField
                label="Quantité en stock"
                type="number"
                value={editProduct.quantity}
                onChange={e => setEditProduct({ ...editProduct, quantity: e.target.value })}
                fullWidth
                inputProps={{ min: "0" }}
              />
              <FormControl fullWidth>
                <InputLabel id="edit-category-select-label">Catégorie</InputLabel>
                <Select
                  labelId="edit-category-select-label"
                  value={editProduct.category_id}
                  label="Catégorie"
                  onChange={e => setEditProduct({ ...editProduct, category_id: e.target.value })}
                >
                  {categories.map(cat => (
                    <MenuItem key={cat.id} value={cat.id}>
                      {cat.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <Button
                variant="contained"
                component="label"
                sx={{
                  backgroundColor: '#264A67',
                  color: '#FFD700',
                  fontWeight: 'bold',
                  '&:hover': { backgroundColor: '#ff6600', color: '#fff' }
                }}
              >
                Modifier l'image
                <input
                  type="file"
                  hidden
                  accept="image/*"
                  onChange={e => setEditProduct({ ...editProduct, image: e.target.files?.[0] || null })}
                />
              </Button>
              {editProduct.image && (
                <Typography variant="body2" sx={{ color: '#264A67' }}>
                  ✓ Nouvelle image: {editProduct.image.name}
                </Typography>
              )}
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setDialogOpen(false)}>Annuler</Button>
            <Button
              type="submit"
              variant="contained"
              sx={{
                backgroundColor: '#264A67',
                color: '#FFD700',
                fontWeight: 'bold',
                '&:hover': { backgroundColor: '#ff6600', color: '#fff' }
              }}
            >
              Enregistrer
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  );
};

export default ProductManager;