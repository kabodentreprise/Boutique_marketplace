import React, { useContext, useState, useEffect } from "react";
import { Outlet, Link, useNavigate, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion"; // Pour les transitions fluides
import { UserContext } from "../Context/UserContext";
import { CartContext } from "../Context/CartContext";
import { CategoryContext } from "../Context/CategoryContext";
import {
    AppBar, Toolbar, TextField, InputAdornment, IconButton, Box, Container,
    Typography, Menu, MenuItem, Badge, Tooltip, Button, Divider, Fade,
    useScrollTrigger, Drawer, List, ListItem, ListItemButton, ListItemIcon, ListItemText
} from "@mui/material";

// Icons
import MenuIcon from '@mui/icons-material/Menu';
import ShoppingCartOutlinedIcon from '@mui/icons-material/ShoppingCartOutlined';
import AccountCircleOutlinedIcon from '@mui/icons-material/AccountCircleOutlined';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import SearchIcon from '@mui/icons-material/Search';
import DashboardIcon from '@mui/icons-material/Dashboard';
import ListAltIcon from '@mui/icons-material/ListAlt';
import PersonIcon from '@mui/icons-material/Person';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import LogoutIcon from '@mui/icons-material/Logout';
import CloseIcon from '@mui/icons-material/Close';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import CategoryOutlinedIcon from '@mui/icons-material/CategoryOutlined';
import VolunteerActivismIcon from '@mui/icons-material/VolunteerActivism';

import InfoIcon from '@mui/icons-material/Info';

const ClientLayout = () => {
    const { user, isAuthenticated, logout } = useContext(UserContext);
    const { cartItems } = useContext(CartContext);
    const { categories } = useContext(CategoryContext);
    const navigate = useNavigate();
    const location = useLocation();

    const [anchorEl, setAnchorEl] = useState(null);
    const [searchQuery, setSearchQuery] = useState("");
    const [footerData, setFooterData] = useState(null);
    const [isDrawerOpen, setIsDrawerOpen] = useState(false);

    const trigger = useScrollTrigger({ disableHysteresis: true, threshold: 50 });

    useEffect(() => {
        const fetchFooterData = async () => {
            try {
                const response = await fetch(`${import.meta.env.VITE_API_FOOTER_URL}/api/user/footer-contact`);
                if (response.ok) {
                    const data = await response.json();
                    setFooterData(data);
                }
            } catch (error) {
                console.error("Error fetching footer data:", error);
            }
        };
        fetchFooterData();
    }, []);

    const handleMenuOpen = (e) => setAnchorEl(e.currentTarget);
    const handleMenuClose = () => setAnchorEl(null);
    const toggleDrawer = (open) => () => setIsDrawerOpen(open);

    const handleLogout = () => {
        logout();
        localStorage.removeItem('token');
        handleMenuClose();
        navigate('/');
    };

    const handleSearchSubmit = (e) => {
        if (e.key === 'Enter' && searchQuery.trim()) {
            navigate(`/?search=${encodeURIComponent(searchQuery.trim())}`);
            setSearchQuery('');
        }
    };

    const totalCartItems = cartItems ? cartItems.reduce((t, i) => t + (i.quantity || 1), 0) : 0;

    return (
        <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', bgcolor: '#FDFDFD' }}>

            {/* --- HEADER --- */}
            <AppBar position="sticky" elevation={trigger ? 2 : 0}
                sx={{
                    backgroundColor: trigger ? 'rgba(38, 74, 103, 0.98)' : '#264A67',
                    backdropFilter: 'blur(10px)',
                    transition: 'all 0.3s ease-in-out',
                }}
            >
                <Container maxWidth="xl">
                    <Toolbar sx={{ flexDirection: 'column', py: { xs: 1, md: 1.5 }, px: '0 !important' }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', gap: { xs: 2, md: 4 } }}>

                            {/* Logo */}
                            <Typography variant="h5" sx={{ fontWeight: 900, letterSpacing: '-1.5px', color: '#fff', cursor: 'pointer', fontFamily: "'Inter', sans-serif" }} onClick={() => navigate('/')}>
                                K<span style={{ color: '#ff6600' }}>-</span>STORE
                            </Typography>

                            {/* Recherche Premium */}
                            <Box sx={{ flex: 1, maxWidth: 650, display: { xs: 'none', md: 'block' } }}>
                                <TextField fullWidth size="small" placeholder="Rechercher un produit, une marque..." value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)} onKeyDown={handleSearchSubmit}
                                    InputProps={{
                                        startAdornment: <InputAdornment position="start"><SearchIcon sx={{ color: '#264A67' }} /></InputAdornment>,
                                        sx: { backgroundColor: '#fff', borderRadius: '12px', height: 44, '& fieldset': { border: 'none' }, boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }
                                    }}
                                />
                            </Box>

                            {/* Actions Icons */}
                            <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                                <Tooltip title="Faire un don">
                                    <IconButton component={Link} to="/don" sx={{ color: '#fff' }}><VolunteerActivismIcon /></IconButton>
                                </Tooltip>

                                <Tooltip title="Mes favoris">
                                    <IconButton component={Link} to="/favorites" sx={{ color: '#fff' }}><FavoriteBorderIcon /></IconButton>
                                </Tooltip>

                                <Tooltip title="Mon panier">
                                    <IconButton component={Link} to="/cart" sx={{ color: '#fff' }}>
                                        <Badge badgeContent={totalCartItems} sx={{ "& .MuiBadge-badge": { backgroundColor: '#ff6600', color: '#fff' } }}>
                                            <ShoppingCartOutlinedIcon />
                                        </Badge>
                                    </IconButton>
                                </Tooltip>

                                <Divider orientation="vertical" flexItem sx={{ bgcolor: 'rgba(255,255,255,0.2)', mx: 1, height: 24, alignSelf: 'center' }} />

                                <IconButton onClick={handleMenuOpen} sx={{ color: '#fff', border: '1px solid rgba(255,255,255,0.3)', '&:hover': { bgcolor: 'rgba(255,255,255,0.1)' } }}>
                                    <AccountCircleOutlinedIcon />
                                </IconButton>
                            </Box>
                        </Box>

                        {/* ROW 2: Categories Bar */}
                        <Box sx={{ display: 'flex', alignItems: 'center', width: '100%', mt: 2, gap: 2 }}>
                            <Button onClick={toggleDrawer(true)} startIcon={<MenuIcon />} sx={{ color: '#fff', textTransform: 'none', fontWeight: 700, bgcolor: 'rgba(255,255,255,0.1)', px: 2, borderRadius: '8px' }}>
                                Tous nos rayons
                            </Button>
                            <Box sx={{ display: 'flex', gap: 1, overflowX: 'auto', flexGrow: 1, '&::-webkit-scrollbar': { display: 'none' } }}>
                                {categories.map(c => (
                                    <Button key={c.id} onClick={() => navigate(`/?category=${encodeURIComponent(c.name)}`)}
                                        sx={{ whiteSpace: 'nowrap', textTransform: 'none', color: 'rgba(255,255,255,0.8)', fontSize: '0.85rem', '&:hover': { color: '#fff', bgcolor: 'rgba(255,255,255,0.05)' } }}>
                                        {c.name}
                                    </Button>
                                ))}
                            </Box>
                        </Box>
                    </Toolbar>
                </Container>
            </AppBar>

            {/* --- DRAWER CATÉGORIES (LEFT) --- */}
            <Drawer anchor="left" open={isDrawerOpen} onClose={toggleDrawer(false)} PaperProps={{ sx: { width: { xs: '100%', sm: 350 } } }}>
                <Box sx={{ p: 3 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 4 }}>
                        <Typography variant="h6" sx={{ fontWeight: 800, color: '#264A67' }}>EXPLORER</Typography>
                        <IconButton onClick={toggleDrawer(false)}><CloseIcon /></IconButton>
                    </Box>
                    <List>
                        {categories.map((c) => (
                            <ListItem key={c.id} disablePadding sx={{ mb: 1 }}>
                                <ListItemButton onClick={() => { navigate(`/?category=${encodeURIComponent(c.name)}`); setIsDrawerOpen(false); }}
                                    sx={{ borderRadius: '12px', '&:hover': { bgcolor: '#F0F7FF', transform: 'translateX(8px)' }, transition: 'all 0.2s' }}>
                                    <ListItemIcon sx={{ minWidth: 40, color: '#ff6600' }}><CategoryOutlinedIcon /></ListItemIcon>
                                    <ListItemText primary={c.name} primaryTypographyProps={{ fontWeight: 600 }} />
                                    <ChevronRightIcon sx={{ color: '#ccc' }} />
                                </ListItemButton>
                            </ListItem>
                        ))}
                    </List>
                </Box>
            </Drawer>

            {/* --- USER MENU --- */}
            <Menu
                anchorEl={anchorEl}
                open={Boolean(anchorEl)}
                onClose={handleMenuClose}
                TransitionComponent={Fade}
                PaperProps={{
                    sx: { mt: 1.5, borderRadius: '16px', minWidth: 250, boxShadow: '0 10px 30px rgba(0,0,0,0.1)' }
                }}
            >
                {isAuthenticated && user ? (
                    <Box sx={{ py: 1 }}>
                        <Box sx={{ px: 2, py: 1.5, mb: 1, bgcolor: '#F8F9FA' }}>
                            <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>Bonjour,</Typography>
                            <Typography variant="caption" color="text.secondary" noWrap>{user.email}</Typography>
                        </Box>
                        <MenuItem onClick={() => { navigate('/profile'); handleMenuClose(); }}><PersonIcon sx={{ mr: 2, fontSize: 20 }} /> Mon Profil</MenuItem>
                        <MenuItem onClick={() => { navigate('/orders'); handleMenuClose(); }}><ListAltIcon sx={{ mr: 2, fontSize: 20 }} /> Mes Commandes</MenuItem>
                        <MenuItem onClick={() => { navigate('/suivre-commande'); handleMenuClose(); }}><LocalShippingIcon sx={{ mr: 2, fontSize: 20 }} /> Suivi Livraison</MenuItem>
                        <MenuItem onClick={() => { navigate('/my-donations'); handleMenuClose(); }}><VolunteerActivismIcon sx={{ mr: 2, fontSize: 20 }} /> Mes Dons</MenuItem>
                        <MenuItem onClick={() => { navigate('/about'); handleMenuClose(); }}><InfoIcon sx={{ mr: 2, fontSize: 20 }} /> À propos</MenuItem>

                        <Divider sx={{ my: 1 }} />
                        {(user.is_admin || user.is_livreur || user.is_super_admin) && (
                            <Box sx={{ mb: 1 }}>
                                <Typography variant="caption" sx={{ px: 2, fontWeight: 'bold', color: 'text.disabled' }}>GESTION</Typography>
                                {user.is_admin && <MenuItem onClick={() => { navigate('/dashboard/Admin/'); handleMenuClose(); }}><DashboardIcon sx={{ mr: 2 }} /> Admin</MenuItem>}
                                {user.is_livreur && <MenuItem onClick={() => { navigate('/dashboard/livreur/'); handleMenuClose(); }}><DashboardIcon sx={{ mr: 2 }} /> Livreur</MenuItem>}
                                {user.is_super_admin && <MenuItem onClick={() => { navigate('/dashboard/Super-admin/'); handleMenuClose(); }}><DashboardIcon sx={{ mr: 2 }} /> Super-Admin</MenuItem>}
                            </Box>
                        )}
                        <Divider sx={{ my: 1 }} />
                        <MenuItem onClick={handleLogout} sx={{ color: 'error.main' }}><LogoutIcon sx={{ mr: 2, fontSize: 20 }} /> Déconnexion</MenuItem>
                    </Box>
                ) : (
                    <Box sx={{ p: 2 }}>
                        <Button fullWidth variant="contained" onClick={() => { navigate('/login'); handleMenuClose(); }} sx={{ bgcolor: '#264A67', textTransform: 'none' }}>Se connecter</Button>
                    </Box>
                )}
            </Menu>

            {/* --- MAIN CONTENT AVEC TRANSITION --- */}
            <Box component="main" sx={{ flex: 1, py: { xs: 2, md: 5 } }}>
                <Container maxWidth="xl">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={location.pathname}
                            initial={{ opacity: 0, y: 15 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -15 }}
                            transition={{ duration: 0.35, ease: "easeOut" }}
                        >
                            <Outlet />
                        </motion.div>
                    </AnimatePresence>
                </Container>
            </Box>

            {/* --- FOOTER --- */}
            <Box component="footer" sx={{ bgcolor: '#1A3348', color: '#fff', pt: 8, pb: 4 }}>
                <Container maxWidth="xl">
                    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '2fr 1fr 1fr' }, gap: 8, mb: 6 }}>
                        <Box>
                            <Typography variant="h5" sx={{ fontWeight: 900, mb: 2 }}>K-STORE</Typography>
                            <Typography variant="body2" sx={{ opacity: 0.6, lineHeight: 1.8, maxWidth: 350 }}>
                                La référence e-commerce pour une expérience d'achat fluide et sécurisée. Qualité premium garantie.
                            </Typography>
                        </Box>
                        <Box>
                            <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 3 }}>Navigation</Typography>
                            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, opacity: 0.7 }}>
                                <Link to="/help" style={{ color: 'inherit', textDecoration: 'none' }}>Aide & Support</Link>
                                <Link to="/suivre-commande" style={{ color: 'inherit', textDecoration: 'none' }}>Suivi de colis</Link>
                                <Link to="/don" style={{ color: 'inherit', textDecoration: 'none' }}>Faire un don</Link>
                            </Box>
                        </Box>
                        <Box>
                            <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 3 }}>Nous contacter</Typography>
                            {footerData ? (
                                <Box sx={{ opacity: 0.7, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                                    <Typography variant="body2">{footerData.address}</Typography>
                                    <Typography variant="body2">{footerData.phone_number}</Typography>
                                    <Typography variant="body2">{footerData.email}</Typography>
                                </Box>
                            ) : (
                                <Typography variant="caption" sx={{ opacity: 0.4 }}>Chargement...</Typography>
                            )}
                        </Box>
                    </Box>
                    <Divider sx={{ bgcolor: 'rgba(255,255,255,0.1)', mb: 4 }} />
                    <Typography variant="caption" sx={{ display: 'block', textAlign: 'center', opacity: 0.4 }}>
                        {footerData?.copyright
                            ? footerData.copyright.replace(/\{new Date\(\)\.getFullYear\(\)\}/g, new Date().getFullYear())
                            : `© ${new Date().getFullYear()} K-STORE. Tous droits réservés.`}
                    </Typography>
                </Container>
            </Box>
        </Box>
    );
};

export default ClientLayout;