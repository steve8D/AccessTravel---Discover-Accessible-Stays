import express, {
  type Request,
  type Response,
  type RequestHandler,
} from "express";
import { HotelModel } from "../models/hotel";

const router = express.Router();

// Returns list of cities from the DB
router.get("/cities", async (_req, res) => {
  try {
    const rawCities = await HotelModel.distinct("city");

    // Only include cities with no accented characters (removes current
    // "Montréal" temporarily but keeps "Montreal") - will later combine them in the db
    // for simplicity
    const unaccentedCities = rawCities.filter((city) => {
      const normalized = city.normalize("NFD");
      return !/[\u0300-\u036f]/.test(normalized);
    });

    // Remove case-insensitive duplicates
    const uniqueCitiesMap = new Map();
    for (const city of unaccentedCities) {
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
  const { city, features } = req.query;

  try {
    const query: Record<string, unknown> = {};

    if (city) {
      query.city = { $regex: new RegExp(`^${city}$`, "i") };
    }

    if (features) {
      const featureArray = Array.isArray(features) ? features : [features];
      query["accessibilityFeatures.key"] = { $all: featureArray };
    }

    // console.log("🟡 Search query params:", req.query);
    // console.log("🟡 Hotel search query:", JSON.stringify(query, null, 2));

    const hotels = await HotelModel.find(query).populate("rooms");
    // console.log(`🟢 Matching hotels found: ${hotels.length}`);
    res.json(hotels);
  } catch (err) {
    console.error("Search failed:", err);
    res.status(500).json({ error: "Search failed" });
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
