import express, {
  type Request,
  type Response,
  type RequestHandler,
} from "express";
import { HotelModel } from "../models/hotel";
import { locationController } from "../controller/hotelController";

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
  const { name, city, features } = req.query;

  try {
    const query: Record<string, unknown> = {};

    if (name) {
      query.name = { $regex: new RegExp(`^${name}$`, "i") };
    }

    if (city) {
      query.city = { $regex: new RegExp(`^${city}$`, "i") };
    }

    if (features) {
      const featureArray = Array.isArray(features) ? features : [features];
      query["accessibilityFeatures.key"] = {
        $in: featureArray.map(
          (feature) => new RegExp(`^${String(feature)}$`, "i"),
        ),
      };
    }

    // Get the hotels matching the search criteria
    const hotels = await HotelModel.find(query).populate("rooms");

    // If accessibility features are specified, rank hotels by how many matches they have
    const featureArray = Array.isArray(features) ? features : [features];
    if (features && featureArray.length > 0) {
      // Compute the number of matching features for each hotel
      const hotelsWithRank = hotels.map((hotel) => {
        const matchCount = hotel.accessibilityFeatures.filter((feature) =>
          featureArray.some((f) =>
            new RegExp(`^${String(f)}$`, "i").test(feature.key),
          ),
        ).length;

        return {
          hotel,
          matchCount,
        };
      });

      // Sort hotels by match count (descending)
      hotelsWithRank.sort((a, b) => b.matchCount - a.matchCount);

      // Extract just the hotels in the new order
      const sortedHotels = hotelsWithRank.map((item) => item.hotel);
      return res.json(sortedHotels);
    }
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
