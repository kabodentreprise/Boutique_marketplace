import React, { useContext } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { UserContext } from '../Context/UserContext';
import { CircularProgress, Box, Typography } from '@mui/material';

const ProtectedLivreurRoute = ({ children }) => {
    const { user, loading, isAuthenticated, isLivreur, isSuperAdmin } = useContext(UserContext);

    if (loading) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', flexDirection: 'column' }}>
                <CircularProgress size={60} sx={{ color: '#ff6600' }} />
                <Typography variant="h6" sx={{ mt: 3, color: '#264A67' }}>
                    Vérification des autorisations livreur...
                </Typography>
            </Box>
        );
    }

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    const canAccessLivreurDashboard = user && (isLivreur || isSuperAdmin);

    if (!canAccessLivreurDashboard) {
        return <Navigate to="/" replace />;
    }

    return children ? children : <Outlet />;
};

export default ProtectedLivreurRoute;
