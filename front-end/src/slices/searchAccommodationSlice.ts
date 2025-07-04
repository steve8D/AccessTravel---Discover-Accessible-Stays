import {
  createSlice,
  createAsyncThunk,
  type PayloadAction,
} from "@reduxjs/toolkit";
import type { SearchFilters, SearchState, Hotel } from "../types";
import dayjs from "dayjs";
import axios from "axios";

const API_BASE_URL = "http://localhost:8080/api";

// Async thunk to fetch hotels
export const fetchHotels = createAsyncThunk(
  "search/fetchHotels",
  async (filters: SearchFilters) => {
    const params = new URLSearchParams();
    if (filters.location) {
      params.append("city", filters.location.split(",")[0]);
    }
    filters.accessibilityFeatures.forEach((f) => {
      for (const cat in f) {
        for (const feat in f[cat as keyof typeof f]) {
          if (f[cat as keyof typeof f][feat]) {
            params.append("features", `${cat}.${feat}`);
          }
        }
      }
    });

    const res = await axios.get(
      `${API_BASE_URL}/hotels/search?${params.toString()}`,
    );
    return res.data as Hotel[];
  },
);

const initialState: SearchState = {
  filters: {
    location: "Vancouver",
    checkIn: dayjs().toISOString(),
    checkOut: "",
    guests: 1,
    rooms: 1,
    accessibilityFeatures: [],
  },
  isLoading: false,
  error: null,
  hotels: [],
};

const searchSlice = createSlice({
  name: "search",
  initialState,
  reducers: {
    updateFilters: (state, action: PayloadAction<Partial<SearchFilters>>) => {
      state.filters = { ...state.filters, ...action.payload };
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchHotels.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchHotels.fulfilled, (state, action) => {
        state.hotels = action.payload;
        state.isLoading = false;
      })
      .addCase(fetchHotels.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message ?? "Unknown error";
      });
  },
});

export const { updateFilters } = searchSlice.actions;
export default searchSlice.reducer;
