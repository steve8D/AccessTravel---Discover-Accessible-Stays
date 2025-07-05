import {
  Box,
  Button,
  Modal,
  Typography,
  TextField,
  Rating,
  Snackbar,
  Alert,
} from "@mui/material";
import PhotoCamera from "@mui/icons-material/PhotoCamera";
import { useState } from "react";
import type { Reservation, Review } from "./types";
import { useAppDispatch } from "./ReduxHooks.ts";
import { addReviewAndUpdateStatus } from "./slices/reviewSlice.ts";
import { fetchReservations } from "./slices/reservationSlice.ts";
type AddReviewModalProps = {
  open: boolean;
  onClose: () => void;
  reservation: Reservation;
  onSubmitSuccess?: () => void;
};

const AddReviewModal = ({
  open,
  onClose,
  reservation,
  onSubmitSuccess,
}: AddReviewModalProps) => {
  const dispatch = useAppDispatch();

  const [rating, setRating] = useState<number | null>(0);
  const [reviewText, setReviewText] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [openSnackbar, setOpenSnackbar] = useState(false);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      setImage(e.target.files[0]);
    }
  };

  const handleSubmit = async () => {
    if (!rating) return;

    const tempUrl = image ? URL.createObjectURL(image) : "/bed.png";

    const newReview: Review = {
      id: `review-${Date.now()}`,
      hotelId: reservation.hotelId,
      firstName: reservation.guestDetails.primaryGuest.firstName,
      lastInitial: reservation.guestDetails.primaryGuest.lastName[0],
      createdAt: new Date().toISOString(),
      rating: rating!,
      reviewText,
      thumbnailSrc: tempUrl,
      thumbnailAlt: "User uploaded image",
    };

    await dispatch(
      addReviewAndUpdateStatus({
        review: newReview,
        reservationId: reservation.id,
      }),
    );

    // After successful submission, refresh the reservations list
    if (onSubmitSuccess) {
      onSubmitSuccess();
    } else {
      // As a fallback, refresh reservations with default values if onSubmitSuccess not provided
      dispatch(fetchReservations({ page: 1, limit: 10 }));
    }

    setOpenSnackbar(true);
    setTimeout(() => onClose(), 1500);
  };

  const handleSnackbarClose = (
    _event?: React.SyntheticEvent | Event,
    reason?: string,
  ) => {
    if (reason === "clickaway") return;
    setOpenSnackbar(false);
  };

  return (
    <Modal open={open} onClose={onClose}>
      <Box
        sx={{
          position: "absolute",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          width: { xs: "90%", sm: 500, md: 600 },
          bgcolor: "background.paper",
          borderRadius: 2,
          boxShadow: 24,
          p: 3,
          display: "flex",
          flexDirection: "column",
          gap: 2,
        }}
      >
        <Typography variant="h6" fontWeight="bold">
          Add Your Review
        </Typography>

        <Rating
          value={rating}
          onChange={(_, newValue) => setRating(newValue)}
          precision={1}
        />

        <TextField
          label="Add your review..."
          multiline
          rows={4}
          value={reviewText}
          onChange={(e) => setReviewText(e.target.value)}
          fullWidth
        />

        <Box display="flex" alignItems="center" gap={2}>
          <Button
            variant="outlined"
            component="label"
            startIcon={<PhotoCamera />}
          >
            Upload Photo
            <input
              type="file"
              hidden
              accept="image/*"
              onChange={handleImageUpload}
            />
          </Button>
          {image && <Typography>{image.name}</Typography>}
        </Box>

        <Box display="flex" justifyContent="flex-end" gap={1} mt={2}>
          <Button variant="outlined" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="contained" onClick={handleSubmit} disabled={!rating}>
            Submit
          </Button>
        </Box>
        <Snackbar
          open={openSnackbar}
          autoHideDuration={4000}
          onClose={handleSnackbarClose}
          anchorOrigin={{ vertical: "top", horizontal: "center" }}
        >
          <Alert
            onClose={handleSnackbarClose}
            severity="success"
            sx={{ width: "100%" }}
          >
            Review submitted successfully!
          </Alert>
        </Snackbar>
      </Box>
    </Modal>
  );
};

export default AddReviewModal;
