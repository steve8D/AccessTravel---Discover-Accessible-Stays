import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import type { Reservation, ReservationStatus } from "../types";
import { mockReservations } from "../data/reservations";

interface ReservationState {
  reservations: Reservation[];
  isLoading: boolean;
  error: string | null;
}

const initialState: ReservationState = {
  reservations: [],
  isLoading: false,
  error: null,
};

export const fetchReservations = createAsyncThunk(
  "reservations/fetchReservations",
  async (_, { rejectWithValue }) => {
    try {
      return mockReservations;
    } catch {
      return rejectWithValue("Failed to fetch reservations");
    }
  },
);

export const createReservation = createAsyncThunk(
  "reservations/createReservation",
  async (
    reservation: Omit<Reservation, "id" | "status">,
    { rejectWithValue },
  ) => {
    try {
      // For now, create a mock reservation - replace with actual API call later
      const newReservation: Reservation = {
        ...reservation,
        id: `res${Date.now()}`,
        status: "confirmed" as ReservationStatus,
      };
      mockReservations.push(newReservation);
      return newReservation;
    } catch {
      return rejectWithValue("Failed to create reservation");
    }
  },
);

const reservationSlice = createSlice({
  name: "reservations",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchReservations.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchReservations.fulfilled, (state, action) => {
        state.isLoading = false;
        state.reservations = action.payload;
      })
      .addCase(fetchReservations.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })

      .addCase(createReservation.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(createReservation.fulfilled, (state, action) => {
        state.isLoading = false;
        state.reservations.push(action.payload);
      })
      .addCase(createReservation.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });
  },
});

export default reservationSlice.reducer;
