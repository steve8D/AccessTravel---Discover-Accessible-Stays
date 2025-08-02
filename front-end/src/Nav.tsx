import { useNavigate } from "react-router";
import {
  AppBar,
  Box,
  Toolbar,
  Button,
  useTheme,
  useMediaQuery,
} from "@mui/material";
import LoginModal from "./components/LoginModal";
import SignupModal from "./components/SignupModal";
import { useAppDispatch, useAppSelector } from "./ReduxHooks";
import {
  openLoginModal,
  closeLoginModal,
  openSignupModal,
  closeSignupModal,
} from "./slices/uiSlice";

const Nav = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { isLoginModalOpen, isSignupModalOpen } = useAppSelector(
    (state) => state.ui,
  );
  const theme = useTheme();
  const isMediumScreen = useMediaQuery(theme.breakpoints.up("md"));

  const handleSwitchToSignup = () => {
    dispatch(closeLoginModal());
    dispatch(openSignupModal());
  };

  const handleSwitchToLogin = () => {
    dispatch(closeSignupModal());
    dispatch(openLoginModal());
  };

  return (
    <Box sx={{ flexGrow: 1, mb: 1.5 }}>
      <AppBar position="static">
        <Toolbar disableGutters sx={{ px: { xs: 2, sm: 3, md: 4 } }}>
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
              aria-label="Go to homepage"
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
          <Button
            color="inherit"
            onClick={() => dispatch(openLoginModal())}
            sx={{ fontSize: "1.1rem" }}
          >
            Login
          </Button>
          <LoginModal
            open={isLoginModalOpen}
            onClose={() => dispatch(closeLoginModal())}
            onSwitchToSignup={handleSwitchToSignup}
          />
          <SignupModal
            open={isSignupModalOpen}
            onClose={() => dispatch(closeSignupModal())}
            onSwitchToLogin={handleSwitchToLogin}
          />
        </Toolbar>
      </AppBar>
    </Box>
  );
};

export default Nav;
