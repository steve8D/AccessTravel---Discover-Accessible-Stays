import {
  connectToDatabase,
  closeDatabaseConnection,
  dropDatabase,
} from "./database.ts";

await connectToDatabase();
await dropDatabase();
console.log("Seeding database...");
await closeDatabaseConnection();
