import Card from "@mui/material/Card";
import { Button, Typography } from "@mui/material";
import type { Hotel, Room } from "./types";
import { Box } from "@mui/material";
import Grid from "@mui/material/Grid";
import CardContent from "@mui/material/CardContent";
import dayjs from "dayjs";
import { useNavigate } from "react-router";
import { useAppDispatch, useAppSelector } from "./ReduxHooks";
import { setCheckoutData } from "./slices/checkoutSlice";
import { transformAccessibilityFeatures } from "./utilities.ts";

type RoomCardProps = {
  room: Room;
  hotel: Hotel;
};

/**
 * RoomCard component displays information about a single hotel room
 * @param {RoomCardProps} room, hotel - The room card object containing the room and hotel
 */

const RoomCard = ({ room, hotel }: RoomCardProps) => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { filters } = useAppSelector((state) => state.search);

  const checkInDate = dayjs(filters.checkIn).startOf("day");
  const checkOutDate = dayjs(filters.checkOut).startOf("day");
  const numberOfDays = checkOutDate.diff(checkInDate, "day");
  const totalPrice = room.pricePerNight * filters.rooms * numberOfDays;

  const accessiblityNeeds = transformAccessibilityFeatures(
    filters.accessibilityFeatures,
  );

  const handleClick = () => {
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

  return (
    <Box sx={{ width: "100%", height: "100%" }}>
      <Card sx={{ height: "100%" }}>
        <CardContent>
          <Grid container spacing={2} sx={{ padding: "16px", height: "100%" }}>
            <Grid size={{ xs: 12, md: 5 }}>
              <Box
                sx={{
                  display: "flex",
                  flexDirection: "column",
                  height: "100%",
                  alignItems: "center",
                  width: "100%",
                }}
              >
                <Typography
                  variant="h6"
                  sx={{ alignItems: "center" }}
                  gutterBottom
                >
                  {room.roomName}
                </Typography>
                <Box
                  sx={{
                    alignItems: "normal",
                    width: "100%",
                  }}
                >
                  {/* <Typography variant="body1" gutterBottom>
                    {room.description.length > 0
                      ? room.description
                      : "No description."}
                  </Typography> */}
                  {/* ^ too long for current component size */}
                  <Typography variant="body1" gutterBottom>
                    Price per Night: <br /> ${room.pricePerNight.toString()}
                  </Typography>
                  <Button variant="outlined" onClick={() => handleClick()}>
                    Book
                  </Button>
                </Box>
              </Box>
            </Grid>
            <Grid
              size={{ xs: 12, md: 7 }}
              sx={{
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              <Box
                sx={{
                  width: "100%",
                  height: "100%",
                  display: "flex",
                  alignItems: "center",
                }}
              >
                <img
                  style={{
                    objectFit: "contain",
                    width: "100%",
                    height: "100%",
                  }}
                  src={room.images[0].url}
                  alt={room.images[0].imageDescription || "Room Image"}
                />
              </Box>
            </Grid>
          </Grid>
        </CardContent>
      </Card>
    </Box>
  );
};

export default RoomCard;
