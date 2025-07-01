import type { IHotel, IHotelInput } from "../models/hotel.ts";
import type { IRoom } from "../models/room.ts";
import { HotelModel } from "../models/hotel.ts";
import { RoomModel } from "../models/room.ts";
import { Types } from "mongoose";

/**
 * Creates a hotel and its associated rooms in a transaction.
 * @param hotelDataWithRooms - The full data object, including hotel details and a 'rooms' array.
 * @returns The created and populated hotel document as a plain object.
 * @throws An error if the creation fails.
 */
const createHotelAndRooms = async (
  hotelDataWithRooms: IHotelInput,
): Promise<IHotel> => {
  const { rooms: roomsData, ...hotelData } = hotelDataWithRooms;

  try {
    const newHotel = new HotelModel(hotelData);
    await newHotel.save();

    if (roomsData && roomsData.length > 0) {
      const roomsWithHotelId = roomsData.map((room) => ({
        ...room,
        hotelId: newHotel._id,
      }));

      const createdRooms: IRoom[] =
        await RoomModel.insertMany(roomsWithHotelId);

      const roomIds = createdRooms.map(
        (room: IRoom) => room._id,
      ) as Types.ObjectId[];
      newHotel.rooms = roomIds;
      await newHotel.save();
    }

    const populatedHotel = await HotelModel.findById(newHotel._id)
      .populate<{ rooms: IRoom[] }>("rooms")
      .lean();

    if (!populatedHotel) {
      throw new Error(
        "Failed to find the newly created hotel after transaction.",
      );
    }

    return populatedHotel as IHotel;
  } catch (error: unknown) {
    let errorMessage = "An unknown error occurred while creating the hotel.";
    if (error instanceof Error) {
      errorMessage = error.message;
    } else {
      console.error("Unknown error in service:", error);
    }

    console.error("Error creating hotel and rooms:", errorMessage);

    const hotelName = hotelData.name || "the hotel";
    throw new Error(`Failed to create ${hotelName}. Reason: ${errorMessage}`);
  }
};

export default createHotelAndRooms;
