import express from "express";
import {
  getAllReservations,
  getReservationById,
  createReservation,
  updateReservation,
  updateReservationStatus,
  deleteReservation,
  getReservationsByHotelId,
} from "../controller/reservationController";

const router = express.Router();

// GET all reservations
router.route("/").get(async (req, res, next) => {
  try {
    await getAllReservations(req, res);
  } catch (error) {
    next(error);
  }
});

// GET a specific reservation by ID
router.route("/:id").get(async (req, res, next) => {
  try {
    await getReservationById(req, res);
  } catch (error) {
    next(error);
  }
});

// POST create a new reservation
router.route("/").post(async (req, res, next) => {
  try {
    await createReservation(req, res);
  } catch (error) {
    next(error);
  }
});

// PUT update a reservation
router.route("/:id").put(async (req, res, next) => {
  try {
    await updateReservation(req, res);
  } catch (error) {
    next(error);
  }
});

// PATCH update reservation status
router.route("/:id/status").patch(async (req, res, next) => {
  try {
    await updateReservationStatus(req, res);
  } catch (error) {
    next(error);
  }
});

// DELETE a reservation
router.route("/:id").delete(async (req, res, next) => {
  try {
    await deleteReservation(req, res);
  } catch (error) {
    next(error);
  }
});

// GET reservations by hotel ID - note the ordering to avoid conflict with /:id route
router.route("/hotel/:hotelId").get(async (req, res, next) => {
  try {
    await getReservationsByHotelId(req, res);
  } catch (error) {
    next(error);
  }
});

export default router;
