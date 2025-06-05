import { Card, StyledBody } from "baseui/card";
import { useStyletron } from "baseui";
import { Grid, Cell } from "baseui/layout-grid";
import { Block } from "baseui/block";
import { StarRating } from "baseui/rating";
import type { Review } from "./types";
import User from "./user.svg";

type ReviewCardProps = {
  review: Review;
};

/**
 * ReviewCard component displays a single review with user details, rating, photo, and review text.
 * @param {Review} review - The review object containing user details, rating, photo, and review text.
 */

const ReviewCard = ({ review }: ReviewCardProps) => {
  const [css, theme] = useStyletron();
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
    <Block marginBottom={theme.sizing.scale600}>
      <Card>
        <Grid>
          <Cell span={[4, 2, 2]}>
            <Block
              display="flex"
              flexDirection="column"
              alignItems="center"
              height="100%"
            >
              <div style={{ width: "64px", height: "64px" }}>
                <User />
              </div>
              <StyledBody>{name}</StyledBody>
              <StyledBody>{formattedDate}</StyledBody>
            </Block>
          </Cell>
          <Cell span={[4, 3, 3]}>
            <Block
              as="img"
              width="100%"
              height="auto"
              src={thumbnailSrc}
              alt={thumbnailAlt}
              className={css({
                borderRadius: theme.borders.radius200,
              })}
            />
          </Cell>
          <Cell span={[4, 4, 7]}>
            <StarRating numItems={5} value={rating} readOnly />
            <Block as="p" marginTop="scale400">
              {reviewText}
            </Block>
          </Cell>
        </Grid>
      </Card>
    </Block>
  );
};

export default ReviewCard;
