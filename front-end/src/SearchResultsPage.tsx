import { useAppDispatch, useAppSelector } from "./ReduxHooks.ts";
import { useEffect, useState, useMemo, useRef } from "react";
import { Box, Typography, Grid, Pagination } from "@mui/material";
import Search from "./components/Search";
import HotelCard from "./components/HotelCard";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L, { type LatLngTuple } from "leaflet";
import "leaflet/dist/leaflet.css";
import { fetchHotels } from "./slices/searchAccommodationSlice";
import type { Hotel, SearchState } from "./types";
import { useNavigate } from "react-router";

const customMarker = new L.Icon({
  iconUrl: "/map_marker.svg",
  iconSize: [32, 32],
  iconAnchor: [16, 32],
  popupAnchor: [0, -32],
});

const SearchResultsPage = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { filters, hotels, isFetchingHotels, shouldFetchHotels } =
    useAppSelector((state: { search: SearchState }) => state.search);
  const { profile, enabled } = useAppSelector(
    (state) => state.accessibilityProfile,
  );
  const mergedFeatures = useMemo(
    () =>
      enabled
        ? Array.from(
            new Set([...(filters.accessibilityFeatures || []), ...profile]),
          )
        : filters.accessibilityFeatures || [],
    [enabled, filters.accessibilityFeatures, profile],
  );

  const [page, setPage] = useState(1);
  const resultsPerPage = 5;
  const resultsTopRef = useRef<HTMLDivElement>(null);
  const [selectedHotelId, setSelectedHotelId] = useState<string | null>(null);

  useEffect(() => {
    document.title = "Search Results | AccessTravel";
  }, []);

  useEffect(() => {
    if (shouldFetchHotels) {
      const filtersToSend = {
        ...filters,
        accessibilityFeatures: mergedFeatures,
      };
      dispatch(fetchHotels(filtersToSend));
      setPage(1); // reset page on new search
      setSelectedHotelId(null);
    }
  }, [dispatch, filters, mergedFeatures, shouldFetchHotels]);

  // since our current search results are at maximum 25 per query, it makes sense to do the calculations for pagination
  // and map centering here however, if the database grows, we might need to implement it in the backend for performance

  // Sort hotels by availability
  const sortedHotels = useMemo(() => {
    return [...hotels].sort(
      (a, b) =>
        Number(a.isAvailable === false) - Number(b.isAvailable === false),
    );
  }, [hotels]);

  // pagination
  const paginatedHotels = sortedHotels.slice(
    (page - 1) * resultsPerPage,
    page * resultsPerPage,
  );

  // if a hotel is selected on the map, move it to the top for this page
  const displayHotels = useMemo(() => {
    if (!selectedHotelId) return paginatedHotels;
    const selectedIdx = paginatedHotels.findIndex(
      (h) => h._id === selectedHotelId,
    );
    if (selectedIdx === -1) return paginatedHotels;
    const selected = paginatedHotels[selectedIdx];
    return [
      selected,
      ...paginatedHotels.slice(0, selectedIdx),
      ...paginatedHotels.slice(selectedIdx + 1),
    ];
  }, [paginatedHotels, selectedHotelId]);

  // shows a label like "Showing 1 - 5 of 25"
  const startIdx = (page - 1) * resultsPerPage + 1;
  const endIdx = Math.min(page * resultsPerPage, hotels.length);

  // map centering
  const FitBoundsToHotels = ({ hotels }: { hotels: Hotel[] }) => {
    const map = useMap();

    useEffect(() => {
      if (!hotels.length) return;

      const bounds = L.latLngBounds(
        hotels.map((hotel) => [hotel.latitude, hotel.longitude] as LatLngTuple),
      );

      map.fitBounds(bounds, {
        padding: [50, 50], // add some padding so markers aren't right on the edges
        maxZoom: 13,
      });
    }, [hotels, map]);

    return null;
  };

  const handleViewDetails = (hotelId: string) => {
    navigate(`/hotels/${hotelId}`);
  };

  const zoomLevel = 12;

  return (
    <>
      <a
        href="#results-start"
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          backgroundColor: "#ffffff",
          color: "#000",
          padding: "8px 16px",
          zIndex: 1000,
          transform: "translateY(-100%)",
          transition: "transform 0.3s",
        }}
        onFocus={(e) => (e.currentTarget.style.transform = "translateY(0%)")}
        onBlur={(e) => (e.currentTarget.style.transform = "translateY(-100%)")}
      >
        Skip to Search Results
      </a>
      <Grid
        container
        columns={{ xs: 12, md: 12 }}
        spacing={3}
        sx={{ maxWidth: "1280px", mx: "auto", mt: 2, overflow: "visible" }}
      >
        <div role="search">
          <Search />
        </div>
        <Grid size={{ xs: 12, md: 4.5 }} role="main">
          <Typography variant="h4" component="h1" gutterBottom>
            Search Results
          </Typography>
          <div id="results-start" ref={resultsTopRef}></div>
          {hotels.length > 0 && (
            <Typography
              variant="body2"
              sx={{ mb: 1, fontWeight: 500 }}
              data-testid="search-results-count"
            >
              Showing {startIdx} - {endIdx} of {hotels.length}
            </Typography>
          )}
          {isFetchingHotels ? (
            <Typography color="text.secondary" align="center" mt={4}>
              Loading hotels...
            </Typography>
          ) : displayHotels.length === 0 ? (
            <Typography color="text.secondary" align="center" mt={4}>
              No hotels match your filters☹️
            </Typography>
          ) : (
            displayHotels.map((hotel) => (
              <HotelCard
                key={hotel._id}
                hotel={hotel}
                selectedFeatures={mergedFeatures}
                highlight={selectedHotelId === hotel._id}
              />
            ))
          )}
          {hotels.length > resultsPerPage && (
            <Box display="flex" justifyContent="center" mt={2}>
              <Pagination
                count={Math.ceil(hotels.length / resultsPerPage)}
                page={page}
                onChange={(_, value) => {
                  setPage(value);
                  setSelectedHotelId(null); // clears highlight on page change
                  resultsTopRef.current?.scrollIntoView({
                    behavior: "smooth",
                  });
                }}
                color="primary"
                siblingCount={0}
              />
            </Box>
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
            component="section"
            role="region"
            aria-label="Map showing hotel locations"
          >
            <MapContainer
              style={{ height: "100%", width: "100%", minHeight: "600px" }}
              center={[49.28, -123.12]} // fallback initial center (won’t matter)
              zoom={zoomLevel} // fallback zoom (won’t matter)
            >
              <FitBoundsToHotels hotels={paginatedHotels} />
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              {paginatedHotels.map((hotel) => (
                <Marker
                  key={hotel._id}
                  position={[hotel.latitude, hotel.longitude]}
                  icon={customMarker}
                  eventHandlers={{
                    click: () => setSelectedHotelId(hotel._id),
                  }}
                >
                  <Popup maxWidth={150} minWidth={100}>
                    <div
                      onClick={() => handleViewDetails(hotel._id)}
                      style={{ cursor: "pointer" }}
                    >
                      <Typography variant="body2">{hotel.name}</Typography>
                      {hotel.isAvailable === false ? (
                        <Typography
                          variant="caption"
                          gutterBottom
                          color="error.main"
                          sx={{ display: "block" }}
                        >
                          Unavailable
                        </Typography>
                      ) : (
                        <Typography
                          variant="caption"
                          gutterBottom
                          sx={{ display: "block" }}
                        >
                          Starting at:{" "}
                          {Array.isArray(hotel.rooms) && hotel.rooms.length > 0
                            ? `$${Math.min(...hotel.rooms.map((r) => r.pricePerNight))}`
                            : "N/A"}
                        </Typography>
                      )}
                    </div>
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
