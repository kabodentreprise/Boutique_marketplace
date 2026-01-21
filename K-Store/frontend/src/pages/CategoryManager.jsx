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
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Snackbar,
  Tooltip
} from "@mui/material";
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import AddCircleIcon from '@mui/icons-material/AddCircle';

const API_PRODUCT_URL = import.meta.env.VITE_API_PRODUCT_URL;

const CategoryManager = () => {
  const { user, isAdmin, loading: userLoading } = useContext(UserContext);
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [fetching, setFetching] = useState(true);
  const [newCategory, setNewCategory] = useState("");
  const [editCategoryId, setEditCategoryId] = useState(null);
  const [editCategoryName, setEditCategoryName] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [processing, setProcessing] = useState(false);

  // Configuration axios pour éviter les redirections
  const axiosConfig = {
    headers: { 
      Authorization: `Bearer ${user?.token}`,
      'Content-Type': 'application/json'
    },
    validateStatus: function (status) {
      return status < 500; // Resolve seulement si le code status est inférieur à 500
    }
  };

  // Fetch categories
  useEffect(() => {
    const fetchCategories = async () => {
      if (!isAdmin || !user?.token) {
        setFetching(false);
        return;
      }

      try {
        console.log("Chargement des catégories depuis:", `${API_PRODUCT_URL}/api/admin/categories/`);
        
        const response = await axios.get(
          `${API_PRODUCT_URL}/api/admin/categories/`, 
          axiosConfig
        );
        
        if (response.status === 200) {
          console.log("Catégories chargées:", response.data);
          setCategories(Array.isArray(response.data) ? response.data : []);
        } else if (response.status === 401) {
          setError("Session expirée. Veuillez vous reconnecter.");
        } else if (response.status === 403) {
          setError("Accès refusé. Droits administrateur requis.");
        } else {
          setError(`Erreur ${response.status}: ${response.data?.detail || 'Impossible de charger les catégories'}`);
        }
        
      } catch (err) {
        console.error("Erreur chargement catégories:", err);
        if (err.code === 'NETWORK_ERROR') {
          setError("Impossible de se connecter au serveur. Vérifiez que le service est démarré.");
        } else {
          setError("Erreur inattendue lors du chargement des catégories.");
        }
      } finally {
        setFetching(false);
      }
    };

    fetchCategories();
  }, [user, isAdmin]);

  // Add category
  const handleAddCategory = async () => {
    if (!newCategory.trim()) {
      setError("Veuillez saisir un nom de catégorie");
      return;
    }

    setProcessing(true);
    try {
      console.log("Ajout catégorie:", newCategory);
      
      const response = await axios.post(
        `${API_PRODUCT_URL}/api/admin/categories/`,
        { name: newCategory.trim() },
        axiosConfig
      );
      
      if (response.status === 201) {
        console.log("Catégorie ajoutée:", response.data);
        setCategories(prev => [...prev, response.data]);
        setNewCategory("");
        setSuccess(`Catégorie "${newCategory}" créée avec succès !`);
        setError("");
      } else if (response.status === 400) {
        setError(response.data?.detail || "Une catégorie avec ce nom existe déjà.");
      } else if (response.status === 401) {
        setError("Session expirée. Veuillez vous reconnecter.");
      } else {
        setError(`Erreur ${response.status}: ${response.data?.detail || "Impossible de créer la catégorie."}`);
      }
      
    } catch (err) {
      console.error("Erreur ajout catégorie:", err);
      setError("Erreur de connexion au serveur.");
    } finally {
      setProcessing(false);
    }
  };

  // Delete category
  const handleDeleteCategory = async (id, name) => {
    if (!window.confirm(`Êtes-vous sûr de vouloir supprimer la catégorie "${name}" ?`)) {
      return;
    }

    setProcessing(true);
    try {
      console.log("🗑️ Suppression catégorie:", id);
      
      const response = await axios.delete(
        `${API_PRODUCT_URL}/api/admin/categories/${id}`,
        axiosConfig
      );
      
      if (response.status === 204) {
        setCategories(prev => prev.filter(cat => cat.id !== id));
        setSuccess(`Catégorie "${name}" supprimée avec succès !`);
        setError("");
      } else if (response.status === 404) {
        setError("Catégorie non trouvée.");
      } else if (response.status === 409) {
        setError("Impossible de supprimer cette catégorie car elle est utilisée par des produits.");
      } else {
        setError(`Erreur ${response.status}: ${response.data?.detail || "Impossible de supprimer la catégorie."}`);
      }
      
    } catch (err) {
      console.error("❌ Erreur suppression catégorie:", err);
      setError("Erreur de connexion au serveur.");
    } finally {
      setProcessing(false);
    }
  };

  // Edit category
  const handleEditCategory = (cat) => {
    setEditCategoryId(cat.id);
    setEditCategoryName(cat.name);
    setDialogOpen(true);
  };

  // Update category
  const handleUpdateCategory = async () => {
    if (!editCategoryName.trim()) {
      setError("Veuillez saisir un nom de catégorie");
      return;
    }

    setProcessing(true);
    try {
      console.log("✏️ Modification catégorie:", editCategoryId, editCategoryName);
      
      const response = await axios.put(
        `${API_PRODUCT_URL}/api/admin/categories/${editCategoryId}`,
        { name: editCategoryName.trim() },
        axiosConfig
      );
      
      if (response.status === 200) {
        setCategories(prev => prev.map(cat => 
          cat.id === editCategoryId ? { ...cat, name: editCategoryName.trim() } : cat
        ));
        setDialogOpen(false);
        setEditCategoryId(null);
        setEditCategoryName("");
        setSuccess(`Catégorie modifiée avec succès !`);
        setError("");
      } else if (response.status === 404) {
        setError("Catégorie non trouvée.");
      } else if (response.status === 400) {
        setError(response.data?.detail || "Une catégorie avec ce nom existe déjà.");
      } else {
        setError(`Erreur ${response.status}: ${response.data?.detail || "Impossible de modifier la catégorie."}`);
      }
      
    } catch (err) {
      console.error("❌ Erreur modification catégorie:", err);
      setError("Erreur de connexion au serveur.");
    } finally {
      setProcessing(false);
    }
  };

  // Handle Enter key for add
  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !processing) {
      handleAddCategory();
    }
  };

  // Close alerts
  const handleCloseError = () => setError("");
  const handleCloseSuccess = () => setSuccess("");

  // Loading state
  if (userLoading || fetching) {
    return (
      <Box sx={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '50vh', 
        flexDirection: 'column' 
      }}>
        <CircularProgress size={60} sx={{ color: '#264A67' }} />
        <Typography variant="h6" sx={{ mt: 3, color: '#264A67' }}>
          Chargement des catégories...
        </Typography>
      </Box>
    );
  }

  // Admin check
  if (!isAdmin) {
    return (
      <Box sx={{ maxWidth: 700, mx: "auto", mt: 4 }}>
        <Alert severity="error" sx={{ fontSize: '1.1rem' }}>
          ⚠️ Accès réservé aux administrateurs
        </Alert>
      </Box>
    );
  }

  return (
    <Box sx={{ maxWidth: 800, mx: "auto", mt: 4, p: 3 }}>
      {/* En-tête */}
      <Typography 
        variant="h4" 
        sx={{ 
          mb: 4, 
          fontWeight: "bold",
          color: '#264A67',
          textAlign: 'center'
        }}
      >
        🗂️ Gestion des Catégories
      </Typography>

      {/* Messages d'alerte */}
      <Snackbar open={!!error} autoHideDuration={6000} onClose={handleCloseError}>
        <Alert onClose={handleCloseError} severity="error" sx={{ width: '100%' }}>
          {error}
        </Alert>
      </Snackbar>

      <Snackbar open={!!success} autoHideDuration={4000} onClose={handleCloseSuccess}>
        <Alert onClose={handleCloseSuccess} severity="success" sx={{ width: '100%' }}>
          {success}
        </Alert>
      </Snackbar>

      {/* Formulaire d'ajout */}
      <Paper sx={{ p: 4, mb: 4, borderRadius: 3, boxShadow: 3 }}>
        <Typography variant="h6" sx={{ mb: 3, fontWeight: "bold", color: '#264A67' }}>
          ➕ Ajouter une nouvelle catégorie
        </Typography>
        <Stack direction="row" spacing={2} alignItems="center">
          <TextField
            label="Nom de la catégorie"
            value={newCategory}
            onChange={e => setNewCategory(e.target.value)}
            onKeyPress={handleKeyPress}
            disabled={processing}
            sx={{ flex: 1 }}
            placeholder="Ex: Smartphones, Ordinateurs..."
            helperText="Appuyez sur Entrée pour ajouter rapidement"
          />
          <Button
            variant="contained"
            startIcon={processing ? <CircularProgress size={20} /> : <AddCircleIcon />}
            onClick={handleAddCategory}
            disabled={processing || !newCategory.trim()}
            sx={{
              backgroundColor: '#264A67',
              color: '#fff',
              fontWeight: 'bold',
              px: 4,
              py: 1.5,
              borderRadius: 2,
              '&:hover': { 
                backgroundColor: '#1a365d',
                transform: 'translateY(-2px)'
              },
              '&:disabled': {
                backgroundColor: 'grey.400'
              }
            }}
          >
            {processing ? 'Ajout...' : 'Ajouter'}
          </Button>
        </Stack>
      </Paper>

      {/* Liste des catégories */}
      <Paper sx={{ p: 4, borderRadius: 3, boxShadow: 3 }}>
        <Typography variant="h6" sx={{ mb: 3, fontWeight: "bold", color: '#264A67' }}>
          📋 Liste des Catégories ({categories.length})
        </Typography>
        
        {categories.length === 0 ? (
          <Alert severity="info" sx={{ mb: 2 }}>
            Aucune catégorie disponible. Commencez par en créer une !
          </Alert>
        ) : (
          <List sx={{ bgcolor: 'background.paper', borderRadius: 2 }}>
            {categories.map(cat => (
              <ListItem
                key={cat.id}
                sx={{
                  border: '1px solid',
                  borderColor: 'grey.200',
                  borderRadius: 2,
                  mb: 1,
                  '&:hover': {
                    backgroundColor: 'grey.50',
                    borderColor: 'primary.main'
                  }
                }}
                secondaryAction={
                  <Stack direction="row" spacing={1}>
                    <Tooltip title="Modifier">
                      <IconButton 
                        edge="end" 
                        onClick={() => handleEditCategory(cat)}
                        disabled={processing}
                        sx={{ 
                          color: 'primary.main',
                          '&:hover': { backgroundColor: 'primary.light', color: 'white' }
                        }}
                      >
                        <EditIcon />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Supprimer">
                      <IconButton 
                        edge="end" 
                        onClick={() => handleDeleteCategory(cat.id, cat.name)}
                        disabled={processing}
                        sx={{ 
                          color: 'error.main',
                          '&:hover': { backgroundColor: 'error.light', color: 'white' }
                        }}
                      >
                        <DeleteIcon />
                      </IconButton>
                    </Tooltip>
                  </Stack>
                }
              >
                <ListItemText 
                  primary={
                    <Typography variant="h6" sx={{ fontWeight: 'medium' }}>
                      {cat.name}
                    </Typography>
                  } 
                  secondary={`ID: ${cat.id}`}
                />
              </ListItem>
            ))}
          </List>
        )}
      </Paper>

      {/* Dialogue de modification */}
      <Dialog open={dialogOpen} onClose={() => !processing && setDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ backgroundColor: '#264A67', color: 'white' }}>
          ✏️ Modifier la Catégorie
        </DialogTitle>
        <DialogContent sx={{ p: 3 }}>
          <TextField
            autoFocus
            label="Nom de la catégorie"
            value={editCategoryName}
            onChange={e => setEditCategoryName(e.target.value)}
            disabled={processing}
            fullWidth
            sx={{ mt: 2 }}
            onKeyPress={(e) => {
              if (e.key === 'Enter' && !processing && editCategoryName.trim()) {
                handleUpdateCategory();
              }
            }}
          />
        </DialogContent>
        <DialogActions sx={{ p: 3 }}>
          <Button 
            onClick={() => setDialogOpen(false)} 
            disabled={processing}
            sx={{ color: 'grey.600' }}
          >
            Annuler
          </Button>
          <Button
            variant="contained"
            onClick={handleUpdateCategory}
            disabled={processing || !editCategoryName.trim()}
            startIcon={processing ? <CircularProgress size={20} /> : null}
            sx={{
              backgroundColor: '#264A67',
              color: '#fff',
              fontWeight: 'bold',
              px: 4,
              '&:hover': { backgroundColor: '#1a365d' },
              '&:disabled': { backgroundColor: 'grey.400' }
            }}
          >
            {processing ? 'Enregistrement...' : 'Enregistrer'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default CategoryManager;