import escapeStringRegexp from "escape-string-regexp";
import type { Request, Response } from "express";
import { HotelModel } from "../models/hotel";

export const locationController = async (
  req: Request,
  res: Response,
): Promise<Response> => {
  try {
    const searchQuery = req.query.search as string | undefined;
    const queryLimit = parseInt(
      (req.query.limit as string | undefined) || "10",
    );

    let hotelData: { type: string; name: string }[] = [];
    let uniqueCityData: { type: string; name: string }[] = [];

    // If a search query is provided, search for both hotels and cities
    if (searchQuery && searchQuery.trim().length > 0) {
      const searchRegex = new RegExp(
        // search only start of word in the string
        "\\b" + escapeStringRegexp(searchQuery),
        "i",
      );

      const hotels = await HotelModel.find({ name: searchRegex })
        .limit(queryLimit)
        .select("name -_id");

      hotelData = hotels.map((hotel) => ({
        type: "hotel",
        name: hotel.name,
      }));

      const cities = await HotelModel.find({ city: searchRegex })
        .limit(queryLimit)
        .select("city -_id");

      const cityData = cities.map((city) => ({
        type: "city",
        name: city.city,
      }));

      uniqueCityData = cityData.filter(
        (city, index, self) =>
          index === self.findIndex((c) => c.name === city.name),
      );
    } else {
      // If no search query is provided, return all unique cities
      const distinctCities = await HotelModel.distinct("city");
      uniqueCityData = distinctCities.map((cityName) => ({
        type: "city",
        name: cityName,
      }));
    }

    const data = [...uniqueCityData, ...hotelData];

    return res.status(200).json({ data });
  } catch (error) {
    console.error("Search failed:", error);
    return res
      .status(500)
      .json({ message: "An error occurred during the search." });
  }
};
