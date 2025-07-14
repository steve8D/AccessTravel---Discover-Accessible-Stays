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
} from "@mui/material";
import TravelExploreIcon from "@mui/icons-material/TravelExplore";
import { useNavigate } from "react-router";
import { useAppDispatch } from "./ReduxHooks.ts";
import { logoutUser } from "./slices/userSlice.ts";

interface AuthNavProps {
  name: string;
}

const settings = ["Manage Account", "View Bookings", "Logout"];

const AuthNav = ({ name }: AuthNavProps) => {
  const navigate = useNavigate();
  const [anchorElUser, setAnchorElUser] = useState<null | HTMLElement>(null);
  const handleOpenUserMenu = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorElUser(event.currentTarget);
  };
  const dispatch = useAppDispatch();
  const handleCloseUserMenu = async (setting: string) => {
    if (setting === "View Bookings") {
      navigate("/account/trips");
    }
    if (setting === "Manage Account") {
      navigate("/account");
    }
    if (setting === "Logout") {
      await dispatch(logoutUser());
    }
    setAnchorElUser(null);
  };
  return (
    <Box sx={{ flexGrow: 1, mb: 1.5 }}>
      <AppBar position="static">
        <Toolbar disableGutters sx={{ px: { xs: 2, sm: 3, md: 4 } }}>
          <Box sx={{ display: "flex", flexGrow: 1, alignItems: "center" }}>
            <TravelExploreIcon sx={{ display: "flex", mr: 1 }} />
            <Typography
              component="a"
              href="/"
              variant="h6"
              sx={{
                mr: 2,
                fontWeight: 700,
                color: "inherit",
                textDecoration: "none",
              }}
            >
              AccessTravel
            </Typography>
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
