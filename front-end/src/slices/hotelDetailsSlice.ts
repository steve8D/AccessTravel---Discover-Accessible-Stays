import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import type { Hotel } from "../types";
import axios from "axios";

const API_BASE_URL = "http://localhost:8080/api";

export const fetchHotelById = createAsyncThunk(
  "hotelDetails/fetchHotelById",
  async (id: string) => {
    const response = await axios.get(`${API_BASE_URL}/hotels/${id}`);
    return response.data as Hotel;
  },
);

interface HotelDetailsState {
  hotel: Hotel | null;
  isLoading: boolean;
  error: string | null;
}

const initialState: HotelDetailsState = {
  hotel: null,
  isLoading: false,
  error: null,
};

const hotelDetailsSlice = createSlice({
  name: "hotelDetails",
  initialState,
  reducers: {
    clearHotel: (state) => {
      state.hotel = null;
      state.error = null;
      state.isLoading = false;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchHotelById.pending, (state) => {
        state.isLoading = true;
        state.error = null;
        state.hotel = null;
      })
      .addCase(fetchHotelById.fulfilled, (state, action) => {
        state.hotel = action.payload;
        state.isLoading = false;
      })
      .addCase(fetchHotelById.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message ?? "Failed to load hotel";
      });
  },
});

export const { clearHotel } = hotelDetailsSlice.actions;
export default hotelDetailsSlice.reducer;
