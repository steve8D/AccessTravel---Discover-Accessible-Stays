import { Box, Typography, Container, Paper } from "@mui/material";
import Search from "./components/Search.tsx";
import SearchFilterUncollapsed from "./components/SearchFilterUncollapsed.tsx";
import { useEffect } from "react";

function HomePage() {
  useEffect(() => {
    document.title = "Home | AccessTravel";
  }, []);

  return (
    <div role="main">
      <Box
        sx={{
          backgroundImage: "url('home-page-cover.jpg')",
          backgroundSize: "cover",
          backgroundPosition: "center",
          height: "200px",
          display: { xs: "none", sm: "none", md: "flex" },
          alignItems: "center",
          justifyContent: "center",
          borderRadius: "8px",
          margin: "0 auto",
          position: "relative",
        }}
      >
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-start",
            marginBottom: "70px",
            width: "95%",
          }}
        >
          <Typography
            variant="h3"
            component="p"
            sx={{
              marginBottom: "8px",
              width: "96%",
              color: "black", // White text on background image
            }}
          >
            Making travel accessible
          </Typography>
          <Typography
            variant="h5"
            component="p"
            sx={{
              marginTop: 0,
              maxWidth: "700px",
              color: "black",
            }}
          >
            Find accommodations with the accessibility features you need.
          </Typography>
        </Box>
      </Box>

      <Container maxWidth="xl" sx={{ mt: 4 }} role="search">
        <Typography variant="h5" component="h1" gutterBottom>
          Search Accommodations
        </Typography>
        <Paper sx={{ paddingLeft: 3, paddingBottom: 3 }}>
          <Search />
          <SearchFilterUncollapsed />
        </Paper>
      </Container>
    </div>
  );
}

export default HomePage;
