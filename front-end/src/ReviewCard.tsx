import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Typography from "@mui/material/Typography";
import Grid from "@mui/material/Grid";
import Box from "@mui/material/Box";
import Rating from "@mui/material/Rating";
import { useTheme } from "@mui/material/styles";
import AccountCircleIcon from "@mui/icons-material/AccountCircle";

export interface Review {
  firstName: string;
  lastInitial: string;
  createdAt: string;
  rating: number;
  reviewText: string;
  thumbnailSrc: string;
  thumbnailAlt: string;
}

type ReviewCardProps = {
  review: Review;
};

/**
 * ReviewCard component displays a single review with user details, rating, photo, and review text.
 * @param {Review} review - The review object containing user details, rating, photo, and review text.
 */

const ReviewCard = ({ review }: ReviewCardProps) => {
  const theme = useTheme();
  const {
    firstName,
    lastInitial,
    createdAt,
    rating,
    reviewText,
    thumbnailSrc,
    thumbnailAlt,
  } = review;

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
                  height: "auto",
                  maxHeight: { xs: 200, sm: 150 },
                  objectFit: "cover",
                  borderRadius: theme.shape.borderRadius,
                }}
                src={thumbnailSrc}
                alt={thumbnailAlt}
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
          </Grid>
        </CardContent>
      </Card>
    </Box>
  );
};

export default ReviewCard;
