import React, { useState } from "react";
import {
  Container,
  TextField,
  Button,
  Typography,
  Box,
  Snackbar,
  Alert,
  Paper,
} from "@mui/material";
import axios from "axios";

// Utilise l'URL du microservice auth depuis le .env
const API_GATEWAY_URL = import.meta.env.VITE_API_GATEWAY_URL;


const KHC_BLUE = '#264A67';
const KHC_LIGHT_BLUE = '#E8F0F6';

const ForgotPassword = () => {
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");

  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "info",
  });

  const handleCloseSnackbar = () => setSnackbar((prev) => ({ ...prev, open: false }));

  // Étape 1: Demande du code de réinitialisation
  const handleRequestCode = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API_GATEWAY_URL}/api/users/forgot-password`, { email });
      setSnackbar({
        open: true,
        message: "Si l'email existe, un code de réinitialisation a été envoyé.",
        severity: "success",
      });
      setStep(2);
    } catch (err) {
      const message = err.response?.data?.detail || "Erreur lors de l'envoi du code.";
      setSnackbar({ open: true, message, severity: "error" });
    }
  };

  // Étape 2: Vérification du code
  const handleVerifyCode = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API_GATEWAY_URL}/api/users/verify-reset-code`, { email, code });
      setSnackbar({
        open: true,
        message: "Code vérifié avec succès.",
        severity: "success",
      });
      setStep(3);
    } catch (err) {
      const message = err.response?.data?.detail || "Code invalide ou expiré.";
      setSnackbar({ open: true, message, severity: "error" });
    }
  };

  // Étape 3: Réinitialisation du mot de passe
  const handleResetPassword = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API_GATEWAY_URL}/api/users/reset-password`, {
        email,
        code,
        new_password: newPassword,
      });
      setSnackbar({
        open: true,
        message: "Mot de passe réinitialisé avec succès !",
        severity: "success",
      });
      setTimeout(() => (window.location.href = "/login"), 2000);
    } catch (err) {
      const message = err.response?.data?.detail || "Erreur lors de la réinitialisation.";
      setSnackbar({ open: true, message, severity: "error" });
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: `linear-gradient(135deg, ${KHC_LIGHT_BLUE} 0%, #FFFFFF 100%)`,
        p: { xs: 1.5, md: 2 }
      }}
    >
      <Container maxWidth="xs">
        <Box
          component={Paper}
          elevation={6}
          sx={{
            p: { xs: 2.5, sm: 4 },
            borderRadius: 4,
            bgcolor: "#fff",
            textAlign: 'center'
          }}
        >
          <Typography
            variant="h5"
            align="center"
            fontWeight="bold"
            sx={{ color: KHC_BLUE, mb: 3, textTransform: 'uppercase' }}
          >
            {step === 1 && "Mot de passe oublié"}
            {step === 2 && "Vérification du code"}
            {step === 3 && "Nouveau mot de passe"}
          </Typography>

          <form onSubmit={step === 1 ? handleRequestCode : step === 2 ? handleVerifyCode : handleResetPassword}>
            <TextField
              label="Adresse Email"
              type="email"
              fullWidth
              required
              value={email}
              disabled={step !== 1}
              onChange={(e) => setEmail(e.target.value)}
              margin="normal"
            />

            {step >= 2 && (
              <TextField
                label="Code reçu par mail"
                fullWidth
                required
                value={code}
                onChange={(e) => setCode(e.target.value)}
                margin="normal"
                disabled={step === 3}
              />
            )}

            {step === 3 && (
              <>
                <TextField
                  label="Nouveau mot de passe"
                  type="password"
                  fullWidth
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  margin="normal"
                />
                <Typography variant="caption" color="textSecondary" sx={{ mt: 1, display: 'block' }}>
                  Min. 8 caractères.
                </Typography>
              </>
            )}

            <Button
              type="submit"
              fullWidth
              variant="contained"
              sx={{
                mt: 3,
                py: 1.2,
                minHeight: 44,
                borderRadius: 2,
                fontWeight: "bold",
                bgcolor: KHC_BLUE,
                ":hover": { bgcolor: "#1C3B53" },
              }}
            >
              {step === 1 && "Envoyer le code"}
              {step === 2 && "Vérifier le code"}
              {step === 3 && "Réinitialiser"}
            </Button>
          </form>
        </Box>
      </Container>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={5000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert
          onClose={handleCloseSnackbar}
          severity={snackbar.severity}
          sx={{ width: "100%" }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default ForgotPassword;
