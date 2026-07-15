import { useState } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
  Box, Drawer, AppBar, Toolbar, Typography, List, ListItemButton,
  ListItemIcon, ListItemText, IconButton, Chip, Divider, Button,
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
import LogoutIcon from '@mui/icons-material/Logout';
import PersonIcon from '@mui/icons-material/Person';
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
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout, canWrite, hasRole } = useAuth();

  const visibleNav = navItems.filter((item) => {
    if (item.path === '/audit') {
      return hasRole('ADMIN', 'AUDITOR', 'PRODUCT_MANAGER');
    }
    return true;
  });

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
        {visibleNav.map((item) => (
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
        <Box sx={{ px: 1, mb: 1 }}>
          <Typography variant="body2" noWrap>
            {user?.fullName}
          </Typography>
          <Typography variant="caption" sx={{ opacity: 0.7 }} noWrap>
            {user?.email}
          </Typography>
          <Typography variant="caption" display="block" sx={{ color: '#4ade80', mt: 0.5 }}>
            {user?.role}
            {!canWrite ? ' · solo lectura' : ''}
          </Typography>
        </Box>
        <Button
          fullWidth
          startIcon={<LogoutIcon />}
          onClick={() => {
            logout();
            navigate('/login');
          }}
          sx={{ color: 'inherit', justifyContent: 'flex-start', textTransform: 'none' }}
        >
          Cerrar sesión
        </Button>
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
          {!canWrite && (
            <Chip label="Solo lectura" size="small" sx={{ mr: 1 }} />
          )}
          <Chip
            icon={<PersonIcon />}
            label={`${user?.fullName ?? ''} · ${user?.role ?? ''}`}
            color="primary"
            size="small"
            variant="outlined"
          />
        </Toolbar>
      </AppBar>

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
    </Box>
  );
}
