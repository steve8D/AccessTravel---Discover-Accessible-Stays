import type { Review } from "../types";

export const sampleReviews: Review[] = [
  {
    id: "1",
    hotelId: "hotel1",
    firstName: "Ada",
    lastInitial: "L",
    createdAt: "2025-06-03T11:27:28-0700",
    rating: 5,
    reviewText:
      "An absolutely fantastic experience from start to finish. The booking process was seamless, and the accessibility features exceeded my expectations. Every detail was thoughtfully considered. Highly recommend to any traveler looking for a worry-free journey!",
    thumbnailSrc: "/bed.png",
    thumbnailAlt: "A hotel bed and chair",
  },
  {
    id: "2",
    hotelId: "hotel1",
    firstName: "John",
    lastInitial: "M",
    createdAt: "2025-05-02T11:27:28-0700",
    rating: 4,
    reviewText:
      "Overall, a very positive and comfortable trip. The staff were incredibly helpful and accommodating. The only minor issue was some outdated signage at the destination, but the core service was excellent. I would definitely book here again.",
    thumbnailSrc: "/shower_c.png",
    thumbnailAlt: "A shower chair and grab bar",
  },
];
