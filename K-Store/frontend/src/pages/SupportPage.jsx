import React, { useState, useEffect, useContext } from 'react'; // 👈 Ajouter useContext
import { UserContext } from '../Context/UserContext'; // 👈 Changer useAuth pour UserContext
import {
    Box,
    Paper,
    Typography,
    TextField,
    Button,
    Alert,
    Stack
} from '@mui/material';

const SupportPage = () => {
    // 👈 Utiliser useContext(UserContext) au lieu de useAuth()
    const { user } = useContext(UserContext);

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        subject: '',
        message: '',
    });

    useEffect(() => {
        if (user) {
            const fullName = [user.first_name, user.last_name].filter(Boolean).join(' ').trim();
            setFormData(prevData => ({
                ...prevData,
                name: fullName || user.username || '',
                email: user.email || '',
            }));
        }
    }, [user]);

    const [status, setStatus] = useState({
        submitting: false,
        info: { error: false, msg: null },
    });

    const API_BASE_URL = import.meta.env.VITE_API_CART_URL;

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prevData) => ({
            ...prevData,
            [name]: value,
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setStatus({ submitting: true, info: { error: false, msg: null } });

        try {
            const response = await fetch(`${API_BASE_URL}/api/contact`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(formData),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.detail || 'Une erreur est survenue lors de l\'envoi du message.');
            }

            setStatus({ submitting: false, info: { error: false, msg: 'Message envoyé avec succès !' } });
            setFormData({ name: '', email: '', subject: '', message: '' });
        } catch (error) {
            setStatus({ submitting: false, info: { error: true, msg: error.message } });
        }
    };

    return (
        <Box sx={{
            minHeight: '80vh',
            backgroundColor: '#f4f7f6',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            py: { xs: 3, md: 5 },
            px: { xs: 1.5, md: 2 }
        }}>
            <Paper elevation={6} sx={{
                p: { xs: 2.5, md: 5 },
                borderRadius: 3,
                maxWidth: 600,
                width: '100%',
                textAlign: 'center',
                boxShadow: 4
            }}>
                <Typography variant="h4" sx={{ color: '#003366', mb: 1, fontWeight: 'bold' }}>
                    Contactez-nous
                </Typography>
                <Typography sx={{ color: '#555', mb: 3 }}>
                    Une question ou une suggestion ? N'hésitez pas à nous écrire.
                </Typography>
                <Box component="form" onSubmit={handleSubmit}>
                    <Stack spacing={3}>
                        <TextField
                            label="Nom complet"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            required
                            fullWidth
                            InputProps={{ readOnly: !!user }}
                        />
                        <TextField
                            label="Adresse Email"
                            name="email"
                            type="email"
                            value={formData.email}
                            onChange={handleChange}
                            required
                            fullWidth
                            InputProps={{ readOnly: !!user }}
                        />
                        <TextField
                            label="Sujet"
                            name="subject"
                            value={formData.subject}
                            onChange={handleChange}
                            required
                            fullWidth
                        />
                        <TextField
                            label="Votre Message"
                            name="message"
                            value={formData.message}
                            onChange={handleChange}
                            required
                            fullWidth
                            multiline
                            rows={6}
                        />
                        <Button
                            type="submit"
                            variant="contained"
                            color="primary"
                            size="large"
                            disabled={status.submitting}
                            sx={{
                                fontWeight: 'bold',
                                fontSize: '1.1rem',
                                py: 1.5,
                                minHeight: 44,
                                borderRadius: 2
                            }}
                        >
                            {status.submitting ? 'Envoi en cours...' : 'Envoyer le message'}
                        </Button>
                    </Stack>
                </Box>
                {status.info.msg && (
                    <Alert
                        severity={status.info.error ? 'error' : 'success'}
                        sx={{ mt: 3, fontWeight: 500, borderRadius: 2 }}
                    >
                        {status.info.msg}
                    </Alert>
                )}
            </Paper>
        </Box>
    );
};

export default SupportPage;
