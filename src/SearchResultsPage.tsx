import { useSelector } from "react-redux";
import {
  Box,
  Card,
  CardContent,
  CardActions,
  Typography,
  Button,
  Chip,
  Paper,
} from "@mui/material";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import type { Hotel, SearchState } from "./types";
import { mockHotels } from "./data/hoteldata";
import type { AccessibilityFeatures } from "./types/accessibilityFeatures";
import Grid from "@mui/material/Grid";
import Search from "./components/Search";
import { useNavigate } from "react-router";

const customMarker = new L.Icon({
  iconUrl: "/map_marker.svg",
  iconSize: [32, 32],
  iconAnchor: [16, 32],
  popupAnchor: [0, -32],
});

const SearchResultsPage = () => {
  type RootState = {
    search: SearchState;
  };

  const navigate = useNavigate();
  const { filters } = useSelector((state: RootState) => state.search);
  const selectedFeatures = filters.accessibilityFeatures;

  const matchesAllSelected = (hotel: Hotel) => {
    const hotelFeatureKeys = new Set(
      hotel.accessibilityFeatures.map(([key]) => key),
    );

    return selectedFeatures.every((featureObj: AccessibilityFeatures) => {
      if (featureObj.bathroom) {
        for (const [key, val] of Object.entries(featureObj.bathroom) as [
          string,
          boolean,
        ][]) {
          if (val && !hotelFeatureKeys.has(`bathroom.${key}`)) return false;
        }
      }

      if (featureObj.room) {
        for (const [key, val] of Object.entries(featureObj.room) as [
          string,
          boolean,
        ][]) {
          if (val && !hotelFeatureKeys.has(`room.${key}`)) return false;
        }
      }

      if (featureObj.hotel) {
        for (const [key, val] of Object.entries(featureObj.hotel) as [
          string,
          boolean,
        ][]) {
          if (val && !hotelFeatureKeys.has(`hotel.${key}`)) return false;
        }
      }

      return true;
    });
  };

  const filteredHotels = mockHotels.filter(matchesAllSelected);
  const mapCenter: [number, number] = [49.28, -123.12];
  const zoomLevel = 12;

  const handleClick = (hotelId: string) => {
    navigate(`/hotels/${hotelId}`);
  };

  return (
    <>
      <Box
        sx={{
          maxHeight: 300,
          overflow: "auto",
          mx: "auto",
          mt: 2,
          mb: 0,
          px: 2,
          "& *": {
            fontSize: "0.875rem",
          },
        }}
      >
        <Paper elevation={1} sx={{ p: 2 }}>
          <Search />
        </Paper>
      </Box>

      <Grid
        container
        columns={{ xs: 12, md: 12 }}
        spacing={3}
        sx={{ maxWidth: "1280px", mx: "auto", mt: 4, overflow: "visible" }}
      >
        <Grid size={{ xs: 12, md: 4.5 }}>
          {filteredHotels.length === 0 ? (
            <Typography color="text.secondary" align="center" mt={4}>
              No hotels match your filters☹️
            </Typography>
          ) : (
            filteredHotels.map((hotel) => (
              <Card key={hotel.id} sx={{ mb: 2 }}>
                <CardContent>
                  <img
                    src={hotel.image}
                    alt={hotel.name}
                    style={{ width: "100%", borderRadius: 4, marginBottom: 8 }}
                  />
                  <Typography variant="h6">{hotel.name}</Typography>
                  <Typography fontWeight="bold">
                    Starting at: {hotel.startingPrice}
                  </Typography>
                  <Box mt={1} display="flex" flexWrap="wrap" gap={1}>
                    {hotel.accessibilityFeatures.map(([key, label]) =>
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
                <CardActions>
                  <Button
                    variant="contained"
                    size="small"
                    onClick={() => handleClick(hotel.id)}
                  >
                    View Details
                  </Button>
                </CardActions>
              </Card>
            ))
          )}
        </Grid>
        <Grid size={{ xs: 12, md: 7 }}>
          <Box
            sx={{
              height: "600px",
              position: "sticky",
              top: 0,
              zIndex: 1,
            }}
          >
            <MapContainer
              center={mapCenter}
              zoom={zoomLevel}
              style={{ height: "100%", width: "100%", minHeight: "600px" }}
              scrollWheelZoom={true}
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              {filteredHotels.map((hotel) => (
                <Marker
                  key={hotel.id}
                  position={[hotel.latitude, hotel.longitude]}
                  icon={customMarker}
                >
                  <Popup>
                    <strong>{hotel.name}</strong>
                    <br />
                    <Button
                      variant="contained"
                      size="small"
                      onClick={() => handleClick(hotel.id)}
                    >
                      View Details
                    </Button>
                  </Popup>
                </Marker>
              ))}
            </MapContainer>
          </Box>
        </Grid>
      </Grid>
    </>
  );
};

export default SearchResultsPage;
