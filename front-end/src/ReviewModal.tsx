import { Box, Modal, Typography, Button } from "@mui/material";
import type { Review } from "./types";
import ReviewCard from "./ReviewCard";
import { useAppSelector } from "./ReduxHooks.ts";

type ReviewModalProps = {
  /** Controls the visibility of the modal. */
  isOpen: boolean;
  onClose: () => void;
  reviews: Review[];
};

/**
 * ReviewModal component displays a modal with a list of reviews.
 * @param {boolean} open - Controls whether the modal is open or closed.
 * @param {function} onClose - Function to call when the modal is closed.
 * @param {Review[]} reviews - Array of review objects to display in the modal.
 *
 * ```tsx
 *   import { sampleReviews } from "./data/reviews.ts";
 *   import ReviewModal from "./ReviewModal";
 *
 * const Sample = () => {
 *   const [isModalOpen, setIsModalOpen] = useState(false);
 *
 *   const openModal = () => setIsModalOpen(true);
 *   const closeModal = () => setIsModalOpen(false);
 *
 *   return (
 *    <div>
 *       <Button onClick={openModal}>Open Review Modal</Button>
 *       <ReviewModal
 *         isOpen={isModalOpen}
 *         onClose={closeModal}
 *         reviews={sampleReviews}
 *       />
 *    <div>
 *   );
 * }
 *
 * ```
 */
const ReviewModal = ({ isOpen, onClose, reviews }: ReviewModalProps) => {
  const { hotel } = useAppSelector((state) => state.hotelDetails);
  const rooms = hotel?.rooms;
  return (
    <div>
      <Modal
        onClose={onClose}
        open={isOpen}
        data-testid="review-modal"
        slotProps={{
          backdrop: {
            "aria-hidden": true, //  prevents screen readers from reading the backdrop, which helps silence a11y warnings by clarifying that the actual dialog content is inside the Box element
          },
        }}
      >
        <Box
          role="dialog"
          aria-modal="true"
          aria-labelledby="user-reviews"
          aria-describedby="user-reviews-for-the-current-accommodation"
          sx={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            width: {
              xs: "90%",
              sm: 500,
              md: 800,
            },
            maxHeight: "90vh",
            overflowY: "auto",
            bgcolor: "background.paper",
            boxShadow: 24,
            p: {
              xs: 2,
              sm: 3,
              md: 4,
            },
            borderRadius: 2,
          }}
        >
          <Typography
            id="user-reviews"
            variant="h6"
            component="h2"
            gutterBottom
          >
            Reviews
          </Typography>

          <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
            {reviews.map((review) => (
              <ReviewCard key={review.id} review={review} rooms={rooms || []} />
            ))}
          </Box>
          <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
            <Button onClick={onClose} sx={{ mt: 2 }}>
              Close
            </Button>
          </Box>
        </Box>
      </Modal>
    </div>
  );
};

export default ReviewModal;
