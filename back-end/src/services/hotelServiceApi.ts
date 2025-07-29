import type { ISourceRoom, IRoomInput } from "../models/room";
import { isHotelApiResponse, isApiError } from "../models/hotel";

/**
 * Transforms the detailed room data from the API into the simpler IRoomInput format.
 * @param apiRooms An array of valid Room objects from the API.
 * @returns An array of rooms formatted as IRoomInput.
 */
function transformApiRooms(
  apiRooms: ISourceRoom[],
  totalNumberOfRooms: number,
): IRoomInput[] {
  const numberOfRoomTypes = apiRooms.length;
  return apiRooms.map((room) => {
    return {
      roomName: room.roomName,
      description: room.description,
      images: room.photos.map((photo) => ({
        url: photo.hd_url || photo.url, // Prefer HD URL, but fall back to standard
        imageDescription: photo.imageDescription,
        mainPhoto: photo.mainPhoto,
      })),
      maxOccupancy: room.maxOccupancy,
      maxAdults: room.maxAdults,
      maxChildren: room.maxChildren,
      roomSizeSquare: room.roomSizeSquare,
      totalRooms: Math.round(totalNumberOfRooms / numberOfRoomTypes), // Distribute total rooms evenly across room types
      // A random number between 165 and 310
      pricePerNight: Math.floor(Math.random() * (310 - 165 + 1)) + 165,
    };
  });
}

export async function fetchRooms(
  hotelId: string,
  totalNumberOfRooms: number,
): Promise<IRoomInput[]> {
  const apiKey = process.env.LITEAPI_KEY;
  if (!apiKey) {
    throw new Error("API key is not set");
  }

  const url = `https://api.liteapi.travel/v3.0/data/hotel?hotelId=${hotelId}&timeout=4`;

  try {
    const response = await fetch(url, {
      method: "GET",
      headers: {
        "X-API-Key": apiKey,
        accept: "application/json",
      },
    });

    if (!response.ok) {
      const errorBody: unknown = await response.json();
      let errorMessage: string;

      if (isApiError(errorBody)) {
        errorMessage = errorBody.error.message;
      } else {
        errorMessage = JSON.stringify(errorBody);
      }

      throw new Error(
        `API request failed: ${errorMessage} (Status: ${response.status})`,
      );
    }

    const responseData: unknown = await response.json();

    if (!isHotelApiResponse(responseData)) {
      console.warn(
        `API response for hotel ${hotelId} has an invalid structure.`,
      );
      return [];
    }

    const rooms = responseData.data.rooms;
    return transformApiRooms(rooms, totalNumberOfRooms);
  } catch (error) {
    console.error(
      `Failed to fetch or process room data for hotel ${hotelId}:`,
      error,
    );
    return [];
  }
}
