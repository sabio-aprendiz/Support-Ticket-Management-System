import { useState } from 'react';
import {
  AppBar,
  Box,
  Button,
  Container,
  Drawer,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Toolbar,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import { Link as RouterLink, useLocation } from 'react-router-dom';
import { UserSwitcher } from '@/components/layout/UserSwitcher';

const NAV_ITEMS = [
  { label: 'Tickets', to: '/tickets' },
  { label: 'New Ticket', to: '/tickets/new' },
];

interface AppLayoutProps {
  children: React.ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [drawerOpen, setDrawerOpen] = useState(false);
  const location = useLocation();

  const navLinks = (
    <>
      {NAV_ITEMS.map((item) => (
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
          <UserSwitcher />
        </Toolbar>
      </AppBar>

      <Drawer anchor="left" open={drawerOpen} onClose={() => setDrawerOpen(false)}>
        <Box sx={{ width: 240 }} role="presentation">
          <List>
            {NAV_ITEMS.map((item) => (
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
        {children}
      </Container>
    </Box>
  );
}
