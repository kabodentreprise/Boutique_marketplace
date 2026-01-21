import React, { useEffect, useState, useContext } from "react";
import { UserContext } from "../Context/UserContext";
import {
  Box,
  Typography,
  TextField,
  Select,
  MenuItem,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  CircularProgress,
  Alert,
  IconButton
} from "@mui/material";
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';

const VILLES_BENIN = [
  "Cotonou", "Porto-Novo", "Parakou", "Djougou", "Bohicon", "Kandi",
  "Abomey", "Natitingou", "Ouidah", "Lokossa", "Abomey-Calavi", "Savalou",
  "Malanville", "Pobè", "Kétou", "Sakété", "Comè", "Bembèrèkè", "Banikoara"
];

const AdminPrixLivraisonPage = () => {
  const { token, user } = useContext(UserContext);
  const [prixVilles, setPrixVilles] = useState({});
  const [prixIds, setPrixIds] = useState({});
  const [loading, setLoading] = useState(true);
  const [ville, setVille] = useState("");
  const [prix, setPrix] = useState("");
  const [editId, setEditId] = useState(null);
  const [message, setMessage] = useState("");
  const [deleting, setDeleting] = useState(null);

  const API_LIVRAISON_URL = import.meta.env.VITE_API_LIVRAISON_URL || "";

  // Charger les prix existants
  const fetchPrixLivraison = () => {
    setLoading(true);
    fetch(`${API_LIVRAISON_URL}/api/admin/prixlivraison/`, {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(prixList => {
        const prixMap = {};
        const idMap = {};
        (prixList || []).forEach(item => {
          prixMap[item.ville] = item.prix;
          idMap[item.ville] = item.id;
        });
        setPrixVilles(prixMap);
        setPrixIds(idMap);
      })
      .catch(() => {
        setPrixVilles({});
        setPrixIds({});
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (!token) return;
    fetchPrixLivraison();
    // eslint-disable-next-line
  }, [token, API_LIVRAISON_URL]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    if (!ville || !prix) {
      setMessage("Veuillez sélectionner une ville et saisir un prix.");
      return;
    }
    let payload;
    let url;
    let method;
    if (editId) {
      // Modification : on n'envoie que prix et id_utilisateur
      payload = {
        prix: Number(prix),
        id_utilisateur: user?.id || "ADMIN_ID"
      };
      url = `${API_LIVRAISON_URL}/api/admin/prixlivraison/${editId}`;
      method = "PUT";
    } else {
      // Création : on envoie ville, prix, id_utilisateur
      payload = {
        ville,
        prix: Number(prix),
        id_utilisateur: user?.id || "ADMIN_ID"
      };
      url = `${API_LIVRAISON_URL}/api/admin/prixlivraison/`;
      method = "POST";
    }
    try {
      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });
      if (!response.ok) throw new Error();
      fetchPrixLivraison(); // recharge la liste pour éviter les doublons
      setMessage(`Prix enregistré pour ${ville} !`);
      setVille("");
      setPrix("");
      setEditId(null);
    } catch {
      setMessage("Erreur lors de l'enregistrement.");
    }
  };

  // Handler pour la modification
  const handleEdit = (villeEdit) => {
    setVille(villeEdit);
    setPrix(prixVilles[villeEdit]);
    setEditId(prixIds[villeEdit]);
  };

  // Handler pour la suppression
  const handleDelete = async (villeDelete) => {
    if (!window.confirm(`Supprimer le prix de livraison pour ${villeDelete} ?`)) return;
    setDeleting(villeDelete);
    try {
      const id = prixIds[villeDelete];
      const response = await fetch(`${API_LIVRAISON_URL}/api/admin/prixlivraison/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!response.ok) throw new Error();
      fetchPrixLivraison();
      setMessage(`Prix supprimé pour ${villeDelete}.`);
      if (editId === id) {
        setVille("");
        setPrix("");
        setEditId(null);
      }
    } catch {
      setMessage("Erreur lors de la suppression.");
    } finally {
      setDeleting(null);
    }
  };

  // Annuler la modification
  const handleCancelEdit = () => {
    setVille("");
    setPrix("");
    setEditId(null);
  };

  if (loading) {
    return (
      <Box sx={{ mt: 4, display: 'flex', justifyContent: 'center' }}>
        <CircularProgress color="primary" />
      </Box>
    );
  }

  return (
    <Box sx={{ maxWidth: 900, mx: 'auto', py: 4 }}>
      <Typography variant="h4" sx={{ mb: 3, fontWeight: 'bold', color: '#264A67', textAlign: 'center' }}>
        Gestion des prix de livraison
      </Typography>
      <Box component="form" onSubmit={handleSubmit} sx={{ mb: 4, display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center' }}>
        <Select
          value={ville}
          onChange={e => setVille(e.target.value)}
          displayEmpty
          required
          sx={{ minWidth: 180, background: '#fff' }}
        >
          <MenuItem value="">Sélectionner une ville</MenuItem>
          {VILLES_BENIN.map(v => (
            <MenuItem key={v} value={v}>{v}</MenuItem>
          ))}
        </Select>
        <TextField
          label="Prix de livraison (FCFA)"
          type="number"
          min="0"
          value={prix}
          onChange={e => setPrix(e.target.value)}
          required
          sx={{ minWidth: 180, background: '#fff' }}
        />
        <Button type="submit" variant="contained" color="primary" sx={{ fontWeight: 'bold', background: '#264A67' }}>
          {editId ? "Modifier" : "Enregistrer"}
        </Button>
        {editId && (
          <Button type="button" onClick={handleCancelEdit} variant="outlined" color="secondary">
            Annuler
          </Button>
        )}
      </Box>
      {message && (
        <Alert severity={message.startsWith("Erreur") ? "error" : "success"} sx={{ mb: 3 }}>
          {message}
        </Alert>
      )}
      <Typography variant="h6" sx={{ mb: 2, color: '#264A67' }}>
        Prix enregistrés
      </Typography>
      <TableContainer component={Paper} sx={{ boxShadow: 3 }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Ville</TableCell>
              <TableCell>Prix de livraison (FCFA)</TableCell>
              <TableCell align="center">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {Object.entries(prixVilles).map(([v, p]) => (
              <TableRow key={v}>
                <TableCell>{v}</TableCell>
                <TableCell>{p}</TableCell>
                <TableCell align="center">
                  <IconButton onClick={() => handleEdit(v)} color="primary" title="Modifier" sx={{ mr: 1 }}>
                    <EditIcon />
                  </IconButton>
                  <IconButton
                    onClick={() => handleDelete(v)}
                    color="error"
                    title="Supprimer"
                    disabled={deleting === v}
                  >
                    <DeleteIcon />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
};

export default AdminPrixLivraisonPage;
