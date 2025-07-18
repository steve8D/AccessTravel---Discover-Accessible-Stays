import createHotelAndRooms from "../services/hotelService.ts";
import { createNewReservation } from "../services/reservationService.ts";
import type { Reservation, ReservationStatus } from "../models/reservation";
import {
  connectToDatabase,
  closeDatabaseConnection,
  dropDatabase,
} from "./database.ts";
import sourceHotelData from "../data/transformed_hotel_data.json" with { type: "json" };
import mockReservations from "../data/reservations.json" with { type: "json" };
import mockUsers from "../data/users.json" with { type: "json" };
import mockReviews from "../data/reviews.json" with { type: "json" };
import type { IUserInput } from "../models/user.ts";
import { createNewUser } from "../services/userService.ts";
import { createNewReview } from "../services/reviewService.ts";
import { admin } from "../config/firebase-config.ts";

await connectToDatabase();
await dropDatabase();
console.log("Seeding database...");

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
    const reservationData = {
      ...reservation,
      status: (reservation.status as ReservationStatus) || "confirmed",
    } as Omit<Reservation, "id"> & { status?: ReservationStatus };

    const createdReservation = await createNewReservation(reservationData);
    console.log("Created Reservation:", createdReservation);
  } catch (error) {
    console.error("Error creating reservation:", error);
  }
}

for (const user of mockUsers) {
  try {
    const uid = (await admin.auth().getUserByEmail(user.email)).uid;
    const userData = {
      ...user,
      uid: uid,
    } as IUserInput;

    const createdUser = await createNewUser(userData);
    console.log("Created User:", createdUser);
  } catch (error) {
    console.error("Error creating user:", error);
  }
}

// Seed reviews
for (const review of mockReviews) {
  try {
    // If there's a user, associate the review with the user
    if (mockUsers.length > 0) {
      const user = mockUsers[0];
      const uid = (await admin.auth().getUserByEmail(user.email)).uid;
      review.userId = uid;
    }

    const createdReview = await createNewReview(review);
    console.log("Created Review:", createdReview);
  } catch (error) {
    console.error("Error creating review:", error);
  }
}

await closeDatabaseConnection();
console.log("Database seeding completed successfully.");
