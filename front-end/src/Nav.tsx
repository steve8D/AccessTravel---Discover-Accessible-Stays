import { useNavigate } from "react-router";
import { AppBar, Box, Toolbar, Typography, Button } from "@mui/material";
import TravelExploreIcon from "@mui/icons-material/TravelExplore";

const Nav = () => {
  const navigate = useNavigate();

  const links = [{ to: "/login", label: "Login" }].map((link) => (
    <Button key={link.to} onClick={() => navigate(link.to)} color="inherit">
      {link.label}
    </Button>
  ));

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
          <Box>{links}</Box>
        </Toolbar>
      </AppBar>
    </Box>
  );
};

export default Nav;
