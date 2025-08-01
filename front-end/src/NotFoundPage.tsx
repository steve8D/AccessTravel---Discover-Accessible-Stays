import { Box, Typography } from "@mui/material";
import { styled } from "@mui/material/styles";
import { useEffect } from "react";

const ErrorCode = styled(Typography)(({ theme }) => ({
  color: theme.palette.error.main,
  fontSize: "2rem",
  marginBottom: theme.spacing(2),
}));

const NotFoundPage = () => {
  useEffect(() => {
    document.title = "Page Not Found | AccessTravel";
  }, []);
  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        height: "100vh",
        textAlign: "center",
      }}
    >
      <ErrorCode variant="h1">404</ErrorCode>
      <Typography variant="h4" gutterBottom>
        Page Not Found
      </Typography>
      <Typography variant="body1">
        The page you are looking for does not exist.
      </Typography>
    </Box>
  );
};

export default NotFoundPage;
