import type { Request, Response } from "express";
import {
  ReservationModel,
  type Reservation,
  type ReservationStatus,
} from "../models/reservation";
import {
  fetchAllReservations,
  fetchReservationById,
  createNewReservation,
  updateExistingReservation,
  updateReservationStatusById,
  removeReservation,
  fetchReservationsByHotelId,
} from "../services/reservationService";
import { ValidationError } from "../errors/ReservationValidationError.ts";
import xss from "xss";

export const getAllReservations = async (
  req: Request,
  res: Response,
): Promise<Response> => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;

    const { reservations, pagination } = await fetchAllReservations(
      page,
      limit,
    );

    return res.status(200).json({
      success: true,
      data: reservations,
      pagination,
    });
  } catch (error) {
    console.error("Error fetching reservations:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch reservations",
    });
  }
};

export const getReservationById = async (
  req: Request,
  res: Response,
): Promise<Response> => {
  try {
    const { id } = req.params;
    const reservation = await fetchReservationById(id);

    if (!reservation) {
      return res.status(404).json({
        success: false,
        message: "Reservation not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: reservation,
    });
  } catch (error) {
    console.error("Error fetching reservation:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch reservation",
    });
  }
};

export const getReservationsByUserId = async (req: Request, res: Response) => {
  try {
    const userId = req.user?._id; // authenticateToken populates req.user
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;

    const skip = (page - 1) * limit;
    const [reservations, total] = await Promise.all([
      ReservationModel.find({ userId }).skip(skip).limit(limit).lean(),
      ReservationModel.countDocuments({ userId }),
    ]);

    res.status(200).json({
      success: true,
      data: reservations,
      pagination: {
        currentPage: page,
        limit,
        totalItems: total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch {
    res.status(500).json({
      success: false,
      message: "Failed to fetch user reservations",
    });
  }
};

export const updateReservation = async (
  req: Request,
  res: Response,
): Promise<Response> => {
  try {
    const { id } = req.params;
    const updateData = req.body as Partial<Reservation>;

    const updatedReservation = await updateExistingReservation(id, updateData);

    if (!updatedReservation) {
      return res.status(404).json({
        success: false,
        message: "Reservation not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: updatedReservation,
    });
  } catch (error) {
    console.error("Error updating reservation:", error);

    // Handle custom validation errors
    if (error instanceof ValidationError) {
      return res.status(error.statusCode).json({
        success: false,
        message: error.message,
        errorType: error.errorType,
      });
    }

    // Handle unexpected errors
    return res.status(500).json({
      success: false,
      message: "Failed to update reservation",
    });
  }
};

export const createReservation = async (
  req: Request,
  res: Response,
): Promise<Response> => {
  try {
    const reservationData = {
      ...req.body,
      userId: req.user?._id, // use mongodb user id for security
    } as Omit<Reservation, "id"> & {
      status?: ReservationStatus;
    };
    // sanitze reservation input to prevent potential xss attacks
    if (reservationData.guestDetails?.primaryGuest) {
      reservationData.guestDetails.primaryGuest.firstName = xss(
        reservationData.guestDetails.primaryGuest.firstName || "",
      );
      reservationData.guestDetails.primaryGuest.lastName = xss(
        reservationData.guestDetails.primaryGuest.lastName || "",
      );
      reservationData.guestDetails.primaryGuest.email = xss(
        reservationData.guestDetails.primaryGuest.email || "",
      );
    }
    reservationData.specialRequests = xss(
      reservationData.specialRequests || "",
    );

    const newReservation = await createNewReservation(reservationData);
    return res.status(201).json({
      success: true,
      data: newReservation,
    });
  } catch (error) {
    console.error("Error creating reservation:", error);

    // Handle custom validation errors
    if (error instanceof ValidationError) {
      return res.status(error.statusCode).json({
        success: false,
        message: error.message,
        errorType: error.errorType,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to create reservation",
    });
  }
};

export const updateReservationStatus = async (
  req: Request,
  res: Response,
): Promise<Response> => {
  try {
    const { id } = req.params;
    const { status } = req.body as { status: ReservationStatus };

    try {
      const updatedReservation = await updateReservationStatusById(id, status);

      if (!updatedReservation) {
        return res.status(404).json({
          success: false,
          message: "Reservation not found",
        });
      }

      return res.status(200).json({
        success: true,
        data: updatedReservation,
      });
    } catch (serviceError) {
      if (
        serviceError instanceof Error &&
        serviceError.message === "Invalid reservation status"
      ) {
        return res.status(400).json({
          success: false,
          message: serviceError.message,
        });
      }
      throw serviceError; // re-throw for the outer catch
    }
  } catch (error) {
    console.error("Error updating reservation status:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to update reservation status",
    });
  }
};

export const deleteReservation = async (
  req: Request,
  res: Response,
): Promise<Response> => {
  try {
    const { id } = req.params;
    const deletedReservation = await removeReservation(id);

    if (!deletedReservation) {
      return res.status(404).json({
        success: false,
        message: "Reservation not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Reservation successfully deleted",
      data: deletedReservation,
    });
  } catch (error) {
    console.error("Error deleting reservation:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to delete reservation",
    });
  }
};

export const getReservationsByHotelId = async (
  req: Request,
  res: Response,
): Promise<Response> => {
  try {
    const { hotelId } = req.params;
    const hotelReservations = await fetchReservationsByHotelId(hotelId);

    return res.status(200).json({
      success: true,
      data: hotelReservations,
    });
  } catch (error) {
    console.error("Error fetching hotel reservations:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch hotel reservations",
    });
  }
};
