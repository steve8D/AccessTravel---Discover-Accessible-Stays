import createHotelAndRooms from "../services/hotelService.ts";
import { createNewReservation } from "../services/reservationService.ts";
import type { ReservationStatus } from "../models/reservation";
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
import { createNewUser } from "../services/userService.ts";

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
  await createNewReservation(reservationData);
}

await closeDatabaseConnection();
console.log("Database seeding completed successfully.");
