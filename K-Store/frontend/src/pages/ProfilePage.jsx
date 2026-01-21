import React, { useState, useContext, useEffect } from 'react';
import { UserContext } from '../Context/UserContext';
import {
    Box,
    Card,
    CardContent,
    Typography,
    TextField,
    Button,
    Divider,
    Alert,
    Chip,
    Stack
} from '@mui/material';
import PersonIcon from '@mui/icons-material/Person';
import EmailIcon from '@mui/icons-material/Email';
import LockIcon from '@mui/icons-material/Lock';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';

const ProfilePage = () => {
    const { user, token, setUser } = useContext(UserContext);

    const [formData, setFormData] = useState({
        username: '',
        email: '',
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    });
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    useEffect(() => {
        if (user) {
            setFormData(prev => ({
                ...prev,
                username: user.username || '',
                email: user.email || ''
            }));
        }
    }, [user]);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setMessage('');

        if (formData.newPassword && formData.newPassword !== formData.confirmPassword) {
            setError('Les nouveaux mots de passe ne correspondent pas.');
            return;
        }

        const payload = {
            username: formData.username,
            email: formData.email,
        };

        if (formData.newPassword && formData.currentPassword) {
            payload.new_password = formData.newPassword;
            payload.current_password = formData.currentPassword;
        }

        try {
            const response = await fetch(`${import.meta.env.VITE_API_GATEWAY_URL}/api/users/me/`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(payload)
            });

            const data = await response.json();
            console.log(data);

            if (!response.ok) {
                throw new Error(data.detail || 'Une erreur est survenue lors de la mise à jour.');
            }

            setMessage('Profil mis à jour avec succès !');
            setUser(data);
            localStorage.setItem('user', JSON.stringify(data));
        } catch (err) {
            setError(err.message);
        }
    };

    if (!user) {
        return <Typography sx={{ mt: 4, textAlign: 'center' }}>Chargement du profil...</Typography>;
    }

    // Détermination du statut utilisateur
    const statusChips = [];
    if (user.is_super_admin) {
        statusChips.push(
            <Chip
                key="superadmin"
                icon={<VerifiedUserIcon />}
                label="Super Admin"
                sx={{ bgcolor: '#FFD700', color: '#264A67', fontWeight: 'bold', mr: 1 }}
            />
        );
    }
    if (user.is_admin) {
        statusChips.push(
            <Chip
                key="admin"
                icon={<AdminPanelSettingsIcon />}
                label="Administrateur"
                sx={{ bgcolor: '#264A67', color: '#FFD700', fontWeight: 'bold', mr: 1 }}
            />
        );
    }
    if (user.is_livreur) {
        statusChips.push(
            <Chip
                key="livreur"
                icon={<LocalShippingIcon />}
                label="Livreur"
                sx={{ bgcolor: '#ff6600', color: '#fff', fontWeight: 'bold', mr: 1 }}
            />
        );
    }
    if (user.is_user) {
        statusChips.push(
            <Chip
                key="client"
                icon={<PersonIcon />}
                label="Client"
                sx={{ bgcolor: '#f5f7fa', color: '#264A67', fontWeight: 'bold', mr: 1, border: '1px solid #264A67' }}
            />
        );
    }
    statusChips.push(
        <Chip
            key="active"
            label={user.is_active ? "Actif" : "Inactif"}
            sx={{
                bgcolor: user.is_active ? '#4CAF50' : '#BDBDBD',
                color: '#fff',
                fontWeight: 'bold',
                mr: 1
            }}
        />
    );

    return (
        <Box sx={{
            minHeight: '80vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: '#f5f7fa'
        }}>
            <Card sx={{ maxWidth: 650, width: '100%', boxShadow: 3, borderRadius: 3 }}>
                <CardContent>
                    <Typography variant="h5" sx={{ mb: 2, fontWeight: 'bold', textAlign: 'center', color: '#264A67' }}>
                        <PersonIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
                        Mon Profil
                    </Typography>
                    <Stack direction="row" justifyContent="center" sx={{ mb: 2, flexWrap: 'wrap' }}>
                        {statusChips}
                    </Stack>
                    <Box component="form" onSubmit={handleSubmit} sx={{ mt: 2 }}>
                        <TextField
                            label="Nom d'utilisateur"
                            name="username"
                            value={formData.username}
                            onChange={handleChange}
                            required
                            fullWidth
                            margin="normal"
                            InputProps={{
                                startAdornment: <PersonIcon sx={{ mr: 1, color: '#264A67' }} />
                            }}
                        />
                        <TextField
                            label="Adresse e-mail"
                            name="email"
                            type="email"
                            value={formData.email}
                            onChange={handleChange}
                            required
                            fullWidth
                            margin="normal"
                            InputProps={{
                                startAdornment: <EmailIcon sx={{ mr: 1, color: '#264A67' }} />
                            }}
                        />

                        <Divider sx={{ my: 3 }} />

                        <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 'bold', color: '#264A67' }}>
                            Changer le mot de passe
                        </Typography>
                        <TextField
                            label="Mot de passe actuel"
                            name="currentPassword"
                            type="password"
                            placeholder="Laisser vide pour ne pas changer"
                            value={formData.currentPassword}
                            onChange={handleChange}
                            fullWidth
                            margin="normal"
                            InputProps={{
                                startAdornment: <LockIcon sx={{ mr: 1, color: '#264A67' }} />
                            }}
                        />
                        <TextField
                            label="Nouveau mot de passe"
                            name="newPassword"
                            type="password"
                            value={formData.newPassword}
                            onChange={handleChange}
                            fullWidth
                            margin="normal"
                            InputProps={{
                                startAdornment: <LockIcon sx={{ mr: 1, color: '#264A67' }} />
                            }}
                        />
                        <TextField
                            label="Confirmer le nouveau mot de passe"
                            name="confirmPassword"
                            type="password"
                            value={formData.confirmPassword}
                            onChange={handleChange}
                            fullWidth
                            margin="normal"
                            InputProps={{
                                startAdornment: <LockIcon sx={{ mr: 1, color: '#264A67' }} />
                            }}
                        />

                        <Button
                            type="submit"
                            variant="contained"
                            color="primary"
                            fullWidth
                            sx={{ mt: 3, fontWeight: 'bold', backgroundColor: '#264A67' }}
                        >
                            Mettre à jour le profil
                        </Button>

                        {message && <Alert severity="success" sx={{ mt: 2 }}>{message}</Alert>}
                        {error && <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert>}
                    </Box>
                </CardContent>
            </Card>
        </Box>
    );
};

export default ProfilePage;
