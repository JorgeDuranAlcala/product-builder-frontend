import { useState } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
  Box, Drawer, AppBar, Toolbar, Typography, List, ListItemButton,
  ListItemIcon, ListItemText, IconButton, Chip, Divider,
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import DashboardIcon from '@mui/icons-material/Dashboard';
import AccountTreeIcon from '@mui/icons-material/AccountTree';
import LanIcon from '@mui/icons-material/Lan';
import ShieldIcon from '@mui/icons-material/Shield';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import InventoryIcon from '@mui/icons-material/Inventory';
import PeopleIcon from '@mui/icons-material/People';
import StorageIcon from '@mui/icons-material/Storage';
import HistoryIcon from '@mui/icons-material/History';
import KeyIcon from '@mui/icons-material/Key';
import UserAuthDialog from '../components/UserAuthDialog';
import { useAuth } from '../context/AuthContext';

const DRAWER_WIDTH = 260;

interface NavItem {
  label: string;
  path: string;
  icon: React.ReactNode;
}

const navItems: NavItem[] = [
  { label: 'Dashboard', path: '/', icon: <DashboardIcon /> },
  { label: 'Ramos Maestros', path: '/branches', icon: <AccountTreeIcon /> },
  { label: 'Ramos Internos', path: '/internal-branches', icon: <LanIcon /> },
  { label: 'Coberturas Internas', path: '/internal-coverages', icon: <ShieldIcon /> },
  { label: 'Tarifas Internas', path: '/internal-tariffs', icon: <AttachMoneyIcon /> },
  { label: 'Reaseguro', path: '/coverage-master', icon: <StorageIcon /> },
  { label: 'Productos', path: '/products', icon: <InventoryIcon /> },
  { label: 'Productores', path: '/producers', icon: <PeopleIcon /> },
  { label: 'Auditoría', path: '/audit', icon: <HistoryIcon /> },
];

export default function MainLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [authDialogOpen, setAuthDialogOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { userId, isAuthenticated } = useAuth();

  const drawerContent = (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <Box sx={{ p: 2 }}>
        <Typography variant="h6" sx={{ fontWeight: 700, letterSpacing: 1 }}>
          PRODUCT BUILDER
        </Typography>
        <Typography variant="caption" sx={{ opacity: 0.7 }}>
          Panel de Administración
        </Typography>
      </Box>
      <Divider sx={{ borderColor: 'rgba(255,255,255,0.12)' }} />
      <List sx={{ flex: 1, py: 1 }}>
        {navItems.map((item) => (
          <ListItemButton
            key={item.path}
            selected={location.pathname === item.path}
            onClick={() => {
              navigate(item.path);
              setMobileOpen(false);
            }}
            sx={{ mx: 1, borderRadius: 1, mb: 0.5 }}
          >
            <ListItemIcon sx={{ color: 'inherit', minWidth: 40 }}>
              {item.icon}
            </ListItemIcon>
            <ListItemText primary={item.label} />
          </ListItemButton>
        ))}
      </List>
      <Divider sx={{ borderColor: 'rgba(255,255,255,0.12)' }} />
      <Box sx={{ p: 2 }}>
        <ListItemButton
          onClick={() => setAuthDialogOpen(true)}
          sx={{ borderRadius: 1, px: 1 }}
        >
          <ListItemIcon sx={{ color: 'inherit', minWidth: 40 }}>
            <KeyIcon />
          </ListItemIcon>
          <Box>
            <Typography variant="body2">X-User-Id</Typography>
            <Typography variant="caption" sx={{
              color: isAuthenticated ? '#4ade80' : '#f87171',
              fontSize: '0.75rem',
            }}>
              {isAuthenticated ? userId : 'No configurado'}
            </Typography>
          </Box>
        </ListItemButton>
      </Box>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      <AppBar
        position="fixed"
        sx={{
          zIndex: (theme) => theme.zIndex.drawer + 1,
          width: { md: `calc(100% - ${DRAWER_WIDTH}px)` },
          ml: { md: `${DRAWER_WIDTH}px` },
          bgcolor: '#fff',
          color: 'text.primary',
          boxShadow: '0 1px 3px rgba(0,0,0,0.12)',
        }}
      >
        <Toolbar>
          <IconButton
            edge="start"
            onClick={() => setMobileOpen(!mobileOpen)}
            sx={{ mr: 2, display: { md: 'none' } }}
          >
            <MenuIcon />
          </IconButton>
          <Typography variant="h6" sx={{ flex: 1 }}>
            {navItems.find((i) => i.path === location.pathname)?.label || 'Product Builder'}
          </Typography>
          {isAuthenticated ? (
            <Chip
              icon={<KeyIcon />}
              label={userId}
              color="success"
              size="small"
              variant="outlined"
              onClick={() => setAuthDialogOpen(true)}
            />
          ) : (
            <Chip
              label="Sin ID"
              color="error"
              size="small"
              onClick={() => setAuthDialogOpen(true)}
            />
          )}
        </Toolbar>
      </AppBar>

      {/* Mobile drawer */}
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        ModalProps={{ keepMounted: true }}
        sx={{
          display: { xs: 'block', md: 'none' },
          '& .MuiDrawer-paper': {
            width: DRAWER_WIDTH,
            boxSizing: 'border-box',
          },
        }}
      >
        {drawerContent}
      </Drawer>

      {/* Desktop drawer — width on root reserves space so content is not overlapped */}
      <Drawer
        variant="permanent"
        open
        sx={{
          display: { xs: 'none', md: 'block' },
          width: DRAWER_WIDTH,
          flexShrink: 0,
          '& .MuiDrawer-paper': {
            width: DRAWER_WIDTH,
            boxSizing: 'border-box',
          },
        }}
      >
        {drawerContent}
      </Drawer>

      {/* Main content */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: 3,
          width: { xs: '100%', md: `calc(100% - ${DRAWER_WIDTH}px)` },
          maxWidth: { xs: '100%', md: `calc(100% - ${DRAWER_WIDTH}px)` },
          ml: 0,
          mt: 8,
          minHeight: 'calc(100vh - 64px)',
          bgcolor: 'background.default',
          boxSizing: 'border-box',
          overflowX: 'hidden',
        }}
      >
        <Outlet />
      </Box>

      <UserAuthDialog open={authDialogOpen} onClose={() => setAuthDialogOpen(false)} />
    </Box>
  );
}
