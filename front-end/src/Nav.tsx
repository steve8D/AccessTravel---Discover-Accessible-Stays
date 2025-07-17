import { AppBar, Box, Toolbar, Typography, Button } from "@mui/material";
import TravelExploreIcon from "@mui/icons-material/TravelExplore";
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
  const dispatch = useAppDispatch();
  const { isLoginModalOpen, isSignupModalOpen } = useAppSelector(
    (state) => state.ui,
  );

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
            <TravelExploreIcon sx={{ display: "flex", mr: 1 }} />
            <Typography
              variant="h6"
              component="a"
              href="/"
              sx={{
                mr: 2,
                display: "flex",
                fontWeight: 700,
                color: "inherit",
                textDecoration: "none",
                flexGrow: 1,
              }}
            >
              AccessTravel
            </Typography>
          </Box>
          <Button color="inherit" onClick={() => dispatch(openLoginModal())}>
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
