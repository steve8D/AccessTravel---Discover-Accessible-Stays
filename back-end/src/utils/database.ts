import { MongoClient, Db } from "mongodb";

const MONGODB_URI: string | undefined = process.env.DATABASE_URL;

let cachedClient: MongoClient | null = null;
let cachedDb: Db | null = null;

/**
 * Connects to the MongoDB database and returns a Db instance.
 * It uses a cached connection if one is already available.
 * @returns {Promise<Db>} A promise that resolves to the database instance.
 */
export async function connectToDatabase(): Promise<Db> {
  if (cachedDb) {
    console.log("Already connected to MongoDB. Reusing existing connection.");
    return cachedDb;
  }

  if (!MONGODB_URI) {
    throw new Error(
      "Please define the DATABASE_URL environment variable inside .env.local",
    );
  }

  try {
    if (!cachedClient) {
      cachedClient = new MongoClient(MONGODB_URI);
      await cachedClient.connect();
      console.log("MongoDB connected successfully!");
    }

    cachedDb = cachedClient.db();

    return cachedDb;
  } catch (error) {
    console.error("Failed to connect to MongoDB:", error);
    throw error;
  }
}

/**
 * Closes the MongoDB connection.
 * This is useful for cleanup during application shutdown.
 */
export async function closeDatabaseConnection(): Promise<void> {
  if (cachedClient) {
    await cachedClient.close();
    cachedClient = null;
    cachedDb = null;
    console.log("MongoDB connection closed.");
  } else {
    console.log("No MongoDB connection to close.");
  }
}

/**
 * Connects to the database and drops it entirely.
 * WARNING: This is a destructive and irreversible operation.
 * All collections, documents, and indexes will be permanently deleted.
 */
export async function dropDatabase() {
  try {
    const db: Db = await connectToDatabase();
    const dbName = db.databaseName;

    console.warn(
      `[WARNING] Attempting to drop the entire database: "${dbName}"...`,
    );

    const result = await db.dropDatabase();

    if (result) {
      console.log(`Successfully dropped database: "${dbName}".`);
    } else {
      console.log(
        `Database "${dbName}" might not have existed or could not be dropped.`,
      );
    }
  } catch (error) {
    console.error(`Failed to drop the database:`, error);
    throw error;
  }
}
