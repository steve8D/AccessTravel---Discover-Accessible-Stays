import { useState } from "react";
import {
  AppBar,
  Box,
  Typography,
  Tooltip,
  IconButton,
  Avatar,
  Menu,
  MenuItem,
  Toolbar,
  Button,
  useTheme,
  useMediaQuery,
} from "@mui/material";
import { useNavigate } from "react-router";
import { useAppDispatch } from "./ReduxHooks.ts";
import { logoutUser } from "./slices/userSlice.ts";

interface AuthNavProps {
  name: string;
}

const settings = [
  "Manage Account",
  "Accessibility Profile",
  "View Bookings",
  "Logout",
];

const AuthNav = ({ name }: AuthNavProps) => {
  const navigate = useNavigate();
  const [anchorElUser, setAnchorElUser] = useState<null | HTMLElement>(null);
  const handleOpenUserMenu = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorElUser(event.currentTarget);
  };
  const dispatch = useAppDispatch();
  const theme = useTheme();
  const isMediumScreen = useMediaQuery(theme.breakpoints.up("md"));
  const handleCloseUserMenu = async (setting: string) => {
    if (setting === "View Bookings") {
      navigate("/account/trips");
    }
    if (setting === "Accessibility Profile") {
      navigate("/account/accessibility");
    }
    if (setting === "Manage Account") {
      navigate("/account");
    }
    if (setting === "Logout") {
      dispatch(logoutUser());
    }
    setAnchorElUser(null);
  };
  return (
    <Box sx={{ flexGrow: 1, mb: 1.5 }}>
      <AppBar position="static">
        <Toolbar disableGutters sx={{ px: { xs: 2, sm: 3, md: 4 } }}>
          <Box sx={{ display: "flex", flexGrow: 1, alignItems: "center" }}>
            <Box sx={{ display: "flex", flexGrow: 1, alignItems: "center" }}>
              <Button
                onClick={() => navigate("/")}
                disableRipple
                sx={{
                  "&:hover": {
                    boxShadow: "none",
                    backgroundColor: "transparent",
                  },
                  "&:focus-visible": {
                    outline: "2px solid black",
                    outlineOffset: "4px",
                    borderRadius: "4px",
                  },
                }}
                aria-label="AccessTravel - Go to homepage"
              >
                <img
                  src={isMediumScreen ? "/logo.png" : "/logo_small.png"}
                  alt="AccessTravel Logo"
                  style={{
                    height: isMediumScreen ? "80px" : "50px",
                    width: "auto",
                  }}
                />
              </Button>
            </Box>
          </Box>
          <Box sx={{ flexGrow: 0 }}>
            <Tooltip title="Open settings">
              <IconButton onClick={handleOpenUserMenu} sx={{ p: 0 }}>
                <Avatar alt={name} src="" />
              </IconButton>
            </Tooltip>
            <Menu
              sx={{ mt: "45px" }}
              id="menu-appbar"
              anchorEl={anchorElUser}
              anchorOrigin={{
                vertical: "top",
                horizontal: "right",
              }}
              keepMounted
              transformOrigin={{
                vertical: "top",
                horizontal: "right",
              }}
              open={Boolean(anchorElUser)}
              onClose={handleCloseUserMenu}
            >
              {settings.map((setting) => (
                <MenuItem
                  key={setting}
                  onClick={() => handleCloseUserMenu(setting)}
                >
                  <Typography sx={{ textAlign: "center" }}>
                    {setting}
                  </Typography>
                </MenuItem>
              ))}
            </Menu>
          </Box>
        </Toolbar>
      </AppBar>
    </Box>
  );
};

export default AuthNav;
