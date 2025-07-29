import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import type { Hotel } from "../types";
import axios from "axios";

const API_BASE_URL = "http://localhost:8080/api";

export interface FetchHotelPayload {
  id: string;
  checkInDate?: string;
  checkOutDate?: string;
  rooms?: number;
}

export interface RoomAvailability {
  roomId: string;
  isAvailable: boolean;
  availableCount: number;
}

export const fetchHotelById = createAsyncThunk(
  "hotelDetails/fetchHotelById",
  async (id: string) => {
    const response = await axios.get(`${API_BASE_URL}/hotels/${id}`);
    return response.data as Hotel;
  },
);

export const fetchRoomAvailabilities = createAsyncThunk(
  "hotelDetails/fetchRoomAvailabilities",
  async (payload: FetchHotelPayload) => {
    const { id, checkInDate, checkOutDate, rooms } = payload;
    const response = await axios.get(
      `${API_BASE_URL}/hotels/${id}/availability`,
      { params: { checkInDate, checkOutDate, rooms } },
    );
    return response.data;
  },
);

interface HotelDetailsState {
  hotel: Hotel | null;
  isLoadingHotel: boolean;
  error: string | null;
  roomAvailabilities: Record<
    string,
    { isAvailable: boolean; availableCount: number }
  >;
  isLoadingAvailabilities: boolean;
}

const initialState: HotelDetailsState = {
  hotel: null,
  isLoadingHotel: false,
  error: null,
  roomAvailabilities: {},
  isLoadingAvailabilities: false,
};

const hotelDetailsSlice = createSlice({
  name: "hotelDetails",
  initialState,
  reducers: {
    clearHotel: (state) => {
      state.hotel = null;
      state.error = null;
      state.isLoadingHotel = false;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchHotelById.pending, (state) => {
        state.isLoadingHotel = true;
        state.error = null;
      })
      .addCase(fetchHotelById.fulfilled, (state, action) => {
        state.hotel = action.payload;
        state.isLoadingHotel = false;
      })
      .addCase(fetchHotelById.rejected, (state, action) => {
        state.isLoadingHotel = false;
        state.error = action.error.message ?? "Failed to load hotel";
      })
      .addCase(fetchRoomAvailabilities.pending, (state) => {
        state.isLoadingAvailabilities = true;
      })
      .addCase(fetchRoomAvailabilities.fulfilled, (state, action) => {
        state.roomAvailabilities = action.payload.roomsWithAvailability.reduce(
          (
            acc: Record<
              string,
              { isAvailable: boolean; availableCount: number }
            >,
            room: RoomAvailability,
          ) => {
            const roomId = room.roomId.toString() as string;
            acc[roomId] = {
              isAvailable: room.isAvailable,
              availableCount: room.availableCount,
            };
            return acc;
          },
          {} as Record<
            string,
            { isAvailable: boolean; availableCount: number }
          >,
        );
        state.isLoadingAvailabilities = false;
      })
      .addCase(fetchRoomAvailabilities.rejected, (state, action) => {
        state.isLoadingAvailabilities = false;
        state.error =
          action.error.message ?? "Failed to load room availabilities";
      });
  },
});

export const { clearHotel } = hotelDetailsSlice.actions;
export default hotelDetailsSlice.reducer;
