import { Card, CardContent, Typography, Box, Chip } from "@mui/material";
import type { Hotel, AccessibilityFeatures } from "../types";

type HotelCardProps = {
  hotel: Hotel;
  selectedFeatures: AccessibilityFeatures[];
  onViewDetails: (id: string) => void;
  highlight?: boolean;
};

const HotelCard = ({
  hotel,
  selectedFeatures,
  onViewDetails,
}: HotelCardProps) => (
  <Card
    sx={{
      mb: 2,
      display: "flex",
      flexDirection: "column",
    }}
  >
    <Box
      onClick={() => onViewDetails(hotel._id)}
      sx={{
        cursor: "pointer",
        transition: "box-shadow 0.3s, border 0.3s",
        "&:hover": {
          border: "solid #1976d2",
          boxShadow: "0 0 10px rgba(25, 118, 210, 0.5)",
        },
      }}
    >
      <CardContent sx={{ mb: 2 }}>
        <Box sx={{ height: 200, overflow: "hidden", mb: 1 }}>
          <img
            src={hotel.image}
            alt={hotel.name}
            style={{
              width: "100%",
              height: "200px",
              objectFit: "cover",
              objectPosition: "center",
              borderRadius: 4,
              marginBottom: 8,
            }}
          />
        </Box>
        <Typography variant="h6" gutterBottom>
          {hotel.name}
        </Typography>
        <Typography fontWeight="bold" gutterBottom>
          Starting at:{" "}
          {Array.isArray(hotel.rooms) && hotel.rooms.length > 0
            ? `$${Math.min(...hotel.rooms.map((r) => r.pricePerNight))}`
            : "N/A"}
        </Typography>
        <Typography variant="body2" gutterBottom>
          {hotel.stars ? `${hotel.stars} Stars` : "N/A"}
        </Typography>
        <Box mt={1} display="flex" flexWrap="wrap" gap={1}>
          {hotel.accessibilityFeatures.map(({ key, label }) =>
            selectedFeatures.some((f) => {
              const [cat, feat] = key.split(".");
              return f[cat as keyof AccessibilityFeatures]?.[feat];
            }) ? (
              <Chip
                key={key}
                label={label}
                sx={{
                  backgroundColor: "#3677ea59",
                  color: "#00008b",
                  pointerEvents: "none",
                }}
                size="small"
              />
            ) : null,
          )}
        </Box>
      </CardContent>
    </Box>
  </Card>
);

export default HotelCard;
