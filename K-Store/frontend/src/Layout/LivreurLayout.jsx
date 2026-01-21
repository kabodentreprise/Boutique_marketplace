import React, { useContext } from "react";
import { Outlet, Link, NavLink, useNavigate, Navigate } from "react-router-dom";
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
    Tooltip
} from "@mui/material";
import DeliveryDiningIcon from '@mui/icons-material/DeliveryDining';
import AssignmentIcon from '@mui/icons-material/Assignment';
import HistoryIcon from '@mui/icons-material/History';
import LogoutIcon from '@mui/icons-material/Logout';
import LaunchIcon from '@mui/icons-material/Launch';
import MenuIcon from '@mui/icons-material/Menu';

const drawerWidth = 240;

// Correction des chemins pour correspondre à ta structure de routes
const navLinks = [
    {
        to: "/dashboard/livreur",
        label: "Mes commandes assignées",
        icon: <AssignmentIcon />
    },
    {
        to: "/dashboard/livreur/order-history",
        label: "Historique des commandes livrées",
        icon: <HistoryIcon />
    }
];

const LivreurLayout = () => {
    const navigate = useNavigate();
    const { user, logout, isLivreur, isAuthenticated } = useContext(UserContext);
    const [mobileOpen, setMobileOpen] = React.useState(false);

    // Protection : seuls les livreurs ont accès
    if (!isAuthenticated || !isLivreur) {
        return <Navigate to="/" replace />;
    }

    const handleLogout = () => {
        logout();
        navigate("/login");
    };

    const handleDrawerToggle = () => {
        setMobileOpen(!mobileOpen);
    };

    const drawerContent = (
        <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
            <Toolbar sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', px: 2, bgcolor: '#1a365d' }}>
                <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#FFD700', mx: 'auto', display: 'flex', alignItems: 'center' }}>
                    <DeliveryDiningIcon sx={{ mr: 1 }} />
                    Livreur PamBri
                </Typography>
            </Toolbar>
            <Divider sx={{ borderColor: 'rgba(255,255,255,0.1)' }} />
            <List sx={{ px: 2, pt: 2, flexGrow: 1 }}>
                {navLinks.map(link => (
                    <ListItem key={link.to} disablePadding sx={{ mb: 1 }}>
                        <ListItemButton
                            component={NavLink}
                            to={link.to}
                            end
                            sx={{
                                borderRadius: 2,
                                color: 'rgba(255,255,255,0.7)',
                                '&.active': {
                                    bgcolor: '#FFD700', // Jaune/Or pour l'actif
                                    color: '#264A67',   // Bleu foncé pour le texte
                                    fontWeight: 'bold',
                                    '& .MuiListItemIcon-root': {
                                        color: '#264A67', // Icône en bleu aussi
                                    }
                                },
                                '&:hover': {
                                    bgcolor: 'rgba(255, 215, 0, 0.2)', // Effet survol
                                    color: '#fff'
                                }
                            }}
                        >
                            <ListItemIcon sx={{ color: 'inherit', minWidth: 40 }}>
                                {link.icon}
                            </ListItemIcon>
                            <ListItemText primary={link.label} />
                        </ListItemButton>
                    </ListItem>
                ))}
            </List>
            <Box sx={{ flexGrow: 1 }} />
            <Divider sx={{ borderColor: 'rgba(255,255,255,0.1)', mx: 2 }} />
            <List sx={{ p: 2 }}>
                <ListItem disablePadding sx={{ mb: 1 }}>
                    <ListItemButton onClick={handleLogout} sx={{ borderRadius: 2, color: '#ff4444', '&:hover': { bgcolor: 'rgba(255, 68, 68, 0.1)' } }}>
                        <ListItemIcon sx={{ color: 'inherit', minWidth: 40 }}>
                            <LogoutIcon />
                        </ListItemIcon>
                        <ListItemText primary="Déconnexion" />
                    </ListItemButton>
                </ListItem>
                <ListItem disablePadding>
                    <ListItemButton component={Link} to="/" sx={{ borderRadius: 2, color: 'rgba(255,255,255,0.7)', '&:hover': { bgcolor: 'rgba(255,255,255,0.08)', color: '#fff' } }}>
                        <ListItemIcon sx={{ color: 'inherit', minWidth: 40 }}>
                            <LaunchIcon />
                        </ListItemIcon>
                        <ListItemText primary="Voir la Boutique" />
                    </ListItemButton>
                </ListItem>
            </List>
            <Typography variant="caption" sx={{ textAlign: 'center', pb: 2, color: 'rgba(255,255,255,0.3)' }}>
                v1.0.0
            </Typography>
        </Box>
    );

    return (
        <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: '#f4f6f8' }}>
            <CssBaseline />

            {/* App Bar */}
            <AppBar
                position="fixed"
                sx={{
                    width: { sm: `calc(100% - ${drawerWidth}px)` },
                    ml: { sm: `${drawerWidth}px` },
                    bgcolor: '#fff',
                    color: '#333',
                    boxShadow: '0px 1px 4px rgba(0,0,0,0.05)'
                }}
            >
                <Toolbar>
                    <IconButton
                        color="inherit"
                        aria-label="open drawer"
                        edge="start"
                        onClick={handleDrawerToggle}
                        sx={{ mr: 2, display: { sm: 'none' } }}
                    >
                        <MenuIcon />
                    </IconButton>
                    <Typography variant="h6" noWrap component="div" sx={{ flexGrow: 1, fontWeight: 600, color: '#264A67' }}>
                        Espace Livreur PamBri
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Tooltip title="Mon Profil">
                            <IconButton size="small" sx={{ ml: 2 }}>
                                <Avatar sx={{ width: 32, height: 32, bgcolor: '#264A67' }}>
                                    {user?.prenoms ? user.prenoms[0].toUpperCase() : 'L'}
                                </Avatar>
                            </IconButton>
                        </Tooltip>
                        <Typography variant="body2" sx={{ fontWeight: 500, display: { xs: 'none', sm: 'block' } }}>
                            {user?.prenoms} {user?.nom}
                        </Typography>
                    </Box>
                </Toolbar>
            </AppBar>

            {/* Drawer */}
            <Box
                component="nav"
                sx={{ width: { sm: drawerWidth }, flexShrink: { sm: 0 } }}
            >
                {/* Mobile Drawer */}
                <Drawer
                    variant="temporary"
                    open={mobileOpen}
                    onClose={handleDrawerToggle}
                    ModalProps={{ keepMounted: true }}
                    sx={{
                        display: { xs: 'block', sm: 'none' },
                        '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth, bgcolor: '#264A67', color: '#fff' },
                    }}
                >
                    {drawerContent}
                </Drawer>

                {/* Desktop Drawer */}
                <Drawer
                    variant="permanent"
                    sx={{
                        display: { xs: 'none', sm: 'block' },
                        '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth, bgcolor: '#264A67', color: '#fff', borderRight: 'none' },
                    }}
                    open
                >
                    {drawerContent}
                </Drawer>
            </Box>

            {/* Main Content */}
            <Box
                component="main"
                sx={{
                    flexGrow: 1,
                    p: 3,
                    width: { sm: `calc(100% - ${drawerWidth}px)` },
                    mt: 8,
                    display: 'flex',
                    flexDirection: 'column',
                    minHeight: '100vh'
                }}
            >
                <Container maxWidth="xl" disableGutters sx={{ flexGrow: 1 }}>
                    <Outlet />
                </Container>

                {/* Footer inside main content area */}
                <Box sx={{ mt: 4, pt: 3, borderTop: '1px solid #e0e0e0', textAlign: 'center' }}>
                    <Typography variant="body2" color="text.secondary">
                        © {new Date().getFullYear()} PamBri Livreur. Tous droits réservés.
                    </Typography>
                </Box>
            </Box>
        </Box>
    );
};

export default LivreurLayout;
