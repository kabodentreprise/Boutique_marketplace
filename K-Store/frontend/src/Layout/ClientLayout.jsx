import React, { useContext, useState, useEffect } from "react";
import { Outlet, Link, useNavigate } from "react-router-dom";
import { UserContext } from "../Context/UserContext";
import { CartContext } from "../Context/CartContext";
import { CategoryContext } from "../Context/CategoryContext";
import {
    AppBar,
    Toolbar,
    TextField,
    InputAdornment,
    IconButton,
    Box,
    Container,
    Typography,
    Menu,
    MenuItem,
    Badge,
    Tooltip,
    Button
} from "@mui/material";
import MenuIcon from '@mui/icons-material/Menu';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import FavoriteIcon from '@mui/icons-material/Star';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import SearchIcon from '@mui/icons-material/Search';
import VolunteerActivismIcon from '@mui/icons-material/VolunteerActivism';
import DashboardIcon from '@mui/icons-material/Dashboard';
import ListAltIcon from '@mui/icons-material/ListAlt';
import PersonIcon from '@mui/icons-material/Person';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';

const ClientLayout = () => {
    const { user, isAuthenticated, logout } = useContext(UserContext);
    const { cartItems } = useContext(CartContext);
    const { categories } = useContext(CategoryContext);

    const navigate = useNavigate();

    const [anchorEl, setAnchorEl] = useState(null);
    const [anchorCat, setAnchorCat] = useState(null);
    const [searchQuery, setSearchQuery] = useState("");
    const [footerData, setFooterData] = useState(null); // New state for footer data

    // Fetch footer data on component mount
    useEffect(() => {
        const fetchFooterData = async () => {
            try {
                const response = await fetch(`${import.meta.env.VITE_API_FOOTER_URL}/api/user/footer-contact`);
                if (response.ok) {
                    const data = await response.json();
                    setFooterData(data);
                } else {
                    console.error("Failed to fetch footer data");
                }
            } catch (error) {
                console.error("Error fetching footer data:", error);
            }
        };
        fetchFooterData();
    }, []); // Empty dependency array means this runs once on mount

    const handleMenuOpen = (e) => setAnchorEl(e.currentTarget);
    const handleMenuClose = () => setAnchorEl(null);
    const handleCatMenuOpen = (e) => setAnchorCat(e.currentTarget);
    const handleCatMenuClose = () => setAnchorCat(null);

    // Correction : suppression du token à la déconnexion
    const handleLogout = () => {
        logout();
        localStorage.removeItem('token');
        handleMenuClose();
        navigate('/');
    };

    const handleSearchChange = (e) => setSearchQuery(e.target.value);
    const handleSearchSubmit = (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            if (searchQuery.trim()) navigate(`/?search=${encodeURIComponent(searchQuery.trim())}`);
            setSearchQuery('');
        }
    };

    const totalCartItems = cartItems ? cartItems.reduce((t, i) => t + (i.quantity || 1), 0) : 0;

    return (
        <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', width: '100%', bgcolor: '#fff' }}>
            {/* HEADER */}
            <AppBar position="sticky" sx={{ backgroundColor: '#264A67', boxShadow: '0px 4px 10px rgba(0,0,0,0.08)' }}>
                <Toolbar sx={{ flexDirection: 'column', alignItems: 'stretch', p: { xs: 1, sm: 2 } }}>

                    {/* ROW 1: Logo | Search | Icons */}
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, width: '100%', flexWrap: 'wrap' }}>
                        {/* Logo */}
                        <Typography
                            variant="h5"
                            sx={{
                                fontWeight: 'bold',
                                color: '#fff',
                                cursor: 'pointer'
                            }}
                            onClick={() => navigate('/')}
                        >
                            K-Store
                        </Typography>

                        {/* Search */}
                        <Box sx={{ flex: 1, minWidth: 0 }}>
                            <TextField
                                fullWidth
                                size="small"
                                placeholder="Qu'est-ce qui vous ferait plaisir ?"
                                value={searchQuery}
                                onChange={handleSearchChange}
                                onKeyDown={handleSearchSubmit}
                                InputProps={{
                                    startAdornment: <InputAdornment position="start"><SearchIcon sx={{ color: '#ff6600' }} /></InputAdornment>,
                                    sx: { backgroundColor: '#fff', borderRadius: '25px', height: 40 }
                                }}
                                sx={{ width: '100%', maxWidth: 700 }}
                            />
                        </Box>

                        {/* Icons */}
                        <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', flexShrink: 0 }}>
                            <Tooltip title="Mes favoris">
                                <IconButton component={Link} to="/favorites">
                                    <FavoriteIcon sx={{ color: '#ff6600' }} />
                                </IconButton>
                            </Tooltip>
                            <Tooltip title="Aide & Support">
                                <IconButton component={Link} to="/help">
                                    <HelpOutlineIcon sx={{ color: '#ff6600' }} />
                                </IconButton>
                            </Tooltip>
                            <Tooltip title="Faire un don">
                                <IconButton component={Link} to="/don">
                                    <VolunteerActivismIcon sx={{ color: '#ff6600' }} />
                                </IconButton>
                            </Tooltip>
                            <Tooltip title="Mon panier">
                                <IconButton component={Link} to="/cart">
                                    <Badge badgeContent={totalCartItems} color="error" invisible={totalCartItems === 0}>
                                        <ShoppingCartIcon sx={{ color: '#ff6600' }} />
                                    </Badge>
                                </IconButton>
                            </Tooltip>
                            <Tooltip title="Mon compte">
                                <IconButton onClick={handleMenuOpen}>
                                    <AccountCircleIcon sx={{ color: '#ff6600', fontSize: 28 }} />
                                </IconButton>
                            </Tooltip>
                        </Box>
                    </Box>

                    {/* User Menu */}
                    <Menu
                        anchorEl={anchorEl}
                        open={Boolean(anchorEl)}
                        onClose={handleMenuClose}
                        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
                    >
                        {isAuthenticated && user ? (
                            <>
                                <MenuItem onClick={() => { navigate('/profile'); handleMenuClose(); }}>
                                    <PersonIcon sx={{ mr: 1 }} /> Mon profil
                                </MenuItem>
                                <MenuItem onClick={() => { navigate('/orders'); handleMenuClose(); }}>
                                    <ListAltIcon sx={{ mr: 1 }} /> Mes commandes (Historique)
                                </MenuItem>
                                <MenuItem onClick={() => { navigate('/suivre-commande'); handleMenuClose(); }}>
                                    <LocalShippingIcon sx={{ mr: 1 }} /> Suivi de commande
                                </MenuItem>
                                <MenuItem onClick={() => { navigate('/favorites'); handleMenuClose(); }}>
                                    <FavoriteIcon sx={{ mr: 1 }} /> Mes favoris
                                </MenuItem>
                                <MenuItem onClick={() => { navigate('/my-donations'); handleMenuClose(); }}>
                                    <VolunteerActivismIcon sx={{ mr: 1 }} /> Mes dons (Historique)
                                </MenuItem>
                                <MenuItem onClick={() => { navigate('/help'); handleMenuClose(); }}>
                                    <HelpOutlineIcon sx={{ mr: 1 }} /> Aide & Support
                                </MenuItem>
                                {user.is_admin && (
                                    <MenuItem onClick={() => { navigate('/dashboard/Admin/'); handleMenuClose(); }}>
                                        <DashboardIcon sx={{ mr: 1 }} /> Tableau de bord Admin
                                    </MenuItem>
                                )}
                                {user.is_livreur && (
                                    <MenuItem onClick={() => { navigate('/dashboard/livreur/'); handleMenuClose(); }}>
                                        <DashboardIcon sx={{ mr: 1 }} /> Tableau de bord Livreur
                                    </MenuItem>
                                )}
                                {user.is_super_admin && (
                                    <MenuItem onClick={() => { navigate('/dashboard/Super-admin/'); handleMenuClose(); }}>
                                        <DashboardIcon sx={{ mr: 1 }} /> Tableau de bord Super-Admin
                                    </MenuItem>
                                )}
                                <MenuItem onClick={handleLogout}>
                                    <AccountCircleIcon sx={{ mr: 1 }} /> Déconnexion
                                </MenuItem>
                            </>
                        ) : (
                            <MenuItem onClick={() => { navigate('/login'); handleMenuClose(); }}>
                                <AccountCircleIcon sx={{ mr: 1 }} /> Se connecter
                            </MenuItem>
                        )}
                    </Menu>

                    {/* ROW 2: Categories */}
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 1, flexWrap: 'wrap' }}>
                        <Tooltip title="Tous nos rayons">
                            <IconButton onClick={handleCatMenuOpen} sx={{ bgcolor: '#264A670', color: '#fff' }}>
                                <MenuIcon />
                            </IconButton>
                        </Tooltip>
                        <Menu anchorEl={anchorCat} open={Boolean(anchorCat)} onClose={handleCatMenuClose}>
                            {categories.map(c => (
                                <MenuItem key={c.id} onClick={() => { navigate(`/?category=${encodeURIComponent(c.name)}`); handleCatMenuClose(); }}>
                                    {c.name}
                                </MenuItem>
                            ))}
                        </Menu>
                        <Box sx={{ display: 'flex', gap: 1, overflowX: 'auto', flexGrow: 1, minHeight: 48, '&::-webkit-scrollbar': { display: 'none' } }}>
                            {categories.map(c => (
                                <Button key={c.id} onClick={() => navigate(`/?category=${encodeURIComponent(c.name)}`)} sx={{
                                    whiteSpace: 'nowrap', textTransform: 'none', bgcolor: '#264A67', color: '#fff', borderRadius: '20px'
                                }}>
                                    {c.name}
                                </Button>
                            ))}
                        </Box>
                    </Box>
                </Toolbar>
            </AppBar>

            {/* Main Content */}
            <Box component="main" sx={{ flex: 1, overflowX: 'hidden', p: { xs: 2, md: 4 } }}>
                <Outlet />
            </Box>

            {/* Footer */}
            <Box component="footer" sx={{ bgcolor: '#264A67', color: '#fff', p: 3, textAlign: 'center' }}>
                <Container maxWidth="md">
                    {footerData && (
                        <Box sx={{ mb: 2 }}>
                            <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 1 }}>{footerData.title}</Typography>
                            <Typography variant="body2">{footerData.address}</Typography>
                            <Typography variant="body2">{footerData.phone_number}</Typography>
                            <Typography variant="body2">{footerData.email}</Typography>
                        </Box>
                    )}
                    <Typography variant="caption">© {new Date().getFullYear()} K-Store. Tous droits réservés.</Typography>
                </Container>
            </Box>
        </Box>
    );
};

export default ClientLayout;
