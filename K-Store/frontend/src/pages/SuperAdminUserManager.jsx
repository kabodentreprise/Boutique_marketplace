import React, { useState, useEffect, useContext } from 'react';
import {
    Box, Typography, CircularProgress, Alert as MuiAlert, Snackbar, Button,
    TextField, Select, MenuItem, InputAdornment, Dialog, DialogTitle, DialogContent,
    DialogActions, IconButton, FormControlLabel, Checkbox, Divider, Tooltip,
    Card, CardContent, Stack, Chip, Avatar, Fade, Grid, Paper
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import axios from 'axios';
import { UserContext } from '../Context/UserContext';
import { motion } from 'framer-motion';

// Icônes Material-UI
import SearchIcon from '@mui/icons-material/Search';
import AddIcon from '@mui/icons-material/Add';
import VpnKeyIcon from '@mui/icons-material/VpnKey';
import CloseIcon from '@mui/icons-material/Close';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import CancelOutlinedIcon from '@mui/icons-material/CancelOutlined';
import FilterListIcon from '@mui/icons-material/FilterList';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import SecurityIcon from '@mui/icons-material/Security';
import DeliveryDiningIcon from '@mui/icons-material/DeliveryDining';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import EmailIcon from '@mui/icons-material/Email';
import PhoneIcon from '@mui/icons-material/Phone';
import HomeIcon from '@mui/icons-material/Home';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import SupervisedUserCircleIcon from '@mui/icons-material/SupervisedUserCircle';
import RefreshIcon from '@mui/icons-material/Refresh';
import AutoGraphIcon from '@mui/icons-material/AutoGraph';
import ShieldIcon from '@mui/icons-material/Shield';

const API_GATEWAY_URL = import.meta.env.VITE_API_GATEWAY_URL || 'http://localhost:8002';

// Composant Carte de Statistique Premium
const StatCard = ({ title, value, icon, color, subtitle }) => {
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

// Composant Carte Utilisateur
const UserCard = ({ user, onResetPassword, onToggleStatus }) => {
    const [hovered, setHovered] = useState(false);
    const [showActions, setShowActions] = useState(false);

    const getStatusColor = () => {
        if (!user.is_active) return '#EE5D50';
        if (user.is_super_admin) return '#4318FF';
        if (user.is_admin) return '#05CD99';
        if (user.is_livreur) return '#FFB547';
        return '#00BCD4';
    };

    const statusColor = getStatusColor();
    const getRoleLabel = () => {
        if (user.is_super_admin) return 'Super Admin';
        if (user.is_admin) return 'Administrateur';
        if (user.is_livreur) return 'Livreur';
        return 'Utilisateur';
    };

    return (
        <motion.div
            whileHover={{ scale: 1.02 }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
        >
            <Paper
                onMouseEnter={() => {
                    setHovered(true);
                    setShowActions(true);
                }}
                onMouseLeave={() => {
                    setHovered(false);
                    setShowActions(false);
                }}
                sx={{
                    p: 3,
                    borderRadius: '20px',
                    background: 'linear-gradient(135deg, #FFFFFF 0%, #F8FAFF 100%)',
                    border: `1px solid ${statusColor}20`,
                    transition: 'all 0.3s ease',
                    position: 'relative',
                    overflow: 'hidden',
                    cursor: 'pointer',
                    '&:hover': {
                        borderColor: statusColor,
                        boxShadow: `0 20px 40px ${statusColor}15`
                    }
                }}
                onClick={() => onToggleStatus(user)}
            >
                {/* Effet de fond animé */}
                <Box
                    sx={{
                        position: 'absolute',
                        top: 0,
                        right: 0,
                        width: '100px',
                        height: '100px',
                        background: `radial-gradient(circle, ${statusColor}10 0%, transparent 70%)`,
                        opacity: hovered ? 0.5 : 0.2,
                        transition: 'opacity 0.3s ease'
                    }}
                />

                <Stack spacing={2}>
                    {/* Header avec avatar et info */}
                    <Stack direction="row" spacing={2} alignItems="center">
                        <Avatar
                            sx={{
                                width: 60,
                                height: 60,
                                fontWeight: 800,
                                bgcolor: statusColor,
                                fontSize: '1.5rem',
                                transition: 'all 0.3s ease',
                                transform: hovered ? 'scale(1.1)' : 'scale(1)'
                            }}
                        >
                            {user.username?.charAt(0).toUpperCase() || user.email?.charAt(0).toUpperCase()}
                        </Avatar>
                        <Box sx={{ flex: 1 }}>
                            <Typography variant="h6" sx={{ fontWeight: 800, color: '#1B2559' }}>
                                {user.username || user.email}
                            </Typography>
                            <Stack direction="row" spacing={1} alignItems="center">
                                <Chip
                                    label={getRoleLabel()}
                                    size="small"
                                    sx={{
                                        bgcolor: `${statusColor}15`,
                                        color: statusColor,
                                        fontWeight: 700,
                                        fontSize: '0.7rem'
                                    }}
                                />
                                <Chip
                                    icon={user.is_active ? <CheckCircleOutlineIcon /> : <CancelOutlinedIcon />}
                                    label={user.is_active ? 'Actif' : 'Inactif'}
                                    size="small"
                                    sx={{
                                        bgcolor: user.is_active ? '#05CD9915' : '#EE5D5015',
                                        color: user.is_active ? '#05CD99' : '#EE5D50',
                                        fontSize: '0.7rem'
                                    }}
                                />
                            </Stack>
                        </Box>
                    </Stack>

                    {/* Détails utilisateur */}
                    <Stack spacing={1}>
                        <Stack direction="row" spacing={1} alignItems="center">
                            <EmailIcon sx={{ fontSize: 16, color: '#A3AED0' }} />
                            <Typography variant="body2" sx={{ color: '#707EAE' }}>
                                {user.email}
                            </Typography>
                        </Stack>
                        {(user.prenoms || user.nom) && (
                            <Stack direction="row" spacing={1} alignItems="center">
                                <PersonOutlineIcon sx={{ fontSize: 16, color: '#A3AED0' }} />
                                <Typography variant="body2" sx={{ color: '#707EAE' }}>
                                    {user.prenoms} {user.nom}
                                </Typography>
                            </Stack>
                        )}
                        {user.telephone && (
                            <Stack direction="row" spacing={1} alignItems="center">
                                <PhoneIcon sx={{ fontSize: 16, color: '#A3AED0' }} />
                                <Typography variant="body2" sx={{ color: '#707EAE' }}>
                                    {user.telephone}
                                </Typography>
                            </Stack>
                        )}
                        {user.delivery_address && (
                            <Stack direction="row" spacing={1} alignItems="center">
                                <HomeIcon sx={{ fontSize: 16, color: '#A3AED0' }} />
                                <Typography variant="body2" sx={{ color: '#707EAE', maxWidth: '200px' }} noWrap>
                                    {user.delivery_address}
                                </Typography>
                            </Stack>
                        )}
                    </Stack>

                    {/* Actions */}
                    <Fade in={showActions}>
                        <Stack direction="row" spacing={1} justifyContent="flex-end">
                            <Tooltip title="Réinitialiser mot de passe">
                                <IconButton
                                    size="small"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        onResetPassword(user);
                                    }}
                                    sx={{
                                        bgcolor: '#4318FF10',
                                        color: '#4318FF',
                                        '&:hover': { bgcolor: '#4318FF', color: '#FFFFFF' }
                                    }}
                                >
                                    <VpnKeyIcon fontSize="small" />
                                </IconButton>
                            </Tooltip>
                            <Tooltip title="Modifier statut">
                                <IconButton
                                    size="small"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        onToggleStatus(user);
                                    }}
                                    sx={{
                                        bgcolor: '#05CD9910',
                                        color: '#05CD99',
                                        '&:hover': { bgcolor: '#05CD99', color: '#FFFFFF' }
                                    }}
                                >
                                    <SecurityIcon fontSize="small" />
                                </IconButton>
                            </Tooltip>
                        </Stack>
                    </Fade>
                </Stack>
            </Paper>
        </motion.div>
    );
};

const SuperAdminUserManager = () => {
    const { token, isSuperAdmin } = useContext(UserContext);
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [snackbar, setSnackbar] = useState({ open: false, message: "", severity: "error" });
    const [refreshing, setRefreshing] = useState(false);

    // États pour la recherche et le filtrage
    const [searchTerm, setSearchTerm] = useState('');
    const [filterActive, setFilterActive] = useState('all');
    const [filterAdmin, setFilterAdmin] = useState('all');
    const [filterLivreur, setFilterLivreur] = useState('all');
    const [viewMode, setViewMode] = useState('table'); // 'table' ou 'grid'

    // États pour la modale de création d'utilisateur
    const [openAddUserDialog, setOpenAddUserDialog] = useState(false);
    const [newUserData, setNewUserData] = useState({
        email: '',
        username: '',
        password: '',
        prenoms: '',
        nom: '',
        telephone: '',
        delivery_address: '',
        is_active: true,
        is_admin: false,
        is_super_admin: false,
        is_livreur: false,
    });
    const [addUserLoading, setAddUserLoading] = useState(false);

    // États pour la modale de réinitialisation de mot de passe
    const [openResetPasswordDialog, setOpenResetPasswordDialog] = useState(false);
    const [userToResetPassword, setUserToResetPassword] = useState(null);
    const [newPassword, setNewPassword] = useState('');
    const [resetPasswordLoading, setResetPasswordLoading] = useState(false);

    // États pour la modale de confirmation
    const [openConfirmDialog, setOpenConfirmDialog] = useState(false);
    const [confirmDialogData, setConfirmDialogData] = useState(null);

    // Calcul des statistiques
    const stats = {
        total: users.length,
        active: users.filter(u => u.is_active).length,
        admins: users.filter(u => u.is_admin).length,
        superAdmins: users.filter(u => u.is_super_admin).length,
        livreurs: users.filter(u => u.is_livreur).length
    };

    // --- Fonctions utilitaires et gestionnaires ---
    const showSnackbar = (message, severity = "error") => {
        setSnackbar({ open: true, message, severity });
    };

    const handleCloseSnackbar = (event, reason) => {
        if (reason === 'clickaway') {
            return;
        }
        setSnackbar(prev => ({ ...prev, open: false }));
    };

    const fetchUsers = async () => {
        if (!token || !isSuperAdmin) {
            showSnackbar("Accès non autorisé. Veuillez vous connecter en tant que Super Administrateur.", "warning");
            setLoading(false);
            return;
        }

        try {
            setRefreshing(true);
            const response = await axios.get(`${API_GATEWAY_URL}/api/super-admin/users`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });
            const usersWithIds = response.data.map(user => ({
                ...user,
                id: user.id,
            }));
            setUsers(usersWithIds);
        } catch (error) {
            console.error("Erreur lors du chargement des utilisateurs:", error);
            const errorMessage = error.response?.data?.detail || "Erreur lors du chargement des utilisateurs.";
            showSnackbar(errorMessage, "error");
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    // Fonction générique pour les mises à jour de permissions
    const updatePermissionStatus = async (userId, endpoint, payloadKey, currentValue, successMessage, failureMessage) => {
        setConfirmDialogData({
            userId,
            actionType: 'permissionChange',
            payloadKey,
            currentValue,
            endpoint,
            successMessage,
            failureMessage,
            dialogTitle: `Confirmer le changement de statut "${payloadKey}"`,
            dialogContent: `Êtes-vous sûr de vouloir ${currentValue ? 'désactiver' : 'activer'} le statut "${payloadKey}" pour cet utilisateur ?`
        });
        setOpenConfirmDialog(true);
    };

    const handleConfirmAction = async () => {
        setOpenConfirmDialog(false);
        if (!confirmDialogData) return;

        const { userId, actionType, payloadKey, currentValue, endpoint, successMessage, failureMessage } = confirmDialogData;

        if (actionType === 'permissionChange') {
            if (!token || !isSuperAdmin) {
                showSnackbar("Accès non autorisé pour modifier les permissions.", "error");
                return;
            }

            try {
                // CORRECTION : Utilisez un payload plus simple
                const payload = {};
                payload[payloadKey] = !currentValue;

                console.log("Sending request to:", `${API_GATEWAY_URL}/api/super-admin/users/${userId}/${endpoint}`);
                console.log("Payload:", payload);
                console.log("Token available:", !!token);

                const response = await axios.put(
                    `${API_GATEWAY_URL}/api/super-admin/users/${userId}/${endpoint}`,
                    payload,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`,
                            'Content-Type': 'application/json',
                        },
                    }
                );

                console.log("Response:", response.data);

                showSnackbar(`${successMessage} de ${response.data.email} mis à jour.`, "success");

                // CORRECTION : Mettez à jour l'état local correctement
                setUsers(prevUsers => prevUsers.map(user =>
                    user.id === userId ? {
                        ...user,
                        [payloadKey]: response.data[payloadKey] !== undefined ? response.data[payloadKey] : !currentValue
                    } : user
                ));

            } catch (error) {
                console.error(`Erreur lors de la mise à jour du statut ${payloadKey}:`, error);

                // CORRECTION : Meilleure gestion des erreurs
                let errorMessage = failureMessage;

                if (error.response) {
                    console.error("Response data:", error.response.data);
                    console.error("Response status:", error.response.status);

                    if (error.response.status === 403) {
                        // CORRECTION : Essayez une méthode différente pour les Super Admin
                        if (endpoint === 'set-super-admin-status') {
                            errorMessage = "Vous ne pouvez pas modifier votre propre statut Super Admin. Demandez à un autre Super Admin de le faire.";
                        } else {
                            errorMessage = "Accès refusé. Vérifiez que vous avez les permissions nécessaires.";
                        }
                    } else if (error.response.data?.detail) {
                        errorMessage = error.response.data.detail;
                    } else if (error.response.data?.message) {
                        errorMessage = error.response.data.message;
                    }
                } else if (error.request) {
                    errorMessage = "Le serveur ne répond pas. Vérifiez votre connexion.";
                } else {
                    errorMessage = error.message || "Erreur lors de la requête.";
                }

                showSnackbar(errorMessage, "error");
            }
        } else if (actionType === 'resetPassword') {
            if (!userToResetPassword || !newPassword) return;

            setResetPasswordLoading(true);
            try {
                // CORRECTION : Utilisez l'endpoint admin pour réinitialiser le mot de passe
                await axios.put(
                    `${API_GATEWAY_URL}/api/super-admin/users/${userToResetPassword.id}/reset-password`,
                    { new_password: newPassword },
                    {
                        headers: {
                            Authorization: `Bearer ${token}`,
                            'Content-Type': 'application/json',
                        },
                    }
                );
                showSnackbar(`Mot de passe de ${userToResetPassword.email} réinitialisé avec succès.`, "success");
                setOpenResetPasswordDialog(false);
                setNewPassword('');
                setUserToResetPassword(null);
            } catch (error) {
                console.error("Erreur lors de la réinitialisation du mot de passe:", error);

                // CORRECTION : Essayez l'ancienne méthode si la nouvelle échoue
                try {
                    await axios.post(
                        `${API_GATEWAY_URL}/api/users/reset-password`,
                        {
                            email: userToResetPassword.email,
                            code: "admin_override",
                            new_password: newPassword
                        },
                        {
                            headers: {
                                Authorization: `Bearer ${token}`,
                                'Content-Type': 'application/json',
                            },
                        }
                    );
                    showSnackbar(`Mot de passe de ${userToResetPassword.email} réinitialisé avec succès (méthode alternative).`, "success");
                    setOpenResetPasswordDialog(false);
                    setNewPassword('');
                    setUserToResetPassword(null);
                } catch (secondError) {
                    const errorMessage = secondError.response?.data?.detail || "Échec de la réinitialisation du mot de passe.";
                    showSnackbar(errorMessage, "error");
                }
            } finally {
                setResetPasswordLoading(false);
            }
        }
    };

    const handleCloseConfirmDialog = () => {
        setOpenConfirmDialog(false);
        setConfirmDialogData(null);
    };

    // CORRECTION : Fonctions simplifiées pour les statuts
    const handleToggleAdminStatus = (userId, currentIsAdmin, userEmail) => {
        updatePermissionStatus(
            userId,
            "set-admin-status",
            "is_admin",
            currentIsAdmin,
            "Statut Admin",
            "Échec de la mise à jour du statut Admin."
        );
    };

    const handleToggleSuperAdminStatus = (userId, currentIsSuperAdmin, userEmail) => {
        // Vérifiez d'abord si l'utilisateur essaie de modifier son propre statut
        if (userEmail && token) {
            // Vous pouvez décoder le token JWT pour obtenir l'email de l'utilisateur connecté
            try {
                const tokenParts = token.split('.');
                if (tokenParts.length === 3) {
                    const payload = JSON.parse(atob(tokenParts[1]));
                    if (payload.email === userEmail || payload.sub === userEmail) {
                        showSnackbar("Vous ne pouvez pas modifier votre propre statut Super Admin.", "warning");
                        return;
                    }
                }
            } catch (e) {
                console.log("Impossible de décoder le token:", e);
            }
        }

        updatePermissionStatus(
            userId,
            "set-super-admin-status",
            "is_super_admin",
            currentIsSuperAdmin,
            "Statut Super Admin",
            "Échec de la mise à jour du statut Super Admin."
        );
    };

    const handleToggleLivreurStatus = (userId, currentIsLivreur) => {
        updatePermissionStatus(
            userId,
            "set-livreur-status",
            "is_livreur",
            currentIsLivreur,
            "Statut Livreur",
            "Échec de la mise à jour du statut Livreur."
        );
    };

    const handleToggleActiveStatus = (userId, currentIsActive, userEmail) => {
        // Vérifiez si l'utilisateur essaie de se désactiver lui-même
        if (userEmail && token) {
            try {
                const tokenParts = token.split('.');
                if (tokenParts.length === 3) {
                    const payload = JSON.parse(atob(tokenParts[1]));
                    if (payload.email === userEmail || payload.sub === userEmail) {
                        showSnackbar("Vous ne pouvez pas désactiver votre propre compte.", "warning");
                        return;
                    }
                }
            } catch (e) {
                console.log("Impossible de décoder le token:", e);
            }
        }

        updatePermissionStatus(
            userId,
            "set-active-status",
            "is_active",
            currentIsActive,
            "Statut Actif",
            "Échec de la mise à jour du statut Actif."
        );
    };

    // --- Gestionnaires de création d'utilisateur ---
    const handleOpenAddUserDialog = () => {
        setNewUserData({
            email: '',
            username: '',
            password: '',
            prenoms: '',
            nom: '',
            telephone: '',
            delivery_address: '',
            is_active: true,
            is_admin: false,
            is_super_admin: false,
            is_livreur: false,
        });
        setOpenAddUserDialog(true);
    };

    const handleCloseAddUserDialog = () => {
        setOpenAddUserDialog(false);
        setAddUserLoading(false);
    };

    const handleAddUserChange = (e) => {
        const { name, value, type, checked } = e.target;
        setNewUserData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const handleCreateUser = async () => {
        setAddUserLoading(true);
        try {
            const response = await axios.post(
                `${API_GATEWAY_URL}/api/super-admin/users`,
                newUserData,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        'Content-Type': 'application/json',
                    },
                }
            );
            showSnackbar(`Utilisateur ${response.data.email} créé avec succès.`, "success");
            fetchUsers();
            handleCloseAddUserDialog();
        } catch (error) {
            console.error("Erreur lors de la création de l'utilisateur:", error);
            const backendMsg = error.response?.data?.detail || error.message;
            if (backendMsg && backendMsg.includes("Ce nom d'utilisateur existe déjà")) {
                showSnackbar("Ce nom d'utilisateur existe déjà. Veuillez en choisir un autre.", "warning");
            } else if (backendMsg && backendMsg.includes("L'email est déjà enregistré")) {
                showSnackbar("Cet email est déjà utilisé. Veuillez en choisir un autre.", "warning");
            } else {
                showSnackbar(backendMsg || "Échec de la création de l'utilisateur.", "error");
            }
        } finally {
            setAddUserLoading(false);
        }
    };

    // --- Gestionnaires de réinitialisation de mot de passe ---
    const handleOpenResetPasswordDialog = (user) => {
        setUserToResetPassword(user);
        setNewPassword('');
        setOpenResetPasswordDialog(true);
    };

    const handleCloseResetPasswordDialog = () => {
        setOpenResetPasswordDialog(false);
        setUserToResetPassword(null);
        setNewPassword('');
        setResetPasswordLoading(false);
    };

    const handleResetPasswordConfirm = () => {
        if (newPassword.length < 8) {
            showSnackbar("Le nouveau mot de passe doit contenir au moins 8 caractères.", "warning");
            return;
        }
        setConfirmDialogData({
            userId: userToResetPassword?.id,
            actionType: 'resetPassword',
            dialogTitle: `Confirmer la réinitialisation du mot de passe`,
            dialogContent: `Êtes-vous sûr de vouloir réinitialiser le mot de passe de ${userToResetPassword?.email} ? Cette action est irréversible.`
        });
        setOpenConfirmDialog(true);
    };

    // Logique de filtrage
    const filteredUsers = users.filter(user => {
        const matchesSearch = searchTerm === '' ||
            (user.email && user.email.toLowerCase().includes(searchTerm.toLowerCase())) ||
            (user.username && user.username.toLowerCase().includes(searchTerm.toLowerCase())) ||
            (user.prenoms && user.prenoms.toLowerCase().includes(searchTerm.toLowerCase())) ||
            (user.nom && user.nom.toLowerCase().includes(searchTerm.toLowerCase())) ||
            (user.telephone && user.telephone.includes(searchTerm));

        const matchesActive = filterActive === 'all' || user.is_active?.toString() === filterActive;
        const matchesAdmin = filterAdmin === 'all' || user.is_admin?.toString() === filterAdmin;
        const matchesLivreur = filterLivreur === 'all' || user.is_livreur?.toString() === filterLivreur;

        return matchesSearch && matchesActive && matchesAdmin && matchesLivreur;
    });

    // --- Définition des colonnes de la DataGrid ---
    const columns = [
        { field: 'id', headerName: 'ID', width: 90 },
        {
            field: 'email',
            headerName: 'Email',
            width: 250,
            renderCell: (params) => (
                <Stack direction="row" alignItems="center" spacing={1}>
                    <EmailIcon sx={{ fontSize: 16, color: '#A3AED0' }} />
                    <Typography variant="body2" sx={{ color: '#1B2559', fontWeight: 500 }}>
                        {params.value}
                    </Typography>
                </Stack>
            )
        },
        {
            field: 'username',
            headerName: "Nom d'utilisateur",
            width: 170,
            renderCell: (params) => (
                <Typography sx={{ fontWeight: 600, color: '#1B2559' }}>
                    {params.value}
                </Typography>
            )
        },
        { field: 'prenoms', headerName: 'Prénom', width: 130 },
        { field: 'nom', headerName: 'Nom', width: 130 },
        {
            field: 'telephone',
            headerName: 'Téléphone',
            width: 150,
            renderCell: (params) => (
                params.value ? (
                    <Stack direction="row" alignItems="center" spacing={1}>
                        <PhoneIcon sx={{ fontSize: 14, color: '#A3AED0' }} />
                        <Typography variant="body2" sx={{ color: '#707EAE' }}>
                            {params.value}
                        </Typography>
                    </Stack>
                ) : null
            )
        },
        {
            field: 'is_active',
            headerName: 'Actif',
            width: 100,
            type: 'boolean',
            renderCell: (params) => (
                <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.95 }}>
                    <Tooltip title={params.value ? "Désactiver" : "Activer"}>
                        <Chip
                            icon={params.value ? <CheckCircleOutlineIcon /> : <CancelOutlinedIcon />}
                            label={params.value ? 'Oui' : 'Non'}
                            size="small"
                            onClick={() => handleToggleActiveStatus(params.row.id, params.value, params.row.email)}
                            sx={{
                                cursor: 'pointer',
                                bgcolor: params.value ? '#05CD9915' : '#EE5D5015',
                                color: params.value ? '#05CD99' : '#EE5D50',
                                fontWeight: 600,
                                '&:hover': {
                                    bgcolor: params.value ? '#05CD9920' : '#EE5D5020'
                                }
                            }}
                        />
                    </Tooltip>
                </motion.div>
            )
        },
        {
            field: 'is_admin',
            headerName: 'Admin',
            width: 100,
            type: 'boolean',
            renderCell: (params) => (
                <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.95 }}>
                    <Tooltip title={params.value ? "Rétrograder" : "Promouvoir"}>
                        <Chip
                            icon={<AdminPanelSettingsIcon />}
                            label={params.value ? 'Oui' : 'Non'}
                            size="small"
                            onClick={() => handleToggleAdminStatus(params.row.id, params.value, params.row.email)}
                            sx={{
                                cursor: 'pointer',
                                bgcolor: params.value ? '#4318FF15' : '#FFB54715',
                                color: params.value ? '#4318FF' : '#FFB547',
                                fontWeight: 600,
                                '&:hover': {
                                    bgcolor: params.value ? '#4318FF20' : '#FFB54720'
                                }
                            }}
                        />
                    </Tooltip>
                </motion.div>
            )
        },
        {
            field: 'is_super_admin',
            headerName: 'Super Admin',
            width: 150,
            type: 'boolean',
            renderCell: (params) => (
                <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.95 }}>
                    <Tooltip title={params.value ? "Rétrograder (Super Admin)" : "Promouvoir (Super Admin)"}>
                        <Chip
                            icon={<SupervisedUserCircleIcon />}
                            label={params.value ? 'Oui' : 'Non'}
                            size="small"
                            onClick={() => handleToggleSuperAdminStatus(params.row.id, params.value, params.row.email)}
                            sx={{
                                cursor: 'pointer',
                                bgcolor: params.value ? '#9C27B015' : '#00BCD415',
                                color: params.value ? '#9C27B0' : '#00BCD4',
                                fontWeight: 600,
                                '&:hover': {
                                    bgcolor: params.value ? '#9C27B020' : '#00BCD420'
                                }
                            }}
                        />
                    </Tooltip>
                </motion.div>
            )
        },
        {
            field: 'is_livreur',
            headerName: 'Livreur',
            width: 120,
            type: 'boolean',
            renderCell: (params) => (
                <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.95 }}>
                    <Tooltip title={params.value ? "Retirer rôle Livreur" : "Donner rôle Livreur"}>
                        <Chip
                            icon={<DeliveryDiningIcon />}
                            label={params.value ? 'Oui' : 'Non'}
                            size="small"
                            onClick={() => handleToggleLivreurStatus(params.row.id, params.value)}
                            sx={{
                                cursor: 'pointer',
                                bgcolor: params.value ? '#FF572215' : '#607D8B15',
                                color: params.value ? '#FF5722' : '#607D8B',
                                fontWeight: 600,
                                '&:hover': {
                                    bgcolor: params.value ? '#FF572220' : '#607D8B20'
                                }
                            }}
                        />
                    </Tooltip>
                </motion.div>
            )
        },
        {
            field: 'actions',
            headerName: 'Actions',
            width: 100,
            renderCell: (params) => (
                <motion.div whileHover={{ scale: 1.2 }} whileTap={{ scale: 0.9 }}>
                    <Tooltip title="Réinitialiser le mot de passe">
                        <IconButton
                            color="secondary"
                            onClick={() => handleOpenResetPasswordDialog(params.row)}
                            sx={{
                                color: '#4318FF',
                                bgcolor: '#4318FF10',
                                '&:hover': { bgcolor: '#4318FF', color: '#FFFFFF' }
                            }}
                        >
                            <VpnKeyIcon />
                        </IconButton>
                    </Tooltip>
                </motion.div>
            )
        },
    ];

    useEffect(() => {
        fetchUsers();
    }, [token, isSuperAdmin]);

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
                    Chargement des utilisateurs...
                </Typography>
                <Typography variant="body2" sx={{
                    color: '#A3AED0',
                    maxWidth: '400px',
                    textAlign: 'center'
                }}>
                    Récupération de la base utilisateurs
                </Typography>
            </Box>
        );
    }

    if (!isSuperAdmin) {
        return (
            <Box sx={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                minHeight: 'calc(100vh - 200px)'
            }}>
                <MuiAlert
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
                </MuiAlert>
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
                                Gestion des Utilisateurs
                            </Typography>
                            <Typography variant="body1" sx={{
                                color: '#707EAE',
                                fontWeight: 500,
                                maxWidth: '600px',
                                mt: 1
                            }}>
                                Administrez les comptes, rôles et permissions de votre plateforme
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
                                    <PersonOutlineIcon sx={{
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
                                            UTILISATEURS
                                        </Typography>
                                        <Typography sx={{
                                            color: '#1B2559',
                                            fontSize: '1.5rem',
                                            fontWeight: 900
                                        }}>
                                            {stats.total}
                                        </Typography>
                                    </Box>
                                </Paper>
                            </motion.div>

                            <Stack direction="row" spacing={1}>
                                <motion.div
                                    whileHover={{ scale: 1.1 }}
                                    whileTap={{ scale: 0.9 }}
                                >
                                    <Tooltip title="Rafraîchir les données">
                                        <IconButton
                                            onClick={fetchUsers}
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
                                <motion.div
                                    whileHover={{ scale: 1.1 }}
                                    whileTap={{ scale: 0.9 }}
                                >
                                    <Tooltip title="Ajouter un utilisateur">
                                        <IconButton
                                            onClick={handleOpenAddUserDialog}
                                            sx={{
                                                bgcolor: '#05CD9910',
                                                color: '#05CD99',
                                                width: 48,
                                                height: 48,
                                                borderRadius: '14px',
                                                '&:hover': {
                                                    bgcolor: '#05CD99',
                                                    color: '#FFFFFF'
                                                }
                                            }}
                                        >
                                            <PersonAddIcon />
                                        </IconButton>
                                    </Tooltip>
                                </motion.div>
                            </Stack>
                        </Stack>
                    </Stack>
                </motion.div>

                {/* Statistiques */}
                <Grid container spacing={3} sx={{ mb: 5 }}>
                    {[
                        {
                            title: "Total",
                            value: stats.total,
                            icon: <PersonOutlineIcon sx={{ fontSize: 28 }} />,
                            color: "#4318FF",
                            subtitle: "Utilisateurs"
                        },
                        {
                            title: "Actifs",
                            value: stats.active,
                            icon: <CheckCircleOutlineIcon sx={{ fontSize: 28 }} />,
                            color: "#05CD99",
                            subtitle: "Comptes actifs"
                        },
                        {
                            title: "Administrateurs",
                            value: stats.admins,
                            icon: <AdminPanelSettingsIcon sx={{ fontSize: 28 }} />,
                            color: "#FFB547",
                            subtitle: "Rôle admin"
                        },
                        {
                            title: "Livreurs",
                            value: stats.livreurs,
                            icon: <DeliveryDiningIcon sx={{ fontSize: 28 }} />,
                            color: "#00BCD4",
                            subtitle: "Service livraison"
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

                {/* Barre de recherche et contrôles */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.2 }}
                >
                    <Paper sx={{
                        p: 3,
                        mb: 4,
                        borderRadius: '20px',
                        bgcolor: '#F8FAFF',
                        border: '1px solid #E0E5F2'
                    }}>
                        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems="center" justifyContent="space-between">
                            <TextField
                                placeholder="Rechercher par email, nom, téléphone..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                size="small"
                                sx={{
                                    flex: 1,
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

                            <Stack direction="row" spacing={2}>
                                <Select
                                    value={filterActive}
                                    onChange={(e) => setFilterActive(e.target.value)}
                                    size="small"
                                    sx={{
                                        borderRadius: '12px',
                                        minWidth: '150px'
                                    }}
                                    startAdornment={<FilterListIcon sx={{ mr: 1, color: '#A3AED0' }} />}
                                >
                                    <MenuItem value="all">Tous les statuts</MenuItem>
                                    <MenuItem value="true">Actifs</MenuItem>
                                    <MenuItem value="false">Inactifs</MenuItem>
                                </Select>

                                <Select
                                    value={viewMode}
                                    onChange={(e) => setViewMode(e.target.value)}
                                    size="small"
                                    sx={{
                                        borderRadius: '12px',
                                        minWidth: '150px'
                                    }}
                                >
                                    <MenuItem value="table">Vue Tableau</MenuItem>
                                    <MenuItem value="grid">Vue Grille</MenuItem>
                                </Select>

                                <Button
                                    variant="contained"
                                    startIcon={<PersonAddIcon />}
                                    onClick={handleOpenAddUserDialog}
                                    sx={{
                                        borderRadius: '12px',
                                        background: 'linear-gradient(135deg, #4318FF, #6A52FF)',
                                        '&:hover': {
                                            background: 'linear-gradient(135deg, #6A52FF, #4318FF)'
                                        }
                                    }}
                                >
                                    Nouvel utilisateur
                                </Button>
                            </Stack>
                        </Stack>
                    </Paper>
                </motion.div>

                {/* Affichage selon le mode */}
                {viewMode === 'grid' ? (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.5, delay: 0.3 }}
                    >
                        <Grid container spacing={3}>
                            {filteredUsers.length === 0 ? (
                                <Grid item xs={12}>
                                    <Paper sx={{
                                        p: 8,
                                        textAlign: 'center',
                                        borderRadius: '20px',
                                        bgcolor: '#F8FAFF',
                                        border: '2px dashed #E0E5F2'
                                    }}>
                                        <PersonOutlineIcon sx={{ fontSize: 64, color: '#E0E5F2', mb: 2 }} />
                                        <Typography variant="h6" sx={{ color: '#A3AED0', mb: 1 }}>
                                            {searchTerm ? "Aucun utilisateur trouvé" : "Aucun utilisateur enregistré"}
                                        </Typography>
                                        <Typography variant="body2" sx={{ color: '#A3AED0' }}>
                                            {searchTerm ? "Essayez avec d'autres termes de recherche" : "Les utilisateurs apparaîtront ici"}
                                        </Typography>
                                    </Paper>
                                </Grid>
                            ) : (
                                filteredUsers.map((user, index) => (
                                    <Grid item xs={12} sm={6} md={4} lg={3} key={user.id}>
                                        <UserCard
                                            user={user}
                                            onResetPassword={handleOpenResetPasswordDialog}
                                            onToggleStatus={(user) => handleToggleActiveStatus(user.id, user.is_active, user.email)}
                                        />
                                    </Grid>
                                ))
                            )}
                        </Grid>
                    </motion.div>
                ) : (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.5, delay: 0.3 }}
                    >
                        <Paper sx={{
                            borderRadius: '20px',
                            border: '1px solid #E0E5F2',
                            overflow: 'hidden',
                            background: 'linear-gradient(135deg, #FFFFFF 0%, #F8FAFF 100%)'
                        }}>
                            <Box sx={{
                                height: 600,
                                width: '100%',
                                '& .MuiDataGrid-columnHeaders': {
                                    backgroundColor: '#F4F7FE',
                                    borderBottom: '1px solid #E0E5F2',
                                    fontWeight: 700,
                                    color: '#707EAE'
                                },
                                '& .MuiDataGrid-cell': {
                                    borderBottom: '1px solid #F0F4F9',
                                },
                                '& .MuiDataGrid-row:hover': {
                                    backgroundColor: '#F8FAFF',
                                },
                                '& .MuiDataGrid-footerContainer': {
                                    borderTop: '1px solid #E0E5F2',
                                    backgroundColor: '#F4F7FE'
                                },
                                '& .MuiDataGrid-virtualScroller': {
                                    '&::-webkit-scrollbar': {
                                        width: '8px',
                                        height: '8px'
                                    },
                                    '&::-webkit-scrollbar-track': {
                                        background: '#F4F7FE',
                                        borderRadius: '4px'
                                    },
                                    '&::-webkit-scrollbar-thumb': {
                                        background: '#A3AED0',
                                        borderRadius: '4px',
                                        '&:hover': {
                                            background: '#707EAE'
                                        }
                                    }
                                }
                            }}>
                                <DataGrid
                                    rows={filteredUsers}
                                    columns={columns}
                                    getRowId={(row) => row.id}
                                    pageSizeOptions={[10, 25, 50, 100]}
                                    pagination
                                    initialState={{
                                        pagination: {
                                            paginationModel: { pageSize: 25 }
                                        }
                                    }}
                                    disableRowSelectionOnClick
                                    sx={{
                                        border: 'none',
                                        '& .MuiDataGrid-columnHeaderTitle': {
                                            fontWeight: 700
                                        },
                                        '& .MuiDataGrid-cell:focus': {
                                            outline: 'none'
                                        },
                                        '& .MuiDataGrid-cell:focus-within': {
                                            outline: 'none'
                                        }
                                    }}
                                    slotProps={{
                                        baseButton: {
                                            sx: {
                                                color: '#4318FF'
                                            }
                                        }
                                    }}
                                />
                            </Box>
                        </Paper>
                    </motion.div>
                )}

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
                                        {filteredUsers.length}
                                    </Box> utilisateurs affichés sur {users.length} total
                                </Typography>
                                <Typography variant="caption" sx={{ color: '#A3AED0' }}>
                                    Dernière mise à jour: {new Date().toLocaleTimeString('fr-FR')}
                                </Typography>
                            </Box>
                            <Chip
                                icon={<AutoGraphIcon />}
                                label="Analyse des utilisateurs"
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

                {/* Dialog de création d'utilisateur */}
                <Dialog
                    open={openAddUserDialog}
                    onClose={handleCloseAddUserDialog}
                    maxWidth="sm"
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
                            <PersonAddIcon sx={{ color: '#4318FF' }} />
                            <span>Nouvel Utilisateur</span>
                        </Stack>
                    </DialogTitle>

                    <DialogContent sx={{ p: 4 }}>
                        <Stack spacing={3}>
                            <Grid container spacing={2}>
                                <Grid item xs={12}>
                                    <TextField
                                        name="email"
                                        label="Email"
                                        type="email"
                                        fullWidth
                                        variant="outlined"
                                        value={newUserData.email}
                                        onChange={handleAddUserChange}
                                        required
                                        sx={{ borderRadius: '12px' }}
                                    />
                                </Grid>
                                <Grid item xs={12}>
                                    <TextField
                                        name="username"
                                        label="Nom d'utilisateur"
                                        fullWidth
                                        variant="outlined"
                                        value={newUserData.username}
                                        onChange={handleAddUserChange}
                                        required
                                        sx={{ borderRadius: '12px' }}
                                    />
                                </Grid>
                                <Grid item xs={12}>
                                    <TextField
                                        name="password"
                                        label="Mot de passe"
                                        type="password"
                                        fullWidth
                                        variant="outlined"
                                        value={newUserData.password}
                                        onChange={handleAddUserChange}
                                        required
                                        helperText="Minimum 8 caractères"
                                        sx={{ borderRadius: '12px' }}
                                    />
                                </Grid>
                                <Grid item xs={6}>
                                    <TextField
                                        name="prenoms"
                                        label="Prénom"
                                        fullWidth
                                        variant="outlined"
                                        value={newUserData.prenoms}
                                        onChange={handleAddUserChange}
                                        sx={{ borderRadius: '12px' }}
                                    />
                                </Grid>
                                <Grid item xs={6}>
                                    <TextField
                                        name="nom"
                                        label="Nom"
                                        fullWidth
                                        variant="outlined"
                                        value={newUserData.nom}
                                        onChange={handleAddUserChange}
                                        sx={{ borderRadius: '12px' }}
                                    />
                                </Grid>
                                <Grid item xs={12}>
                                    <TextField
                                        name="telephone"
                                        label="Téléphone"
                                        fullWidth
                                        variant="outlined"
                                        value={newUserData.telephone}
                                        onChange={handleAddUserChange}
                                        sx={{ borderRadius: '12px' }}
                                    />
                                </Grid>
                                <Grid item xs={12}>
                                    <TextField
                                        name="delivery_address"
                                        label="Adresse de livraison"
                                        fullWidth
                                        variant="outlined"
                                        value={newUserData.delivery_address}
                                        onChange={handleAddUserChange}
                                        sx={{ borderRadius: '12px' }}
                                        multiline
                                        rows={2}
                                    />
                                </Grid>
                            </Grid>

                            <Divider />

                            <Box>
                                <Typography variant="h6" sx={{ fontWeight: 700, color: '#1B2559', mb: 2 }}>
                                    Rôles et Permissions
                                </Typography>
                                <Grid container spacing={2}>
                                    <Grid item xs={6}>
                                        <FormControlLabel
                                            control={<Checkbox
                                                checked={newUserData.is_active}
                                                onChange={handleAddUserChange}
                                                name="is_active"
                                                sx={{ color: '#05CD99' }}
                                            />}
                                            label="Actif"
                                        />
                                    </Grid>
                                    <Grid item xs={6}>
                                        <FormControlLabel
                                            control={<Checkbox
                                                checked={newUserData.is_admin}
                                                onChange={handleAddUserChange}
                                                name="is_admin"
                                                sx={{ color: '#4318FF' }}
                                            />}
                                            label="Administrateur"
                                        />
                                    </Grid>
                                    <Grid item xs={6}>
                                        <FormControlLabel
                                            control={<Checkbox
                                                checked={newUserData.is_super_admin}
                                                onChange={handleAddUserChange}
                                                name="is_super_admin"
                                                sx={{ color: '#9C27B0' }}
                                            />}
                                            label="Super Administrateur"
                                        />
                                    </Grid>
                                    <Grid item xs={6}>
                                        <FormControlLabel
                                            control={<Checkbox
                                                checked={newUserData.is_livreur}
                                                onChange={handleAddUserChange}
                                                name="is_livreur"
                                                sx={{ color: '#FF5722' }}
                                            />}
                                            label="Livreur"
                                        />
                                    </Grid>
                                </Grid>
                            </Box>
                        </Stack>
                    </DialogContent>

                    <DialogActions sx={{
                        p: 3,
                        borderTop: '1px solid #E0E5F2',
                        bgcolor: '#F8FAFF'
                    }}>
                        <Button
                            onClick={handleCloseAddUserDialog}
                            sx={{
                                borderRadius: '12px',
                                px: 3,
                                border: '1px solid #E0E5F2'
                            }}
                        >
                            Annuler
                        </Button>
                        <Button
                            onClick={handleCreateUser}
                            disabled={
                                addUserLoading ||
                                !newUserData.email ||
                                !newUserData.username ||
                                !newUserData.password ||
                                newUserData.password.length < 8
                            }
                            variant="contained"
                            sx={{
                                borderRadius: '12px',
                                px: 3,
                                background: 'linear-gradient(135deg, #4318FF, #6A52FF)',
                                '&:hover': {
                                    background: 'linear-gradient(135deg, #6A52FF, #4318FF)'
                                }
                            }}
                        >
                            {addUserLoading ? 'Création...' : 'Créer Utilisateur'}
                        </Button>
                    </DialogActions>
                </Dialog>

                {/* Dialog de réinitialisation de mot de passe */}
                <Dialog
                    open={openResetPasswordDialog}
                    onClose={handleCloseResetPasswordDialog}
                    maxWidth="xs"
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
                            <VpnKeyIcon sx={{ color: '#4318FF' }} />
                            <span>Réinitialisation du mot de passe</span>
                        </Stack>
                    </DialogTitle>

                    <DialogContent sx={{ p: 4 }}>
                        <Stack spacing={3}>
                            <Box>
                                <Typography variant="body2" sx={{ color: '#707EAE', fontWeight: 600, mb: 1 }}>
                                    UTILISATEUR
                                </Typography>
                                <Paper sx={{ p: 2, bgcolor: '#F8FAFF', borderRadius: '12px' }}>
                                    <Typography sx={{ fontWeight: 700, color: '#1B2559' }}>
                                        {userToResetPassword?.email}
                                    </Typography>
                                    {userToResetPassword?.username && (
                                        <Typography variant="body2" sx={{ color: '#A3AED0' }}>
                                            {userToResetPassword.username}
                                        </Typography>
                                    )}
                                </Paper>
                            </Box>

                            <Box>
                                <Typography variant="body2" sx={{ color: '#707EAE', fontWeight: 600, mb: 1 }}>
                                    NOUVEAU MOT DE PASSE
                                </Typography>
                                <TextField
                                    autoFocus
                                    fullWidth
                                    type="password"
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                    placeholder="Saisir le nouveau mot de passe"
                                    sx={{ borderRadius: '12px' }}
                                    helperText="Minimum 8 caractères"
                                />
                            </Box>
                        </Stack>
                    </DialogContent>

                    <DialogActions sx={{
                        p: 3,
                        borderTop: '1px solid #E0E5F2',
                        bgcolor: '#F8FAFF'
                    }}>
                        <Button
                            onClick={handleCloseResetPasswordDialog}
                            sx={{
                                borderRadius: '12px',
                                px: 3,
                                border: '1px solid #E0E5F2'
                            }}
                        >
                            Annuler
                        </Button>
                        <Button
                            onClick={handleResetPasswordConfirm}
                            disabled={resetPasswordLoading || newPassword.length < 8}
                            variant="contained"
                            sx={{
                                borderRadius: '12px',
                                px: 3,
                                background: 'linear-gradient(135deg, #4318FF, #6A52FF)',
                                '&:hover': {
                                    background: 'linear-gradient(135deg, #6A52FF, #4318FF)'
                                }
                            }}
                        >
                            {resetPasswordLoading ? 'Réinitialisation...' : 'Réinitialiser'}
                        </Button>
                    </DialogActions>
                </Dialog>

                {/* Dialog de Confirmation */}
                <Dialog
                    open={openConfirmDialog}
                    onClose={handleCloseConfirmDialog}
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
                        color: '#1B2559'
                    }}>
                        <Stack direction="row" alignItems="center" spacing={2}>
                            <ShieldIcon sx={{ color: '#EE5D50' }} />
                            <span>{confirmDialogData?.dialogTitle || "Confirmation requise"}</span>
                        </Stack>
                    </DialogTitle>

                    <DialogContent sx={{ p: 4 }}>
                        <Typography sx={{ py: 2, color: '#2B3674', fontSize: '1.1rem' }}>
                            {confirmDialogData?.dialogContent || "Êtes-vous sûr de vouloir effectuer cette action ?"}
                        </Typography>
                        {confirmDialogData?.actionType === 'resetPassword' && (
                            <Paper sx={{
                                p: 2,
                                bgcolor: '#EE5D5010',
                                borderRadius: '12px',
                                borderLeft: '4px solid #EE5D50'
                            }}>
                                <Typography variant="caption" sx={{ color: '#EE5D50', fontWeight: 600 }}>
                                    ⚠️ Cette action est irréversible. L'utilisateur devra utiliser ce nouveau mot de passe pour se connecter.
                                </Typography>
                            </Paper>
                        )}
                    </DialogContent>

                    <DialogActions sx={{
                        p: 3,
                        borderTop: '1px solid #E0E5F2',
                        bgcolor: '#F8FAFF'
                    }}>
                        <Button
                            onClick={handleCloseConfirmDialog}
                            sx={{
                                borderRadius: '12px',
                                px: 3,
                                border: '1px solid #E0E5F2'
                            }}
                        >
                            Annuler
                        </Button>
                        <Button
                            onClick={handleConfirmAction}
                            variant="contained"
                            sx={{
                                borderRadius: '12px',
                                px: 3,
                                background: confirmDialogData?.actionType === 'resetPassword'
                                    ? 'linear-gradient(135deg, #EE5D50, #FF6B6B)'
                                    : 'linear-gradient(135deg, #4318FF, #6A52FF)',
                                '&:hover': {
                                    background: confirmDialogData?.actionType === 'resetPassword'
                                        ? 'linear-gradient(135deg, #FF6B6B, #EE5D50)'
                                        : 'linear-gradient(135deg, #6A52FF, #4318FF)'
                                }
                            }}
                        >
                            Confirmer
                        </Button>
                    </DialogActions>
                </Dialog>

                {/* Snackbar */}
                <Snackbar
                    open={snackbar.open}
                    autoHideDuration={6000}
                    onClose={handleCloseSnackbar}
                    anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
                >
                    <MuiAlert
                        onClose={handleCloseSnackbar}
                        severity={snackbar.severity}
                        sx={{
                            width: '100%',
                            borderRadius: '12px',
                            border: '1px solid',
                            borderColor: snackbar.severity === 'error' ? '#EE5D5020' :
                                snackbar.severity === 'warning' ? '#FFB54720' :
                                    snackbar.severity === 'success' ? '#05CD9920' : '#4318FF20'
                        }}
                    >
                        {snackbar.message}
                    </MuiAlert>
                </Snackbar>
            </Box>
        </Fade>
    );
};

export default SuperAdminUserManager;