import type { Reservation, ReservationStatus } from "../models/reservation";
import { ReservationModel } from "../models/reservation";
import { connectToDatabase } from "../utils/database";
import { HotelModel } from "../models/hotel.ts";
import { RoomModel } from "../models/room.ts";
import {
  BusinessRuleError,
  ConflictError,
  DateValidationError,
  RequiredFieldError,
  ResourceNotFoundError,
} from "../errors/ReservationValidationError.ts";
import mongoose, { Types } from "mongoose";

function hasRequiredFields(
  reservationData: Omit<Reservation, "id" | "status">,
) {
  const requiredFields = [
    "hotelId",
    "hotelName",
    "roomId",
    "roomName",
    "checkInDate",
    "checkOutDate",
    "totalPrice",
    "guestDetails",
    "userId",
  ];

  const missingFields = requiredFields.filter(
    (field) => !(field in reservationData),
  );

  if (missingFields.length > 0) {
    throw new RequiredFieldError(missingFields);
  }
}

function hasValidDates(checkInDate: string, checkOutDate: string) {
  const checkIn = new Date(checkInDate);
  const checkOut = new Date(checkOutDate);
  const today = new Date();

  if (!checkInDate || !checkOutDate) {
    throw new DateValidationError(
      "Check-in and check-out dates must be provided",
    );
  }

  if (checkIn < today || checkOut < today) {
    throw new DateValidationError(
      "Check-in or check-out date cannot be in the past",
    );
  }

  if (checkOut <= checkIn) {
    throw new DateValidationError("Check-out date must be after check-in date");
  }

  const daysDiff = Math.ceil(
    (checkOut.getTime() - checkIn.getTime()) / (1000 * 60 * 60 * 24),
  );
  if (daysDiff < 1) {
    throw new DateValidationError("Minimum stay duration is 1 day");
  }
}

async function validateHotelAndRoomExistence(
  hotelId: string,
  roomId: string | Types.ObjectId,
) {
  // Convert string IDs to ObjectId if needed
  const hotelObjectId = mongoose.Types.ObjectId.isValid(hotelId)
    ? new mongoose.Types.ObjectId(hotelId)
    : hotelId;

  const roomObjectId = mongoose.Types.ObjectId.isValid(roomId)
    ? new mongoose.Types.ObjectId(roomId)
    : roomId;

  const hotel = await HotelModel.findById(hotelObjectId);
  if (!hotel) {
    throw new ResourceNotFoundError("Hotel");
  }

  const room = await RoomModel.findById(roomObjectId);
  if (!room) {
    throw new ResourceNotFoundError("Room");
  }

  if (room.hotelId !== hotelId) {
    throw new ConflictError("Room does not belong to the specified hotel");
  }

  return { hotel, room };
}

function validateBusinessRules(
  reservationData: Omit<Reservation, "id" | "status">,
) {
  if (reservationData.totalPrice <= 0) {
    throw new BusinessRuleError("Total price must be greater than 0");
  }

  if (reservationData.guests && reservationData.guests < 1) {
    throw new BusinessRuleError("Number of guests must be at least 1");
  }

  if (reservationData.guests && reservationData.guests > 20) {
    throw new BusinessRuleError("Maximum 20 guests allowed per reservation");
  }

  if (reservationData.rooms && reservationData.rooms < 1) {
    throw new BusinessRuleError("Number of rooms must be at least 1");
  }

  if (reservationData.rooms && reservationData.rooms > 10) {
    throw new BusinessRuleError("Maximum 10 rooms allowed per reservation");
  }

  // Credit card validation (if provided)
  if (reservationData.creditCardLast4Digits) {
    const cardRegex = /^\d{4}$/;
    if (!cardRegex.test(reservationData.creditCardLast4Digits)) {
      throw new BusinessRuleError(
        "Credit card last 4 digits must be exactly 4 numbers",
      );
    }
  }
}

export async function fetchAllReservations(page: number, limit: number) {
  await connectToDatabase();

  const normalizedPage = Math.max(1, page);
  const normalizedLimit = Math.max(1, Math.min(100, limit));
  const skip = (normalizedPage - 1) * normalizedLimit;

  const [reservations, total] = await Promise.all([
    ReservationModel.find({}).skip(skip).limit(normalizedLimit).lean(),
    ReservationModel.countDocuments({}),
  ]);

  return {
    reservations,
    pagination: {
      currentPage: normalizedPage,
      limit: normalizedLimit,
      totalItems: total,
      totalPages: Math.ceil(total / normalizedLimit),
    },
  };
}

export async function fetchReservationById(id: string) {
  await connectToDatabase();
  return ReservationModel.findById(id).lean();
}

export async function fetchReservationsByHotelIdInDateRange(
  hotelId: string,
  start: string,
  end: string,
) {
  await connectToDatabase();

  const startDate = new Date(start);
  const endDate = new Date(end);

  if (startDate >= endDate) {
    throw new DateValidationError("Check-out date must be after check-in date");
  }

  const reservations = await ReservationModel.find({
    hotelId,
    $or: [
      {
        checkInDate: { $gte: startDate, $lt: endDate },
      },
      {
        checkOutDate: { $gt: startDate, $lte: endDate },
      },
      {
        checkInDate: { $lte: startDate },
        checkOutDate: { $gte: endDate },
      },
    ],
  });

  return reservations;
}

export async function fetchReservationsByRoomIdInDateRange(
  roomId: Types.ObjectId,
  start: string,
  end: string,
) {
  await connectToDatabase();

  const startDate = start;
  const endDate = end;

  if (startDate >= endDate) {
    throw new DateValidationError("Check-out date must be after check-in date");
  }

  const reservations = await ReservationModel.find({
    roomId,
    $or: [
      {
        checkInDate: { $gte: startDate, $lt: endDate },
      },
      {
        checkOutDate: { $gt: startDate, $lte: endDate },
      },
      {
        checkInDate: { $lte: startDate },
        checkOutDate: { $gte: endDate },
      },
    ],
  });

  return reservations;
}

export async function createNewReservation(
  reservationData: Omit<Reservation, "id"> & { status?: ReservationStatus },
) {
  await connectToDatabase();

  /* Skipping room and hotel validation until we are made aware of how we are implementing hotel details page
    hasRequiredFields(reservationData);
    hasValidDates(reservationData.checkInDate, reservationData.checkOutDate);
    await validateHotelAndRoomExistence(
      reservationData.hotelId,
      reservationData.roomId,
    );
  */
  hasRequiredFields(reservationData);
  validateBusinessRules(reservationData);

  const newReservationData = {
    ...reservationData,
    status: reservationData.status || ("confirmed" as ReservationStatus),
    specialRequests: reservationData.specialRequests || "",
    accessibilityNeeds: reservationData.accessibilityNeeds || [],
  };

  const newReservation = new ReservationModel(newReservationData);
  await newReservation.save();

  return newReservation.toObject();
}

export async function updateExistingReservation(
  id: string,
  updateData: Partial<Reservation>,
) {
  await connectToDatabase();

  // Don't allow changing the ID
  if (updateData.id && updateData.id !== id) {
    throw new ConflictError("Cannot change reservation ID");
  }

  // Get the current reservation to validate against
  const currentReservation = await ReservationModel.findOne({ _id: id }).lean();
  if (!currentReservation) {
    return null;
  }

  // Validate dates if they're being updated
  if (updateData.checkInDate || updateData.checkOutDate) {
    const checkInDate =
      updateData.checkInDate || currentReservation.checkInDate;
    const checkOutDate =
      updateData.checkOutDate || currentReservation.checkOutDate;
    hasValidDates(checkInDate, checkOutDate);
  }

  // Validate hotel and room if they're being updated
  if (updateData.hotelId || updateData.roomId) {
    const hotelId = updateData.hotelId || currentReservation.hotelId;
    const roomId = updateData.roomId || currentReservation.roomId;
    await validateHotelAndRoomExistence(hotelId, roomId);
  }

  // Validate business rules for fields that are being updated
  const businessDataToValidate = {
    ...currentReservation,
    ...updateData,
  };
  validateBusinessRules(businessDataToValidate);

  // Apply the update
  return ReservationModel.findOneAndUpdate(
    { _id: id },
    { $set: { ...updateData } },
    { new: true, lean: true },
  );
}

export async function updateReservationStatusById(
  id: string,
  status: ReservationStatus,
) {
  await connectToDatabase();

  // Define the valid statuses as a constant array instead of using Object.values()
  const validStatuses: ReservationStatus[] = [
    "confirmed",
    "checked_out",
    "reviewed",
    "pending_cancellation",
  ];

  if (!validStatuses.includes(status)) {
    throw new Error("Invalid reservation status");
  }

  const updatedReservation = await ReservationModel.findOneAndUpdate(
    { _id: id },
    { $set: { status } },
    { new: true, lean: true },
  );

  if (!updatedReservation) {
    return null;
  }

  return updatedReservation;
}

export async function removeReservation(id: string) {
  await connectToDatabase();

  const deletedReservation = await ReservationModel.findOneAndDelete({
    _id: id,
  });

  if (!deletedReservation) {
    return null;
  }

  return deletedReservation.toObject();
}

export async function fetchReservationsByHotelId(hotelId: string) {
  await connectToDatabase();
  return ReservationModel.find({ hotelId }).lean();
}

export async function fetchReservationsByUserId(userId: string) {
  return ReservationModel.find({ userId }).lean();
}
