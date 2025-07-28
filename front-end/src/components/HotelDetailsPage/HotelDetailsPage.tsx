import { Button, Chip, Stack } from "@mui/material";
import ReviewModal from "../../ReviewModal.tsx";
import RoomCard from "./RoomCard.tsx";
import type { Room, Review } from "../../types";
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
import { fetchHotelById } from "../../slices/hotelDetailsSlice";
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
  const reduxReviews = useAppSelector((state) => state.reviews.reviews);
  const { filters } = useAppSelector((state) => state.search);
  const { id } = useParams();
  const today = dayjs();

  const {
    hotel,
    isLoading: loading,
    error,
  } = useAppSelector((state) => state.hotelDetails);

  const handleImageClick = () => {
    setImageModalOpen(true);
  };

  const handleCloseImageModal = () => {
    setImageModalOpen(false);
  };

  useEffect(() => {
    if (id) {
      dispatch(fetchHotelById(id));
      dispatch(fetchReviewsByHotelId(id));
    }
  }, [id, dispatch]);

  if (loading) return <Box role="status">Loading...</Box>;
  if (error || !hotel)
    return <Box role="alert">{error || "Hotel not found"}</Box>;

  const rooms = hotel.rooms || [];
  let ratingSum = 0;
  hotel.reviews?.forEach((review) => {
    ratingSum += review.rating;
  });
  const averageRating = hotel.reviews?.length
    ? ratingSum / hotel.reviews.length
    : 0;

  const staticReviews = hotel.reviews || [];
  const dynamicReviews = reduxReviews.filter(
    (r: Review) => r.hotelId === hotel._id,
  );
  const hotelReviews = [...staticReviews, ...dynamicReviews];
  const imageLinks = [
    hotel.image,
    ...hotel.rooms.flatMap((room) => room.images.map((img) => img.url)),
  ].filter((value, index, self) => self.indexOf(value) === index);

  const handleInputChange = (field: string, value: string) => {
    dispatch(updateFilters({ [field]: value }));
  };

  return (
    <Box sx={{ maxWidth: "1280px", mx: "auto" }}>
      <ReviewModal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        reviews={hotelReviews}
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
        <Typography variant="h4" sx={{ fontWeight: "800" }}>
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
          View {hotelReviews.length} Review
          {hotelReviews.length <= 1 ? "" : "s"}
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
        <Typography variant="h6" sx={{ fontWeight: "700" }} gutterBottom>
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
            <Typography variant="h4" sx={{ fontWeight: "600" }} gutterBottom>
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
                  variant={
                    filters.accessibilityFeatures.includes(feature.key)
                      ? "filled"
                      : "outlined"
                  }
                  sx={{ margin: "2px" }}
                  color={
                    filters.accessibilityFeatures.includes(feature.key)
                      ? "primary"
                      : "default"
                  }
                />
              ))}
            </Box>
          </Box>
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <Box>
            <Typography variant="h4" sx={{ fontWeight: "600" }} gutterBottom>
              Dates Selected
            </Typography>
            <Stack direction="row" spacing={2}>
              <LocalizationProvider dateAdapter={AdapterDayjs}>
                <DatePicker
                  label="Check-in Date"
                  value={filters.checkIn ? dayjs(filters.checkIn) : null}
                  minDate={today}
                  onChange={(date) =>
                    handleInputChange("checkIn", date ? date.toISOString() : "")
                  }
                  slotProps={{ textField: { fullWidth: true } }}
                />
                <DatePicker
                  label="Check-out Date"
                  value={filters.checkOut ? dayjs(filters.checkOut) : null}
                  minDate={
                    filters.checkIn
                      ? dayjs(filters.checkIn).add(1, "day")
                      : today
                  }
                  onChange={(date) =>
                    handleInputChange(
                      "checkOut",
                      date ? date.toISOString() : "",
                    )
                  }
                  slotProps={{ textField: { fullWidth: true } }}
                />
              </LocalizationProvider>
            </Stack>
          </Box>
        </Grid>
      </Grid>

      <Grid container spacing={2} sx={{ marginBottom: "10px" }}>
        <Grid size={12}>
          <Typography variant="h4" sx={{ fontWeight: "600" }} gutterBottom>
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
        {sortByAccessibilityMatches(rooms, filters.accessibilityFeatures).map(
          (room: Room) => {
            return (
              <Grid key={room._id} size={{ xs: 12, md: 4 }}>
                <RoomCard room={room} hotel={hotel} />
              </Grid>
            );
          },
        )}
      </Grid>
    </Box>
  );
}
