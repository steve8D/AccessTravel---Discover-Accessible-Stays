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
  Pagination,
  Box,
  CircularProgress,
  Modal,
} from "@mui/material";
import type { Reservation, ReservationStatus } from "../types";
import { useAppDispatch, useAppSelector } from "../ReduxHooks.ts";
import { useEffect, useState } from "react";
import {
  fetchUserReservations,
  updateReservationStatus,
} from "../slices/reservationSlice.ts";
import AddReviewModal from "../AddReviewModal.tsx";
import { useNavigate } from "react-router";
import { auth } from "../config/firebase-config.ts";
import { showNotification } from "../slices/notificationSlice.ts";

const modalStyle = {
  position: "absolute",
  top: "50%",
  left: "50%",
  transform: "translate(-50%, -50%)",
  width: {
    xs: "90%",
    sm: 500,
    md: 500,
  },
  maxHeight: "90vh",
  overflowY: "auto",
  bgcolor: "background.paper",
  boxShadow: 24,
  p: 4,
};

const Reservations = () => {
  const [isModalOpen, setModalOpen] = useState(false);
  const [selectedReservation, setSelectedReservation] =
    useState<Reservation | null>(null);
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [reservationToCancel, setReservationToCancel] =
    useState<Reservation | null>(null);

  const { loggedIn } = useAppSelector((state) => state.user);
  const { reservations, isLoading, error } = useAppSelector(
    (state) => state.reservation,
  );

  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  useEffect(() => {
    if (loggedIn && auth.currentUser) {
      auth.currentUser.getIdToken().then(() => {
        dispatch(fetchUserReservations({ page, limit }));
      });
    }
  }, [dispatch, page, limit, loggedIn]);

  if (!loggedIn) return null;

  const today = new Date();
  today.setHours(0, 0, 0, 0); // Normalize today's date to midnight

  const currentReservations = reservations.filter(
    (reservation: Reservation) =>
      reservation.checkOutDate >= today.toISOString(),
  );
  const pastReservations = reservations.filter(
    (reservations: Reservation) =>
      reservations.checkOutDate < today.toISOString(),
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
            {currentReservations
              .sort(
                (a, b) =>
                  new Date(a.checkInDate).getTime() -
                  new Date(b.checkInDate).getTime(),
              )
              .map((reservation: Reservation) => (
                <TableRow key={reservation._id}>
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
            {currentReservations.map((reservation: Reservation) => (
              <TableRow key={reservation._id}>
                <TableCell>{reservation.checkInDate}</TableCell>
                <TableCell>{reservation.checkOutDate}</TableCell>
                <TableCell>{reservation.hotelName}</TableCell>
                <TableCell>{reservation.roomName}</TableCell>
                <TableCell>${reservation.totalPrice}</TableCell>
                <TableCell>
                  <Button
                    variant="contained"
                    color="error"
                    onClick={() => {
                      setReservationToCancel(reservation);
                      setCancelModalOpen(true);
                    }}
                    disabled={
                      reservation.status ===
                      ("pending_cancellation" as ReservationStatus)
                    }
                  >
                    {reservation.status === "pending_cancellation"
                      ? "Pending Cancellation"
                      : "Cancel Reservation"}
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
                (a, b) =>
                  new Date(b.checkInDate).getTime() -
                  new Date(a.checkInDate).getTime(),
              )
              .map((reservation: Reservation) => {
                const hasReview = reservation.status === "reviewed";

                return (
                  <TableRow key={reservation._id}>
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

      {isLoading && (
        <Box sx={{ display: "flex", justifyContent: "center", mt: 3 }}>
          <CircularProgress />
        </Box>
      )}

      {error && (
        <Box sx={{ color: "error.main", textAlign: "center", mt: 3 }}>
          {error}
        </Box>
      )}

      <Box sx={{ display: "flex", justifyContent: "center", mt: 3, mb: 3 }}>
        <Pagination
          count={Math.ceil(reservations.length / limit)}
          page={page}
          onChange={(_, newPage) => setPage(newPage)}
          color="primary"
          disabled={isLoading}
        />
      </Box>

      {selectedReservation && (
        <AddReviewModal
          key={selectedReservation._id}
          open={isModalOpen}
          onClose={() => {
            setModalOpen(false);
            setSelectedReservation(null);
          }}
          reservation={selectedReservation}
          onSubmitSuccess={() =>
            dispatch(fetchUserReservations({ page, limit }))
          }
        />
      )}

      {reservationToCancel && (
        <Modal open={cancelModalOpen} onClose={() => setCancelModalOpen(false)}>
          <Box sx={modalStyle}>
            <Typography variant="h6" gutterBottom>
              Are you sure you want to cancel this reservation?
            </Typography>
            <Typography gutterBottom>
              Your cancellation request will be sent to the hotel for review.
            </Typography>
            <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 2 }}>
              <Button onClick={() => setCancelModalOpen(false)}>Go Back</Button>
              <Button
                color="error"
                variant="contained"
                onClick={async () => {
                  await dispatch(
                    updateReservationStatus({
                      id: reservationToCancel._id,
                      status: "pending_cancellation",
                    }),
                  );
                  dispatch(
                    showNotification({
                      message: "Cancellation request sent",
                    }),
                  );
                  setCancelModalOpen(false);
                  dispatch(fetchUserReservations({ page, limit }));
                }}
              >
                Yes, Cancel
              </Button>
            </Box>
          </Box>
        </Modal>
      )}
    </>
  );
};

export default Reservations;
