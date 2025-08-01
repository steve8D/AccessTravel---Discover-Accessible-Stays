import { Box, Modal, Typography, Button } from "@mui/material";
import type { Review } from "./types";
import ReviewCard from "./ReviewCard";
import { useAppSelector } from "./ReduxHooks.ts";
import { useEffect, useRef } from "react";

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

  // Create refs for focus management
  const modalRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const firstReviewRef = useRef<HTMLDivElement>(null);

  // Handle focus management when modal opens/closes
  useEffect(() => {
    if (isOpen) {
      // Set focus to the first review when modal opens
      setTimeout(() => {
        if (firstReviewRef.current) {
          firstReviewRef.current.focus();
        } else if (modalRef.current) {
          modalRef.current.focus();
        }
      }, 100);
    }
  }, [isOpen]);

  // Handle keyboard navigation
  const handleKeyDown = (event: React.KeyboardEvent) => {
    // Close modal on Escape key
    if (event.key === "Escape") {
      onClose();
    }

    // Handle Tab key to trap focus within modal
    if (event.key === "Tab") {
      // Implementation depends on the structure of your modal
      // This is a basic example that focuses on the close button when Tab is pressed at the end
      if (event.shiftKey && document.activeElement === modalRef.current) {
        event.preventDefault();
        closeButtonRef.current?.focus();
      }
    }
  };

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
          ref={modalRef}
          tabIndex={-1}
          onKeyDown={handleKeyDown}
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
            outline: "none", // Remove default focus outline
          }}
          role="dialog"
          aria-modal="true"
        >
          <Typography
            id="user-reviews"
            variant="h6"
            component="h2"
            gutterBottom
          >
            Reviews
          </Typography>

          <Box
            sx={{ display: "flex", flexDirection: "column", gap: 2 }}
            role="list"
            aria-label="List of user reviews"
          >
            {reviews.map((review, index) => (
              <div
                key={review.id}
                ref={index === 0 ? firstReviewRef : undefined}
                role="listitem"
              >
                <ReviewCard review={review} rooms={rooms || []} />
              </div>
            ))}
          </Box>
          <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
            <Button
              ref={closeButtonRef}
              onClick={onClose}
              sx={{ mt: 2 }}
              aria-label="Close reviews modal"
            >
              Close
            </Button>
          </Box>
        </Box>
      </Modal>
    </div>
  );
};

export default ReviewModal;
