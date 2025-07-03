import express from "express";
import bodyParser from "body-parser";
import cors from "cors";
import dotenv from "dotenv";
import { connectToDatabase } from "./utils/database.ts";
import hotelRoutes from "./routes/hotel";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 8080;

// MIDDLEWARES
app.use(bodyParser.json());
app.use(
  cors({
    origin: "http://localhost:3000",
    credentials: true,
  }),
);

// ROUTES
app.use("/api/hotels", hotelRoutes);

app.get("/", (_req, res) => {
  res.send("🏨 Hotel booking backend is running");
});

// START SERVER
app.listen(PORT, () => {
  console.log(`🚀 Server is running on http://localhost:${PORT}`);
});

// CONNECT TO DB
try {
  connectToDatabase();
} catch (error) {
  console.error("❌ DB connection failed:", error);
}
