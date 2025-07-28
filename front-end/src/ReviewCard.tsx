import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Typography from "@mui/material/Typography";
import Grid from "@mui/material/Grid";
import Box from "@mui/material/Box";
import Rating from "@mui/material/Rating";
import { useTheme } from "@mui/material/styles";
import AccountCircleIcon from "@mui/icons-material/AccountCircle";
import CheckIcon from "@mui/icons-material/Check";
import ClearIcon from "@mui/icons-material/Clear";
import { Chip } from "@mui/material";
import { accessibilityKeyToLabel } from "./utilities.ts";
import type { Review } from "./types/review";
import type { Room } from "./types/room";
import { useEffect, useState } from "react";
import { useAppDispatch } from "./ReduxHooks";
import { fetchReviewImage } from "./slices/reviewSlice";

type ReviewCardProps = {
  review: Review;
  rooms?: Room[];
};

/**
 * ReviewCard component displays a single review with user details, rating, photo, and review text.
 * @param {Review} review - The review object containing user details, rating, photo, and review text.
 * @param {Room[]} [rooms] - Optional array of room objects used to match and display the room name.
 */

const ReviewCard = ({ review, rooms = [] }: ReviewCardProps) => {
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const {
    firstName,
    lastInitial,
    roomId,
    createdAt,
    rating,
    reviewText,
    thumbnailSrc,
    thumbnailAlt,
    availableAccessibilityFeatures,
    unavailableAccessibilityFeatures,
  } = review;

  // Find the room that matches the review's roomId
  const room = rooms.find((room) => room._id === roomId);
  const [imageUrl, setImageUrl] = useState<string>(`${thumbnailSrc}`);

  useEffect(() => {
    const loadImage = async () => {
      if (thumbnailSrc && !thumbnailSrc.includes("static.cupid.travel")) {
        try {
          const image = await dispatch(fetchReviewImage(thumbnailSrc)).unwrap();
          setImageUrl(image);
        } catch (error) {
          console.error("Failed to load image:", error);
        }
      }
    };

    loadImage();
  }, [thumbnailSrc, dispatch]);

  const name = `${firstName} ${lastInitial}`;
  const formattedDate = new Date(createdAt).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <Box mb={3}>
      <Card>
        <CardContent>
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, sm: 3, md: 2 }}>
              <Box
                display="flex"
                flexDirection="column"
                alignItems="center"
                height="100%"
                textAlign="center"
              >
                <Box sx={{ width: 64, height: 64, mb: 1 }}>
                  {/* Placeholder for user icon */}
                  <AccountCircleIcon
                    sx={{
                      width: "100%",
                      height: "100%",
                      color: theme.palette.primary.main,
                    }}
                  />
                </Box>
                <Typography variant="body1" fontWeight="medium">
                  {name}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {room ? room.roomName : "Unknown"}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {formattedDate}
                </Typography>
              </Box>
            </Grid>
            {/* Thumbnail Image Column */}
            <Grid size={{ xs: 12, sm: 4, md: 3 }}>
              <Box
                component="img"
                sx={{
                  width: "100%",
                  height: { xs: 200, sm: 150 },
                  objectFit: "cover",
                  borderRadius: theme.shape.borderRadius,
                }}
                src={imageUrl}
                alt={thumbnailAlt || "Review image"}
              />
            </Grid>
            {/* Rating and Review Text Column */}
            <Grid size={{ xs: 12, sm: 5, md: 7 }}>
              <Rating
                name="read-only-rating"
                value={rating}
                precision={0.5}
                readOnly
              />
              <Typography variant="body2" sx={{ mt: theme.spacing(1) }}>
                {reviewText}
              </Typography>
            </Grid>

            <Grid size={{ xs: 12 }}>
              <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1, mt: 2 }}>
                {availableAccessibilityFeatures.map((feature: string) => (
                  <Chip
                    key={feature}
                    label={accessibilityKeyToLabel(feature)}
                    color="success"
                    icon={<CheckIcon />}
                  />
                ))}
                {unavailableAccessibilityFeatures.map((feature: string) => (
                  <Chip
                    key={feature}
                    label={accessibilityKeyToLabel(feature)}
                    color="error"
                    icon={<ClearIcon />}
                  />
                ))}
              </Box>
            </Grid>
          </Grid>
        </CardContent>
      </Card>
    </Box>
  );
};

export default ReviewCard;
