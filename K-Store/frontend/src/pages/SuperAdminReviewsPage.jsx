import React, { useEffect, useState, useContext, useCallback } from "react";
import axios from "axios";
import { UserContext } from "../Context/UserContext";
import {
  Box, Typography, Paper, Alert, Rating, Avatar, Stack, CircularProgress,
  Tabs, Tab, Button, IconButton, Tooltip, Divider, Fade, Chip,
  Card, CardContent, Grid, TextField, InputAdornment, Dialog,
  DialogTitle, DialogContent, DialogActions, Badge, LinearProgress
} from "@mui/material";
import {
  DeleteOutline as DeleteIcon,
  Refresh as RefreshIcon,
  Gavel as ModerationIcon,
  VerifiedUser as VerifiedIcon,
  WarningAmber as WarningIcon,
  ForumOutlined as ForumIcon,
  ThumbUp as ThumbUpIcon,
  ThumbDown as ThumbDownIcon,
  Edit as EditIcon,
  Search as SearchIcon,
  FilterList as FilterIcon,
  Sort as SortIcon,
  BarChart as ChartIcon,
  CheckCircle as CheckCircleIcon,
  Cancel as CancelIcon,
  Visibility as ViewIcon,
  Comment as CommentIcon,
  Star as StarIcon,
  StarBorder as StarBorderIcon,
  Flag as FlagIcon,
  Timer as TimerIcon,
  AutoGraph as AutoGraphIcon
} from '@mui/icons-material';
import { motion } from 'framer-motion';

const API_REVIEW_URL = import.meta.env.VITE_API_REVIEW_URL || 'http://localhost:8011';

// Composant Carte de Statistique Premium
const StatCard = ({ title, value, icon, color, subtitle, trend }) => {
  const [hovered, setHovered] = useState(false);

  return (
    <motion.div
      whileHover={{ y: -5 }}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Card
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        sx={{
          borderRadius: '20px',
          border: `1px solid ${color}20`,
          background: 'linear-gradient(135deg, #FFFFFF 0%, #F8FAFF 100%)',
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          position: 'relative',
          overflow: 'hidden',
          '&:hover': {
            boxShadow: `0 20px 40px ${color}15`,
            transform: 'translateY(-4px)'
          }
        }}
      >
        <Box
          sx={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: '4px',
            background: `linear-gradient(90deg, ${color}, ${color}80)`,
            transform: hovered ? 'scaleX(1)' : 'scaleX(0)',
            transition: 'transform 0.3s ease'
          }}
        />
        <CardContent sx={{ p: 3 }}>
          <Stack direction="row" alignItems="flex-start" justifyContent="space-between" spacing={2}>
            <Box sx={{ flex: 1 }}>
              <Typography variant="caption" sx={{
                color: '#707EAE',
                fontWeight: 700,
                textTransform: 'uppercase',
                display: 'block',
                letterSpacing: '0.5px',
                fontSize: '0.7rem'
              }}>
                {title}
              </Typography>
              <Typography variant="h3" sx={{
                color: '#1B2559',
                fontWeight: 900,
                my: 1,
                background: `linear-gradient(135deg, ${color}, ${color}80)`,
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent'
              }}>
                {value}
              </Typography>
              {subtitle && (
                <Typography variant="body2" sx={{
                  color: '#A3AED0',
                  fontWeight: 500,
                  fontSize: '0.85rem'
                }}>
                  {subtitle}
                </Typography>
              )}
            </Box>

            <Box sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 60,
              height: 60,
              borderRadius: '16px',
              background: `linear-gradient(135deg, ${color}10, ${color}05)`,
              color: color,
              transition: 'all 0.3s ease',
              transform: hovered ? 'scale(1.1) rotate(5deg)' : 'scale(1)',
              border: `1px solid ${color}20`
            }}>
              {icon}
            </Box>
          </Stack>
        </CardContent>
      </Card>
    </motion.div>
  );
};

// Composant Carte d'Avis Premium
const ReviewCard = ({ review, onDelete, onApprove, onReject, token }) => {
  const [hovered, setHovered] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);

  const id = review.id || review.review_id;
  const rating = review.rating || 0;
  const isCritical = rating <= 2;
  const isVerified = review.is_verified || review.user?.is_verified;
  const userName = review.user_name || review.user?.username || "Anonyme";
  const productName = review.product_name || review.product?.name || "Produit inconnu";
  const comment = review.comment || "Aucun commentaire";
  const createdAt = review.created_at || review.date_created;

  const getSeverityColor = () => {
    if (rating <= 1) return '#EE5D50'; // Très mauvais
    if (rating <= 2) return '#FFB547'; // Mauvais
    if (rating <= 3) return '#00BCD4'; // Moyen
    if (rating <= 4) return '#05CD99'; // Bon
    return '#4318FF'; // Excellent
  };

  const severityColor = getSeverityColor();
  const severityText = rating <= 2 ? "Critique" : rating <= 3 ? "À améliorer" : "Positif";

  return (
    <>
      <motion.div
        whileHover={{ scale: 1.02 }}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <Paper
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          sx={{
            p: 3,
            borderRadius: '20px',
            background: 'linear-gradient(135deg, #FFFFFF 0%, #F8FAFF 100%)',
            border: `1px solid ${severityColor}20`,
            transition: 'all 0.3s ease',
            position: 'relative',
            overflow: 'hidden',
            cursor: 'pointer',
            '&:hover': {
              borderColor: severityColor,
              boxShadow: `0 20px 40px ${severityColor}15`
            }
          }}
          onClick={() => setDialogOpen(true)}
        >
          {/* Effet de fond animé */}
          <Box
            sx={{
              position: 'absolute',
              top: 0,
              right: 0,
              width: '100px',
              height: '100px',
              background: `radial-gradient(circle, ${severityColor}10 0%, transparent 70%)`,
              opacity: hovered ? 0.5 : 0.2,
              transition: 'opacity 0.3s ease'
            }}
          />

          <Stack spacing={2}>
            {/* Header avec avatar et actions */}
            <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
              <Stack direction="row" spacing={2} alignItems="center">
                <Avatar
                  sx={{
                    width: 56,
                    height: 56,
                    fontWeight: 800,
                    bgcolor: severityColor,
                    fontSize: '1.2rem',
                    transition: 'all 0.3s ease',
                    transform: hovered ? 'scale(1.1)' : 'scale(1)'
                  }}
                >
                  {userName.charAt(0).toUpperCase()}
                </Avatar>
                <Box>
                  <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 0.5 }}>
                    <Typography variant="h6" sx={{ fontWeight: 800, color: '#1B2559' }}>
                      {userName}
                    </Typography>
                    {isVerified && (
                      <Tooltip title="Utilisateur vérifié">
                        <VerifiedIcon sx={{ fontSize: 18, color: '#05CD99' }} />
                      </Tooltip>
                    )}
                  </Stack>
                  <Typography variant="caption" sx={{ color: '#A3AED0', display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <TimerIcon sx={{ fontSize: 12 }} />
                    {createdAt ? new Date(createdAt).toLocaleDateString('fr-FR', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric'
                    }) : 'Date inconnue'}
                  </Typography>
                </Box>
              </Stack>

              <Stack direction="row" spacing={1}>
                {rating <= 2 && (
                  <Tooltip title="Supprimer">
                    <IconButton
                      size="small"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDelete(id);
                      }}
                      sx={{
                        bgcolor: '#EE5D5010',
                        color: '#EE5D50',
                        '&:hover': { bgcolor: '#EE5D50', color: '#FFFFFF' }
                      }}
                    >
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                )}
                <Tooltip title="Actions rapides">
                  <Chip
                    icon={rating <= 2 ? <WarningIcon /> : <CheckCircleIcon />}
                    label={severityText}
                    size="small"
                    sx={{
                      bgcolor: `${severityColor}15`,
                      color: severityColor,
                      fontWeight: 700,
                      fontSize: '0.7rem',
                      borderRadius: '8px'
                    }}
                  />
                </Tooltip>
              </Stack>
            </Stack>

            {/* Rating et produit */}
            <Box>
              <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 1 }}>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  {[...Array(5)].map((_, index) => (
                    <Box
                      key={index}
                      sx={{
                        color: index < rating ? severityColor : '#E0E5F2',
                        fontSize: '1.2rem'
                      }}
                    >
                      {index < rating ? <StarIcon /> : <StarBorderIcon />}
                    </Box>
                  ))}
                </Box>
                <Typography variant="body2" sx={{ fontWeight: 700, color: severityColor }}>
                  {rating}/5
                </Typography>
              </Stack>
              <Typography variant="caption" sx={{ color: '#707EAE', fontWeight: 600 }}>
                SUR : {productName}
              </Typography>
            </Box>

            {/* Commentaire */}
            <Paper
              sx={{
                p: 2,
                bgcolor: '#F8FAFF',
                borderRadius: '12px',
                borderLeft: `4px solid ${severityColor}`,
                transition: 'all 0.3s ease',
                transform: hovered ? 'translateX(4px)' : 'translateX(0)'
              }}
            >
              <Typography variant="body1" sx={{
                color: '#2B3674',
                lineHeight: 1.6,
                display: '-webkit-box',
                WebkitLineClamp: 2,
                WebkitBoxOrient: 'vertical',
                overflow: 'hidden'
              }}>
                "{comment}"
              </Typography>
            </Paper>

            {/* Footer avec indicateurs */}
            <Stack direction="row" justifyContent="space-between" alignItems="center">
              <Stack direction="row" spacing={2}>
                {review.helpful_count > 0 && (
                  <Tooltip title="Avis utile">
                    <Chip
                      icon={<ThumbUpIcon />}
                      label={review.helpful_count}
                      size="small"
                      sx={{
                        bgcolor: '#05CD9910',
                        color: '#05CD99',
                        fontSize: '0.7rem'
                      }}
                    />
                  </Tooltip>
                )}
                {review.reports_count > 0 && (
                  <Tooltip title="Signalements">
                    <Chip
                      icon={<FlagIcon />}
                      label={review.reports_count}
                      size="small"
                      sx={{
                        bgcolor: '#EE5D5010',
                        color: '#EE5D50',
                        fontSize: '0.7rem'
                      }}
                    />
                  </Tooltip>
                )}
              </Stack>

              <Tooltip title="Voir détails">
                <IconButton
                  size="small"
                  onClick={(e) => {
                    e.stopPropagation();
                    setDialogOpen(true);
                  }}
                  sx={{
                    bgcolor: '#4318FF10',
                    color: '#4318FF',
                    '&:hover': { bgcolor: '#4318FF', color: '#FFFFFF' }
                  }}
                >
                  <ViewIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            </Stack>
          </Stack>
        </Paper>
      </motion.div>

      {/* Dialog de détails */}
      <Dialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: '24px',
            background: 'linear-gradient(135deg, #FFFFFF 0%, #F8FAFF 100%)'
          }
        }}
      >
        <DialogTitle sx={{
          bgcolor: '#F8FAFF',
          borderBottom: '1px solid #E0E5F2',
          fontWeight: 800,
          color: '#1B2559',
          py: 3
        }}>
          <Stack direction="row" alignItems="center" spacing={2}>
            <ForumIcon sx={{ color: '#4318FF' }} />
            <span>Détails de l'Avis</span>
          </Stack>
        </DialogTitle>

        <DialogContent sx={{ p: 4 }}>
          <Stack spacing={4}>
            {/* Header */}
            <Stack direction="row" spacing={3} alignItems="center">
              <Avatar
                sx={{
                  width: 80,
                  height: 80,
                  fontWeight: 800,
                  bgcolor: severityColor,
                  fontSize: '1.8rem'
                }}
              >
                {userName.charAt(0).toUpperCase()}
              </Avatar>

              <Box sx={{ flex: 1 }}>
                <Stack direction="row" alignItems="center" spacing={2} sx={{ mb: 1 }}>
                  <Typography variant="h5" sx={{ fontWeight: 800, color: '#1B2559' }}>
                    {userName}
                  </Typography>
                  {isVerified && (
                    <Chip
                      icon={<VerifiedIcon />}
                      label="Vérifié"
                      size="small"
                      sx={{
                        bgcolor: '#05CD9915',
                        color: '#05CD99',
                        fontWeight: 700
                      }}
                    />
                  )}
                </Stack>

                <Typography variant="body2" sx={{ color: '#A3AED0', mb: 1 }}>
                  {review.user_email || "Email non disponible"}
                </Typography>

                <Stack direction="row" spacing={3}>
                  <Box>
                    <Typography variant="caption" sx={{ color: '#707EAE', fontWeight: 600 }}>
                      DATE
                    </Typography>
                    <Typography sx={{ color: '#1B2559', fontWeight: 600 }}>
                      {createdAt ? new Date(createdAt).toLocaleDateString('fr-FR', {
                        weekday: 'long',
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric'
                      }) : 'Inconnue'}
                    </Typography>
                  </Box>
                  <Box>
                    <Typography variant="caption" sx={{ color: '#707EAE', fontWeight: 600 }}>
                      PRODUIT
                    </Typography>
                    <Typography sx={{ color: '#1B2559', fontWeight: 600 }}>
                      {productName}
                    </Typography>
                  </Box>
                </Stack>
              </Box>
            </Stack>

            {/* Rating détaillé */}
            <Paper sx={{
              p: 3,
              bgcolor: '#F8FAFF',
              borderRadius: '16px',
              border: '1px solid #E0E5F2'
            }}>
              <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
                <Typography variant="h6" sx={{ fontWeight: 800, color: '#1B2559' }}>
                  Évaluation
                </Typography>
                <Chip
                  label={severityText}
                  sx={{
                    bgcolor: `${severityColor}15`,
                    color: severityColor,
                    fontWeight: 800,
                    fontSize: '0.9rem'
                  }}
                />
              </Stack>

              <Stack direction="row" alignItems="center" spacing={3}>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  {[...Array(5)].map((_, index) => (
                    <Box
                      key={index}
                      sx={{
                        color: index < rating ? severityColor : '#E0E5F2',
                        fontSize: '2.5rem',
                        mx: 0.5
                      }}
                    >
                      {index < rating ? <StarIcon /> : <StarBorderIcon />}
                    </Box>
                  ))}
                </Box>
                <Typography variant="h2" sx={{
                  fontWeight: 900,
                  background: `linear-gradient(135deg, ${severityColor}, ${severityColor}80)`,
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent'
                }}>
                  {rating}/5
                </Typography>
              </Stack>
            </Paper>

            {/* Commentaire complet */}
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 800, color: '#1B2559', mb: 2 }}>
                Commentaire
              </Typography>
              <Paper sx={{
                p: 3,
                bgcolor: '#F8FAFF',
                borderRadius: '16px',
                borderLeft: '4px solid #4318FF'
              }}>
                <Typography sx={{ color: '#2B3674', lineHeight: 1.8, fontSize: '1.1rem' }}>
                  "{comment}"
                </Typography>
              </Paper>
            </Box>

            {/* Métriques supplémentaires */}
            <Grid container spacing={3}>
              <Grid item xs={6}>
                <Paper sx={{ p: 2, borderRadius: '12px', bgcolor: '#F8FAFF' }}>
                  <Typography variant="caption" sx={{ color: '#707EAE', fontWeight: 600 }}>
                    UTILES
                  </Typography>
                  <Typography variant="h4" sx={{ fontWeight: 900, color: '#05CD99' }}>
                    {review.helpful_count || 0}
                  </Typography>
                </Paper>
              </Grid>
              <Grid item xs={6}>
                <Paper sx={{ p: 2, borderRadius: '12px', bgcolor: '#F8FAFF' }}>
                  <Typography variant="caption" sx={{ color: '#707EAE', fontWeight: 600 }}>
                    SIGNALEMENTS
                  </Typography>
                  <Typography variant="h4" sx={{ fontWeight: 900, color: '#EE5D50' }}>
                    {review.reports_count || 0}
                  </Typography>
                </Paper>
              </Grid>
            </Grid>
          </Stack>
        </DialogContent>

        <DialogActions sx={{
          p: 3,
          borderTop: '1px solid #E0E5F2',
          bgcolor: '#F8FAFF'
        }}>
          <Button
            onClick={() => setDialogOpen(false)}
            sx={{
              borderRadius: '12px',
              px: 3,
              border: '1px solid #E0E5F2'
            }}
          >
            Fermer
          </Button>
          <Stack direction="row" spacing={2}>
            <Button
              variant="contained"
              color="error"
              startIcon={<DeleteIcon />}
              onClick={() => {
                onDelete(id);
                setDialogOpen(false);
              }}
              sx={{
                borderRadius: '12px',
                px: 3,
                background: 'linear-gradient(135deg, #EE5D50, #FF6B6B)',
                '&:hover': {
                  background: 'linear-gradient(135deg, #FF6B6B, #EE5D50)'
                }
              }}
            >
              Supprimer
            </Button>
            <Button
              variant="contained"
              startIcon={<CheckCircleIcon />}
              onClick={() => {
                onApprove?.(id);
                setDialogOpen(false);
              }}
              sx={{
                borderRadius: '12px',
                px: 3,
                background: 'linear-gradient(135deg, #05CD99, #00C9A7)',
                '&:hover': {
                  background: 'linear-gradient(135deg, #00C9A7, #05CD99)'
                }
              }}
            >
              Approuver
            </Button>
          </Stack>
        </DialogActions>
      </Dialog>
    </>
  );
};

const SuperAdminReviewsPage = () => {
  const { user, isSuperAdmin, token } = useContext(UserContext);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [currentTab, setCurrentTab] = useState(0);
  const [searchTerm, setSearchTerm] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const [stats, setStats] = useState({
    total: 0,
    averageRating: 0,
    critical: 0,
    verified: 0
  });

  const fetchReviews = useCallback(async (tabIndex = currentTab) => {
    if (!isSuperAdmin) return;

    setRefreshing(true);
    setError("");
    try {
      const activeToken = token || user?.token || user?.token_access;
      const endpoint = tabIndex === 0
        ? `${API_REVIEW_URL}/api/super-admin/reviews/all`
        : `${API_REVIEW_URL}/api/admin/reviews/moderation?rating_max=2`;

      const res = await axios.get(endpoint, {
        headers: { Authorization: `Bearer ${activeToken}` }
      });

      const data = tabIndex === 1 ? (res.data.moderation_queue || []) : (res.data || []);
      setReviews(data);

      // Calcul des statistiques
      if (tabIndex === 0) {
        const total = data.length;
        const critical = data.filter(r => (r.rating || 0) <= 2).length;
        const verified = data.filter(r => r.is_verified || r.user?.is_verified).length;
        const avgRating = data.reduce((sum, r) => sum + (r.rating || 0), 0) / (total || 1);

        setStats({
          total,
          averageRating: avgRating.toFixed(1),
          critical,
          verified
        });
      }
    } catch (err) {
      setError("Le microservice de gestion des avis ne répond pas. Vérifiez le port 8011.");
      console.error("Fetch error:", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [token, user, currentTab, isSuperAdmin]);

  useEffect(() => {
    if (isSuperAdmin) fetchReviews();
  }, [fetchReviews, isSuperAdmin]);

  const handleDeleteReview = async (reviewId) => {
    if (!window.confirm("Êtes-vous sûr de vouloir supprimer cet avis ? Cette action est irréversible.")) return;
    try {
      const activeToken = token || user?.token || user?.token_access;
      await axios.delete(`${API_REVIEW_URL}/api/admin/review/${reviewId}`, {
        headers: { Authorization: `Bearer ${activeToken}` }
      });
      setReviews(prev => prev.filter(r => (r.id || r.review_id) !== reviewId));

      // Mettre à jour les stats
      setStats(prev => ({
        ...prev,
        total: prev.total - 1
      }));
    } catch (err) {
      alert("Erreur lors de la suppression.");
    }
  };

  const handleApproveReview = async (reviewId) => {
    try {
      const activeToken = token || user?.token || user?.token_access;
      await axios.put(`${API_REVIEW_URL}/api/admin/review/${reviewId}/approve`, {}, {
        headers: { Authorization: `Bearer ${activeToken}` }
      });
      // Retirer de la modération si on est dans l'onglet modération
      if (currentTab === 1) {
        setReviews(prev => prev.filter(r => (r.id || r.review_id) !== reviewId));
      }
    } catch (err) {
      alert("Erreur lors de l'approbation.");
    }
  };

  // Filtrer les avis
  const filteredReviews = reviews.filter(review => {
    const userName = review.user_name || review.user?.username || "";
    const productName = review.product_name || review.product?.name || "";
    const comment = review.comment || "";

    return (
      userName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      productName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      comment.toLowerCase().includes(searchTerm.toLowerCase())
    );
  });

  if (!isSuperAdmin) {
    return (
      <Box sx={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: 'calc(100vh - 200px)'
      }}>
        <Alert
          severity="error"
          sx={{
            borderRadius: '20px',
            p: 4,
            maxWidth: '500px'
          }}
        >
          <Typography variant="h6" sx={{ fontWeight: 800, mb: 1 }}>
            Accès Restreint
          </Typography>
          <Typography>
            Seuls les Super-Administrateurs peuvent accéder à cette page.
          </Typography>
        </Alert>
      </Box>
    );
  }

  if (loading) {
    return (
      <Box sx={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: 'calc(100vh - 200px)',
        flexDirection: 'column',
        gap: 3
      }}>
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
        >
          <CircularProgress
            size={60}
            thickness={4}
            sx={{
              color: '#4318FF'
            }}
          />
        </motion.div>
        <Typography variant="h6" sx={{
          color: '#1B2559',
          fontWeight: 600,
          textAlign: 'center'
        }}>
          Chargement des avis...
        </Typography>
        <Typography variant="body2" sx={{
          color: '#A3AED0',
          maxWidth: '400px',
          textAlign: 'center'
        }}>
          Récupération des retours clients
        </Typography>
      </Box>
    );
  }

  return (
    <Fade in={!loading} timeout={500}>
      <Box sx={{ maxWidth: '100%', m: '0 auto', px: { xs: 2, sm: 3, md: 4 } }}>
        {/* Header Premium avec animations */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <Stack
            direction={{ xs: 'column', md: 'row' }}
            justifyContent="space-between"
            alignItems={{ xs: 'flex-start', md: 'center' }}
            spacing={3}
            sx={{ mb: 5, pt: 2 }}
          >
            <Box>
              <Typography variant="h3" sx={{
                fontWeight: 900,
                color: '#1B2559',
                letterSpacing: '-0.5px',
                fontSize: { xs: '2rem', md: '2.5rem' },
                background: 'linear-gradient(135deg, #1B2559, #4318FF)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent'
              }}>
                Modération des Avis
              </Typography>
              <Typography variant="body1" sx={{
                color: '#707EAE',
                fontWeight: 500,
                maxWidth: '600px',
                mt: 1
              }}>
                Surveillez et gérez les retours clients pour maintenir la qualité
              </Typography>
            </Box>

            <Stack direction="row" spacing={2} alignItems="center">
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Paper
                  elevation={0}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1.5,
                    px: 3,
                    py: 1.5,
                    borderRadius: '16px',
                    background: 'linear-gradient(135deg, #4318FF10, #4318FF05)',
                    border: '2px solid #4318FF20',
                    minWidth: '250px'
                  }}
                >
                  <ForumIcon sx={{
                    color: '#4318FF',
                    fontSize: 28
                  }} />
                  <Box>
                    <Typography sx={{
                      color: '#4318FF',
                      fontWeight: 800,
                      fontSize: '0.9rem',
                      textTransform: 'uppercase'
                    }}>
                      AVIS EN ATTENTE
                    </Typography>
                    <Typography sx={{
                      color: '#1B2559',
                      fontSize: '1.5rem',
                      fontWeight: 900
                    }}>
                      {currentTab === 1 ? reviews.length : stats.critical}
                    </Typography>
                  </Box>
                </Paper>
              </motion.div>

              <motion.div
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
              >
                <Tooltip title="Rafraîchir les données">
                  <IconButton
                    onClick={() => fetchReviews()}
                    disabled={refreshing}
                    sx={{
                      bgcolor: '#4318FF10',
                      color: '#4318FF',
                      width: 48,
                      height: 48,
                      borderRadius: '14px',
                      '&:hover': {
                        bgcolor: '#4318FF',
                        color: '#FFFFFF'
                      }
                    }}
                  >
                    <RefreshIcon sx={{
                      animation: refreshing ? 'spin 0.5s linear infinite' : 'none',
                      '@keyframes spin': {
                        '0%': { transform: 'rotate(0deg)' },
                        '100%': { transform: 'rotate(360deg)' }
                      }
                    }} />
                  </IconButton>
                </Tooltip>
              </motion.div>
            </Stack>
          </Stack>
        </motion.div>

        {/* Statistiques */}
        {currentTab === 0 && (
          <Grid container spacing={3} sx={{ mb: 5 }}>
            {[
              {
                title: "Total Avis",
                value: stats.total,
                icon: <ForumIcon sx={{ fontSize: 28 }} />,
                color: "#4318FF",
                subtitle: "Tous les retours"
              },
              {
                title: "Note Moyenne",
                value: `${stats.averageRating}/5`,
                icon: <StarIcon sx={{ fontSize: 28 }} />,
                color: "#05CD99",
                subtitle: "Satisfaction globale"
              },
              {
                title: "Avis Critiques",
                value: stats.critical,
                icon: <WarningIcon sx={{ fontSize: 28 }} />,
                color: "#EE5D50",
                subtitle: "Requièrent attention"
              },
              {
                title: "Vérifiés",
                value: stats.verified,
                icon: <VerifiedIcon sx={{ fontSize: 28 }} />,
                color: "#FFB547",
                subtitle: "Acheteurs confirmés"
              }
            ].map((stat, index) => (
              <Grid item xs={12} sm={6} lg={3} key={index}>
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.1 }}
                >
                  <StatCard {...stat} />
                </motion.div>
              </Grid>
            ))}
          </Grid>
        )}

        {/* Tabs Premium */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <Paper sx={{
            p: 2,
            mb: 4,
            borderRadius: '20px',
            bgcolor: '#F8FAFF',
            border: '1px solid #E0E5F2'
          }}>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems="center" justifyContent="space-between">
              <Tabs
                value={currentTab}
                onChange={(e, v) => {
                  setCurrentTab(v);
                  fetchReviews(v);
                }}
                sx={{
                  '& .MuiTabs-indicator': {
                    height: 3,
                    borderRadius: '3px 3px 0 0',
                    bgcolor: '#4318FF'
                  },
                  '& .MuiTab-root': {
                    fontWeight: 700,
                    textTransform: 'none',
                    fontSize: '1rem',
                    borderRadius: '12px',
                    minHeight: '48px',
                    '&.Mui-selected': {
                      bgcolor: '#4318FF10',
                      color: '#4318FF'
                    }
                  }
                }}
              >
                <Tab
                  icon={<ForumIcon sx={{ fontSize: 20 }} />}
                  iconPosition="start"
                  label={
                    <Stack direction="row" alignItems="center" spacing={1}>
                      <span>Flux Global</span>
                      {stats.total > 0 && (
                        <Chip
                          label={stats.total}
                          size="small"
                          sx={{ height: '20px', fontSize: '0.7rem' }}
                        />
                      )}
                    </Stack>
                  }
                />
                <Tab
                  icon={<ModerationIcon sx={{ fontSize: 20 }} />}
                  iconPosition="start"
                  label={
                    <Stack direction="row" alignItems="center" spacing={1}>
                      <span>Modération</span>
                      {stats.critical > 0 && (
                        <Chip
                          label={stats.critical}
                          size="small"
                          sx={{
                            height: '20px',
                            fontSize: '0.7rem',
                            bgcolor: '#EE5D50',
                            color: '#FFFFFF'
                          }}
                        />
                      )}
                    </Stack>
                  }
                />
              </Tabs>

              <TextField
                placeholder="Rechercher un avis..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                size="small"
                sx={{
                  width: { xs: '100%', sm: '300px' },
                  '& .MuiOutlinedInput-root': {
                    borderRadius: '12px',
                    bgcolor: '#FFFFFF'
                  }
                }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon sx={{ color: '#A3AED0' }} />
                    </InputAdornment>
                  )
                }}
              />
            </Stack>
          </Paper>
        </motion.div>

        {error && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            <Alert
              severity="error"
              sx={{
                mb: 3,
                borderRadius: '16px',
                border: '1px solid #EE5D5020'
              }}
              action={
                <Button color="inherit" size="small" onClick={fetchReviews}>
                  Réessayer
                </Button>
              }
            >
              {error}
            </Alert>
          </motion.div>
        )}

        {/* Liste des avis */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.3 }}
        >
          {filteredReviews.length === 0 ? (
            <Paper sx={{
              p: 8,
              textAlign: 'center',
              borderRadius: '20px',
              bgcolor: '#F8FAFF',
              border: '2px dashed #E0E5F2'
            }}>
              <ForumIcon sx={{ fontSize: 64, color: '#E0E5F2', mb: 2 }} />
              <Typography variant="h6" sx={{ color: '#A3AED0', mb: 1 }}>
                {searchTerm ? "Aucun avis trouvé" : "Aucun avis à afficher"}
              </Typography>
              <Typography variant="body2" sx={{ color: '#A3AED0' }}>
                {searchTerm ? "Essayez avec d'autres termes de recherche" :
                  currentTab === 0 ? "Les avis apparaîtront ici" : "Aucun avis en attente de modération"}
              </Typography>
            </Paper>
          ) : (
            <Grid container spacing={3}>
              {filteredReviews.map((review, index) => (
                <Grid item xs={12} key={review.id || review.review_id || index}>
                  <ReviewCard
                    review={review}
                    onDelete={handleDeleteReview}
                    onApprove={currentTab === 1 ? handleApproveReview : null}
                    token={token}
                  />
                </Grid>
              ))}
            </Grid>
          )}
        </motion.div>

        {/* Footer avec résumé */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
        >
          <Paper sx={{
            mt: 4,
            p: 3,
            borderRadius: '20px',
            bgcolor: '#F8FAFF',
            border: '1px solid #E0E5F2'
          }}>
            <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={2}>
              <Box>
                <Typography variant="body2" sx={{ color: '#707EAE' }}>
                  <Box component="span" sx={{ fontWeight: 700, color: '#4318FF' }}>
                    {filteredReviews.length}
                  </Box> avis affichés sur {reviews.length} total
                </Typography>
                <Typography variant="caption" sx={{ color: '#A3AED0' }}>
                  Dernière mise à jour: {new Date().toLocaleTimeString('fr-FR')}
                </Typography>
              </Box>
              <Chip
                icon={<AutoGraphIcon />}
                label="Analyse des sentiments"
                variant="outlined"
                sx={{
                  borderColor: '#4318FF',
                  color: '#4318FF',
                  fontWeight: 600
                }}
              />
            </Stack>
          </Paper>
        </motion.div>
      </Box>
    </Fade>
  );
};

export default SuperAdminReviewsPage;