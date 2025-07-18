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

      if (jsonResponse.success && Array.isArray(jsonResponse.data)) {
        // Transform _id to id for each reservation
        const transformedData = jsonResponse.data.map(
          (reservation: { _id: string; [key: string]: unknown }) => {
            const { _id, ...rest } = reservation;
            return {
              ...rest,
              id: _id.toString(), // Convert _id to id
            };
          },
        );
        return transformedData;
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

      if (jsonResponse.success && Array.isArray(jsonResponse.data)) {
        const transformedData = jsonResponse.data.map(
          (reservation: { _id: string; [key: string]: unknown }) => {
            const { _id, ...rest } = reservation;
            return {
              ...rest,
              id: _id.toString(),
            };
          },
        );
        return transformedData;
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
    reservation: Omit<Reservation, "id" | "status" | "userId">,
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

      // Transform _id to id for the created reservation
      if (jsonResponse.data && jsonResponse.data._id) {
        const { _id, ...rest } = jsonResponse.data;
        return {
          ...rest,
          id: _id.toString(),
        };
      }

      return jsonResponse.data;
    } catch (error) {
      console.error("Error creating reservation:", error);
      return rejectWithValue(
        error instanceof Error ? error.message : "Failed to create reservation",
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
