import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import {
  Box,
  Drawer,
  List,
  ListItemButton,
  ListItemIcon,
  Tooltip,
  IconButton,
} from "@mui/material";
import BoltRoundedIcon from "@mui/icons-material/BoltRounded";
import GridViewRoundedIcon from "@mui/icons-material/GridViewRounded";
import AccountBalanceWalletRoundedIcon from "@mui/icons-material/AccountBalanceWalletRounded";
import SwapHorizRoundedIcon from "@mui/icons-material/SwapHorizRounded";
import DescriptionRoundedIcon from "@mui/icons-material/DescriptionRounded";
import BarChartRoundedIcon from "@mui/icons-material/BarChartRounded";
import ViewCarouselRoundedIcon from "@mui/icons-material/ViewCarouselRounded";
import SettingsRoundedIcon from "@mui/icons-material/SettingsRounded";
import LogoutRoundedIcon from "@mui/icons-material/LogoutRounded";

export const SIDEBAR_WIDTH = 88;

const navItems = [
  { label: "Dashboard", to: "/", icon: <GridViewRoundedIcon /> },
  {
    label: "Banner Config",
    to: "/banner-config",
    icon: <ViewCarouselRoundedIcon />,
  },
];

function NavButton({ item }) {
  const location = useLocation();
  const active =
    item.to === "/"
      ? location.pathname === "/"
      : location.pathname.startsWith(item.to);

  return (
    <Tooltip title={item.label} placement="right" arrow>
      <ListItemButton
        component={NavLink}
        to={item.to}
        sx={{
          flexDirection: "column",
          borderRadius: 3,
          py: 1.4,
          mb: 1,
          color: active ? "primary.main" : "text.secondary",
          bgcolor: active ? "rgba(49,86,232,0.10)" : "transparent",
          "&:hover": { bgcolor: "rgba(49,86,232,0.08)" },
        }}
      >
        <ListItemIcon
          sx={{ minWidth: 0, color: "inherit", justifyContent: "center" }}
        >
          {item.icon}
        </ListItemIcon>
      </ListItemButton>
    </Tooltip>
  );
}

export default function Sidebar() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <Drawer
      variant="permanent"
      sx={{
        width: SIDEBAR_WIDTH,
        flexShrink: 0,
        display: { xs: "none", md: "block" },
        "& .MuiDrawer-paper": {
          width: SIDEBAR_WIDTH,
          boxSizing: "border-box",
          border: "none",
          bgcolor: "#FFFFFF",
          px: 1.5,
          py: 3,
        },
      }}
    >
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          height: "100%",
        }}
      >
        <Box
          sx={{
            width: 44,
            height: 44,
            borderRadius: 3,
            mb: 4,
            display: "grid",
            placeItems: "center",
            background: "linear-gradient(135deg, #3156E8 0%, #5B7BF0 100%)",
            color: "#fff",
            boxShadow: "0px 6px 16px rgba(49,86,232,0.4)",
          }}
        >
          <BoltRoundedIcon />
        </Box>

        <List sx={{ width: "100%", flexGrow: 1, p: 0 }}>
          {navItems.map((item) => (
            <NavButton key={item.label} item={item} />
          ))}
        </List>

        <Tooltip title="Logout" placement="right" arrow>
          <IconButton
            onClick={handleLogout}
            sx={{ color: "text.secondary", mt: 2 }}
          >
            <LogoutRoundedIcon />
          </IconButton>
        </Tooltip>
      </Box>
    </Drawer>
  );
}
