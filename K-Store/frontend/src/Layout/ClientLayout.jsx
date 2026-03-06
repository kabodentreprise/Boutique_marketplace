import React, { useContext, useState, useEffect } from "react";
import { Outlet, Link, useNavigate, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion"; // Pour les transitions fluides
import { UserContext } from "../Context/UserContext";
import { CartContext } from "../Context/CartContext";
import { CategoryContext } from "../Context/CategoryContext";
import {
    AppBar, Toolbar, TextField, InputAdornment, IconButton, Box, Container,
    Typography, Menu, MenuItem, Badge, Tooltip, Button, Divider, Fade,
    useScrollTrigger, Drawer, List, ListItem, ListItemButton, ListItemIcon, ListItemText,
    useMediaQuery, Dialog, DialogTitle, DialogContent, DialogActions, Alert, CircularProgress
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
import StorefrontIcon from '@mui/icons-material/Storefront';
import AddBusinessIcon from '@mui/icons-material/AddBusiness';

const ClientLayout = () => {
    const { user, isAuthenticated, logout, setUser } = useContext(UserContext);
    const { cartItems } = useContext(CartContext);
    const { categories } = useContext(CategoryContext);
    const navigate = useNavigate();
    const location = useLocation();

    const [anchorEl, setAnchorEl] = useState(null);
    const [searchQuery, setSearchQuery] = useState("");
    const [footerData, setFooterData] = useState(null);
    const [isDrawerOpen, setIsDrawerOpen] = useState(false);
    const isMobile = useMediaQuery('(max-width:768px)');
    const [isEntrepriseDialogOpen, setIsEntrepriseDialogOpen] = useState(false);
    const [isSubmittingEntreprise, setIsSubmittingEntreprise] = useState(false);
    const [entrepriseError, setEntrepriseError] = useState("");
    const [entrepriseForm, setEntrepriseForm] = useState({
        nom: "",
        description: "",
        statut_juridique: "",
        adresse: "",
        telephone: "",
        email: "",
        nom_responsable_entreprise: "",
        prenoms_responsable_entreprise: "",
        site_web: ""
    });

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
                // Silent error in production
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
    const handleEntrepriseFormChange = (e) => {
        const { name, value } = e.target;
        setEntrepriseForm((prev) => ({ ...prev, [name]: value }));
    };
    const openEntrepriseDialog = () => {
        setEntrepriseError("");
        handleMenuClose();
        setIsEntrepriseDialogOpen(true);
    };
    const closeEntrepriseDialog = () => {
        if (isSubmittingEntreprise) return;
        setIsEntrepriseDialogOpen(false);
        setEntrepriseError("");
    };
    const handleCreateEntreprise = async (e) => {
        e.preventDefault();
        if (!entrepriseForm.nom.trim()) {
            setEntrepriseError("Le nom de l'entreprise est obligatoire.");
            return;
        }

        const token = user?.token || sessionStorage.getItem('token') || localStorage.getItem('token');
        if (!token) {
            setEntrepriseError("Vous devez être connecté pour créer une entreprise.");
            return;
        }

        const payload = Object.fromEntries(
            Object.entries(entrepriseForm).map(([key, value]) => [key, value.trim() || null])
        );
        payload.nom = entrepriseForm.nom.trim();

        setIsSubmittingEntreprise(true);
        setEntrepriseError("");

        try {
            const response = await fetch(`${import.meta.env.VITE_API_GATEWAY_URL}/api/users/entreprise/create`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Accept": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify(payload)
            });

            const data = await response.json().catch(() => ({}));
            if (!response.ok) {
                throw new Error(data?.detail || "Création de l'entreprise impossible.");
            }

            setUser({ is_entreprise: true });
            setIsEntrepriseDialogOpen(false);
            handleMenuClose();
            navigate('/dashboard/Entreprise/');
        } catch (error) {
            setEntrepriseError(error.message || "Une erreur est survenue.");
        } finally {
            setIsSubmittingEntreprise(false);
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
                        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', gap: { xs: 1, md: 4 } }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                {isMobile && (
                                    <IconButton
                                        onClick={toggleDrawer(true)}
                                        sx={{ color: '#fff', backgroundColor: 'rgba(255,255,255,0.12)' }}
                                        aria-label="Ouvrir le menu des catégories"
                                    >
                                        <MenuIcon />
                                    </IconButton>
                                )}

                                {/* Logo */}
                                <Typography variant="h5" sx={{ fontWeight: 900, letterSpacing: '-1.5px', color: '#fff', cursor: 'pointer', fontFamily: "'Inter', sans-serif", fontSize: { xs: '1.3rem', md: '1.5rem' } }} onClick={() => navigate('/')}>
                                    K<span style={{ color: '#ff6600' }}>-</span>STORE
                                </Typography>
                            </Box>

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
                                    <IconButton component={Link} to="/don" sx={{ color: '#fff', display: { xs: 'none', md: 'inline-flex' } }}><VolunteerActivismIcon /></IconButton>
                                </Tooltip>

                                <Tooltip title="Mes favoris">
                                    <IconButton component={Link} to="/favorites" sx={{ color: '#fff', display: { xs: 'none', md: 'inline-flex' } }}><FavoriteBorderIcon /></IconButton>
                                </Tooltip>

                                <Tooltip title="Mon panier">
                                    <IconButton component={Link} to="/cart" sx={{ color: '#fff' }}>
                                        <Badge badgeContent={totalCartItems} sx={{ "& .MuiBadge-badge": { backgroundColor: '#ff6600', color: '#fff' } }}>
                                            <ShoppingCartOutlinedIcon />
                                        </Badge>
                                    </IconButton>
                                </Tooltip>

                                {!isMobile && <Divider orientation="vertical" flexItem sx={{ bgcolor: 'rgba(255,255,255,0.2)', mx: 1, height: 24, alignSelf: 'center' }} />}

                                <IconButton onClick={handleMenuOpen} sx={{ color: '#fff', border: '1px solid rgba(255,255,255,0.3)', '&:hover': { bgcolor: 'rgba(255,255,255,0.1)' } }}>
                                    <AccountCircleOutlinedIcon />
                                </IconButton>
                            </Box>
                        </Box>

                        {isMobile && (
                            <Box sx={{ mt: 1.5, width: '100%' }}>
                                <TextField
                                    fullWidth
                                    size="small"
                                    placeholder="Rechercher un produit..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    onKeyDown={handleSearchSubmit}
                                    InputProps={{
                                        startAdornment: <InputAdornment position="start"><SearchIcon sx={{ color: '#264A67' }} /></InputAdornment>,
                                        sx: { backgroundColor: '#fff', borderRadius: '10px', '& fieldset': { border: 'none' } }
                                    }}
                                />
                            </Box>
                        )}

                        {/* ROW 2: Categories Bar */}
                        <Box sx={{ display: 'flex', alignItems: 'center', width: '100%', mt: { xs: 1.25, md: 2 }, gap: 1.5 }}>
                            <Button onClick={toggleDrawer(true)} startIcon={<MenuIcon />} sx={{ color: '#fff', textTransform: 'none', fontWeight: 700, bgcolor: 'rgba(255,255,255,0.1)', px: 2, borderRadius: '8px', display: { xs: 'none', md: 'inline-flex' } }}>
                                Tous nos rayons
                            </Button>
                            <Button
                                onClick={toggleDrawer(true)}
                                startIcon={<CategoryOutlinedIcon />}
                                sx={{ color: '#fff', textTransform: 'none', fontWeight: 700, bgcolor: 'rgba(255,255,255,0.1)', px: 2, borderRadius: '8px', display: { xs: 'inline-flex', md: 'none' }, minWidth: 'auto' }}
                            >
                                Rayons
                            </Button>
                            <Box sx={{ display: 'flex', gap: 1, overflowX: 'auto', flexGrow: 1, '&::-webkit-scrollbar': { display: 'none' } }}>
                                {categories.map(c => (
                                    <Button key={c.id} onClick={() => navigate(`/?category=${encodeURIComponent(c.name)}`)}
                                        sx={{ whiteSpace: 'nowrap', textTransform: 'none', color: 'rgba(255,255,255,0.9)', fontSize: { xs: '0.76rem', md: '0.85rem' }, px: { xs: 1.1, md: 1.5 }, minHeight: { xs: 34, md: 40 }, minWidth: 'auto', '&:hover': { color: '#fff', bgcolor: 'rgba(255,255,255,0.05)' } }}>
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
                    <List sx={{ mb: 2 }}>
                        <ListItem disablePadding sx={{ mb: 1 }}>
                            <ListItemButton component={Link} to="/cart" onClick={() => setIsDrawerOpen(false)} sx={{ borderRadius: '12px' }}>
                                <ListItemIcon sx={{ minWidth: 40, color: '#264A67' }}><ShoppingCartOutlinedIcon /></ListItemIcon>
                                <ListItemText primary="Mon panier" primaryTypographyProps={{ fontWeight: 600 }} />
                            </ListItemButton>
                        </ListItem>
                        <ListItem disablePadding sx={{ mb: 1 }}>
                            <ListItemButton component={Link} to="/favorites" onClick={() => setIsDrawerOpen(false)} sx={{ borderRadius: '12px' }}>
                                <ListItemIcon sx={{ minWidth: 40, color: '#264A67' }}><FavoriteBorderIcon /></ListItemIcon>
                                <ListItemText primary="Mes favoris" primaryTypographyProps={{ fontWeight: 600 }} />
                            </ListItemButton>
                        </ListItem>
                        <ListItem disablePadding sx={{ mb: 1 }}>
                            <ListItemButton component={Link} to="/don" onClick={() => setIsDrawerOpen(false)} sx={{ borderRadius: '12px' }}>
                                <ListItemIcon sx={{ minWidth: 40, color: '#264A67' }}><VolunteerActivismIcon /></ListItemIcon>
                                <ListItemText primary="Faire un don" primaryTypographyProps={{ fontWeight: 600 }} />
                            </ListItemButton>
                        </ListItem>
                    </List>
                    <Divider sx={{ mb: 2 }} />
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
                    sx: {
                        mt: 1.5,
                        borderRadius: '16px',
                        minWidth: { xs: 220, sm: 250 },
                        width: { xs: 'calc(100vw - 24px)', sm: 'auto' },
                        maxWidth: 320,
                        boxShadow: '0 10px 30px rgba(0,0,0,0.1)'
                    }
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
                        <Box sx={{ mb: 1 }}>
                            <Typography variant="caption" sx={{ px: 2, fontWeight: 'bold', color: 'text.disabled' }}>ENTREPRISE</Typography>
                            {user.is_entreprise ? (
                                <MenuItem onClick={() => { navigate('/dashboard/Entreprise/'); handleMenuClose(); }}>
                                    <StorefrontIcon sx={{ mr: 2 }} /> Espace Entreprise
                                </MenuItem>
                            ) : (
                                <MenuItem onClick={openEntrepriseDialog}>
                                    <AddBusinessIcon sx={{ mr: 2 }} /> Créer mon entreprise
                                </MenuItem>
                            )}
                        </Box>
                        {(user.is_admin || user.is_livreur || user.is_super_admin) && (
                            <>
                                <Divider sx={{ my: 1 }} />
                            <Box sx={{ mb: 1 }}>
                                <Typography variant="caption" sx={{ px: 2, fontWeight: 'bold', color: 'text.disabled' }}>GESTION</Typography>
                                {user.is_admin && <MenuItem onClick={() => { navigate('/dashboard/Admin/'); handleMenuClose(); }}><DashboardIcon sx={{ mr: 2 }} /> Admin</MenuItem>}
                                {user.is_livreur && <MenuItem onClick={() => { navigate('/dashboard/livreur/'); handleMenuClose(); }}><DashboardIcon sx={{ mr: 2 }} /> Livreur</MenuItem>}
                                {user.is_super_admin && <MenuItem onClick={() => { navigate('/dashboard/Super-admin/'); handleMenuClose(); }}><DashboardIcon sx={{ mr: 2 }} /> Super-Admin</MenuItem>}
                            </Box>
                            </>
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

            <Dialog
                open={isEntrepriseDialogOpen}
                onClose={closeEntrepriseDialog}
                fullWidth
                maxWidth="sm"
            >
                <form onSubmit={handleCreateEntreprise}>
                    <DialogTitle sx={{ fontWeight: 800, color: '#264A67' }}>
                        Créer votre entreprise
                    </DialogTitle>
                    <DialogContent dividers>
                        {entrepriseError && (
                            <Alert severity="error" sx={{ mb: 2 }}>
                                {entrepriseError}
                            </Alert>
                        )}
                        <Box sx={{ display: 'grid', gap: 2, pt: 0.5 }}>
                            <TextField
                                label="Nom de l'entreprise"
                                name="nom"
                                value={entrepriseForm.nom}
                                onChange={handleEntrepriseFormChange}
                                required
                                fullWidth
                            />
                            <TextField
                                label="Description"
                                name="description"
                                value={entrepriseForm.description}
                                onChange={handleEntrepriseFormChange}
                                fullWidth
                                multiline
                                minRows={3}
                            />
                            <TextField
                                label="Statut juridique"
                                name="statut_juridique"
                                value={entrepriseForm.statut_juridique}
                                onChange={handleEntrepriseFormChange}
                                fullWidth
                            />
                            <TextField
                                label="Adresse"
                                name="adresse"
                                value={entrepriseForm.adresse}
                                onChange={handleEntrepriseFormChange}
                                fullWidth
                            />
                            <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' } }}>
                                <TextField
                                    label="Téléphone"
                                    name="telephone"
                                    value={entrepriseForm.telephone}
                                    onChange={handleEntrepriseFormChange}
                                    fullWidth
                                />
                                <TextField
                                    label="Email entreprise"
                                    name="email"
                                    type="email"
                                    value={entrepriseForm.email}
                                    onChange={handleEntrepriseFormChange}
                                    fullWidth
                                />
                            </Box>
                            <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' } }}>
                                <TextField
                                    label="Nom du responsable"
                                    name="nom_responsable_entreprise"
                                    value={entrepriseForm.nom_responsable_entreprise}
                                    onChange={handleEntrepriseFormChange}
                                    fullWidth
                                />
                                <TextField
                                    label="Prénoms du responsable"
                                    name="prenoms_responsable_entreprise"
                                    value={entrepriseForm.prenoms_responsable_entreprise}
                                    onChange={handleEntrepriseFormChange}
                                    fullWidth
                                />
                            </Box>
                            <TextField
                                label="Site web"
                                name="site_web"
                                value={entrepriseForm.site_web}
                                onChange={handleEntrepriseFormChange}
                                fullWidth
                            />
                        </Box>
                    </DialogContent>
                    <DialogActions sx={{ px: 3, py: 2 }}>
                        <Button onClick={closeEntrepriseDialog} disabled={isSubmittingEntreprise}>
                            Annuler
                        </Button>
                        <Button
                            type="submit"
                            variant="contained"
                            disabled={isSubmittingEntreprise}
                            sx={{ bgcolor: '#264A67' }}
                        >
                            {isSubmittingEntreprise ? <CircularProgress size={20} color="inherit" /> : "Créer l'entreprise"}
                        </Button>
                    </DialogActions>
                </form>
            </Dialog>

            {/* --- MAIN CONTENT AVEC TRANSITION --- */}
            <Box component="main" sx={{ flex: 1, py: { xs: 1.5, md: 5 } }} className="mobile-page-shell">
                <Container maxWidth="xl" sx={{ px: { xs: 0, md: 3 } }}>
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
            <Box component="footer" sx={{ bgcolor: '#1A3348', color: '#fff', pt: { xs: 2.5, md: 8 }, pb: { xs: 2.5, md: 4 }, borderTop: '1px solid rgba(255,255,255,0.08)' }}>
                <Container maxWidth="xl">
                    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '2fr 1fr 1fr' }, gap: { xs: 2, md: 8 }, mb: { xs: 2.5, md: 6 } }}>
                        <Box sx={{ p: { xs: 1.5, md: 0 }, borderRadius: { xs: 2, md: 0 }, bgcolor: { xs: 'rgba(255,255,255,0.03)', md: 'transparent' } }}>
                            <Typography variant="h5" sx={{ fontWeight: 900, mb: 1, fontSize: { xs: '1.22rem', md: '1.5rem' } }}>K-STORE</Typography>
                            <Typography variant="body2" sx={{ opacity: 0.75, lineHeight: 1.65, maxWidth: 350, fontSize: { xs: '0.92rem', md: '0.875rem' } }}>
                                La référence e-commerce pour une expérience d'achat fluide et sécurisée. Qualité premium garantie.
                            </Typography>
                        </Box>
                        <Box sx={{ p: { xs: 1.5, md: 0 }, borderRadius: { xs: 2, md: 0 }, bgcolor: { xs: 'rgba(255,255,255,0.03)', md: 'transparent' } }}>
                            <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: { xs: 1.25, md: 3 } }}>Navigation</Typography>
                            <Box sx={{ display: 'flex', flexDirection: { xs: 'row', md: 'column' }, flexWrap: 'wrap', gap: { xs: 1, md: 1.5 }, opacity: 0.82 }}>
                                <Link to="/help" style={{ color: 'inherit', textDecoration: 'none', padding: isMobile ? '6px 10px' : 0, border: isMobile ? '1px solid rgba(255,255,255,0.2)' : 'none', borderRadius: isMobile ? '999px' : 0 }}>Aide & Support</Link>
                                <Link to="/suivre-commande" style={{ color: 'inherit', textDecoration: 'none', padding: isMobile ? '6px 10px' : 0, border: isMobile ? '1px solid rgba(255,255,255,0.2)' : 'none', borderRadius: isMobile ? '999px' : 0 }}>Suivi de colis</Link>
                                <Link to="/don" style={{ color: 'inherit', textDecoration: 'none', padding: isMobile ? '6px 10px' : 0, border: isMobile ? '1px solid rgba(255,255,255,0.2)' : 'none', borderRadius: isMobile ? '999px' : 0 }}>Faire un don</Link>
                            </Box>
                        </Box>
                        <Box sx={{ p: { xs: 1.5, md: 0 }, borderRadius: { xs: 2, md: 0 }, bgcolor: { xs: 'rgba(255,255,255,0.03)', md: 'transparent' } }}>
                            <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: { xs: 1.25, md: 3 } }}>Nous contacter</Typography>
                            {footerData ? (
                                <Box sx={{ opacity: 0.82, display: 'flex', flexDirection: 'column', gap: 1 }}>
                                    {!isMobile && <Typography variant="body2">{footerData.address}</Typography>}
                                    <Typography variant="body2">{footerData.phone_number}</Typography>
                                    <Typography variant="body2" sx={{ wordBreak: 'break-word' }}>{footerData.email}</Typography>
                                </Box>
                            ) : (
                                <Typography variant="caption" sx={{ opacity: 0.4 }}>Chargement...</Typography>
                            )}
                        </Box>
                    </Box>
                    <Divider sx={{ bgcolor: 'rgba(255,255,255,0.1)', mb: { xs: 2, md: 4 } }} />
                    <Typography variant="caption" sx={{ display: 'block', textAlign: 'center', opacity: 0.5, fontSize: { xs: '0.73rem', md: '0.75rem' }, px: 1 }}>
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
