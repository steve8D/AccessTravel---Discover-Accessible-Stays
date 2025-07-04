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

await closeDatabaseConnection();
console.log("Database seeding completed successfully.");
