import React, { useContext, useState } from "react";
import { Outlet, Link, NavLink, useNavigate, Navigate, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { UserContext } from '../Context/UserContext';
import {
    AppBar,
    Toolbar,
    Drawer,
    List,
    ListItem,
    ListItemButton,
    ListItemIcon,
    ListItemText,
    Typography,
    Box,
    Divider,
    Container,
    CssBaseline,
    IconButton,
    Avatar,
    Tooltip,
    useScrollTrigger
} from "@mui/material";

// Icons
import DeliveryDiningIcon from '@mui/icons-material/DeliveryDiningOutlined';
import AssignmentIcon from '@mui/icons-material/AssignmentOutlined';
import HistoryIcon from '@mui/icons-material/HistoryOutlined';
import LogoutIcon from '@mui/icons-material/LogoutOutlined';
import LaunchIcon from '@mui/icons-material/LaunchOutlined';
import MenuIcon from '@mui/icons-material/Menu';
import NotificationsActiveIcon from '@mui/icons-material/NotificationsActive';

const drawerWidth = 280;

const navLinks = [
    {
        to: "/dashboard/livreur",
        label: "Missions en cours",
        icon: <AssignmentIcon />
    },
    {
        to: "/dashboard/livreur/order-history",
        label: "Historique Livraisons",
        icon: <HistoryIcon />
    }
];

const LivreurLayout = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { user, logout, isLivreur, isAuthenticated } = useContext(UserContext);
    const [mobileOpen, setMobileOpen] = useState(false);
    const trigger = useScrollTrigger({ disableHysteresis: true, threshold: 20 });

    if (!isAuthenticated || !isLivreur) {
        return <Navigate to="/" replace />;
    }

    const handleDrawerToggle = () => setMobileOpen(!mobileOpen);

    const drawerContent = (
        <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', bgcolor: '#1A3348', color: '#fff' }}>
            <Box sx={{ p: 4, textAlign: 'center' }}>
                <Avatar
                    sx={{
                        width: 60, height: 60, mx: 'auto', mb: 2,
                        bgcolor: '#FFD700', color: '#1A3348', fontWeight: 900,
                        fontSize: '1.5rem', boxShadow: '0 8px 16px rgba(0,0,0,0.2)'
                    }}
                >
                    {user?.prenoms ? user.prenoms[0].toUpperCase() : 'L'}
                </Avatar>
                <Typography variant="subtitle1" sx={{ fontWeight: 800, color: '#fff' }}>
                    {user?.prenoms} {user?.nom}
                </Typography>
                <Typography variant="caption" sx={{ color: '#FFD700', fontWeight: 600, textTransform: 'uppercase' }}>
                    Livreur Certifié
                </Typography>
            </Box>

            <Divider sx={{ borderColor: 'rgba(255,255,255,0.1)', mx: 2 }} />

            <List sx={{ px: 2, pt: 3, flexGrow: 1 }}>
                {navLinks.map(link => (
                    <ListItem key={link.to} disablePadding sx={{ mb: 1.5 }}>
                        <ListItemButton
                            component={NavLink}
                            to={link.to}
                            end
                            sx={{
                                borderRadius: '15px',
                                py: 1.8,
                                color: 'rgba(255,255,255,0.6)',
                                transition: '0.3s',
                                '&.active': {
                                    bgcolor: '#FFD700',
                                    color: '#1A3348',
                                    '& .MuiListItemIcon-root': { color: '#1A3348' },
                                    boxShadow: '0 10px 20px rgba(255, 215, 0, 0.2)',
                                },
                                '&:hover': {
                                    bgcolor: 'rgba(255, 215, 0, 0.1)',
                                    color: '#fff'
                                }
                            }}
                        >
                            <ListItemIcon sx={{ color: 'inherit', minWidth: 45 }}>
                                {link.icon}
                            </ListItemIcon>
                            <ListItemText primary={link.label} primaryTypographyProps={{ fontWeight: 700, fontSize: '0.95rem' }} />
                        </ListItemButton>
                    </ListItem>
                ))}
            </List>

            <Box sx={{ p: 3, mt: 'auto' }}>
                <ListItemButton
                    component={Link} to="/"
                    sx={{ borderRadius: '12px', color: 'rgba(255,255,255,0.5)', mb: 1 }}
                >
                    <ListItemIcon sx={{ color: 'inherit', minWidth: 40 }}><LaunchIcon /></ListItemIcon>
                    <ListItemText primary="Vers le site" />
                </ListItemButton>

                <ListItemButton
                    onClick={() => { logout(); navigate("/login"); }}
                    sx={{ borderRadius: '12px', bgcolor: 'rgba(255, 68, 68, 0.1)', color: '#ff8a80' }}
                >
                    <ListItemIcon sx={{ color: 'inherit', minWidth: 40 }}><LogoutIcon /></ListItemIcon>
                    <ListItemText primary="Déconnexion" />
                </ListItemButton>
            </Box>
        </Box>
    );

    return (
        <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: '#F0F2F5' }}>
            <CssBaseline />

            {/* --- TOP APP BAR --- */}
            <AppBar
                position="fixed"
                elevation={0}
                sx={{
                    width: { sm: `calc(100% - ${drawerWidth}px)` },
                    ml: { sm: `${drawerWidth}px` },
                    bgcolor: trigger ? 'rgba(240, 242, 245, 0.8)' : 'transparent',
                    backdropFilter: 'blur(10px)',
                    transition: '0.3s',
                    color: '#1A3348'
                }}
            >
                <Toolbar sx={{ justifyContent: 'space-between', px: { xs: 2, md: 4 }, py: 1 }}>
                    <IconButton edge="start" onClick={handleDrawerToggle} sx={{ mr: 2, display: { sm: 'none' }, color: '#1A3348' }}>
                        <MenuIcon />
                    </IconButton>

                    <Box>
                        <Typography variant="h6" sx={{ fontWeight: 900, fontSize: '1.4rem' }}>
                            {navLinks.find(l => l.to === location.pathname)?.label || 'Console Livraison'}
                        </Typography>
                        <Typography variant="caption" sx={{ color: '#64748B', fontWeight: 600, display: { xs: 'none', sm: 'block' } }}>
                            Bonjour, prêt pour vos courses du jour ?
                        </Typography>
                    </Box>

                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <IconButton sx={{ bgcolor: '#fff', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
                            <NotificationsActiveIcon sx={{ color: '#FFD700' }} />
                        </IconButton>
                        <Avatar
                            onClick={handleDrawerToggle}
                            sx={{
                                width: 42, height: 42,
                                cursor: 'pointer',
                                border: '2px solid #fff',
                                boxShadow: '0 4px 10px rgba(0,0,0,0.1)',
                                display: { sm: 'none' }
                            }}
                            src={user?.avatar_url} // Optionnel
                        />
                    </Box>
                </Toolbar>
            </AppBar>

            {/* --- NAVIGATION --- */}
            <Box component="nav" sx={{ width: { sm: drawerWidth }, flexShrink: { sm: 0 } }}>
                <Drawer
                    variant="temporary"
                    open={mobileOpen}
                    onClose={handleDrawerToggle}
                    ModalProps={{ keepMounted: true }}
                    sx={{
                        display: { xs: 'block', sm: 'none' },
                        '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth, border: 'none' },
                    }}
                >
                    {drawerContent}
                </Drawer>
                <Drawer
                    variant="permanent"
                    sx={{
                        display: { xs: 'none', sm: 'block' },
                        '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth, border: 'none' },
                    }}
                    open
                >
                    {drawerContent}
                </Drawer>
            </Box>

            {/* --- MAIN CONTENT --- */}
            <Box
                component="main"
                sx={{
                    flexGrow: 1,
                    p: { xs: 2, md: 4 },
                    width: { sm: `calc(100% - ${drawerWidth}px)` },
                    mt: 9
                }}
            >
                <Container maxWidth="lg" disableGutters>
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={location.pathname}
                            initial={{ opacity: 0, scale: 0.98 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 1.02 }}
                            transition={{ duration: 0.25 }}
                        >
                            <Outlet />
                        </motion.div>
                    </AnimatePresence>
                </Container>

                <Box sx={{ mt: 'auto', py: 4, textAlign: 'center', opacity: 0.5 }}>
                    <Typography variant="caption" sx={{ fontWeight: 600 }}>
                        SYSTEME DE LIVRAISON K-STORE V2.0
                    </Typography>
                </Box>
            </Box>
        </Box>
    );
};

export default LivreurLayout;