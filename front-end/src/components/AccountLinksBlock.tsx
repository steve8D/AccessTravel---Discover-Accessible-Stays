import { Box, Typography, Stack, Button } from "@mui/material";
import { Link as RouterLink } from "react-router";

export default function AccountLinksBlock({ current }: { current?: string }) {
  const links = [
    { label: "Manage Account", to: "/account", key: "account" },
    {
      label: "Accessibility Profile",
      to: "/account/accessibility",
      key: "access",
    },
    { label: "Past Bookings", to: "/account/trips", key: "trips" },
  ];
  return (
    <Box
      mt={4}
      role="navigation"
      aria-label="Account Navigation"
      sx={{
        background: "#F7F9FC",
        p: 2,
        borderRadius: 2,
        boxShadow: "0 1px 2px rgba(0,0,0,0.04)",
      }}
    >
      <Typography
        variant="subtitle1"
        component={"h3"}
        fontWeight={600}
        gutterBottom
      >
        Related Links
      </Typography>
      <Stack direction="row" spacing={2}>
        {links
          .filter((link) => link.key !== current) // omit current page
          .map((link) => (
            <Button
              key={link.to}
              component={RouterLink}
              to={link.to}
              variant="outlined"
              sx={{
                borderRadius: 2,
                fontWeight: 600,
                boxShadow: "none",
                transition: "box-shadow 0.2s",
                "&:hover, &:focus-visible": {
                  boxShadow: "0 0 0 3px #fff, 0 0 0 5px #1A237E", // outer outline
                  borderColor: "#1A237E",
                  backgroundColor: "#F7F9FC",
                },
              }}
            >
              {link.label}
            </Button>
          ))}
      </Stack>
    </Box>
  );
}
