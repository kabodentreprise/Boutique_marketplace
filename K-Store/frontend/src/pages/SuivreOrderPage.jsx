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
  Button,
  Stack,
  Dialog,
  DialogContent,
  Stepper,
  Step,
  StepLabel,
  Backdrop,
  DialogTitle,
  DialogContentText,
  DialogActions,
  useMediaQuery
} from "@mui/material";
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import PaymentIcon from '@mui/icons-material/Payment';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import { FedaCheckoutButton } from "fedapay-reactjs";
import { generateInvoice } from "../utils/invoiceGenerator";

const ORDER_API_URL = import.meta.env.VITE_API_ORDER_URL;
const PAYEMENT_API_URL = import.meta.env.VITE_API_PAYEMENT_URL;
const FEDA_PUBLIC_KEY = import.meta.env.VITE_FEDAPAY_PUBLIC_KEY;

// Fonction utilitaire pour formater le statut
const getStatusDisplayName = (status) => {
  switch (status) {
    case 'en_attente': return 'En attente de paiement';
    case 'payé': return 'Payée';
    case 'prêt': return 'Prête à livrer';
    case 'en_chemin': return 'En chemin';
    case 'livré': return 'Livrée';
    case 'annulée': return 'Annulée';
    case 'remboursée': return 'Remboursée';
    default: return status;
  }
};

const SuivreOrderPages = () => {
  const { user, loading } = useContext(UserContext);
  const isMobile = useMediaQuery('(max-width:768px)');
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [fetching, setFetching] = useState(true);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [showSuccessDialog, setShowSuccessDialog] = useState(false);

  const fetchOrders = async () => {
    try {
      const res = await axios.get(`${ORDER_API_URL}/api/users/orders`, {
        headers: { Authorization: `Bearer ${user?.token}` }
      });
      // Trier par date décroissante
      const sortedOrders = res.data.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
      // Filter: Only show paid/processed orders
      setOrders(sortedOrders);
    } catch (err) {
      setError("Impossible de charger vos commandes.");
    } finally {
      setFetching(false);
    }
  };

  useEffect(() => {
    if (user?.token) {
      fetchOrders();
    }
  }, [user]);

  const savePayment = async (orderId, transactionId, status = 'pending', amount, customerPhone) => {
    setIsProcessingPayment(true);
    try {
      const paymentData = {
        order_id: orderId,
        status: status,
        transaction_id: String(transactionId),
        amount: Number(amount),
        customer_phone: customerPhone
      };

      await axios.post(`${PAYEMENT_API_URL}/api/payements/`, paymentData, {
        headers: { Authorization: `Bearer ${user?.token}` }
      });

      setIsProcessingPayment(false);

      setShowSuccessDialog(true);
      fetchOrders(); // Rafraîchir la liste

      // Fermeture automatique
      setTimeout(() => {
        setShowSuccessDialog(false);
      }, 3000);

    } catch (err) {
      setIsProcessingPayment(false);

      // Même si l'enregistrement échoue au front, le callback backend devrait gérer
      setSuccessMsg("Paiement effectué. Mise à jour en cours...");
      fetchOrders();
    }
  };

  const handleMarkAsDelivered = async (orderId) => {
    try {
      await axios.put(
        `${ORDER_API_URL}/api/users/orders/${orderId}/mark-delivered`,
        {},
        { headers: { Authorization: `Bearer ${user?.token}` } }
      );
      fetchOrders(); // Rafraîchir
      setError("");
    } catch (err) {
      setError("Impossible de confirmer la réception.");
    }
  };

  if (loading || fetching) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', flexDirection: 'column' }}>
        <CircularProgress size={60} sx={{ color: '#264A67' }} />
        <Typography variant="h6" sx={{ mt: 3, color: '#264A67' }}>
          Chargement de vos commandes...
        </Typography>
      </Box>
    );
  }

  if (!user) {
    return <Alert severity="error">Veuillez vous connecter pour suivre vos commandes.</Alert>;
  }

  // Filtrer les commandes non livrées (ou livrées récemment si on veut tout voir ?) 
  // Ici on garde la logique précédente : tout sauf livré, mais on peut vouloir tout voir.
  // Modif: Afficher tout, mais trié
  const activeOrders = orders;

  // Définition des étapes
  const steps = ['Payé', 'Prêt', 'En chemin', 'Livré'];

  const getActiveStep = (status) => {
    switch (status) {
      case 'payé': return 0; // Commencé
      case 'prêt': return 1;
      case 'en_chemin': return 2;
      case 'livré': return 3; // Fini
      default: return -1;
    }
  };

  return (
    <Box sx={{ maxWidth: 800, mx: "auto", mt: { xs: 2, md: 4 }, px: { xs: 1.5, md: 2 }, mb: { xs: 4, md: 0 } }}>
      <Typography variant="h4" sx={{ mb: 3, fontWeight: "bold", fontSize: { xs: '1.6rem', md: '2.125rem' } }}>
        Suivi de vos commandes
      </Typography>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      {successMsg && <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccessMsg("")}>{successMsg}</Alert>}

      {activeOrders.length === 0 ? (
        <Typography>Aucune commande trouvée.</Typography>
      ) : (
        <List>
          {activeOrders.map((order) => {
            const isPending = order.status === 'en_attente';
            const isCancelled = ['annulée', 'remboursée'].includes(order.status);
            const activeStep = getActiveStep(order.status);

            // Config FedaPay pour chaque commande en attente
            const checkoutOptions = {
              public_key: FEDA_PUBLIC_KEY,
              transaction: {
                amount: parseInt(order.total, 10),
                description: `Régularisation Commande #${order.id.slice(0, 8)}`,
                callback_url: `${PAYEMENT_API_URL}/api/callback`,
              },
              customer: {
                email: user.email,
                lastname: user.nom || 'Client',
                firstname: user.prenoms || 'K-Store',
              },
              currency: { iso: 'XOF' },
              onComplete(resp) {
                const status = resp?.status || resp?.transaction?.status || '';
                const approved = resp?.approved === true || ['approved', 'paid', 'success', 'pending'].includes(String(status).toLowerCase());
                const txId = resp?.id || resp?.transaction?.id;

                if (approved) {

                  setShowSuccessDialog(true); // Feedback immédiat

                  // Utilisation du téléphone du user si dispo
                  const customerPhone = user?.phone_number || user?.telephone || "00000000";
                  savePayment(order.id, txId, status, order.total, customerPhone);
                } else {
                  setError(`Paiement échoué: ${status}`);
                }
              }
            };

            return (
              <Paper key={order.id} sx={{ mb: 3, p: { xs: 2, md: 3 }, borderLeft: isPending ? '6px solid #ff9800' : (isCancelled ? '6px solid #f44336' : '6px solid #4caf50'), borderRadius: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2, flexWrap: 'wrap' }}>
                  <Box>
                    <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                      Commande #{order.id.slice(0, 8)}
                      {isPending && <Typography component="span" sx={{ color: 'orange', fontSize: '0.8em', ml: 1 }}>(Non payée)</Typography>}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {new Date(order.created_at).toLocaleString()} • {order.items?.length || 0} articles
                    </Typography>
                  </Box>
                  <Typography variant="h6" color="primary" sx={{ fontWeight: 'bold' }}>
                    {parseInt(order.total).toLocaleString()} FCFA
                  </Typography>
                </Box>

                {order.livreur_user && (
                  <Box sx={{ mb: 3, p: 2, bgcolor: '#f0f7ff', borderRadius: 2, display: 'flex', alignItems: 'center', border: '1px solid #cce4ff' }}>
                    <Box sx={{ mr: 2, display: 'flex', alignItems: 'center', justifyContent: 'center', width: 40, height: 40, bgcolor: '#007bff', borderRadius: '50%', color: 'white' }}>
                      <LocalShippingIcon />
                    </Box>
                    <Box>
                      <Typography variant="subtitle2" color="text.secondary">Livreur assigné</Typography>
                      <Typography variant="body1" sx={{ fontWeight: 'bold' }}>
                        {order.livreur_user.prenoms} {order.livreur_user.nom}
                      </Typography>
                    </Box>
                    {order.status === 'en_chemin' && (
                      <Typography variant="body2" sx={{ ml: 'auto', color: '#007bff', fontWeight: 'bold', fontStyle: 'italic' }}>
                        En cours de livraison...
                      </Typography>
                    )}
                  </Box>
                )}

                <Box sx={{ mb: 2 }}>
                  <Typography variant="body2" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', mb: 0.5 }}>
                    📍 <strong>Adresse :</strong> &nbsp; {order.delivery_address || "Non spécifiée"}
                  </Typography>
                </Box>
                {/* Stepper de progression (Si pas en attente ou annulé) */}
                {!isPending && !isCancelled && (
                  <Box sx={{ width: '100%', mb: 3, mt: 1, overflowX: 'auto' }}>
                    <Stepper activeStep={activeStep} alternativeLabel>
                      {steps.map((label) => (
                        <Step key={label}>
                          <StepLabel>{label}</StepLabel>
                        </Step>
                      ))}
                    </Stepper>
                  </Box>
                )}

                {/* Boutons d'action */}
                <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2, alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                  {isPending && !isProcessingPayment && !showSuccessDialog && (
                    <FedaCheckoutButton options={checkoutOptions}>
                      <Button variant="contained" color="warning" startIcon={<PaymentIcon />} sx={{ minHeight: 44, width: { xs: '100%', sm: 'auto' } }}>
                        Finaliser commande
                      </Button>
                    </FedaCheckoutButton>
                  )}
                  {isPending && (isProcessingPayment || showSuccessDialog) && (
                    <Typography variant="body2" color="success.main" sx={{ fontWeight: 'bold', alignSelf: 'center' }}>
                      Traitement en cours...
                    </Typography>
                  )}

                  {order.status === "en_chemin" && (

                    <Button
                      variant="contained"
                      color="success"
                      startIcon={<LocalShippingIcon />}
                      onClick={() => handleMarkAsDelivered(order.id)}
                      sx={{ mr: 1, minHeight: 44, width: { xs: '100%', sm: 'auto' } }}
                    >
                      Confirmer la réception
                    </Button>
                  )}



                  {order.status === "livré" && (
                    <Typography variant="body2" sx={{ color: 'green', fontWeight: 'bold', display: 'flex', alignItems: 'center' }}>
                      <CheckCircleIcon sx={{ fontSize: 16, mr: 0.5 }} /> Commande livrée
                    </Typography>
                  )}
                </Box>
              </Paper>
            );
          })}
        </List>
      )}

      {/* Backdrop de chargement pendant le traitement paiement */}
      <Backdrop
        sx={{ color: '#fff', zIndex: (theme) => theme.zIndex.drawer + 1, flexDirection: 'column' }}
        open={isProcessingPayment}
      >
        <CircularProgress color="inherit" />
        <Typography variant="h6" sx={{ mt: 2 }}>
          Vérification du paiement en cours...
        </Typography>
      </Backdrop>

      {/* Dialog de succès */}
      <Dialog
        open={showSuccessDialog}
        onClose={() => setShowSuccessDialog(false)}
        fullScreen={isMobile}
        aria-labelledby="alert-dialog-title"
        aria-describedby="alert-dialog-description"
      >
        <DialogTitle id="alert-dialog-title" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <CheckCircleIcon color="success" /> Paiement Réussi !
        </DialogTitle>
        <DialogContent>
          <DialogContentText id="alert-dialog-description">
            Merci ! Votre paiement a été validé. Votre commande est maintenant payée et en cours de traitement.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowSuccessDialog(false)} autoFocus>
            Fermer
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default SuivreOrderPages;
