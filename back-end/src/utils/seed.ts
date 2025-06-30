import createHotelAndRooms from "../services/hotelService.ts";
import {
  connectToDatabase,
  closeDatabaseConnection,
  dropDatabase,
} from "./database.ts";
import sourceHotelData from "../data/transformed_hotel_data.json" with { type: "json" };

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

await closeDatabaseConnection();
console.log("Database seeding completed successfully.");
