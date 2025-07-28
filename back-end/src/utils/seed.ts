import createHotelAndRooms from "../services/hotelService.ts";
import { createNewReservation } from "../services/reservationService.ts";
import type { ReservationStatus } from "../models/reservation";
import {
  connectToDatabase,
  closeDatabaseConnection,
  dropDatabase,
} from "./database.ts";

import sourceHotelData from "../data/transformed_hotel_data.json" with { type: "json" };
import mockReservations from "../data/reservations.json" with { type: "json" };
import mockUsers from "../data/users.json" with { type: "json" };
import mockReviews from "../data/reviews.json" with { type: "json" };
import { createNewUser } from "../services/userService.ts";
import { createNewReview } from "../services/reviewService.ts";
import { HotelModel } from "../models/hotel.ts";
import type { Review } from "../models/review.ts";

await connectToDatabase();
await dropDatabase();
console.log("Seeding database...");

const userUidToMongoId: Record<string, string> = {};

for (const user of mockUsers) {
  try {
    const createdUser = await createNewUser(user);
    userUidToMongoId[user.uid] = createdUser._id.toString();
    console.log("Created User:", createdUser);
  } catch (error) {
    console.error("Error creating user:", error);
  }
}

for (const hotelInput of sourceHotelData) {
  try {
    const createdHotel = await createHotelAndRooms(hotelInput);
    console.log("Created hotel:", createdHotel);
  } catch (error) {
    console.error("Error creating hotel:", error);
  }
}

for (const reservation of mockReservations) {
  const mongoUserId = userUidToMongoId[reservation.userUid];
  if (!mongoUserId) {
    throw new Error(
      `No seeded user found for reservation.userUid = ${reservation.userUid}`,
    );
  }
  //  userUid is destructured only to remove it before DB insert
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { userUid: _userUid, ...rest } = reservation;
  const reservationData = {
    ...rest,
    userId: mongoUserId,
    status: (reservation.status as ReservationStatus) || "confirmed",
  };
  console.log("Created reservationData:", reservationData);
  await createNewReservation(reservationData);
}

// Seed reviews
const allHotels = await HotelModel.find().populate("rooms");
console.log(`Found ${allHotels.length} hotels for review distribution`);

for (const reviewTemplate of mockReviews) {
  try {
    for (const hotel of allHotels) {
      if (!hotel.rooms || hotel.rooms.length === 0) {
        console.error(`No rooms found for hotel ${hotel._id}, skipping review`);
        continue;
      }

      const tempRoomId = hotel.rooms[0]._id;

      const newReview: Review = {
        ...reviewTemplate,
        hotelId: hotel._id,
        roomId: tempRoomId.toString(),
        thumbnailSrc: hotel.image,
        thumbnailAlt: "Review Image",
      };

      const createdReview = await createNewReview(newReview);
      console.log(`Created Review for hotel ${hotel._id}:`, createdReview);
    }
  } catch (error) {
    console.error("Error creating review:", error);
  }
}

await closeDatabaseConnection();
console.log("Database seeding completed successfully.");
