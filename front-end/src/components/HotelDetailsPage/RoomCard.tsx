import Card from "@mui/material/Card";
import { Button, Typography } from "@mui/material";
import type { Hotel, Room } from "../../types";
import { Box } from "@mui/material";
import CardContent from "@mui/material/CardContent";
import dayjs from "dayjs";
import { useNavigate } from "react-router";
import { useAppDispatch, useAppSelector } from "../../ReduxHooks.ts";
import { setCheckoutData } from "../../slices/checkoutSlice.ts";
import {
  transformAccessibilityFeatures,
  accessibilityKeyToLabel,
} from "../../utilities.ts";
import { useState } from "react";
import { showNotification } from "../../slices/notificationSlice.ts";
import ImageGalleryModal from "./ImageGalleryModal.tsx";
import { openLoginModal } from "../../slices/uiSlice.ts";

type RoomCardProps = {
  room: Room;
  hotel: Hotel;
  availability: { isAvailable: boolean; availableCount: number };
  isLoadingAvailability: boolean;
};

type BookButtonProps = {
  roomsRequested: number;
  roomsAvailable: number;
  isAvailable: boolean;
  handleBookClick: () => void;
};

const BookButton = ({
  roomsRequested,
  roomsAvailable,
  handleBookClick,
  isAvailable,
}: BookButtonProps) => {
  const notEnoughRooms = isAvailable && roomsAvailable < roomsRequested;
  const placeholderHeight = "22px";

  return (
    <Box
      sx={{
        width: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
      }}
    >
      <Box
        sx={{
          height: placeholderHeight,
          display: "flex",
          alignItems: "center",
        }}
      >
        {notEnoughRooms && (
          <Typography
            variant="caption"
            color="error"
            sx={{ display: "block", textAlign: "center" }}
          >
            Only {roomsAvailable} room(s) available.
          </Typography>
        )}
      </Box>

      <Button
        variant="contained"
        fullWidth
        size="large"
        onClick={handleBookClick}
        disabled={!isAvailable || notEnoughRooms}
        aria-disabled={!isAvailable || notEnoughRooms}
        aria-label={notEnoughRooms ? "Not enough rooms available" : "Book Now"}
        sx={{
          textTransform: "none",
          fontWeight: "bold",
          "&:focus-visible": {
            outline: "2px solid",
            outlineColor: "primary.dark",
            outlineOffset: "2px",
          },
        }}
      >
        Book Now
      </Button>
    </Box>
  );
};

/**
 * RoomCard component displays information about a single hotel room
 * @param {RoomCardProps} room, hotel - The room card object containing the room and hotel
 */

const RoomCard = ({ room, hotel, availability }: RoomCardProps) => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { filters } = useAppSelector((state) => state.search);
  const { loggedIn } = useAppSelector((state) => state.user);
  const { profile, enabled } = useAppSelector(
    (state) => state.accessibilityProfile,
  );
  const [imageModalOpen, setImageModalOpen] = useState(false);

  // Calculate merged features (manual + profile) when profile is enabled
  const manualFeatures = filters.accessibilityFeatures || [];
  const mergedFeatures = enabled
    ? Array.from(new Set([...manualFeatures, ...profile]))
    : manualFeatures;

  const checkInDate = dayjs(filters.checkIn).startOf("day");
  const checkOutDate = dayjs(filters.checkOut).startOf("day");
  const numberOfDays = checkOutDate.diff(checkInDate, "day");
  const totalPrice = room.pricePerNight * filters.rooms * numberOfDays;

  const accessiblityNeeds = transformAccessibilityFeatures(mergedFeatures);

  const handleImageClick = () => {
    setImageModalOpen(true);
  };

  const handleCloseImageModal = () => {
    setImageModalOpen(false);
  };

  const handleBookClick = () => {
    if (!loggedIn) {
      dispatch(
        showNotification({
          message: "Please log in to book a room.",
          severity: "warning",
        }),
      );
      dispatch(openLoginModal());
      return;
    }

    if (!room || !hotel) {
      dispatch(
        showNotification({
          message: "Please select a valid room and hotel to book.",
          severity: "warning",
        }),
      );
      return;
    }

    if (
      !checkInDate ||
      !checkOutDate ||
      !checkInDate.isValid() ||
      !checkOutDate.isValid()
    ) {
      dispatch(
        showNotification({
          message: "Please select valid check-in and check-out dates",
          severity: "warning",
        }),
      );
      return;
    }

    dispatch(
      setCheckoutData({
        roomId: room._id,
        roomName: room.roomName,
        hotelId: hotel._id,
        hotelName: hotel.name,
        checkInDate: dayjs(filters.checkIn).format("YYYY-MM-DD"),
        checkOutDate: dayjs(filters.checkOut).format("YYYY-MM-DD"),
        totalPrice: totalPrice,
        guests: filters.guests,
        rooms: filters.rooms,
        accessibilityNeeds: accessiblityNeeds,
      }),
    );
    navigate("/checkout");
  };

  const selectedFeatures = room.accessibilityFeatures.filter((feature) =>
    mergedFeatures.includes(feature.key),
  );
  const unselectedFeatures = room.accessibilityFeatures.filter(
    (feature) => !mergedFeatures.includes(feature.key),
  );

  return (
    <Box sx={{ width: "100%", height: "100%" }}>
      <ImageGalleryModal
        open={imageModalOpen}
        onClose={handleCloseImageModal}
        title={`${room.roomName} - Photo Gallery`}
        images={room.images}
      />
      <Card
        elevation={3}
        tabIndex={0}
        role="article"
        aria-label={`${room.roomName} - ${availability.isAvailable ? "Available" : "Sold Out"}`}
        onKeyDown={(e) => {
          if (e.key === "Enter" && availability.isAvailable) {
            e.preventDefault();
            handleBookClick();
          }
        }}
        sx={{
          height: "100%",
          transition: "0.3s",
          display: "flex",
          flexDirection: "column",
          "&:hover": {
            transform: "translateY(-4px)",
            boxShadow: 6,
          },
          "&:focus-visible": {
            outline: "2px solid",
            outlineColor: "primary.main",
            outlineOffset: "2px",
            transform: "translateY(-4px)",
            boxShadow: 6,
          },
        }}
      >
        <CardContent
          sx={{ p: 0, display: "flex", flexDirection: "column", flexGrow: 1 }}
        >
          <Box
            component="button"
            sx={{
              position: "relative",
              height: "180px",
              cursor: "pointer",
              overflow: "hidden",
              width: "100%",
              padding: 0,
              border: "none",
              background: "none",
              "&:focus-visible": {
                outline: "2px solid",
                outlineColor: "primary.main",
                outlineOffset: "2px",
              },
            }}
            onClick={handleImageClick}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                handleImageClick();
              }
            }}
            aria-label={`View photos of ${room.roomName}`}
            role="button"
          >
            <img
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                width: "100%",
                height: "100%",
                objectFit: "cover",
              }}
              src={room.images[0].url}
              alt={
                room.images[0].imageDescription || `${room.roomName} room image`
              }
            />
          </Box>

          <Box
            sx={{
              p: { xs: 2, md: 3 },
              flexGrow: 1,
              display: "flex",
              flexDirection: "column",
            }}
          >
            <Box>
              <Typography
                variant="h5"
                component="h2"
                sx={{
                  lineHeight: "1.2",
                  wordWrap: "break-word",
                  hyphens: "auto",
                  mb: 1,
                }}
              >
                {room.roomName}
              </Typography>

              {!availability.isAvailable ? (
                <Typography variant="body1" color="error" gutterBottom>
                  Sold Out for Selected Dates
                </Typography>
              ) : (
                <Typography variant="h6" color="primary" component={"p"}>
                  ${room.pricePerNight}{" "}
                  <span style={{ fontSize: "0.8rem" }}>per night</span>
                </Typography>
              )}
            </Box>

            {hotel.accessibilityFeatures &&
              hotel.accessibilityFeatures.length > 0 && (
                <Box
                  component="section"
                  aria-labelledby="accessibility-features-heading"
                  sx={{
                    mt: 1,
                    mb: 1,
                    display: "flex",
                    flexDirection: "column",
                  }}
                >
                  <Typography
                    id="accessibility-features-heading"
                    variant="h6"
                    component="h3"
                    sx={{ mb: 1 }}
                  >
                    Accessibility Features
                  </Typography>
                  <Box
                    component="ul"
                    role="list"
                    aria-label="Available accessibility features"
                    sx={{
                      display: "flex",
                      flexWrap: "wrap",
                      gap: 1,
                      padding: 0,
                      margin: 0,
                      listStyle: "none",
                    }}
                  >
                    {selectedFeatures.map((feature) => (
                      <Box component="li" key={feature.key}>
                        <Typography
                          component="span"
                          sx={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 0.5,
                            px: 1.5,
                            py: 0.5,
                            borderRadius: "16px",
                            transition: "all 0.2s ease-in-out",
                            backgroundColor: "primary.light",
                            color: "primary.contrastText",
                            boxShadow: "0 4px 8px rgba(0,0,0,0.2)",
                          }}
                          aria-label={`Selected feature: ${
                            feature.label ||
                            accessibilityKeyToLabel(feature.key)
                          }`}
                        >
                          {feature.label ||
                            accessibilityKeyToLabel(feature.key)}
                        </Typography>
                      </Box>
                    ))}

                    {selectedFeatures.length > 0 &&
                      unselectedFeatures.length > 0 && (
                        <Box component="li" sx={{ width: "100%", my: 0.5 }} />
                      )}

                    {unselectedFeatures.map((feature) => (
                      <Box component="li" key={feature.key}>
                        <Typography
                          component="span"
                          sx={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 0.5,
                            px: 1.5,
                            py: 0.5,
                            borderRadius: "16px",
                            transition: "all 0.2s ease-in-out",
                            backgroundColor: "grey.100",
                            color: "text.main",
                            border: "1px solid",
                            borderColor: "grey.300",
                          }}
                          aria-label={`Available feature: ${
                            feature.label ||
                            accessibilityKeyToLabel(feature.key)
                          }`}
                        >
                          {feature.label ||
                            accessibilityKeyToLabel(feature.key)}
                        </Typography>
                      </Box>
                    ))}
                  </Box>
                </Box>
              )}
          </Box>
        </CardContent>
        <Box
          sx={{
            p: 3,
            height: "70px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            mt: "auto",
          }}
        >
          <BookButton
            roomsRequested={filters.rooms}
            roomsAvailable={availability.availableCount}
            isAvailable={availability.isAvailable}
            handleBookClick={() => handleBookClick()}
          />
        </Box>
      </Card>
    </Box>
  );
};

export default RoomCard;
