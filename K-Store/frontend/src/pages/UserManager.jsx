import React, { useState, useEffect, useContext } from 'react';
import {
    Box, Typography, Container, CircularProgress, Alert as MuiAlert, Snackbar, Button,
    TextField, Select, MenuItem, InputAdornment, Dialog, DialogTitle, DialogContent,
    DialogActions, IconButton, FormControlLabel, Checkbox, Divider, Tooltip
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import axios from 'axios';
import { UserContext } from '../Context/UserContext';

// Icônes Material-UI
import SearchIcon from '@mui/icons-material/Search';
import AddIcon from '@mui/icons-material/Add';
import VpnKeyIcon from '@mui/icons-material/VpnKey';
import CloseIcon from '@mui/icons-material/Close';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import CancelOutlinedIcon from '@mui/icons-material/CancelOutlined';

const API_GATEWAY_URL = import.meta.env.VITE_API_GATEWAY_URL || 'http://localhost:8002';

const UserManager = () => {
    const { token, isSuperAdmin } = useContext(UserContext);
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [snackbar, setSnackbar] = useState({ open: false, message: "", severity: "error" });

    // États pour la recherche et le filtrage
    const [searchTerm, setSearchTerm] = useState('');
    const [filterActive, setFilterActive] = useState('all');
    const [filterAdmin, setFilterAdmin] = useState('all');
    const [filterLivreur, setFilterLivreur] = useState('all');

    // États pour la modale de création d'utilisateur
    const [openAddUserDialog, setOpenAddUserDialog] = useState(false);
    const [newUserData, setNewUserData] = useState({
        email: '',
        username: '',
        password: '', // ✅ CORRECTION: 'password' au lieu de 'mot_de_passe'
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
            setLoading(true);
            const response = await axios.get(`${API_GATEWAY_URL}/api/super-admin/users`, { // ✅ CORRECTION: /api/super-admin/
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
                const payload = { [payloadKey]: !currentValue };
                const response = await axios.put(
                    `${API_GATEWAY_URL}/api/super-admin/users/${userId}/${endpoint}`, // ✅ CORRECTION: /api/super-admin/
                    payload,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`,
                            'Content-Type': 'application/json',
                        },
                    }
                );
                showSnackbar(`${successMessage} de ${response.data.email} mis à jour.`, "success");
                setUsers(prevUsers => prevUsers.map(user =>
                    user.id === userId ? { ...user, [payloadKey]: response.data[payloadKey] } : user
                ));
            } catch (error) {
                console.error(`Erreur lors de la mise à jour du statut ${payloadKey}:`, error);
                const errorMessage = error.response?.data?.detail || failureMessage;
                showSnackbar(errorMessage, "error");
            }
        } else if (actionType === 'resetPassword') {
            if (!userToResetPassword || !newPassword) return;

            setResetPasswordLoading(true);
            try {
                // ✅ CORRECTION: Utiliser l'endpoint de réinitialisation de mot de passe standard
                await axios.post(
                    `${API_GATEWAY_URL}/api/users/reset-password`,
                    {
                        email: userToResetPassword.email,
                        code: "admin_override", // Code spécial pour admin
                        new_password: newPassword
                    },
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
                const errorMessage = error.response?.data?.detail || "Échec de la réinitialisation du mot de passe.";
                showSnackbar(errorMessage, "error");
            } finally {
                setResetPasswordLoading(false);
            }
        }
    };

    const handleCloseConfirmDialog = () => {
        setOpenConfirmDialog(false);
        setConfirmDialogData(null);
    };

    // Handlers pour les statuts
    const handleToggleAdminStatus = (userId, currentIsAdmin) => {
        updatePermissionStatus(
            userId,
            "set-admin-status",
            "is_admin",
            currentIsAdmin,
            "Statut Admin",
            "Échec de la mise à jour du statut Admin."
        );
    };

    const handleToggleSuperAdminStatus = (userId, currentIsSuperAdmin) => {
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

    const handleToggleActiveStatus = (userId, currentIsActive) => {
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
            password: '', // ✅ CORRECTION: 'password'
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
                `${API_GATEWAY_URL}/api/super-admin/users`, // ✅ CORRECTION: /api/super-admin/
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
        { field: 'email', headerName: 'Email', width: 200 },
        { field: 'username', headerName: "Nom d'utilisateur", width: 170 },
        { field: 'prenoms', headerName: 'Prénom', width: 130 },
        { field: 'nom', headerName: 'Nom', width: 130 },
        { field: 'telephone', headerName: 'Téléphone', width: 150 },
        {
            field: 'delivery_address',
            headerName: 'Adresse de livraison',
            flex: 1,
            minWidth: 200,
        },
        {
            field: 'is_active',
            headerName: 'Actif',
            width: 100,
            type: 'boolean',
            renderCell: (params) => (
                <Tooltip title={params.value ? "Désactiver" : "Activer"}>
                    <Button
                        variant="outlined"
                        color={params.value ? "success" : "error"}
                        size="small"
                        onClick={() => handleToggleActiveStatus(params.row.id, params.value)}
                        startIcon={params.value ? <CheckCircleOutlineIcon /> : <CancelOutlinedIcon />}
                    >
                        {params.value ? 'Oui' : 'Non'}
                    </Button>
                </Tooltip>
            )
        },
        {
            field: 'is_admin',
            headerName: 'Admin',
            width: 100,
            type: 'boolean',
            renderCell: (params) => (
                <Tooltip title={params.value ? "Rétrograder" : "Promouvoir"}>
                    <Button
                        variant="outlined"
                        color={params.value ? "success" : "warning"}
                        size="small"
                        onClick={() => handleToggleAdminStatus(params.row.id, params.value)}
                        startIcon={params.value ? <CheckCircleOutlineIcon /> : <CancelOutlinedIcon />}
                    >
                        {params.value ? 'Oui' : 'Non'}
                    </Button>
                </Tooltip>
            )
        },
        {
            field: 'is_super_admin',
            headerName: 'Super Admin',
            width: 150,
            type: 'boolean',
            renderCell: (params) => (
                <Tooltip title={params.value ? "Rétrograder (Super Admin)" : "Promouvoir (Super Admin)"}>
                    <Button
                        variant="outlined"
                        color={params.value ? "primary" : "warning"}
                        size="small"
                        onClick={() => handleToggleSuperAdminStatus(params.row.id, params.value)}
                        startIcon={params.value ? <CheckCircleOutlineIcon /> : <CancelOutlinedIcon />}
                    >
                        {params.value ? 'Oui' : 'Non'}
                    </Button>
                </Tooltip>
            )
        },
        {
            field: 'is_livreur',
            headerName: 'Livreur',
            width: 120,
            type: 'boolean',
            renderCell: (params) => (
                <Tooltip title={params.value ? "Retirer rôle Livreur" : "Donner rôle Livreur"}>
                    <Button
                        variant="outlined"
                        color={params.value ? "info" : "inherit"}
                        size="small"
                        onClick={() => handleToggleLivreurStatus(params.row.id, params.value)}
                        startIcon={params.value ? <CheckCircleOutlineIcon /> : <CancelOutlinedIcon />}
                    >
                        {params.value ? 'Oui' : 'Non'}
                    </Button>
                </Tooltip>
            )
        },
        {
            field: 'actions',
            headerName: 'Actions',
            width: 150,
            renderCell: (params) => (
                <Tooltip title="Réinitialiser le mot de passe">
                    <IconButton
                        color="secondary"
                        onClick={() => handleOpenResetPasswordDialog(params.row)}
                    >
                        <VpnKeyIcon />
                    </IconButton>
                </Tooltip>
            )
        },
    ];

    useEffect(() => {
        fetchUsers();
    }, [token, isSuperAdmin]);

    if (loading) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '80vh' }}>
                <CircularProgress color="warning" />
                <Typography sx={{ ml: 2, color: '#8B4513' }}>Chargement des utilisateurs...</Typography>
            </Box>
        );
    }

    if (!isSuperAdmin) {
        return (
            <Container maxWidth="md" sx={{ mt: 4, textAlign: 'center' }}>
                <MuiAlert severity="error" sx={{ mb: 2 }}>
                    Vous n'avez pas les autorisations nécessaires pour accéder à cette page.
                </MuiAlert>
                <Typography variant="body1" color="text.secondary">
                    Veuillez vous connecter avec un compte Super Administrateur.
                </Typography>
            </Container>
        );
    }

    return (
        <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
            <Box sx={{ p: 4, borderRadius: 2, bgcolor: 'background.paper', boxShadow: 3 }}>
                <Typography variant="h4" component="h1" gutterBottom sx={{ color: '#8B4513', mb: 3 }}>
                    Gestion des Utilisateurs
                </Typography>

                {/* Section de Recherche et Filtrage */}
                <Box sx={{ display: 'flex', gap: 2, mb: 3, flexWrap: 'wrap', alignItems: 'center' }}>
                    <TextField
                        label="Rechercher"
                        variant="outlined"
                        size="small"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        InputProps={{
                            startAdornment: (
                                <InputAdornment position="start">
                                    <SearchIcon />
                                </InputAdornment>
                            ),
                        }}
                        sx={{ minWidth: 250, flexGrow: 1 }}
                    />
                    <Select
                        value={filterActive}
                        onChange={(e) => setFilterActive(e.target.value)}
                        displayEmpty
                        size="small"
                        sx={{ minWidth: 120 }}
                    >
                        <MenuItem value="all">Statut Actif (Tous)</MenuItem>
                        <MenuItem value="true">Actifs</MenuItem>
                        <MenuItem value="false">Inactifs</MenuItem>
                    </Select>
                    <Select
                        value={filterAdmin}
                        onChange={(e) => setFilterAdmin(e.target.value)}
                        displayEmpty
                        size="small"
                        sx={{ minWidth: 120 }}
                    >
                        <MenuItem value="all">Statut Admin (Tous)</MenuItem>
                        <MenuItem value="true">Admins</MenuItem>
                        <MenuItem value="false">Non-Admins</MenuItem>
                    </Select>
                    <Select
                        value={filterLivreur}
                        onChange={(e) => setFilterLivreur(e.target.value)}
                        displayEmpty
                        size="small"
                        sx={{ minWidth: 120 }}
                    >
                        <MenuItem value="all">Statut Livreur (Tous)</MenuItem>
                        <MenuItem value="true">Livreurs</MenuItem>
                        <MenuItem value="false">Non-Livreurs</MenuItem>
                    </Select>
                    <Button
                        variant="contained"
                        color="primary"
                        onClick={handleOpenAddUserDialog}
                        startIcon={<AddIcon />}
                        sx={{ ml: 'auto', bgcolor: '#8B4513', '&:hover': { bgcolor: '#A0522D' } }}
                    >
                        Ajouter Utilisateur
                    </Button>
                </Box>

                <Box sx={{ height: 600, width: '100%' }}>
                    <DataGrid
                        rows={filteredUsers}
                        columns={columns}
                        getRowId={(row) => row.id}
                        pageSizeOptions={[5, 10, 25, 50, 100]}
                        pagination
                        autoHeight={false}
                        sx={{
                            border: 'none',
                            '& .MuiDataGrid-columnHeaders': {
                                backgroundColor: '#f5f5f5',
                                color: '#333',
                                fontWeight: 'bold',
                                borderBottom: '1px solid #e0e0e0',
                            },
                            '& .MuiDataGrid-cell': {
                                borderBottom: '1px solid #f0f0f0',
                            },
                            '& .MuiDataGrid-row:hover': {
                                backgroundColor: '#f5f9ff',
                            },
                            '& .MuiDataGrid-columnHeaderTitle': {
                                fontWeight: 'bold',
                            },
                        }}
                        disableRowSelectionOnClick
                    />
                </Box>
            </Box>

            {/* Snackbar pour les notifications */}
            <Snackbar
                open={snackbar.open}
                autoHideDuration={6000}
                onClose={handleCloseSnackbar}
                anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
            >
                <MuiAlert onClose={handleCloseSnackbar} severity={snackbar.severity} sx={{ width: '100%' }}>
                    {snackbar.message}
                </MuiAlert>
            </Snackbar>

            {/* Modale de Création d'Utilisateur */}
            <Dialog open={openAddUserDialog} onClose={handleCloseAddUserDialog} maxWidth="sm" fullWidth>
                <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', bgcolor: '#8B4513', color: 'white' }}>
                    Ajouter un nouvel Utilisateur
                    <IconButton aria-label="close" onClick={handleCloseAddUserDialog} sx={{ color: 'white' }}>
                        <CloseIcon />
                    </IconButton>
                </DialogTitle>
                <DialogContent dividers sx={{ pt: 2 }}>
                    <TextField
                        margin="dense"
                        name="email"
                        label="Email"
                        type="email"
                        fullWidth
                        variant="outlined"
                        value={newUserData.email}
                        onChange={handleAddUserChange}
                        required
                    />
                    <TextField
                        margin="dense"
                        name="username"
                        label="Nom d'utilisateur"
                        fullWidth
                        variant="outlined"
                        value={newUserData.username}
                        onChange={handleAddUserChange}
                        required
                    />
                    <TextField
                        margin="dense"
                        name="password" // ✅ CORRECTION: 'password'
                        label="Mot de passe"
                        type="password"
                        fullWidth
                        variant="outlined"
                        value={newUserData.password} // ✅ CORRECTION: 'password'
                        onChange={handleAddUserChange}
                        required
                        helperText="Minimum 8 caractères"
                    />
                    <TextField
                        margin="dense"
                        name="prenoms"
                        label="Prénom"
                        fullWidth
                        variant="outlined"
                        value={newUserData.prenoms}
                        onChange={handleAddUserChange}
                    />
                    <TextField
                        margin="dense"
                        name="nom"
                        label="Nom"
                        fullWidth
                        variant="outlined"
                        value={newUserData.nom}
                        onChange={handleAddUserChange}
                    />
                    <TextField
                        margin="dense"
                        name="telephone"
                        label="Téléphone"
                        fullWidth
                        variant="outlined"
                        value={newUserData.telephone}
                        onChange={handleAddUserChange}
                    />
                    <TextField
                        margin="dense"
                        name="delivery_address"
                        label="Adresse de livraison"
                        fullWidth
                        variant="outlined"
                        value={newUserData.delivery_address}
                        onChange={handleAddUserChange}
                    />
                    <Divider sx={{ my: 2 }} />
                    <Typography variant="h6" sx={{ mb: 1 }}>Rôles et Statuts</Typography>
                    <FormControlLabel
                        control={<Checkbox checked={newUserData.is_active} onChange={handleAddUserChange} name="is_active" color="success" />}
                        label="Actif"
                    />
                    <FormControlLabel
                        control={<Checkbox checked={newUserData.is_admin} onChange={handleAddUserChange} name="is_admin" color="primary" />}
                        label="Administrateur"
                    />
                    <FormControlLabel
                        control={<Checkbox checked={newUserData.is_super_admin} onChange={handleAddUserChange} name="is_super_admin" color="secondary" />}
                        label="Super Administrateur"
                    />
                    <FormControlLabel
                        control={<Checkbox checked={newUserData.is_livreur} onChange={handleAddUserChange} name="is_livreur" color="info" />}
                        label="Livreur"
                    />
                </DialogContent>
                <DialogActions sx={{ p: 2 }}>
                    <Button onClick={handleCloseAddUserDialog} color="secondary" variant="outlined">
                        Annuler
                    </Button>
                    <Button
                        onClick={handleCreateUser}
                        color="primary"
                        variant="contained"
                        disabled={
                            addUserLoading ||
                            !newUserData.email ||
                            !newUserData.username ||
                            !newUserData.password || // ✅ CORRECTION: 'password'
                            newUserData.password.length < 8 // ✅ CORRECTION: 'password'
                        }
                        startIcon={addUserLoading ? <CircularProgress size={20} color="inherit" /> : <AddIcon />}
                        sx={{ bgcolor: '#8B4513', '&:hover': { bgcolor: '#A0522D' } }}
                    >
                        Créer
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Modale de Réinitialisation de Mot de Passe */}
            <Dialog open={openResetPasswordDialog} onClose={handleCloseResetPasswordDialog} maxWidth="xs" fullWidth>
                <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', bgcolor: '#8B4513', color: 'white' }}>
                    Réinitialiser le mot de passe
                    <IconButton aria-label="close" onClick={handleCloseResetPasswordDialog} sx={{ color: 'white' }}>
                        <CloseIcon />
                    </IconButton>
                </DialogTitle>
                <DialogContent dividers sx={{ pt: 2 }}>
                    <Typography variant="body1" sx={{ mb: 2 }}>
                        Réinitialiser le mot de passe pour : <strong>{userToResetPassword?.email}</strong>
                    </Typography>
                    <TextField
                        autoFocus
                        margin="dense"
                        label="Nouveau mot de passe"
                        type="password"
                        fullWidth
                        variant="outlined"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        helperText="Minimum 8 caractères"
                    />
                </DialogContent>
                <DialogActions sx={{ p: 2 }}>
                    <Button onClick={handleCloseResetPasswordDialog} color="secondary" variant="outlined">
                        Annuler
                    </Button>
                    <Button
                        onClick={handleResetPasswordConfirm}
                        color="primary"
                        variant="contained"
                        disabled={resetPasswordLoading || newPassword.length < 8}
                        startIcon={resetPasswordLoading ? <CircularProgress size={20} color="inherit" /> : <VpnKeyIcon />}
                        sx={{ bgcolor: '#8B4513', '&:hover': { bgcolor: '#A0522D' } }}
                    >
                        Réinitialiser
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Modale de Confirmation Générique */}
            <Dialog open={openConfirmDialog} onClose={handleCloseConfirmDialog}>
                <DialogTitle sx={{ bgcolor: '#FFD700', color: '#8B4513' }}>
                    {confirmDialogData?.dialogTitle || "Confirmer l'action"}
                </DialogTitle>
                <DialogContent dividers>
                    <Typography sx={{ py: 2 }}>
                        {confirmDialogData?.dialogContent || "Êtes-vous sûr de vouloir effectuer cette action ?"}
                    </Typography>
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleCloseConfirmDialog} color="secondary" variant="outlined">
                        Annuler
                    </Button>
                    <Button onClick={handleConfirmAction} color="primary" variant="contained" sx={{ bgcolor: '#8B4513', '&:hover': { bgcolor: '#A0522D' } }}>
                        Confirmer
                    </Button>
                </DialogActions>
            </Dialog>
        </Container>
    );
};

export default UserManager;