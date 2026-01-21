import React, { useContext } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Box, Typography, Button, Paper, Container } from '@mui/material';
import { CheckCircle, LocalShipping, Store } from '@mui/icons-material';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import { generateInvoice } from '../utils/invoiceGenerator';
import { UserContext } from '../Context/UserContext';

const OrderConfirmationPage = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const { orderId, order } = location.state || {}; // Handle case where state is missing
    const { user } = useContext(UserContext);

    return (
        <Container maxWidth="sm" sx={{ py: 8 }}>
            <Paper elevation={3} sx={{ p: 5, textAlign: 'center', borderRadius: 2 }}>
                <CheckCircle sx={{ fontSize: 80, color: 'success.main', mb: 2 }} />

                <Typography variant="h4" fontWeight="bold" gutterBottom>
                    Commande Confirmée !
                </Typography>

                <Typography variant="body1" color="text.secondary" paragraph>
                    Merci pour votre achat. Votre commande a été enregistrée avec succès.
                </Typography>

                {orderId && (
                    <Box sx={{ my: 3, p: 2, bgcolor: 'grey.100', borderRadius: 1 }}>
                        <Typography variant="subtitle2" color="text.secondary">
                            Numéro de commande
                        </Typography>
                        <Typography variant="h6" fontWeight="bold" color="primary">
                            #{orderId}
                        </Typography>
                    </Box>
                )}

                <Typography variant="body2" sx={{ mb: 4 }}>
                    Un email de confirmation vous a été envoyé. Vous pouvez suivre l'état de votre commande à tout moment.
                </Typography>

                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    {orderId && (
                        <Button
                            variant="contained"
                            size="large"
                            startIcon={<LocalShipping />}
                            onClick={() => navigate(`/suivre-commande`)}
                        >
                            Suivre ma commande
                        </Button>
                    )}

                    {order && (
                        <Button
                            variant="outlined"
                            size="large"
                            color="primary"
                            startIcon={<PictureAsPdfIcon />}
                            onClick={() => generateInvoice(order, user)}
                        >
                            Télécharger la facture (PDF)
                        </Button>
                    )}

                    <Button
                        variant="outlined"
                        size="large"
                        startIcon={<Store />}
                        onClick={() => navigate('/')}
                    >
                        Continuer mes achats
                    </Button>
                </Box>
            </Paper>
        </Container>
    );
};

export default OrderConfirmationPage;
