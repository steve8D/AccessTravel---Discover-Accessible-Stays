import {
  Box,
  Button,
  Modal,
  Typography,
  TextField,
  Rating,
  Snackbar,
  Alert,
  Paper,
  Grid,
  Divider,
} from "@mui/material";
import PhotoCamera from "@mui/icons-material/PhotoCamera";
import CheckIcon from "@mui/icons-material/Check";
import CloseIcon from "@mui/icons-material/Close";
import HelpOutlineIcon from "@mui/icons-material/HelpOutline";
import { useState } from "react";
import {
  AccessibilityFeatureState,
  type Reservation,
  type Review,
} from "./types";
import { useAppDispatch, useAppSelector } from "./ReduxHooks.ts";
import { addReviewAndUpdateStatus } from "./slices/reviewSlice.ts";
import { fetchReservations } from "./slices/reservationSlice.ts";
import {
  topAccessibilityFilters,
  additionalAccessibilityFilters,
} from "./data/accessibilityFeatures.ts";
import { accessibilityKeyToLabel } from "./utilities.ts";

// Type for the accessibility features state
type AccessibilityFeaturesState = {
  [featureId: string]: AccessibilityFeatureState;
};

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
  const { loggedIn, user } = useAppSelector((state) => state.user);

  const [rating, setRating] = useState<number | null>(0);
  const [reviewText, setReviewText] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [imageAltText, setImageAltText] = useState("");
  const [openSnackbar, setOpenSnackbar] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");
  const [snackbarSeverity, setSnackbarSeverity] = useState<
    "success" | "error" | "warning" | "info"
  >("success");

  const initialAccessibilityFeaturesState: AccessibilityFeaturesState = {};
  [...topAccessibilityFilters, ...additionalAccessibilityFilters].forEach(
    ([id]) => {
      initialAccessibilityFeaturesState[id] = AccessibilityFeatureState.UNKNOWN;
    },
  );

  const [accessibilityFeatures, setAccessibilityFeatures] =
    useState<AccessibilityFeaturesState>(initialAccessibilityFeaturesState);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      setImage(e.target.files[0]);
    }
  };

  const toggleAccessibilityFeature = (featureId: string) => {
    setAccessibilityFeatures((prevState) => {
      const currentState = prevState[featureId];
      let newState: AccessibilityFeatureState;

      switch (currentState) {
        case AccessibilityFeatureState.UNKNOWN:
          newState = AccessibilityFeatureState.EXISTS;
          break;
        case AccessibilityFeatureState.EXISTS:
          newState = AccessibilityFeatureState.DOES_NOT_EXIST;
          break;
        case AccessibilityFeatureState.DOES_NOT_EXIST:
          newState = AccessibilityFeatureState.UNKNOWN;
          break;
        default:
          newState = AccessibilityFeatureState.UNKNOWN;
      }

      return {
        ...prevState,
        [featureId]: newState,
      };
    });
  };

  const handleSubmit = async () => {
    if (!rating) return;

    const tempUrl = image ? URL.createObjectURL(image) : "/bed.png";

    // Extract features that were present at the hotel
    const confirmedAvailableFeatures = Object.entries(accessibilityFeatures)
      .filter(([, state]) => state === AccessibilityFeatureState.EXISTS)
      .map(([id]) => id);

    // Extract features that were not present at the hotel
    const confirmedUnavailableFeatures = Object.entries(accessibilityFeatures)
      .filter(([, state]) => state === AccessibilityFeatureState.DOES_NOT_EXIST)
      .map(([id]) => id);

    const newReview: Review = {
      id: `review-${Date.now()}`,
      hotelId: reservation.hotelId,
      roomId: reservation.roomId,
      userId: user._id,
      firstName: user.firstName,
      lastInitial: user.lastName[0],
      createdAt: new Date().toISOString(),
      rating: rating!,
      reviewText,
      thumbnailSrc: tempUrl,
      thumbnailAlt: imageAltText || "User uploaded image",
      availableAccessibilityFeatures: confirmedAvailableFeatures,
      unavailableAccessibilityFeatures: confirmedUnavailableFeatures,
    };

    try {
      await dispatch(
        addReviewAndUpdateStatus({
          review: newReview,
          reservationId: reservation._id,
        }),
      ).unwrap();

      if (onSubmitSuccess) {
        onSubmitSuccess();
      } else {
        dispatch(fetchReservations({ page: 1, limit: 10 }));
      }

      setSnackbarMessage("Review submitted successfully!");
      setSnackbarSeverity("success");
      setOpenSnackbar(true);
      setTimeout(() => onClose(), 1500);
    } catch (error) {
      console.error("Error submitting review:", error);
      // Show error message
      setSnackbarMessage(
        error instanceof Error ? error.message : "Failed to submit review",
      );
      setSnackbarSeverity("error");
      setOpenSnackbar(true);
    }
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
          maxHeight: { xs: "90vh", sm: "85vh" },
          bgcolor: "background.paper",
          borderRadius: 2,
          boxShadow: 24,
          p: 3,
          display: "flex",
          flexDirection: "column",
          gap: 2,
          overflowY: "auto",
          "&::-webkit-scrollbar": {
            width: "8px",
          },
          "&::-webkit-scrollbar-track": {
            backgroundColor: "rgba(0,0,0,0.1)",
            borderRadius: "4px",
          },
          "&::-webkit-scrollbar-thumb": {
            backgroundColor: "rgba(0,0,0,0.2)",
            borderRadius: "4px",
            "&:hover": {
              backgroundColor: "rgba(0,0,0,0.3)",
            },
          },
        }}
      >
        <Typography variant="h6" fontWeight="bold">
          Add Your Review
        </Typography>

        {!loggedIn ? (
          <Alert severity="warning" sx={{ mb: 2 }}>
            You must be logged in to leave a review. Please log in to continue.
          </Alert>
        ) : (
          <>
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
          </>
        )}

        {loggedIn ? (
          <>
            <Paper
              elevation={0}
              sx={{ p: 2, border: "1px solid #e0e0e0", borderRadius: 2 }}
            >
              <Typography variant="h6" gutterBottom>
                Accessibility Features
              </Typography>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                Please indicate which accessibility features were present at
                your reservation.
              </Typography>

              {reservation.accessibilityNeeds.length > 0 && (
                <Box sx={{ mt: 2 }}>
                  <Typography
                    variant="subtitle1"
                    fontWeight="bold"
                    gutterBottom
                  >
                    Accessibility Features Requested by You
                  </Typography>
                  <Grid container spacing={2}>
                    {reservation.accessibilityNeeds.map((id) => (
                      <Grid sx={{ xs: 12, sm: 6, md: 4 }} key={id}>
                        <Button
                          fullWidth
                          onClick={() => toggleAccessibilityFeature(id)}
                          variant="contained"
                          startIcon={
                            accessibilityFeatures[id] ===
                            AccessibilityFeatureState.UNKNOWN ? (
                              <HelpOutlineIcon />
                            ) : accessibilityFeatures[id] ===
                              AccessibilityFeatureState.EXISTS ? (
                              <CheckIcon />
                            ) : (
                              <CloseIcon />
                            )
                          }
                          sx={{
                            bgcolor:
                              accessibilityFeatures[id] ===
                              AccessibilityFeatureState.UNKNOWN
                                ? "grey.300"
                                : accessibilityFeatures[id] ===
                                    AccessibilityFeatureState.EXISTS
                                  ? "success.light"
                                  : "error.light",
                            color:
                              accessibilityFeatures[id] ===
                              AccessibilityFeatureState.UNKNOWN
                                ? "text.primary"
                                : "white",
                            "&:hover": {
                              bgcolor:
                                accessibilityFeatures[id] ===
                                AccessibilityFeatureState.UNKNOWN
                                  ? "grey.400"
                                  : accessibilityFeatures[id] ===
                                      AccessibilityFeatureState.EXISTS
                                    ? "success.main"
                                    : "error.main",
                            },
                            textTransform: "none",
                            justifyContent: "flex-start",
                            padding: "8px 16px",
                          }}
                        >
                          {accessibilityKeyToLabel(id)}
                        </Button>
                      </Grid>
                    ))}
                  </Grid>
                  <Divider sx={{ my: 2 }} />
                </Box>
              )}

              <Box>
                <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
                  Additional Accessibility Features Present at the Hotel
                </Typography>
                <Grid container spacing={2}>
                  {[
                    ...topAccessibilityFilters,
                    ...additionalAccessibilityFilters,
                  ]
                    .filter(
                      ([id]) => !reservation.accessibilityNeeds.includes(id),
                    )
                    .map(([id]) => (
                      <Grid sx={{ xs: 12, sm: 6, md: 4 }} key={id}>
                        <Button
                          fullWidth
                          onClick={() => toggleAccessibilityFeature(id)}
                          variant="contained"
                          startIcon={
                            accessibilityFeatures[id] ===
                            AccessibilityFeatureState.UNKNOWN ? (
                              <HelpOutlineIcon />
                            ) : accessibilityFeatures[id] ===
                              AccessibilityFeatureState.EXISTS ? (
                              <CheckIcon />
                            ) : (
                              <CloseIcon />
                            )
                          }
                          sx={{
                            bgcolor:
                              accessibilityFeatures[id] ===
                              AccessibilityFeatureState.UNKNOWN
                                ? "grey.300"
                                : accessibilityFeatures[id] ===
                                    AccessibilityFeatureState.EXISTS
                                  ? "success.light"
                                  : "error.light",
                            color:
                              accessibilityFeatures[id] ===
                              AccessibilityFeatureState.UNKNOWN
                                ? "text.primary"
                                : "white",
                            "&:hover": {
                              bgcolor:
                                accessibilityFeatures[id] ===
                                AccessibilityFeatureState.UNKNOWN
                                  ? "grey.400"
                                  : accessibilityFeatures[id] ===
                                      AccessibilityFeatureState.EXISTS
                                    ? "success.main"
                                    : "error.main",
                            },
                            textTransform: "none",
                            justifyContent: "flex-start",
                            padding: "8px 16px",
                          }}
                        >
                          {accessibilityKeyToLabel(id)}
                        </Button>
                      </Grid>
                    ))}
                </Grid>
              </Box>
            </Paper>

            <Box display="flex" flexDirection="column" gap={2}>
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
              {image && (
                <TextField
                  label="Image description"
                  value={imageAltText}
                  onChange={(e) => setImageAltText(e.target.value)}
                  placeholder="Describe the image for accessibility"
                  fullWidth
                />
              )}
            </Box>

            <Box display="flex" justifyContent="flex-end" gap={1} mt={2}>
              <Button variant="outlined" onClick={onClose}>
                Cancel
              </Button>
              <Button
                variant="contained"
                onClick={handleSubmit}
                disabled={!rating}
              >
                Submit
              </Button>
            </Box>
          </>
        ) : (
          <Box display="flex" justifyContent="flex-end" gap={1} mt={2}>
            <Button variant="outlined" onClick={onClose}>
              Cancel
            </Button>
            <Button variant="contained" disabled>
              Login Required
            </Button>
          </Box>
        )}
        <Snackbar
          open={openSnackbar}
          autoHideDuration={4000}
          onClose={handleSnackbarClose}
          anchorOrigin={{ vertical: "top", horizontal: "center" }}
        >
          <Alert
            onClose={handleSnackbarClose}
            severity={snackbarSeverity}
            sx={{ width: "100%" }}
          >
            {snackbarMessage}
          </Alert>
        </Snackbar>
      </Box>
    </Modal>
  );
};

export default AddReviewModal;
