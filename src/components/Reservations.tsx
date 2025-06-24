import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  Typography,
  TableRow,
  Paper,
  Button,
} from "@mui/material";
import type { Reservation, Review } from "../types";
import { useAppDispatch, useAppSelector } from "../ReduxHooks.ts";
import { useEffect, useState } from "react";
import { fetchReservations } from "../slices/reservationSlice.ts";
import AddReviewModal from "../AddReviewModal.tsx";
import { useNavigate } from "react-router";

const Reservations = () => {
  const [isModalOpen, setModalOpen] = useState(false);
  const [selectedReservation, setSelectedReservation] =
    useState<Reservation | null>(null);

  const { reservations } = useAppSelector((state) => state.reservation);
  const reviews = useAppSelector((state) => state.reviews.reviews);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  useEffect(() => {
    dispatch(fetchReservations());
  }, [dispatch]);

  const currentReservations = reservations.filter(
    (reservation: Reservation) => reservation.status === "confirmed",
  );
  const pastReservations = reservations.filter(
    (reservations: Reservation) => reservations.status !== "confirmed",
  );
  return (
    <>
      <Typography variant="h6" component="h2" gutterBottom>
        Current Bookings
      </Typography>
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Check-in Date</TableCell>
              <TableCell>Check-out Date</TableCell>
              <TableCell>Hotel Name</TableCell>
              <TableCell>Room Name</TableCell>
              <TableCell>Total Cost</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {currentReservations.map((reservation: Reservation) => (
              <TableRow key={reservation.id}>
                <TableCell>{reservation.checkInDate}</TableCell>
                <TableCell>{reservation.checkOutDate}</TableCell>
                <TableCell>{reservation.hotelName}</TableCell>
                <TableCell>{reservation.roomName}</TableCell>
                <TableCell>${reservation.totalPrice}</TableCell>
                <TableCell>
                  <Button variant="contained" color="error">
                    Cancel Reservation
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Typography
        variant="h6"
        component="h2"
        gutterBottom
        sx={{ paddingTop: "10px" }}
      >
        Past Bookings
      </Typography>
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Check-in Date</TableCell>
              <TableCell>Check-out Date</TableCell>
              <TableCell>Hotel Name</TableCell>
              <TableCell>Room Name</TableCell>
              <TableCell>Total Cost</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {pastReservations
              .sort(
                (
                  a: { checkInDate: string | number | Date },
                  b: { checkInDate: string | number | Date },
                ) =>
                  new Date(b.checkInDate).getTime() -
                  new Date(a.checkInDate).getTime(),
              )
              .map((reservation: Reservation) => {
                const hasReview = reviews.some(
                  (r: Review) => r.hotelId === reservation.hotelId,
                );

                return (
                  <TableRow key={reservation.id}>
                    <TableCell>{reservation.checkInDate}</TableCell>
                    <TableCell>{reservation.checkOutDate}</TableCell>
                    <TableCell>{reservation.hotelName}</TableCell>
                    <TableCell>{reservation.roomName}</TableCell>
                    <TableCell>${reservation.totalPrice}</TableCell>
                    <TableCell>
                      {hasReview ? (
                        <Button
                          variant="outlined"
                          color="primary"
                          onClick={() =>
                            navigate(`/hotels/${reservation.hotelId}`)
                          }
                        >
                          See Details
                        </Button>
                      ) : (
                        <Button
                          variant="contained"
                          color="primary"
                          disabled={reservation.status !== "reviewed"}
                          onClick={() => {
                            setSelectedReservation({ ...reservation });
                            setModalOpen(true);
                          }}
                        >
                          Add Review
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
          </TableBody>
        </Table>
      </TableContainer>

      {selectedReservation && (
        <AddReviewModal
          key={selectedReservation.id}
          open={isModalOpen}
          onClose={() => {
            setModalOpen(false);
            setSelectedReservation(null);
          }}
          reservation={selectedReservation}
        />
      )}
    </>
  );
};
export default Reservations;
