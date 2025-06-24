import { mockHotels } from "./data/hoteldata.ts";
import { Button, Chip, Stack } from "@mui/material";
import ReviewModal from "./ReviewModal.tsx";
import React from "react";
import RoomCard from "./RoomCard.tsx";
import type { Hotel, Room, Review } from "./types";
import { Box, Typography } from "@mui/material";
import Rating from "@mui/material/Rating";
import Grid from "@mui/material/Grid";
import { DatePicker, LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs from "dayjs";
import { useParams } from "react-router";
import { useAppDispatch, useAppSelector } from "./ReduxHooks.ts";
import { updateFilters } from "./slices/searchAccommodationSlice.ts";

function HotelImage({ image }: { image: string }) {
  return (
    <Box sx={{ width: "100%", height: "100%" }}>
      <img
        src={image}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "contain",
        }}
        alt={"User generated image."}
      />
    </Box>
  );
}

export default function HotelDetailsPage() {
  const dispatch = useAppDispatch();
  const [isOpen, setIsOpen] = React.useState(false);
  const reduxReviews = useAppSelector((state) => state.reviews.reviews);
  const { filters } = useAppSelector((state) => state.search);

  const { id } = useParams();
  if (!id) {
    return <Box>Invalid ID</Box>;
  }
  let hotel = mockHotels.find((x) => x.id === id);
  if (!hotel) {
    return <Box>No Item</Box>;
  }
  hotel = hotel as Hotel;
  const rooms = hotel.rooms;
  let ratingSum = 0;
  hotel.reviews.map((review) => {
    ratingSum += review.rating;
  });
  const averageRating = ratingSum / hotel.reviews.length;

  const staticReviews = hotel.reviews || [];

  const dynamicReviews = reduxReviews.filter(
    (r: Review) => r.hotelId === hotel.id,
  );

  const hotelReviews = [...staticReviews, ...dynamicReviews];

  const handleInputChange = (field: string, value: string) => {
    dispatch(updateFilters({ [field]: value }));
  };

  return (
    <Box>
      <ReviewModal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        reviews={hotelReviews}
      ></ReviewModal>
      <Grid container spacing={2} sx={{ marginBottom: "10px" }}>
        <Grid size={12} sx={{ textAlign: "center" }}>
          <Typography variant="h4" gutterBottom>
            Accommodations Details
          </Typography>
        </Grid>
      </Grid>
      <Grid container spacing={2} sx={{ marginBottom: "10px" }}>
        <Grid size={{ xs: 12, md: 4 }}>
          <Box
            sx={{
              minHeight: "350px",
              overflow: "hidden",
              marginBottom: "scale400",
            }}
          >
            <Typography variant="h3" gutterBottom>
              {hotel.name}
            </Typography>
            <Typography variant="h4" sx={{ fontWeight: "600" }} gutterBottom>
              Reviews
            </Typography>
            <Rating
              size="large"
              defaultValue={averageRating}
              precision={0.5}
              readOnly
            />
            <Box
              sx={{ marginTop: "4px", marginLeft: "0", marginBottom: "15px" }}
            >
              <Button
                variant="contained"
                size="large"
                onClick={() => setIsOpen(true)}
              >
                View Reviews
              </Button>
            </Box>
            <Typography variant="h4" sx={{ fontWeight: "600" }} gutterBottom>
              Description
            </Typography>
            <Box sx={{ marginTop: "scale400" }}>
              <Typography variant="body1">
                {hotel.desc.length > 0 ? hotel.desc : "No description."}
              </Typography>
            </Box>
          </Box>
        </Grid>
        <Grid size={{ xs: 12, md: 8 }}>
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, md: 6 }}>
              <Box
                sx={{
                  height: "350px",
                  alignItems: "center",
                  justifyContent: "center",
                  display: "flex",
                }}
              >
                <HotelImage image={hotel.image} />
              </Box>
            </Grid>
            <Grid size={{ xs: 6, md: 3 }}>
              <Box
                sx={{
                  height: "calc(175px - 5px * 2)",
                  paddingTop: "5px",
                  paddingBottom: "5px",
                  alignItems: "center",
                  display: "flex",
                }}
              >
                <HotelImage image={hotel.image} />
              </Box>
              <Box
                sx={{
                  height: "calc(175px - 5px * 2)",
                  paddingTop: "5px",
                  paddingBottom: "5px",
                  alignItems: "center",
                  display: "flex",
                }}
              >
                <HotelImage image={hotel.image} />
              </Box>
            </Grid>
            <Grid size={{ xs: 6, md: 3 }}>
              <Box
                sx={{
                  height: "calc(175px - 5px * 2)",
                  paddingTop: "5px",
                  paddingBottom: "5px",
                  alignItems: "center",
                  display: "flex",
                }}
              >
                <HotelImage image={hotel.image} />
              </Box>
              <Box
                sx={{
                  height: "calc(175px - 5px * 2)",
                  paddingTop: "5px",
                  paddingBottom: "5px",
                  alignItems: "center",
                  display: "flex",
                }}
              >
                <HotelImage image={hotel.image} />
              </Box>
            </Grid>
          </Grid>
        </Grid>
      </Grid>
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
                  key={feature[0]}
                  label={feature[1]}
                  variant="outlined"
                  sx={{ margin: "2px" }}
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
                  onChange={(date) =>
                    handleInputChange("checkIn", date ? date.toISOString() : "")
                  }
                  slotProps={{ textField: { fullWidth: true } }}
                />
                <DatePicker
                  label="Check-out Date"
                  value={filters.checkOut ? dayjs(filters.checkOut) : null}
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
        {rooms.map((room: Room) => {
          return (
            <Grid
              key={room.id}
              size={{ xs: 12, md: 4 }}
              sx={{ minHeight: "230px" }}
            >
              <RoomCard room={room} hotel={hotel} />
            </Grid>
          );
        })}
      </Grid>
    </Box>
  );
}
