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
import { Chip, Tooltip } from "@mui/material";
import { accessibilityKeyToLabel } from "./utilities.ts";
import type { Review } from "./types/review";
import type { Room } from "./types/room";
import { useEffect, useState, useRef, type KeyboardEvent } from "react";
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
  const cardRef = useRef<HTMLDivElement>(null);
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

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    // Handle keyboard navigation within the card
    if (event.key === "Enter" || event.key === " ") {
      // Expand or focus on card content if needed
      event.preventDefault();
      if (cardRef.current) {
        cardRef.current.focus();
      }
    }
  };

  // Handle keyboard events for informational elements
  const handleInfoElementKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    // Prevent default space key behavior (scrolling)
    if (event.key === " ") {
      event.preventDefault();
    }
  };

  const name = `${firstName} ${lastInitial}`;
  const formattedDate = new Date(createdAt).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <Box mb={3}>
      <Card
        ref={cardRef}
        tabIndex={0}
        onKeyDown={handleKeyDown}
        aria-label={`Review by ${name} for ${room ? room.roomName : "Unknown"}`}
        role="article"
        sx={{
          "&:focus": {
            outline: `2px solid ${theme.palette.primary.main}`,
            boxShadow: 3,
          },
        }}
      >
        <CardContent>
          <Grid container spacing={2} component="div" role="presentation">
            <Grid
              size={{ xs: 12, sm: 3, md: 2 }}
              component="div"
              role="presentation"
            >
              <Box
                display="flex"
                flexDirection="column"
                alignItems="center"
                height="100%"
                textAlign="center"
                component="header"
                aria-label="Reviewer information"
              >
                <Box sx={{ width: 64, height: 64, mb: 1 }} role="presentation">
                  <AccountCircleIcon
                    sx={{
                      width: "100%",
                      height: "100%",
                      color: theme.palette.primary.main,
                    }}
                    aria-hidden="true"
                  />
                </Box>
                <Typography
                  variant="body1"
                  fontWeight="medium"
                  tabIndex={0}
                  onKeyDown={handleInfoElementKeyDown}
                  aria-label={`Reviewer name: ${name}`}
                  sx={{
                    "&:focus": {
                      outline: `2px solid ${theme.palette.primary.main}`,
                      borderRadius: 1,
                      padding: 0.5,
                    },
                  }}
                >
                  {name}
                </Typography>
                <Typography
                  variant="caption"
                  color="text.secondary"
                  component="p"
                  tabIndex={0}
                  onKeyDown={handleInfoElementKeyDown}
                  aria-label={`Room: ${room ? room.roomName : "Unknown"}`}
                  sx={{
                    "&:focus": {
                      outline: `2px solid ${theme.palette.primary.main}`,
                      borderRadius: 1,
                      padding: 0.5,
                    },
                  }}
                >
                  {room ? room.roomName : "Unknown"}
                </Typography>
                <Typography
                  variant="caption"
                  color="text.secondary"
                  component="time"
                  dateTime={new Date(createdAt).toISOString()}
                  tabIndex={0}
                  onKeyDown={handleInfoElementKeyDown}
                  aria-label={`Review date: ${formattedDate}`}
                  sx={{
                    "&:focus": {
                      outline: `2px solid ${theme.palette.primary.main}`,
                      borderRadius: 1,
                      padding: 0.5,
                    },
                  }}
                >
                  {formattedDate}
                </Typography>
              </Box>
            </Grid>
            {/* Thumbnail Image Column */}
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <Box
                component="img"
                sx={{
                  width: "100%",
                  height: { xs: 200, sm: 150 },
                  objectFit: "cover",
                  borderRadius: theme.shape.borderRadius,
                }}
                src={imageUrl}
                alt={thumbnailAlt || `Photo from ${name}'s review`}
                tabIndex={0}
              />
            </Grid>
            {/* Rating and Review Text Column */}
            <Grid
              size={{ xs: 12, sm: 12, md: 6 }}
              component="div"
              role="region"
              aria-label="Review content"
            >
              <Rating
                name={`rating-${review.id}`}
                tabIndex={0}
                value={rating}
                precision={0.5}
                readOnly
                aria-label={`Rating: ${rating} out of 5 stars`}
              />
              <Typography
                variant="body2"
                sx={{ mt: theme.spacing(1) }}
                component="p"
                tabIndex={0}
              >
                {reviewText}
              </Typography>
            </Grid>

            <Grid size={{ xs: 12 }} component="div">
              <Box
                sx={{ display: "flex", flexWrap: "wrap", gap: 1, mt: 2 }}
                component="div"
                aria-label="Available and unavailable accessibility features"
              >
                <span
                  aria-live="polite"
                  aria-atomic="true"
                  style={{
                    position: "absolute",
                    width: "1px",
                    height: "1px",
                    padding: 0,
                    margin: "-1px",
                    overflow: "hidden",
                    clip: "rect(0,0,0,0)",
                    whiteSpace: "nowrap",
                    border: 0,
                  }}
                >
                  Available accessibility features:{" "}
                  {availableAccessibilityFeatures
                    .map(accessibilityKeyToLabel)
                    .join(", ")}
                  {unavailableAccessibilityFeatures.length
                    ? `. Not available: ${unavailableAccessibilityFeatures
                        .map(accessibilityKeyToLabel)
                        .join(", ")}`
                    : ""}
                </span>
                {availableAccessibilityFeatures.map((feature: string) => (
                  <Tooltip
                    key={feature}
                    title={`Available: ${accessibilityKeyToLabel(feature)}`}
                  >
                    <Chip
                      label={accessibilityKeyToLabel(feature)}
                      color="success"
                      icon={<CheckIcon />}
                    />
                  </Tooltip>
                ))}
                {unavailableAccessibilityFeatures.map((feature: string) => (
                  <Tooltip
                    title={`Not available: ${accessibilityKeyToLabel(feature)}`}
                    key={feature}
                  >
                    <Chip
                      label={accessibilityKeyToLabel(feature)}
                      color="error"
                      icon={<ClearIcon />}
                    />
                  </Tooltip>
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
