import React, { useContext } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { UserContext } from "../Context/UserContext";
import { CircularProgress, Box, Typography } from "@mui/material";

const ProtectedSuperAdminRoute = ({ children }) => {
  const { user, loading, isSuperAdmin } = useContext(UserContext);

  // Affiche un loader pendant le chargement
  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', flexDirection: 'column' }}>
        <CircularProgress size={60} sx={{ color: '#264A67' }} />
        <Typography variant="h6" sx={{ mt: 3, color: '#264A67' }}>
          Vérification des autorisations super administrateur...
        </Typography>
      </Box>
    );
  }

  // Si l'utilisateur n'est pas connecté ou n'est pas super admin, redirige vers l'accueil
  if (!user || !isSuperAdmin) {
    return <Navigate to="/" replace />;
  }

  // Si l'utilisateur est super admin, affiche le contenu
  return children ? children : <Outlet />;
};

export default ProtectedSuperAdminRoute;
