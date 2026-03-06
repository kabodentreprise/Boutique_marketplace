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
  ListItemButton,
  Typography,
  Box,
  Divider,
  Container,
  Avatar,
  IconButton,
  Tooltip,
} from "@mui/material";

// Icons
import DashboardIcon from '@mui/icons-material/DashboardOutlined';
import PeopleIcon from '@mui/icons-material/PeopleOutlined';
import VolunteerActivismIcon from '@mui/icons-material/VolunteerActivismOutlined';
import LaunchIcon from '@mui/icons-material/LaunchOutlined';
import LogoutIcon from '@mui/icons-material/LogoutOutlined';
import ReviewsIcon from '@mui/icons-material/RateReviewOutlined';
import SettingsIcon from '@mui/icons-material/SettingsOutlined';
import NotificationsNoneIcon from '@mui/icons-material/NotificationsNone';

const drawerWidth = 280;

const navLinks = [
  { to: "/dashboard/super-admin", label: "Tableau de Bord", icon: <DashboardIcon /> },
  { to: "/dashboard/super-admin/users", label: "Utilisateurs", icon: <PeopleIcon /> },
  { to: "/dashboard/super-admin/don", label: "Gestion des Dons", icon: <VolunteerActivismIcon /> },
  { to: "/dashboard/super-admin/avis", label: "Avis & Témoignages", icon: <ReviewsIcon /> },
  { to: "/dashboard/super-admin/settings", label: "Configuration", icon: <SettingsIcon /> },
];

const SuperAdminLayout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout, isSuperAdmin, isAuthenticated } = useContext(UserContext);

  // Protection stricte
  if (!isAuthenticated || !isSuperAdmin) {
    return <Navigate to="/" replace />;
  }

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: '#F4F7FE' }}>

      {/* --- SIDEBAR ADMINISTRATIVE --- */}
      <Drawer
        variant="permanent"
        sx={{
          width: drawerWidth,
          flexShrink: 0,
          [`& .MuiDrawer-paper`]: {
            width: drawerWidth,
            boxSizing: 'border-box',
            bgcolor: '#0B1437', // Bleu très profond (Look moderne)
            color: '#fff',
            borderRight: 'none',
            px: 2
          },
        }}
      >
        <Box sx={{ py: 4, px: 2, textAlign: 'center' }}>
          <Typography variant="h5" sx={{ fontWeight: 800, letterSpacing: -1, color: '#fff' }}>
            K-STORE <Box component="span" sx={{ color: '#422AFB' }}>PRO</Box>
          </Typography>
        </Box>

        <Divider sx={{ mb: 3, bgcolor: 'rgba(255,255,255,0.05)' }} />

        <List sx={{ flexGrow: 1 }}>
          {navLinks.map((link) => (
            <ListItem key={link.to} disablePadding sx={{ mb: 1 }}>
              <ListItemButton
                component={NavLink}
                to={link.to}
                end={link.to === "/dashboard/super-admin"}
                sx={{
                  borderRadius: '15px',
                  py: 1.5,
                  transition: '0.2s',
                  color: '#A3AED0',
                  '&.active': {
                    bgcolor: '#422AFB',
                    color: '#fff',
                    boxShadow: '0px 18px 40px rgba(112, 144, 176, 0.12)',
                    '& .MuiListItemIcon-root': { color: '#fff' }
                  },
                  '&:hover:not(.active)': {
                    bgcolor: 'rgba(255,255,255,0.05)',
                    color: '#fff'
                  }
                }}
              >
                <ListItemIcon sx={{ color: 'inherit', minWidth: 45 }}>
                  {link.icon}
                </ListItemIcon>
                <ListItemText
                  primary={link.label}
                  primaryTypographyProps={{ fontSize: '0.95rem', fontWeight: 600 }}
                />
              </ListItemButton>
            </ListItem>
          ))}
        </List>

        {/* BOTTOM ACTIONS */}
        <Box sx={{ pb: 4 }}>
          <Divider sx={{ my: 2, bgcolor: 'rgba(255,255,255,0.05)' }} />

          <ListItemButton
            component={Link}
            to="/"
            sx={{ borderRadius: '15px', color: '#A3AED0', mb: 1 }}
          >
            <ListItemIcon sx={{ color: 'inherit', minWidth: 45 }}><LaunchIcon /></ListItemIcon>
            <ListItemText primary="Retour au site" />
          </ListItemButton>

          <ListItemButton
            onClick={() => { logout(); navigate("/login"); }}
            sx={{
              borderRadius: '15px',
              color: '#FF5B5B',
              '&:hover': { bgcolor: 'rgba(255, 91, 91, 0.1)' }
            }}
          >
            <ListItemIcon sx={{ color: 'inherit', minWidth: 45 }}><LogoutIcon /></ListItemIcon>
            <ListItemText primary="Déconnexion" />
          </ListItemButton>
        </Box>
      </Drawer>

      {/* --- MAIN CONTENT AREA --- */}
      <Box sx={{
        flexGrow: 1,
        display: 'flex',
        flexDirection: 'column',
        width: `calc(100% - ${drawerWidth}px)`
      }}>

        {/* TOP NAVBAR */}
        <AppBar
          position="sticky"
          elevation={0}
          sx={{
            bgcolor: 'rgba(244, 247, 254, 0.8)',
            backdropFilter: 'blur(10px)',
            color: '#2B3674',
            borderBottom: 'none'
          }}
        >
          <Container maxWidth="xl">
            <Toolbar sx={{ justifyContent: 'space-between', py: 1 }}>
              <Box>
                <Typography variant="caption" sx={{ color: '#707EAE', fontWeight: 500 }}>
                  Pages / {navLinks.find(l => l.to === location.pathname)?.label || 'Dashboard'}
                </Typography>
                <Typography variant="h4" sx={{ fontWeight: 700, fontSize: '1.8rem', color: '#2B3674' }}>
                  Bienvenue, {user?.username || 'Super Admin'}
                </Typography>
              </Box>

              <Box sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 2,
                bgcolor: '#fff',
                p: '8px 15px',
                borderRadius: '30px',
                boxShadow: '14px 17px 40px 4px rgba(112, 144, 176, 0.08)'
              }}>
                <Tooltip title="Notifications">
                  <IconButton size="small"><NotificationsNoneIcon /></IconButton>
                </Tooltip>

                <Divider orientation="vertical" flexItem sx={{ my: 1 }} />

                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                  <Avatar
                    sx={{
                      width: 38,
                      height: 38,
                      bgcolor: '#422AFB',
                      fontSize: '0.9rem',
                      fontWeight: 'bold'
                    }}
                  >
                    {user?.email?.charAt(0).toUpperCase()}
                  </Avatar>
                  <Box sx={{ display: { xs: 'none', sm: 'block' } }}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 700, lineHeight: 1 }}>
                      Super Admin
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      K-Store Management
                    </Typography>
                  </Box>
                </Box>
              </Box>
            </Toolbar>
          </Container>
        </AppBar>

        {/* PAGE CONTENT WITH ANIMATION */}
        <Container maxWidth="xl" sx={{ flexGrow: 1, py: 4 }}>
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </Container>
      </Box>
    </Box>
  );
};

export default SuperAdminLayout;