import express, { type Request, type Response } from "express";
import { HotelModel } from "../models/hotel";

const router = express.Router();

// Returns list of cities from the DB
router.get("/cities", async (req, res) => {
  try {
    const rawCities = await HotelModel.distinct("city");

    // Remove case-insensitive duplicates while preserving original casing
    const uniqueCitiesMap = new Map();
    for (const city of rawCities) {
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

// Search endpoint with filters
// router.get("/search", async (req: Request, res: Response) => {
//   const { city, features, occupancy } = req.query;

//   try {
//     const query: Record<string, unknown> = {};

//     if (city) {
//       query.city = { $regex: new RegExp(`^${city}$`, "i") };
//     }

//     if (features) {
//       const featureArray = Array.isArray(features) ? features : [features];
//       query["accessibilityFeatures.key"] = { $all: featureArray };
//     }

//     if (occupancy) {
//       const occ = parseInt(occupancy as string);
//       if (!isNaN(occ)) {
//         query["rooms.maxOccupancy"] = { $gte: occ };
//       }
//     }

//     const hotels = await HotelModel.find(query).populate("rooms");
//     res.json(hotels);
//   } catch (err) {
//     console.error("Search failed:", err);
//     res.status(500).json({ error: "Search failed" });
//   }
// });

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

    console.log("🟡 Search query params:", req.query);
    console.log("🟡 Hotel search query:", JSON.stringify(query, null, 2));

    const hotels = await HotelModel.find(query).populate("rooms");
    console.log(`🟢 Matching hotels found: ${hotels.length}`);
    res.json(hotels);
  } catch (err) {
    console.error("Search failed:", err);
    res.status(500).json({ error: "Search failed" });
  }
});

export default router;
