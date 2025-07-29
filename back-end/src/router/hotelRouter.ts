import express, {
  type Request,
  type Response,
  type RequestHandler,
} from "express";
import { HotelModel } from "../models/hotel";
import {
  locationController,
  searchController,
  roomAvailabilityController,
} from "../controller/hotelController";

const router = express.Router();

router.get("/locations", async (req, res, next) => {
  try {
    await locationController(req, res);
  } catch (error) {
    next(error);
  }
});

// Returns list of cities from the DB
router.get("/cities", async (_req, res) => {
  try {
    const cities = await HotelModel.distinct("city");

    // Remove case-insensitive duplicates
    const uniqueCitiesMap = new Map();
    for (const city of cities) {
      const lower = city.toLowerCase();
      if (!uniqueCitiesMap.has(lower)) {
        uniqueCitiesMap.set(lower, city);
      }
    }

    const uniqueCities = Array.from(uniqueCitiesMap.values());
    res.json(uniqueCities);
  } catch (error) {
    console.error("Failed to fetch cities:", error);
    res.status(500).json({ message: "Server error" });
  }
});

router.get("/search", async (req: Request, res: Response) => {
  try {
    const hotels = await searchController(req.query);
    res.json(hotels);
  } catch (err) {
    console.error("Search failed:", err);
    res.status(500).json({ message: "Search failed" });
  }
});

router.get("/:hotelId/availability", async (req: Request, res: Response) => {
  try {
    roomAvailabilityController(req, res);
  } catch (error) {
    console.error("Failed to fetch room availability:", error);
    res.status(500).json({ message: "Search for room availability failed" });
  }
});

const getHotelById: RequestHandler = async (req, res): Promise<void> => {
  const hotel = await HotelModel.findById(req.params.id).populate("rooms");
  if (!hotel) {
    res.status(404).json({ message: "Hotel not found" });
    return;
  }
  res.json(hotel);
};

router.get("/:id", getHotelById);
export default router;
