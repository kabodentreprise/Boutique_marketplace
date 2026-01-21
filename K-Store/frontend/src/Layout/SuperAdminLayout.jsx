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
  ListItemButton,
  Typography,
  Box,
  Divider,
  Container,
} from "@mui/material";
import DashboardIcon from '@mui/icons-material/Dashboard';
import PeopleIcon from '@mui/icons-material/People';
import VolunteerActivismIcon from '@mui/icons-material/VolunteerActivism';
import LaunchIcon from '@mui/icons-material/Launch';
import LogoutIcon from '@mui/icons-material/Logout';
import ReviewsIcon from '@mui/icons-material/HistoryEdu';
import SettingsIcon from '@mui/icons-material/AdminPanelSettings';

const drawerWidth = 260;

// Correction des chemins pour correspondre à ta structure de routes
const navLinks = [
  { to: "/dashboard/super-admin", label: "Tableau de Bord", icon: <DashboardIcon /> },
  { to: "/dashboard/super-admin/users", label: "Gestion des Utilisateurs", icon: <PeopleIcon /> },
  { to: "/dashboard/super-admin/don", label: "Dons des Utilisateurs", icon: <VolunteerActivismIcon /> },
  { to: "/dashboard/super-admin/avis", label: "Gestion des avis Utilisateur", icon: <ReviewsIcon /> },
  { to: "/dashboard/super-admin/settings", label: "Paramètres de K-Store", icon: <SettingsIcon /> },
];

const SuperAdminLayout = () => {
  const navigate = useNavigate();
  const { user, logout, isSuperAdmin, isAuthenticated } = useContext(UserContext);

  // Protection : seuls les super admins ont accès
  if (!isAuthenticated || !isSuperAdmin) {
    return <Navigate to="/" replace />;
  }

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', background: '#f8f9fa' }}>
      {/* Sidebar (Menu Gauche) */}
      <Drawer
        variant="permanent"
        anchor="left"
        sx={{
          width: drawerWidth,
          flexShrink: 0,
          [`& .MuiDrawer-paper`]: {
            width: drawerWidth,
            boxSizing: 'border-box',
            bgcolor: '#1a237e', // Bleu nuit professionnel
            color: '#fff',
            borderRight: '1px solid rgba(0,0,0,0.12)'
          },
        }}
      >
        <Toolbar sx={{ display: 'flex', justifyContent: 'center', py: 2 }}>
          {/* Logo ou Titre court */}
          <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#fff', letterSpacing: 1 }}>
            ADMIN PANEL
          </Typography>
        </Toolbar>
        <Divider sx={{ bgcolor: 'rgba(255,255,255,0.1)' }} />

        <List sx={{ px: 2, pt: 2 }}>
          {navLinks.map(link => (
            <ListItem
              key={link.to}
              disablePadding
            >
              <ListItemButton
                component={NavLink}
                to={link.to}
                end={link.to === "/dashboard/super-admin"}
                sx={{
                  mb: 1,
                  borderRadius: 2,
                  color: 'rgba(255,255,255,0.7)',
                  transition: 'all 0.3s',
                  '&:hover': {
                    bgcolor: 'rgba(255,255,255,0.1)',
                    color: '#fff',
                  },
                  '&.active': {
                    bgcolor: '#3949ab',
                    color: '#fff',
                    fontWeight: 'bold',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.2)'
                  }
                }}
              >
                <ListItemIcon sx={{ color: 'inherit', minWidth: 40 }}>
                  {link.icon}
                </ListItemIcon>
                <ListItemText primary={link.label} primaryTypographyProps={{ fontSize: '0.9rem', fontWeight: 'medium' }} />
              </ListItemButton>
            </ListItem>
          ))}
        </List>

        <Box sx={{ flexGrow: 1 }} />
        <Divider sx={{ mx: 2, bgcolor: 'rgba(255,255,255,0.1)' }} />

        <List sx={{ px: 2, pb: 2 }}>
          <ListItem disablePadding>
            <ListItemButton
              component={Link}
              to="/"
              sx={{
                borderRadius: 2,
                color: 'rgba(255,255,255,0.7)',
                '&:hover': { color: '#fff', bgcolor: 'rgba(255,255,255,0.1)' }
              }}
            >
              <ListItemIcon sx={{ color: 'inherit', minWidth: 40 }}>
                <LaunchIcon />
              </ListItemIcon>
              <ListItemText primary="Voir le site" />
            </ListItemButton>
          </ListItem>

          <ListItem disablePadding>
            <ListItemButton
              onClick={() => { logout(); navigate("/login"); }}
              sx={{
                mt: 1,
                borderRadius: 2,
                color: '#ff5252',
                '&:hover': { bgcolor: 'rgba(255, 82, 82, 0.1)' }
              }}
            >
              <ListItemIcon sx={{ color: 'inherit', minWidth: 40 }}>
                <LogoutIcon />
              </ListItemIcon>
              <ListItemText primary="Déconnexion" />
            </ListItemButton>
          </ListItem>
        </List>
      </Drawer>

      {/* Main Content */}
      <Box sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', minHeight: '100vh', width: `calc(100% - ${drawerWidth}px)` }}>
        <AppBar position="sticky" elevation={0} sx={{ bgcolor: '#fff', color: '#1a237e', borderBottom: '1px solid #e0e0e0' }}>
          <Toolbar>
            <Typography variant="h6" sx={{ fontWeight: 'bold', flexGrow: 1 }}>
              Espace Administration
            </Typography>
            <Typography variant="body2" sx={{ mr: 2, fontWeight: 'medium', color: '#555' }}>
              {user?.email}
            </Typography>
          </Toolbar>
        </AppBar>

        <Container maxWidth="xl" sx={{ flexGrow: 1, py: 4, px: { xs: 2, md: 4 } }}>
          <Outlet />
        </Container>
      </Box>
    </Box>
  );
};

export default SuperAdminLayout;
