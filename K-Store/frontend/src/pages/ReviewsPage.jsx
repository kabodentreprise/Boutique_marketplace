import React, { useEffect, useState, useContext } from "react";
import axios from "axios";
import { UserContext } from "../Context/UserContext";
import { Box, Typography, Paper, Alert, Rating, Avatar, Stack, CircularProgress } from "@mui/material";

const API_REVIEW_URL = import.meta.env.VITE_API_REVIEW_URL;

const ReviewsPage = () => {
  const { user, isSuperAdmin } = useContext(UserContext);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchAllReviews = async () => {
      try {
        const res = await axios.get(`${API_REVIEW_URL}/api/super-admin/reviews/all`, {
          headers: { Authorization: `Bearer ${user?.token}` }
        });
        setReviews(res.data);
      } catch (err) {
        console.error("Erreur loading reviews:", err);
        setError("Impossible de charger les avis.");
      } finally {
        setLoading(false);
      }
    };

    if (isSuperAdmin) {
      fetchAllReviews();
    }
  }, [user, isSuperAdmin]);

  if (!isSuperAdmin) {
    return <Alert severity="error">Accès réservé au super administrateur.</Alert>;
  }

  return (
    <Box sx={{ maxWidth: 900, mx: "auto", mt: 4, px: 2 }}>
      <Typography variant="h4" sx={{ mb: 4, fontWeight: "bold", color: '#264A67' }}>
        Tous les avis utilisateurs
      </Typography>

      {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', my: 5 }}>
          <CircularProgress />
        </Box>
      ) : reviews.length === 0 ? (
        <Typography>Aucun avis trouvé.</Typography>
      ) : (
        <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
          {reviews.map((rev) => (
            <Paper key={rev.id} sx={{ p: 3, borderRadius: 2, boxShadow: 2 }}>
              <Box sx={{ display: "flex", justifyContent: "space-between", mb: 2 }}>
                <Typography variant="h6" sx={{ fontWeight: "bold", color: "#333" }}>
                  Produit : {rev.product_name}
                </Typography>
                <Typography variant="caption" sx={{ color: "#666" }}>
                  {new Date(rev.created_at).toLocaleDateString()}
                </Typography>
              </Box>

              <Stack direction="row" spacing={2} alignItems="flex-start">
                <Avatar
                  src={rev.user_profile_photo || "/default-avatar.png"}
                  alt={rev.user_name}
                  sx={{ width: 50, height: 50, bgcolor: "#264A67" }}
                >
                  {rev.user_name?.charAt(0)}
                </Avatar>
                <Box sx={{ flex: 1 }}>
                  <Typography variant="subtitle1" sx={{ fontWeight: "bold" }}>
                    {rev.user_name}
                  </Typography>
                  <Rating value={rev.rating} readOnly size="small" sx={{ my: 0.5 }} />
                  <Typography variant="body1" sx={{ mt: 1, color: "#444" }}>
                    {rev.comment}
                  </Typography>
                </Box>
              </Stack>
            </Paper>
          ))}
        </Box>
      )}
    </Box>
  );
};

export default ReviewsPage;
