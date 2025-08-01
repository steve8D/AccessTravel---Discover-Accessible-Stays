import { useNavigate } from "react-router";
import { Card, CardContent, Typography, Box, Chip } from "@mui/material";
import type { Hotel } from "../types";

type HotelCardProps = {
  hotel: Hotel;
  selectedFeatures: string[];
  highlight?: boolean;
};

const HotelCard = ({ hotel, selectedFeatures, highlight }: HotelCardProps) => {
  const navigate = useNavigate();

  const handleViewDetails = () => {
    navigate(`/hotels/${hotel._id}`);
  };

  // const hotelKeys = hotel.accessibilityFeatures.map((f) => f.key);
  // const matched = selectedFeatures.filter((feat) => hotelKeys.includes(feat));

  return (
    <Card
      sx={{
        mb: 2,
        display: "flex",
        flexDirection: "column",
        ...(highlight && {
          border: "solid #1976d2",
          boxShadow: "0 0 10px rgba(25, 118, 210, 0.5)",
        }),
      }}
    >
      <Box
        onClick={handleViewDetails}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            handleViewDetails();
          }
        }}
        tabIndex={0}
        role="button"
        aria-label={`View details for ${hotel.name}, rated ${hotel.stars ? hotel.stars : "N/A"} stars`}
        sx={{
          cursor: "pointer",
          outline: "none",
          transition: "box-shadow 0.3s, border 0.3s",
          "&:hover, &:focus": {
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
          <Typography variant="h6" component={"h2"} gutterBottom>
            {hotel.name}
          </Typography>
          {hotel.isAvailable === false ? (
            <Typography fontWeight="bold" gutterBottom color="error.main">
              Unavailable
            </Typography>
          ) : (
            <Typography fontWeight="bold" gutterBottom>
              Starting at:{" "}
              {Array.isArray(hotel.rooms) && hotel.rooms.length > 0
                ? `$${Math.min(...hotel.rooms.map((r) => r.pricePerNight))}`
                : "N/A"}
            </Typography>
          )}
          <Typography
            variant="body2"
            gutterBottom
            aria-label={
              hotel.stars
                ? `${hotel.stars} star${hotel.stars === 1 ? "" : "s"}`
                : "No star rating"
            }
          >
            {hotel.stars ? `${hotel.stars} Stars` : "N/A"}
          </Typography>
          <Box mt={1} display="flex" flexWrap="wrap" gap={1}>
            {hotel.accessibilityFeatures.map(({ key, label }) =>
              selectedFeatures.includes(key) ? (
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
          {/* Match status chip - will need to add this if we change our search algorithm */}
          {/* {selectedFeatures.length > 0 && (
            <Box mt={2}>
              {matched.length === selectedFeatures.length ? (
                <Chip
                  label="Exact match"
                  color="success"
                  sx={{ fontWeight: 600 }}
                  size="small"
                />
              ) : matched.length > 0 ? (
                <Chip
                  label="Partial match"
                  color="warning"
                  sx={{ fontWeight: 600 }}
                  size="small"
                />
              ) : null}
            </Box>
          )} */}
        </CardContent>
      </Box>
    </Card>
  );
};

export default HotelCard;
