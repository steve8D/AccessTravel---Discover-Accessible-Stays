import express from "express";
import bodyParser from "body-parser";
import cors from "cors";
import { connectToDatabase } from "./utils/database.ts";
import userRouter from "./router/userRouter.ts";
import dotenv from "dotenv";
import hotelRoutes from "./router/hotelRouter.ts";
import reviewsRouter from "./router/reviewRouter.ts";
import imageRouter from "./router/imageRouter.ts";

dotenv.config();
import reservationRouter from "./router/reservationRouter";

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
app.use("/api/reservations", reservationRouter);
app.use("/api/reviews", reviewsRouter);
app.use("/api/users", userRouter);
app.use("/api/images", imageRouter);

app.get("/", (_req, res) => {
  res.send(" Hotel booking backend is running");
});

const startServer = async () => {
  try {
    await connectToDatabase();
    console.log("Database connected successfully.");
    app.listen(PORT, () => {
      console.log(`Server is running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Failed to connect to the database.", error);
    process.exit(1);
  }
};

startServer();
