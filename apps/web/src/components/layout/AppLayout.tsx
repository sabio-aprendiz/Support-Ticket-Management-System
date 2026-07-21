import { useState } from 'react';
import {
  AppBar,
  Box,
  Button,
  Chip,
  Container,
  Drawer,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Stack,
  Toolbar,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import { Link as RouterLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useRole } from '@/hooks/useRole';

const BASE_NAV_ITEMS = [
  { label: 'Tickets', to: '/tickets' },
  { label: 'New Ticket', to: '/tickets/new' },
];

const ADMIN_NAV_ITEM = { label: 'Agents', to: '/agents' };

export function AppLayout() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [drawerOpen, setDrawerOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { currentUser, logout } = useAuth();
  const { role, canManageAgents } = useRole();
  const navItems = canManageAgents
    ? [...BASE_NAV_ITEMS, ADMIN_NAV_ITEM]
    : BASE_NAV_ITEMS;

  const navLinks = (
    <>
      {navItems.map((item) => (
        <Button
          key={item.to}
          component={RouterLink}
          to={item.to}
          color="inherit"
          sx={{
            fontWeight: location.pathname.startsWith(item.to) ? 700 : 400,
          }}
          onClick={() => setDrawerOpen(false)}
        >
          {item.label}
        </Button>
      ))}
    </>
  );

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <AppBar position="sticky">
        <Toolbar sx={{ gap: 2 }}>
          {isMobile && (
            <IconButton color="inherit" edge="start" onClick={() => setDrawerOpen(true)}>
              <MenuIcon />
            </IconButton>
          )}
          <Typography
            variant="h6"
            component={RouterLink}
            to="/tickets"
            sx={{ flexGrow: 1, color: 'inherit', textDecoration: 'none' }}
          >
            Support Tickets
          </Typography>
          {!isMobile && <Box sx={{ display: 'flex', gap: 1 }}>{navLinks}</Box>}
          <Stack direction="row" spacing={1} alignItems="center">
            <Box sx={{ textAlign: 'right', display: { xs: 'none', sm: 'block' } }}>
              <Typography variant="body2">{currentUser?.name}</Typography>
              <Typography variant="caption" color="inherit" sx={{ opacity: 0.8 }}>
                {currentUser?.email}
              </Typography>
            </Box>
            {role && <Chip label={role} size="small" color="secondary" sx={{ color: 'white' }} />}
            <Button
              color="inherit"
              onClick={() => {
                logout();
                navigate('/login');
              }}
            >
              Log out
            </Button>
          </Stack>
        </Toolbar>
      </AppBar>

      <Drawer anchor="left" open={drawerOpen} onClose={() => setDrawerOpen(false)}>
        <Box sx={{ width: 240 }} role="presentation">
          <List>
            {navItems.map((item) => (
              <ListItem key={item.to} disablePadding>
                <ListItemButton
                  component={RouterLink}
                  to={item.to}
                  selected={location.pathname.startsWith(item.to)}
                  onClick={() => setDrawerOpen(false)}
                >
                  <ListItemText primary={item.label} />
                </ListItemButton>
              </ListItem>
            ))}
          </List>
        </Box>
      </Drawer>

      <Container component="main" maxWidth="lg" sx={{ py: 3, flexGrow: 1 }}>
        <Outlet />
      </Container>
    </Box>
  );
}
