import escapeStringRegexp from "escape-string-regexp";
import type { Request, Response } from "express";
import { HotelModel } from "../models/hotel";
import {
  fetchReservationsByHotelIdInDateRange,
  fetchReservationsByRoomIdInDateRange,
} from "../services/reservationService";
import { Types } from "mongoose";
import { isIRoom } from "../models/room";

export interface SearchParams {
  name?: string;
  city?: string;
  features?: string | string[];
  rooms?: string;
  checkInDate?: string;
  checkOutDate?: string;
}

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

export const searchController = async (params: SearchParams) => {
  const { name, city, features, rooms, checkInDate, checkOutDate } = params;

  const query: Record<string, unknown> = {};
  if (name) {
    query.name = { $regex: new RegExp(`^${escapeStringRegexp(name)}$`, "i") };
  }
  if (city) {
    query.city = { $regex: new RegExp(`^${escapeStringRegexp(city)}$`, "i") };
  }
  if (features) {
    const featureArray = Array.isArray(features) ? features : [features];
    query["accessibilityFeatures.key"] = { $all: featureArray };
  }

  const candidateHotels = await HotelModel.find(query).populate("rooms");

  if (!checkInDate || !checkOutDate) {
    return candidateHotels;
  }

  const requiredRooms = parseInt(rooms || "1", 10);

  const hotelPromises = candidateHotels.map(async (hotel) => {
    const totalRoomCount = hotel.totalNumberofRooms;
    const conflictingReservations = await fetchReservationsByHotelIdInDateRange(
      hotel._id.toString(),
      checkInDate,
      checkOutDate,
    );
    const availableRoomCount = totalRoomCount - conflictingReservations.length;
    const isAvailable = availableRoomCount >= requiredRooms;

    if (isAvailable) {
      return hotel;
    }

    return { ...hotel.toObject(), isAvailable: false };
  });

  const hotels = await Promise.all(hotelPromises);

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
    return sortedHotels;
  }

  // If no features specified, return hotels as is
  return hotels;
};

export const roomAvailabilityController = async (
  req: Request,
  res: Response,
) => {
  try {
    const { hotelId } = req.params;
    const { checkInDate, checkOutDate } = req.query;

    if (!hotelId || !checkInDate || !checkOutDate) {
      return res.status(400).json({ message: "Missing required parameters." });
    }

    const hotel = await HotelModel.findById(hotelId).populate("rooms");
    if (!hotel || !hotel.rooms) {
      return res.status(404).json({ message: "Hotel not found." });
    }

    const roomAvailabilityPromises = hotel.rooms.map(async (room) => {
      if (!isIRoom(room)) {
        console.warn("Room is not of type IRoom:", room);
        throw new Error("Invalid room data.");
      }

      const reservations = await fetchReservationsByRoomIdInDateRange(
        room._id as Types.ObjectId,
        checkInDate as string,
        checkOutDate as string,
      );

      const reservedCount = reservations.length;
      const availableCount = room.totalRooms - reservedCount;
      const isAvailable = availableCount > 0;

      return {
        roomId: room._id,
        isAvailable,
        availableCount,
      };
    });

    const roomsWithAvailability = await Promise.all(roomAvailabilityPromises);

    return res.json({
      roomsWithAvailability,
    });
  } catch (error) {
    console.error("Failed to fetch hotel availability:", error);
    return res.status(500).json({ message: "Failed to fetch availability." });
  }
};
