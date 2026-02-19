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
    Stack,
    MenuItem
} from '@mui/material';
import Grid from '@mui/material/GridLegacy';
import PersonIcon from '@mui/icons-material/Person';
import EmailIcon from '@mui/icons-material/Email';
import PhoneIcon from '@mui/icons-material/Phone';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import HomeIcon from '@mui/icons-material/Home';
import PublicIcon from '@mui/icons-material/Public';
import CakeIcon from '@mui/icons-material/Cake';
import InfoIcon from '@mui/icons-material/Info';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';

const ProfilePage = () => {
    const { user, token, setUser } = useContext(UserContext);

    const [formData, setFormData] = useState({
        username: '',
        email: '',
        nom: '',
        prenoms: '',
        telephone: '',
        genre: '',
        date_nais: '',
        pays: '',
        ville: '',
        delivery_address: '',
        biographie: ''
    });
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    useEffect(() => {
        if (user) {
            setFormData({
                username: user.username || '',
                email: user.email || '',
                nom: user.nom || '',
                prenoms: user.prenoms || '',
                telephone: user.telephone || '',
                genre: user.genre || '',
                date_nais: user.date_nais || '',
                pays: user.pays || '',
                ville: user.ville || '',
                delivery_address: user.delivery_address || '',
                biographie: user.biographie || ''
            });
        }
    }, [user]);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setMessage('');

        const payload = {
            username: formData.username,
            email: formData.email,
            nom: formData.nom,
            prenoms: formData.prenoms,
            telephone: formData.telephone,
            genre: formData.genre,
            date_nais: formData.date_nais || null,
            pays: formData.pays,
            ville: formData.ville,
            delivery_address: formData.delivery_address,
            biographie: formData.biographie
        };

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
                sx={{ bgcolor: '#FFD700', color: '#264A67', fontWeight: 'bold', mr: 1, mb: 1 }}
            />
        );
    }
    if (user.is_admin) {
        statusChips.push(
            <Chip
                key="admin"
                icon={<AdminPanelSettingsIcon />}
                label="Administrateur"
                sx={{ bgcolor: '#264A67', color: '#FFD700', fontWeight: 'bold', mr: 1, mb: 1 }}
            />
        );
    }
    if (user.is_livreur) {
        statusChips.push(
            <Chip
                key="livreur"
                icon={<LocalShippingIcon />}
                label="Livreur"
                sx={{ bgcolor: '#ff6600', color: '#fff', fontWeight: 'bold', mr: 1, mb: 1 }}
            />
        );
    }
    if (user.is_user) {
        statusChips.push(
            <Chip
                key="client"
                icon={<PersonIcon />}
                label="Client"
                sx={{ bgcolor: '#f5f7fa', color: '#264A67', fontWeight: 'bold', mr: 1, mb: 1, border: '1px solid #264A67' }}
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
                mr: 1,
                mb: 1
            }}
        />
    );

    return (
        <Box sx={{
            minHeight: '80vh',
            py: { xs: 2, md: 4 },
            px: { xs: 1.5, md: 0 },
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: '#f5f7fa'
        }}>
            <Card sx={{ maxWidth: 850, width: '100%', boxShadow: 3, borderRadius: 3 }}>
                <CardContent sx={{ p: { xs: 2, md: 4 } }}>
                    <Typography variant="h5" sx={{ mb: 3, fontWeight: 'bold', textAlign: 'center', color: '#264A67' }}>
                        <PersonIcon sx={{ mr: 1, fontSize: 30, verticalAlign: 'middle' }} />
                        Mon Profil
                    </Typography>

                    <Stack direction="row" justifyContent="center" sx={{ mb: { xs: 3, md: 4 }, flexWrap: 'wrap', rowGap: 1 }}>
                        {statusChips}
                    </Stack>

                    <Box component="form" onSubmit={handleSubmit}>
                        <Grid container spacing={2}>
                            {/* Section: Informations de base */}
                            <Grid item xs={12}>
                                <Typography variant="subtitle1" sx={{ fontWeight: 'bold', color: '#264A67', mb: 1 }}>
                                    Informations de compte
                                </Typography>
                                <Divider sx={{ mb: 2 }} />
                            </Grid>

                            <Grid item xs={12} sm={6}>
                                <TextField
                                    label="Nom d'utilisateur"
                                    name="username"
                                    value={formData.username}
                                    onChange={handleChange}
                                    required
                                    fullWidth
                                    InputProps={{
                                        startAdornment: <PersonIcon sx={{ mr: 1, color: '#264A67' }} />
                                    }}
                                />
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <TextField
                                    label="Adresse e-mail"
                                    name="email"
                                    type="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    required
                                    fullWidth
                                    InputProps={{
                                        startAdornment: <EmailIcon sx={{ mr: 1, color: '#264A67' }} />
                                    }}
                                />
                            </Grid>

                            {/* Section: Informations personnelles */}
                            <Grid item xs={12} sx={{ mt: 2 }}>
                                <Typography variant="subtitle1" sx={{ fontWeight: 'bold', color: '#264A67', mb: 1 }}>
                                    Informations personnelles
                                </Typography>
                                <Divider sx={{ mb: 2 }} />
                            </Grid>

                            <Grid item xs={12} sm={6}>
                                <TextField
                                    label="Prénom(s)"
                                    name="prenoms"
                                    value={formData.prenoms}
                                    onChange={handleChange}
                                    fullWidth
                                />
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <TextField
                                    label="Nom"
                                    name="nom"
                                    value={formData.nom}
                                    onChange={handleChange}
                                    fullWidth
                                />
                            </Grid>

                            <Grid item xs={12} sm={6}>
                                <TextField
                                    label="Numéro de téléphone"
                                    name="telephone"
                                    value={formData.telephone}
                                    onChange={handleChange}
                                    fullWidth
                                    InputProps={{
                                        startAdornment: <PhoneIcon sx={{ mr: 1, color: '#264A67' }} />
                                    }}
                                />
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <TextField
                                    select
                                    label="Genre"
                                    name="genre"
                                    value={formData.genre}
                                    onChange={handleChange}
                                    fullWidth
                                >
                                    <MenuItem value="Homme">Homme</MenuItem>
                                    <MenuItem value="Femme">Femme</MenuItem>
                                    <MenuItem value="Autre">Autre</MenuItem>
                                </TextField>
                            </Grid>

                            <Grid item xs={12} sm={6}>
                                <TextField
                                    label="Date de naissance"
                                    name="date_nais"
                                    type="date"
                                    value={formData.date_nais}
                                    onChange={handleChange}
                                    fullWidth
                                    InputLabelProps={{ shrink: true }}
                                    InputProps={{
                                        startAdornment: <CakeIcon sx={{ mr: 1, color: '#264A67' }} />
                                    }}
                                />
                            </Grid>

                            {/* Section: Localisation et Adresse */}
                            <Grid item xs={12} sx={{ mt: 2 }}>
                                <Typography variant="subtitle1" sx={{ fontWeight: 'bold', color: '#264A67', mb: 1 }}>
                                    Localisation et Livraison
                                </Typography>
                                <Divider sx={{ mb: 2 }} />
                            </Grid>

                            <Grid item xs={12} sm={6}>
                                <TextField
                                    label="Pays"
                                    name="pays"
                                    value={formData.pays}
                                    onChange={handleChange}
                                    fullWidth
                                    InputProps={{
                                        startAdornment: <PublicIcon sx={{ mr: 1, color: '#264A67' }} />
                                    }}
                                />
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <TextField
                                    label="Ville"
                                    name="ville"
                                    value={formData.ville}
                                    onChange={handleChange}
                                    fullWidth
                                    InputProps={{
                                        startAdornment: <LocationOnIcon sx={{ mr: 1, color: '#264A67' }} />
                                    }}
                                />
                            </Grid>

                            <Grid item xs={12}>
                                <TextField
                                    label="Adresse de livraison"
                                    name="delivery_address"
                                    value={formData.delivery_address}
                                    onChange={handleChange}
                                    fullWidth
                                    multiline
                                    rows={2}
                                    InputProps={{
                                        startAdornment: <HomeIcon sx={{ mr: 1, mt: 1, alignSelf: 'flex-start', color: '#264A67' }} />
                                    }}
                                />
                            </Grid>

                            {/* Section: Biographie */}
                            <Grid item xs={12} sx={{ mt: 2 }}>
                                <Typography variant="subtitle1" sx={{ fontWeight: 'bold', color: '#264A67', mb: 1 }}>
                                    À propos de moi
                                </Typography>
                                <Divider sx={{ mb: 2 }} />
                            </Grid>

                            <Grid item xs={12}>
                                <TextField
                                    label="Biographie"
                                    name="biographie"
                                    value={formData.biographie}
                                    onChange={handleChange}
                                    fullWidth
                                    multiline
                                    rows={4}
                                    placeholder="Dites-nous en un peu plus sur vous..."
                                    InputProps={{
                                        startAdornment: <InfoIcon sx={{ mr: 1, mt: 1, alignSelf: 'flex-start', color: '#264A67' }} />
                                    }}
                                />
                            </Grid>
                        </Grid>

                        <Button
                            type="submit"
                            variant="contained"
                            color="primary"
                            fullWidth
                            size="large"
                            sx={{ mt: 4, py: 1.5, minHeight: 44, fontWeight: 'bold', backgroundColor: '#264A67', '&:hover': { backgroundColor: '#1a334a' } }}
                        >
                            Enregistrer les modifications
                        </Button>

                        {message && <Alert severity="success" sx={{ mt: 3, borderRadius: 2 }}>{message}</Alert>}
                        {error && <Alert severity="error" sx={{ mt: 3, borderRadius: 2 }}>{error}</Alert>}
                    </Box>
                </CardContent>
            </Card>
        </Box>
    );
};

export default ProfilePage;
