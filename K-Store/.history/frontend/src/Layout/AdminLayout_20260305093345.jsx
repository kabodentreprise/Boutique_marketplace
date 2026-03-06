import React, { useContext, useState } from "react";
import { Outlet, Link, NavLink, useNavigate, Navigate, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { UserContext } from "../Context/UserContext";
import {
  AppBar,
  Toolbar,
  Drawer,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Typography,
  Box,
  Divider,
  Container,
  CssBaseline,
  IconButton,
  Avatar,
  ListItemButton,
  Tooltip,
  useScrollTrigger,
  useMediaQuery
} from "@mui/material";

// Icons
import DashboardIcon from '@mui/icons-material/DashboardOutlined';
import InventoryIcon from '@mui/icons-material/Inventory2Outlined';
import CategoryIcon from '@mui/icons-material/CategoryOutlined';
import WarehouseIcon from '@mui/icons-material/WarehouseOutlined';
import MonetizationOnIcon from '@mui/icons-material/MonetizationOnOutlined';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLongOutlined';
import LaunchIcon from '@mui/icons-material/LaunchOutlined';
import LogoutIcon from '@mui/icons-material/LogoutOutlined';
import MenuIcon from '@mui/icons-material/Menu';
import RateReviewIcon from '@mui/icons-material/RateReviewOutlined';
import NotificationsNoneIcon from '@mui/icons-material/NotificationsNone';

const drawerWidth = 280;

const navLinks = [
  { to: "/dashboard/Admin", label: "Tableau de Bord", icon: <DashboardIcon /> },
  { to: "/dashboard/Admin/categories", label: "Catégories", icon: <CategoryIcon /> },
  { to: "/dashboard/Admin/products", label: "Produits", icon: <InventoryIcon /> },
  { to: "/dashboard/Admin/stock", label: "Gestion Stocks", icon: <WarehouseIcon /> },
  { to: "/dashboard/Admin/livraison-prix", label: "Logistique & Prix", icon: <MonetizationOnIcon /> },
  { to: "/dashboard/Admin/orders", label: "Commandes", icon: <ReceiptLongIcon /> },
  { to: "/dashboard/Admin/reviews", label: "Modération Avis", icon: <RateReviewIcon /> }
  { to: "/dashboard/super-admin/users", label: "Utilisateurs", icon: <PeopleIcon /> },
  { to: "/dashboard/super-admin/don", label: "Gestion des Dons", icon: <VolunteerActivismIcon /> },
  { to: "/dashboard/super-admin/avis", label: "Avis & Témoignages", icon: <ReviewsIcon /> },
  { to: "/dashboard/super-admin/settings", label: "Configuration", icon: <SettingsIcon /> },

];

const AdminLayout = () => {
  const isMobile = useMediaQuery("(max-width:768px)");
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout, isAdmin, isSuperAdmin, isAuthenticated } = useContext(UserContext);
  const [mobileOpen, setMobileOpen] = useState(false);
  const trigger = useScrollTrigger({ disableHysteresis: true, threshold: 20 });

  if (!isAuthenticated || (!isAdmin && !isSuperAdmin)) {
    return <Navigate to="/" replace />;
  }

  const handleDrawerToggle = () => setMobileOpen(!mobileOpen);

  const drawerContent = (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', bgcolor: '#264A67', color: '#fff' }}>
      <Box sx={{ p: 4, textAlign: 'center' }}>
        <Typography variant="h6" sx={{ fontWeight: 900, color: '#fff', letterSpacing: -0.5 }}>
          K-STORE <Box component="span" sx={{ color: '#ff6600' }}>ADMIN</Box>
        </Typography>
      </Box>

      <Divider sx={{ borderColor: 'rgba(255,255,255,0.1)', mx: 2 }} />

      <List sx={{ px: 2, pt: 3, flexGrow: 1 }}>
        {navLinks.map((link) => (
          <ListItem key={link.to} disablePadding sx={{ mb: 1 }}>
            <ListItemButton
              component={NavLink}
              to={link.to}
              end={link.to === "/dashboard/Admin"}
              sx={{
                borderRadius: '12px',
                py: 1.5,
                color: 'rgba(255,255,255,0.6)',
                transition: 'all 0.2s ease',
                '&.active': {
                  bgcolor: '#ff6600',
                  color: '#fff',
                  boxShadow: '0 8px 20px rgba(255, 102, 0, 0.25)',
                  '& .MuiListItemIcon-root': { color: '#fff' }
                },
                '&:hover:not(.active)': {
                  bgcolor: 'rgba(255,255,255,0.08)',
                  color: '#fff'
                }
              }}
            >
              <ListItemIcon sx={{ color: 'inherit', minWidth: 40 }}>{link.icon}</ListItemIcon>
              <ListItemText primary={link.label} primaryTypographyProps={{ fontSize: '0.92rem', fontWeight: 600 }} />
            </ListItemButton>
          </ListItem>
        ))}
      </List>

      <Box sx={{ p: 2, mt: 'auto' }}>
        <ListItemButton component={Link} to="/" sx={{ borderRadius: '12px', color: 'rgba(255,255,255,0.6)', mb: 1 }}>
          <ListItemIcon sx={{ color: 'inherit', minWidth: 40 }}><LaunchIcon /></ListItemIcon>
          <ListItemText primary="Boutique" primaryTypographyProps={{ fontWeight: 600 }} />
        </ListItemButton>
        <ListItemButton
          onClick={() => { logout(); navigate("/login"); }}
          sx={{ borderRadius: '12px', color: '#ff8a80', '&:hover': { bgcolor: 'rgba(255, 68, 68, 0.1)' } }}
        >
          <ListItemIcon sx={{ color: 'inherit', minWidth: 40 }}><LogoutIcon /></ListItemIcon>
          <ListItemText primary="Déconnexion" primaryTypographyProps={{ fontWeight: 600 }} />
        </ListItemButton>
      </Box>
    </Box>
  );

  const effectiveDrawerWidth = isMobile ? "88vw" : `${drawerWidth}px`;

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: '#F8FAFC' }}>
      <CssBaseline />

      {/* --- NAVBAR --- */}
      <AppBar
        position="fixed"
        elevation={0}
        sx={{
          width: { sm: `calc(100% - ${drawerWidth}px)` },
          ml: { sm: `${drawerWidth}px` },
          bgcolor: trigger ? 'rgba(248, 250, 252, 0.8)' : 'transparent',
          backdropFilter: 'blur(10px)',
          transition: 'all 0.3s ease',
          borderBottom: trigger ? '1px solid rgba(0,0,0,0.05)' : 'none'
        }}
      >
        <Toolbar sx={{ justifyContent: 'space-between', px: { xs: 1.25, sm: 2, md: 4 }, minHeight: { xs: 62, sm: 70 } }}>
          <IconButton color="inherit" edge="start" onClick={handleDrawerToggle} sx={{ mr: 2, display: { sm: 'none' }, color: '#264A67' }}>
            <MenuIcon />
          </IconButton>

          <Typography variant="h6" sx={{ fontWeight: 800, color: '#1A3348', display: { xs: 'none', md: 'block' } }}>
            {navLinks.find(l => l.to === location.pathname)?.label || 'Console de Gestion'}
          </Typography>

          <Box sx={{
            display: 'flex',
            alignItems: 'center',
            gap: { xs: 1, sm: 2 },
            bgcolor: '#fff',
            p: { xs: '4px 10px', sm: '6px 16px' },
            borderRadius: '50px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.03)'
          }}>
            <Tooltip title="Notifications">
              <IconButton size="small"><NotificationsNoneIcon sx={{ color: '#64748B' }} /></IconButton>
            </Tooltip>
            <Divider orientation="vertical" flexItem sx={{ my: 1 }} />
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <Box sx={{ textAlign: 'right', display: { xs: 'none', sm: 'block' } }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 800, color: '#1A3348', lineHeight: 1 }}>
                  {user?.prenoms} {user?.nom}
                </Typography>
                <Typography variant="caption" sx={{ color: '#ff6600', fontWeight: 700 }}>Administrateur</Typography>
              </Box>
              <Avatar sx={{ width: { xs: 34, sm: 38 }, height: { xs: 34, sm: 38 }, bgcolor: '#264A67', boxShadow: '0 4px 8px rgba(38, 74, 103, 0.2)' }}>
                {user?.prenoms ? user.prenoms[0].toUpperCase() : 'A'}
              </Avatar>
            </Box>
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
            '& .MuiDrawer-paper': { boxSizing: 'border-box', width: effectiveDrawerWidth, border: 'none' },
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
          p: { xs: 1.25, sm: 2, md: 4 },
          width: { sm: `calc(100% - ${drawerWidth}px)` },
          mt: { xs: 7.5, sm: 8 },
          overflowX: "hidden",
          '& .MuiButton-root': {
            minHeight: { xs: 44, sm: 36 }
          },
          '& .MuiIconButton-root': {
            minWidth: { xs: 40, sm: 36 },
            minHeight: { xs: 40, sm: 36 }
          },
          '& .MuiTableContainer-root': {
            width: '100%',
            overflowX: 'auto',
            WebkitOverflowScrolling: 'touch'
          },
          '& .MuiTable-root': {
            minWidth: { xs: 620, md: 'auto' }
          },
          '& .MuiDialog-paper': {
            m: { xs: 1, sm: 2 },
            width: { xs: 'calc(100% - 16px)', sm: 'auto' }
          }
        }}
      >
        <Container maxWidth="xl" disableGutters>
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.3 }}
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>

          <Box sx={{ mt: { xs: 4, sm: 8 }, pt: { xs: 2, sm: 3 }, borderTop: '1px solid rgba(0,0,0,0.05)', textAlign: 'center', display: { xs: 'none', sm: 'block' } }}>
            <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 500, opacity: 0.6 }}>
              © {new Date().getFullYear()} K-STORE MANAGEMENT PLATFORM • Version Premium v1.2.4
            </Typography>
          </Box>
        </Container>
      </Box>
    </Box>
  );
};

export default AdminLayout;
