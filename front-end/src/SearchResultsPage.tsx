import { useAppDispatch, useAppSelector } from "./ReduxHooks.ts";
import { useEffect } from "react";
import {
  Box,
  Card,
  CardContent,
  CardActions,
  Typography,
  Button,
  Chip,
} from "@mui/material";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import type { SearchState } from "./types";
import type { AccessibilityFeatures } from "./types/accessibilityFeatures";
import Grid from "@mui/material/Grid";
import Search from "./components/Search";
import { useNavigate } from "react-router";
import { fetchHotels } from "./slices/searchAccommodationSlice";

const customMarker = new L.Icon({
  iconUrl: "/map_marker.svg",
  iconSize: [32, 32],
  iconAnchor: [16, 32],
  popupAnchor: [0, -32],
});

const SearchResultsPage = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { filters, hotels, isLoading } = useAppSelector(
    (state: { search: SearchState }) => state.search,
  );

  const selectedFeatures = filters.accessibilityFeatures;

  useEffect(() => {
    dispatch(fetchHotels(filters));
  }, [dispatch, filters]);

  const filteredHotels = hotels;
  const cityCenters: Record<string, [number, number]> = {
    Vancouver: [49.28, -123.12],
    Edmonton: [53.5461, -113.4938],
    Montreal: [45.5017, -73.5673],
    Toronto: [43.65, -79.38],
    Victoria: [48.4284, -123.3656],
    Ottawa: [45.4215, -75.6997],
  };

  const mapCenter: [number, number] = cityCenters[
    filters.location?.split(",")[0] || "Vancouver"
  ] || [49.28, -123.12];
  const ChangeMapCenter = ({ center }: { center: [number, number] }) => {
    const map = useMap();
    useEffect(() => {
      map.setView(center);
    }, [center, map]);
    return null;
  };

  const zoomLevel = 12;

  const handleClick = (hotelId: string) => {
    navigate(`/hotels/${hotelId}`);
  };

  return (
    <>
      <Grid
        container
        columns={{ xs: 12, md: 12 }}
        spacing={3}
        sx={{ maxWidth: "1280px", mx: "auto", mt: 2, overflow: "visible" }}
      >
        <Search />
        <Grid size={{ xs: 12, md: 4.5 }}>
          {isLoading ? (
            <Typography color="text.secondary" align="center" mt={4}>
              Loading hotels...
            </Typography>
          ) : filteredHotels.length === 0 ? (
            <Typography color="text.secondary" align="center" mt={4}>
              No hotels match your filters☹️
            </Typography>
          ) : (
            filteredHotels.map((hotel) => (
              <Card
                key={hotel._id}
                sx={{
                  mb: 2,
                  display: "flex",
                  flexDirection: "column",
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
                <CardActions>
                  <Button
                    variant="contained"
                    size="small"
                    onClick={() => handleClick(hotel._id)}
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
            >
              <ChangeMapCenter center={mapCenter} />
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              {filteredHotels.map((hotel) => (
                <Marker
                  key={hotel._id}
                  position={[hotel.latitude, hotel.longitude]}
                  icon={customMarker}
                >
                  <Popup>
                    <strong>{hotel.name}</strong>
                    <br />
                    <Button
                      variant="contained"
                      size="small"
                      onClick={() => handleClick(hotel._id)}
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
