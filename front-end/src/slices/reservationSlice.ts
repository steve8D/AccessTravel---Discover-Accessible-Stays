import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import type { Reservation } from "../types";
import { auth } from "../config/firebase-config";

const API_BASE_URL = "http://localhost:8080/api";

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
  async (
    { page, limit }: { page: number; limit: number },
    { rejectWithValue },
  ) => {
    try {
      const response = await fetch(
        `${API_BASE_URL}/reservations?page=${page}&limit=${limit}`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
        },
      );
      const jsonResponse = await response.json();

      if (Array.isArray(jsonResponse.data)) {
        return jsonResponse.data; // Use as is, no id mapping
      }
      return [];
    } catch {
      return rejectWithValue("Failed to fetch reservations");
    }
  },
);

export const fetchUserReservations = createAsyncThunk(
  "reservations/fetchUserReservations",
  async (
    { page, limit }: { page: number; limit: number },
    { rejectWithValue },
  ) => {
    try {
      const user = auth.currentUser;
      const token = user ? await user.getIdToken() : "";

      const response = await fetch(
        `${API_BASE_URL}/reservations/user?page=${page}&limit=${limit}`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const jsonResponse = await response.json();

      if (Array.isArray(jsonResponse.data)) {
        return jsonResponse.data;
      }

      return [];
    } catch {
      return rejectWithValue("Failed to fetch user reservations");
    }
  },
);

export const createReservation = createAsyncThunk(
  "reservations/createReservation",
  async (
    reservation: Omit<Reservation, "_id" | "status" | "userId">,
    { rejectWithValue },
  ) => {
    try {
      // get current users firebase token
      const user = auth.currentUser;
      const token = user ? await user.getIdToken() : "";

      const response = await fetch(`${API_BASE_URL}/reservations`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...reservation,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(
          errorData.message || `HTTP error! status: ${response.status}`,
        );
      }

      const jsonResponse = await response.json();

      if (!jsonResponse.success) {
        throw new Error(jsonResponse.message || "Failed to create reservation");
      }

      return jsonResponse.data; // No mapping needed
    } catch (error) {
      console.error("Error creating reservation:", error);
      return rejectWithValue(
        error instanceof Error ? error.message : "Failed to create reservation",
      );
    }
  },
);

export const updateReservationStatus = createAsyncThunk(
  "reservations/updateStatus",
  async (
    { id, status }: { id: string; status: string },
    { rejectWithValue },
  ) => {
    try {
      const user = auth.currentUser;
      const token = user ? await user.getIdToken() : "";

      const response = await fetch(
        `${API_BASE_URL}/reservations/${id}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ status }),
        },
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(
          errorData.message || `HTTP error! status: ${response.status}`,
        );
      }

      const jsonResponse = await response.json();

      if (!jsonResponse.success) {
        throw new Error(jsonResponse.message || "Failed to update status");
      }

      return jsonResponse.data;
    } catch (error) {
      console.error("Error updating reservation status:", error);
      return rejectWithValue(
        error instanceof Error ? error.message : "Failed to update status",
      );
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
      })
      .addCase(updateReservationStatus.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(updateReservationStatus.fulfilled, (state, action) => {
        state.isLoading = false;
        const updatedReservation = action.payload;
        const index = state.reservations.findIndex(
          (r) => r._id === updatedReservation._id,
        );
        if (index !== -1) {
          state.reservations[index] = updatedReservation;
        }
      })
      .addCase(updateReservationStatus.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })

      .addCase(fetchUserReservations.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchUserReservations.fulfilled, (state, action) => {
        state.isLoading = false;
        state.reservations = action.payload;
      })
      .addCase(fetchUserReservations.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });
  },
});

export default reservationSlice.reducer;
