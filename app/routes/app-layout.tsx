import type { Route } from "./+types/app-layout";
import { Outlet, useNavigate, useLocation } from "react-router";
import {
  AppBar,
  Box,
  Button,
  CssBaseline,
  Divider,
  Drawer,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Toolbar,
  Typography,
} from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import { useState, useEffect } from "react";
import { useAuth } from "../auth/AuthProvider";

const drawerWidth = 240;
const mobileAppBarHeight = 56;
const desktopAppBarHeight = 64;

const navItems = [
  { label: "Dashboard", to: "/app" },
  { label: "Step 1: Budget", to: "/app/financial-independence/budget" },
  { label: "Step 2: Emergency Fund", to: "/app/financial-independence/emergency-fund" },
  { label: "Step 3: Debt Paydown", to: "/app/financial-independence/debt-paydown" },
  { label: "Reports", to: "/app/reports" },
  { label: "Settings", to: "/app/settings" },
  { label: "Tools", to: "/app/tools" },
];

export default function AppLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, isLoading, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  // Redirect to login if not authenticated (after MSAL has initialized)
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      navigate("/anonymous", { replace: true });
    }
  }, [isLoading, isAuthenticated, navigate]);

  const toggleDrawer = () => {
    setMobileOpen((prev) => !prev);
  };

  const navigateTo = (to: string) => {
    navigate(to);
    setMobileOpen(false);
  };

  const isNavItemSelected = (to: string) => {
    if (to === "/app") {
      return location.pathname === "/app";
    }

    return location.pathname.startsWith(to);
  };

  const drawer = (
    <div>
      <List>
        {navItems.map((item) => (
          <ListItem key={item.to} disablePadding>
            <ListItemButton
              selected={isNavItemSelected(item.to)}
              onClick={() => navigateTo(item.to)}
            >
              <ListItemText primary={item.label} />
            </ListItemButton>
          </ListItem>
        ))}
      </List>
      <Divider />
      <Box sx={{ p: 2 }}>

      </Box>
    </div>
  );

  // Don't render the app layout until auth state is resolved
  if (isLoading) {
    return <Box sx={{ p: 2 }}>Loading...</Box>;
  }

  // This will be redirected by useEffect if not authenticated
  if (!isAuthenticated) {
    return null;
  }

  return (
    <Box sx={{ display: "flex" }}>
      <CssBaseline />
      <AppBar
        position="fixed"
        sx={{
          zIndex: (theme) => theme.zIndex.drawer + 1,
        }}
      >
        <Toolbar>
          <IconButton
            color="inherit"
            aria-label="open navigation"
            edge="start"
            onClick={toggleDrawer}
            sx={{ mr: 1, display: { sm: "none" } }}
          >
            <MenuIcon />
          </IconButton>
            <Typography variant="h6" component="div">
            Agency
            </Typography>
          <Button color="inherit" onClick={logout} sx={{ ml: "auto" }}>
            Logout
          </Button>
        </Toolbar>
      </AppBar>

      <Box component="nav" sx={{ width: { sm: drawerWidth }, flexShrink: { sm: 0 } }}>
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={toggleDrawer}
          ModalProps={{ keepMounted: true }}
          sx={{
            display: { xs: "block", sm: "none" },
            "& .MuiDrawer-paper": {
              boxSizing: "border-box",
              width: drawerWidth,
              top: `${mobileAppBarHeight}px`,
              height: `calc(100% - ${mobileAppBarHeight}px)`,
            },
          }}
        >
          {drawer}
        </Drawer>
        <Drawer
          variant="permanent"
          sx={{
            display: { xs: "none", sm: "block" },
            "& .MuiDrawer-paper": {
              boxSizing: "border-box",
              width: drawerWidth,
              top: `${desktopAppBarHeight}px`,
              height: `calc(100% - ${desktopAppBarHeight}px)`,
            },
          }}
          open
        >
          {drawer}
        </Drawer>
      </Box>

      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: 3,
          mt: { sm: `${desktopAppBarHeight}px` },
          minHeight: `calc(100vh - ${mobileAppBarHeight}px)`,
        }}
      >
        <Outlet />
      </Box>
    </Box>
  );
}
