import { Modal, ModalHeader, ModalBody, ROLE } from "baseui/modal";
import type { Review } from "./types";
import ReviewCard from "./ReviewCard";

type ReviewModalProps = {
  /** Controls the visibility of the modal. */
  isOpen: boolean;
  onClose: () => void;
  reviews: Review[];
};

/**
 * ReviewModal component displays a modal with a list of reviews.
 * @param {boolean} isOpen - Controls whether the modal is open or closed.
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
  return (
    <Modal
      onClose={onClose}
      closeable
      isOpen={isOpen}
      animate
      autoFocus
      size={"1080px"}
      role={ROLE.dialog}
    >
      <ModalHeader>Reviews</ModalHeader>

      <ModalBody>
        {reviews.map((review, index) => (
          <ReviewCard key={index} review={review} />
        ))}
      </ModalBody>
    </Modal>
  );
};

export default ReviewModal;
