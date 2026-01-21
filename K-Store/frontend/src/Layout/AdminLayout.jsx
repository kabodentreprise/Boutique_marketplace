import React, { useContext } from "react";
import { Outlet, Link, NavLink, useNavigate, Navigate } from "react-router-dom";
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
  Tooltip
} from "@mui/material";
import DashboardIcon from '@mui/icons-material/Dashboard';
import InventoryIcon from '@mui/icons-material/Inventory2';
import CategoryIcon from '@mui/icons-material/Category';
import WarehouseIcon from '@mui/icons-material/Warehouse';
import MonetizationOnIcon from '@mui/icons-material/MonetizationOn';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import LaunchIcon from '@mui/icons-material/Launch';
import LogoutIcon from '@mui/icons-material/Logout';
import MenuIcon from '@mui/icons-material/Menu';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';

const drawerWidth = 260;

const navLinks = [
  { to: "/dashboard/Admin", label: "Tableau de Bord", icon: <DashboardIcon /> },
  { to: "/dashboard/Admin/categories", label: "Catégories", icon: <CategoryIcon /> },
  { to: "/dashboard/Admin/products", label: "Produits", icon: <InventoryIcon /> },
  { to: "/dashboard/Admin/stock", label: "Stocks", icon: <WarehouseIcon /> },
  { to: "/dashboard/Admin/livraison-prix", label: "Prix Livraison", icon: <MonetizationOnIcon /> },
  { to: "/dashboard/Admin/orders", label: "Commandes", icon: <ReceiptLongIcon /> }
];

const AdminLayout = () => {
  const navigate = useNavigate();
  const { user, logout, isAdmin, isSuperAdmin, isAuthenticated } = useContext(UserContext);

  if (!isAuthenticated || (!isAdmin && !isSuperAdmin)) {
    return <Navigate to="/" replace />;
  }

  const [mobileOpen, setMobileOpen] = React.useState(false);
  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const drawerContent = (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <Toolbar sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', px: 2, bgcolor: '#1a365d' }}>
        <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#FFD700', letterSpacing: 1 }}>
          K-STORE ADMIN
        </Typography>
      </Toolbar>
      <Divider sx={{ borderColor: 'rgba(255,255,255,0.1)' }} />
      <List sx={{ px: 2, pt: 2, flexGrow: 1 }}>
        {navLinks.map((link) => (
          <ListItem key={link.to} disablePadding sx={{ mb: 1 }}>
            <ListItemButton
              component={NavLink}
              to={link.to}
              end
              sx={{
                borderRadius: 2,
                color: 'rgba(255,255,255,0.7)',
                '&.active': {
                  bgcolor: '#ff6600',
                  color: '#fff',
                  '& .MuiListItemIcon-root': { color: '#fff' },
                  boxShadow: '0 4px 12px rgba(255, 102, 0, 0.3)',
                },
                '&:hover': {
                  bgcolor: 'rgba(255,255,255,0.08)',
                  color: '#fff',
                  '& .MuiListItemIcon-root': { color: '#fff' },
                }
              }}
            >
              <ListItemIcon sx={{ color: 'inherit', minWidth: 40 }}>
                {link.icon}
              </ListItemIcon>
              <ListItemText
                primary={link.label}
                primaryTypographyProps={{ fontSize: '0.95rem', fontWeight: 500 }}
              />
            </ListItemButton>
          </ListItem>
        ))}
      </List>

      <Divider sx={{ borderColor: 'rgba(255,255,255,0.1)', mx: 2 }} />

      <Box sx={{ p: 2 }}>
        <List>
          <ListItem disablePadding sx={{ mb: 1 }}>
            <ListItemButton component={Link} to="/" sx={{ borderRadius: 2, color: 'rgba(255,255,255,0.7)', '&:hover': { bgcolor: 'rgba(255,255,255,0.08)', color: '#fff' } }}>
              <ListItemIcon sx={{ color: 'inherit', minWidth: 40 }}><LaunchIcon /></ListItemIcon>
              <ListItemText primary="Voir Boutique" />
            </ListItemButton>
          </ListItem>
          <ListItem disablePadding>
            <ListItemButton onClick={() => { logout(); navigate("/login"); }} sx={{ borderRadius: 2, color: '#ff4444', '&:hover': { bgcolor: 'rgba(255, 68, 68, 0.1)' } }}>
              <ListItemIcon sx={{ color: 'inherit', minWidth: 40 }}><LogoutIcon /></ListItemIcon>
              <ListItemText primary="Déconnexion" />
            </ListItemButton>
          </ListItem>
        </List>
      </Box>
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
            Administration
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Tooltip title="Mon Profil">
              <IconButton size="small" sx={{ ml: 2 }}>
                <Avatar sx={{ width: 32, height: 32, bgcolor: '#264A67' }}>
                  {user?.prenoms ? user.prenoms[0].toUpperCase() : 'A'}
                </Avatar>
              </IconButton>
            </Tooltip>
            <Typography variant="body2" sx={{ fontWeight: 500, display: { xs: 'none', sm: 'block' } }}>
              {user?.prenoms} {user?.nom}
            </Typography>
          </Box>
        </Toolbar>
      </AppBar>

      {/* Drawer - Mobile */}
      <Box
        component="nav"
        sx={{ width: { sm: drawerWidth }, flexShrink: { sm: 0 } }}
        aria-label="mailbox folders"
      >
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

        {/* Drawer - Desktop */}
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
          mt: 8
        }}
      >
        <Container maxWidth="xl" disableGutters>
          <Outlet />

          {/* Footer inside main content area */}
          <Box sx={{ mt: 4, pt: 3, borderTop: '1px solid #e0e0e0', textAlign: 'center' }}>
            <Typography variant="body2" color="text.secondary">
              © {new Date().getFullYear()} PamBri Admin. K-Store Platform.
            </Typography>
          </Box>
        </Container>
      </Box>
    </Box>
  );
};

export default AdminLayout;
