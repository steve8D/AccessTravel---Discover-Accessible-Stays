import {
  Button,
  Chip,
  IconButton,
  InputAdornment,
  InputLabel,
  OutlinedInput,
  Stack,
  FormControl,
} from "@mui/material";
import { Add as AddIcon, Remove as RemoveIcon } from "@mui/icons-material";
import ReviewModal from "../../ReviewModal.tsx";
import RoomCard from "./RoomCard.tsx";
import type { Room, SearchFilters } from "../../types";
import { Box, Typography } from "@mui/material";
import Rating from "@mui/material/Rating";
import Grid from "@mui/material/Grid";
import ImageGalleryModal from "./ImageGalleryModal.tsx";
import { DatePicker, LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs from "dayjs";
import { useParams } from "react-router";
import { useAppDispatch, useAppSelector } from "../../ReduxHooks.ts";
import { updateFilters } from "../../slices/searchAccommodationSlice.ts";
import { useEffect, useState } from "react";
import {
  fetchHotelById,
  fetchRoomAvailabilities,
} from "../../slices/hotelDetailsSlice";
import { fetchReviewsByHotelId } from "../../slices/reviewSlice";
import { sortByAccessibilityMatches } from "../../utilities.ts";

function decodeHtml(html: string): string {
  const txt = document.createElement("textarea");
  txt.innerHTML = html;
  return txt.value;
}

function HotelImage({
  image,
  onClick,
}: {
  image: string;
  onClick: () => void;
}) {
  return (
    <Box
      sx={{
        width: "100%",
        height: "100%",
        cursor: "pointer",
        overflow: "hidden",
        borderRadius: "8px",
        transition: "transform 0.3s ease",
        "&:hover": {
          transform: "scale(1.02)",
        },
      }}
      onClick={onClick}
    >
      <img
        src={image}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
        }}
        alt={"Hotel image"}
      />
    </Box>
  );
}

export default function HotelDetailsPage() {
  const dispatch = useAppDispatch();
  const [isOpen, setIsOpen] = useState(false);
  const [imageModalOpen, setImageModalOpen] = useState(false);
  const reviews = useAppSelector((state) => state.reviews.reviews);
  const { filters } = useAppSelector((state) => state.search);
  const { profile, enabled } = useAppSelector(
    (state) => state.accessibilityProfile,
  );
  const { id } = useParams();
  const today = dayjs();

  // Calculate merged features (manual + profile) when profile is enabled
  const manualFeatures = filters.accessibilityFeatures || [];
  const mergedFeatures = enabled
    ? Array.from(new Set([...manualFeatures, ...profile]))
    : manualFeatures;

  const {
    hotel,
    isLoadingHotel,
    error,
    roomAvailabilities,
    isLoadingAvailabilities,
  } = useAppSelector((state) => state.hotelDetails);

  const handleImageClick = () => {
    setImageModalOpen(true);
  };

  const handleCloseImageModal = () => {
    setImageModalOpen(false);
  };

  useEffect(() => {
    if (hotel?.name) {
      document.title = `${hotel.name} | AccessTravel`;
    }
  }, [hotel?.name]);

  useEffect(() => {
    if (id) {
      dispatch(fetchHotelById(id));
      dispatch(fetchReviewsByHotelId(id));
    }
  }, [id, dispatch]);

  useEffect(() => {
    if (id && filters.checkIn && filters.checkOut) {
      const payload = {
        id,
        checkInDate: filters.checkIn.slice(0, 10),
        checkOutDate: filters.checkOut.slice(0, 10),
        rooms: filters.rooms,
      };
      dispatch(fetchRoomAvailabilities(payload));
    }
  }, [id, dispatch, filters]);

  if (isLoadingHotel)
    return (
      <Box role="status">
        <Typography>Loading...</Typography>
      </Box>
    );
  if (error || !hotel)
    return (
      <Box role="alert">
        {<Typography color="error">error || "Hotel not found"</Typography>}
      </Box>
    );

  const rooms = hotel.rooms || [];
  let ratingSum = 0;
  reviews?.forEach((review) => {
    ratingSum += review.rating;
  });

  const averageRating = reviews?.length ? ratingSum / reviews.length : 0;

  const imageLinks = [
    hotel.image,
    ...hotel.rooms.flatMap((room) => room.images.map((img) => img.url)),
  ].filter((value, index, self) => self.indexOf(value) === index);

  const handleInputChange = (field: string, value: string | number) => {
    dispatch(updateFilters({ [field]: value }));
  };

  const handleDateChange = (
    field: string,
    newValue: dayjs.Dayjs | null,
    currentFilters: SearchFilters,
    handleInputChange: (field: string, value: string) => void,
  ) => {
    const newDateString = newValue ? newValue.toISOString() : "";

    if (field === "checkIn") {
      handleInputChange("checkIn", newDateString);

      const currentCheckOut = currentFilters.checkOut
        ? dayjs(currentFilters.checkOut)
        : null;

      if (newValue && currentCheckOut && !currentCheckOut.isAfter(newValue)) {
        const newCheckOutDate = newValue.add(1, "day");
        handleInputChange("checkOut", newCheckOutDate.toISOString());
      }
    } else {
      handleInputChange("checkOut", newDateString);
    }
  };

  const handleGuestsChange = (increment: number) => {
    const newValue = Math.max(1, filters.guests + increment);
    handleInputChange("guests", newValue);
  };

  const handleRoomsChange = (increment: number) => {
    const newValue = Math.max(1, filters.rooms + increment);
    handleInputChange("rooms", newValue);
  };

  return (
    <Box sx={{ maxWidth: "1280px", mx: "auto" }} role="main">
      <ReviewModal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        reviews={reviews}
      ></ReviewModal>

      <ImageGalleryModal
        open={imageModalOpen}
        onClose={handleCloseImageModal}
        title={`${hotel.name} - Photo Gallery`}
        images={imageLinks}
      />

      <Grid container spacing={1} sx={{ marginBottom: "10px" }}>
        <Grid size={{ xs: 12, md: 6 }}>
          <Box
            sx={{
              height: "370px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "4px",
            }}
          >
            <HotelImage image={imageLinks[0]} onClick={handleImageClick} />
          </Box>
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <Grid container>
            {[...Array(4)].map((_, index) => (
              <Grid key={index} size={{ xs: 6, md: 6 }}>
                <Box
                  sx={{
                    height: "175px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    padding: "4px",
                    marginBottom: index < 2 ? "10px" : "0px",
                  }}
                >
                  <HotelImage
                    image={imageLinks[index + 1]}
                    onClick={handleImageClick}
                  />
                </Box>
              </Grid>
            ))}
          </Grid>
        </Grid>
      </Grid>

      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
        }}
      >
        <Typography variant="h4" component={"h1"} sx={{ fontWeight: "800" }}>
          {hotel.name}
        </Typography>
        <Rating
          value={averageRating}
          precision={0.5}
          readOnly
          size="medium"
          sx={{ marginBottom: 1 }}
        />
        <Button
          onClick={() => setIsOpen(true)}
          variant="contained"
          sx={{
            width: "fit-content",
          }}
        >
          View {reviews.length} Review
          {reviews.length <= 1 ? "" : "s"}
        </Button>
      </Box>

      <Box
        sx={{ marginTop: "4px", marginLeft: "0", marginBottom: "15px" }}
      ></Box>
      <Box
        sx={{
          backgroundColor: "#f5f5f5",
          padding: "20px",
          borderRadius: "8px",
          marginBottom: "20px",
        }}
      >
        <Typography
          variant="h6"
          component={"h2"}
          sx={{ fontWeight: "700" }}
          gutterBottom
        >
          About this property
        </Typography>
        <Box>
          {hotel.desc.length > 0 ? (
            <Typography
              variant="body1"
              dangerouslySetInnerHTML={{ __html: decodeHtml(hotel.desc) }}
            />
          ) : (
            <Typography variant="body1">No description.</Typography>
          )}
        </Box>
      </Box>

      <Grid container spacing={2}>
        <Grid size={{ xs: 12, md: 8 }}>
          <Box>
            <Typography
              variant="h4"
              component={"h2"}
              sx={{ fontWeight: "600" }}
              gutterBottom
            >
              Accessibility Features
            </Typography>
            <Box
              sx={{
                display: "flex",
                flexDirection: "row",
                gridColumnGap: "10px",
                flexWrap: "wrap",
              }}
            >
              {hotel.accessibilityFeatures.map((feature) => (
                <Chip
                  key={feature.key}
                  label={feature.label}
                  clickable={false}
                  variant={
                    mergedFeatures.includes(feature.key) ? "filled" : "outlined"
                  }
                  sx={{
                    margin: "2px",
                    pointerEvents: "none",
                    cursor: "default",
                    "&:focus": { outline: "none" },
                  }}
                  color={
                    mergedFeatures.includes(feature.key) ? "primary" : "default"
                  }
                />
              ))}
            </Box>
          </Box>
        </Grid>
      </Grid>

      <Grid size={{ xs: 12, md: 4 }} role="search">
        <Typography
          variant="h4"
          component={"h2"}
          sx={{ fontWeight: "600" }}
          gutterBottom
        >
          Select Dates and Rooms
        </Typography>
        <Typography
          variant="body1"
          sx={{
            marginBottom: 2,
          }}
        >
          Updating these filters will update the availability of rooms.
        </Typography>
        <LocalizationProvider dateAdapter={AdapterDayjs}>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
            <DatePicker
              label="Check-in Date"
              value={filters.checkIn ? dayjs(filters.checkIn) : null}
              minDate={today}
              onChange={(date) =>
                handleDateChange("checkIn", date, filters, handleInputChange)
              }
            />
            <DatePicker
              label="Check-out Date"
              value={filters.checkOut ? dayjs(filters.checkOut) : null}
              minDate={
                filters.checkIn
                  ? dayjs(filters.checkIn).add(1, "day")
                  : today.add(1, "day")
              }
              onChange={(date) =>
                handleDateChange("checkOut", date, filters, handleInputChange)
              }
            />
            <FormControl variant="outlined">
              <InputLabel htmlFor="guests-input">Guests</InputLabel>
              <OutlinedInput
                id="guests-input"
                data-testid="guests-input"
                value={filters.guests}
                label="Guests"
                readOnly
                endAdornment={
                  <InputAdornment position="end">
                    <IconButton
                      onClick={() => handleGuestsChange(-1)}
                      edge="end"
                      size="small"
                      aria-label="decrement guests"
                      data-testid="guests-decrement"
                    >
                      <RemoveIcon />
                    </IconButton>
                    <IconButton
                      onClick={() => handleGuestsChange(1)}
                      edge="end"
                      size="small"
                      aria-label="increment guests"
                      data-testid="guests-increment"
                    >
                      <AddIcon />
                    </IconButton>
                  </InputAdornment>
                }
              />
            </FormControl>
            <FormControl variant="outlined">
              <InputLabel htmlFor="rooms-input">Rooms</InputLabel>
              <OutlinedInput
                id="rooms-input"
                data-testid="rooms-input"
                value={filters.rooms}
                label="Rooms"
                readOnly
                endAdornment={
                  <InputAdornment position="end">
                    <IconButton
                      onClick={() => handleRoomsChange(-1)}
                      edge="end"
                      size="small"
                      aria-label="decrement"
                    >
                      <RemoveIcon />
                    </IconButton>
                    <IconButton
                      onClick={() => handleRoomsChange(1)}
                      edge="end"
                      size="small"
                      aria-label="increment"
                    >
                      <AddIcon />
                    </IconButton>
                  </InputAdornment>
                }
              />
            </FormControl>
          </Stack>
        </LocalizationProvider>
      </Grid>

      <Grid container spacing={2} sx={{ marginBottom: "10px" }}>
        <Grid size={12}>
          <Typography
            variant="h4"
            component={"h2"}
            sx={{ fontWeight: "600" }}
            gutterBottom
          >
            Rooms
          </Typography>
        </Grid>
      </Grid>
      <Grid
        container
        spacing={2}
        sx={{
          padding: "16px 16px",
        }}
      >
        {sortByAccessibilityMatches(rooms, mergedFeatures).map((room: Room) => {
          const availability = roomAvailabilities[room._id] || {
            isAvailable: true,
            availableCount: room.totalRooms,
          };
          return (
            <Grid key={room._id} size={{ xs: 12, md: 4 }}>
              <RoomCard
                room={room}
                hotel={hotel}
                availability={availability}
                isLoadingAvailability={isLoadingAvailabilities}
              />
            </Grid>
          );
        })}
      </Grid>
    </Box>
  );
}
