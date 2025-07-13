export type Review = {
  id: string;
  hotelId: string;
  roomId: string;
  firstName: string;
  lastInitial: string;
  createdAt: string;
  rating: number;
  reviewText: string;
  thumbnailSrc: string;
  thumbnailAlt: string;
  availableAccessibilityFeatures: string[];
  unavailableAccessibilityFeatures: string[];
};
