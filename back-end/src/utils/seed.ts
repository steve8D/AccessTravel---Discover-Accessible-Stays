import createHotelAndRooms from "../services/hotelService.ts";
import { createNewReservation } from "../services/reservationService.ts";
import { createNewUser } from "../services/userService.ts";
import { createNewReview } from "../services/reviewService.ts";
import { admin } from "../config/firebase-config.ts";
import {
  connectToDatabase,
  closeDatabaseConnection,
  dropDatabase,
} from "./database.ts";

import type { Reservation, ReservationStatus } from "../models/reservation";
import type { IUserInput } from "../models/user.ts";

import sourceHotelData from "../data/transformed_hotel_data.json" with { type: "json" };
import mockReservations from "../data/reservations.json" with { type: "json" };
import mockUsers from "../data/users.json" with { type: "json" };
import mockReviews from "../data/reviews.json" with { type: "json" };

await connectToDatabase();
await dropDatabase();
console.log("Seeding database...");

const userUidToMongoId: Record<string, string> = {};

for (const user of mockUsers) {
  try {
    const fbUser = await admin.auth().getUserByEmail(user.email);
    const userData: IUserInput = {
      ...user,
      uid: fbUser.uid,
    };

    const createdUser = await createNewUser(userData);
    userUidToMongoId[fbUser.uid] = createdUser._id.toString();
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
  try {
    const mongoUserId = userUidToMongoId[reservation.userUid];
    if (!mongoUserId) {
      throw new Error(
        `No seeded user found for reservation.userUid = ${reservation.userUid}`,
      );
    }

    const reservationData = {
      ...reservation,
      userId: mongoUserId,
      status: (reservation.status as ReservationStatus) || "confirmed",
    } as Omit<Reservation, "id"> & { status?: ReservationStatus };

    const createdReservation = await createNewReservation(reservationData);
    console.log("Created Reservation:", createdReservation);
  } catch (error) {
    console.error("Error creating reservation:", error);
  }
}

for (const review of mockReviews) {
  try {
    const mongoUserId = mockUsers.length
      ? userUidToMongoId[
          (await admin.auth().getUserByEmail(mockUsers[0].email)).uid
        ]
      : undefined;

    if (mongoUserId) {
      review.userId = mongoUserId;
    }

    const createdReview = await createNewReview(review);
    console.log("Created Review:", createdReview);
  } catch (error) {
    console.error("Error creating review:", error);
  }
}

await closeDatabaseConnection();
console.log("Database seeding completed successfully.");
