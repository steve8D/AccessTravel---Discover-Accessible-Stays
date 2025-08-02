import {
  createSlice,
  createAsyncThunk,
  type PayloadAction,
} from "@reduxjs/toolkit";
import type {
  SearchFilters,
  SearchState,
  Hotel,
  LocationSuggestion,
} from "../types";
import dayjs from "dayjs";
import axios from "axios";

const API_BASE_URL = "http://localhost:8080/api";

export const fetchLocations = createAsyncThunk(
  "search/fetchLocations",
  async (searchQuery: string) => {
    const params = new URLSearchParams();
    params.append("search", searchQuery);
    params.append("limit", "10");
    const res = await axios.get(`${API_BASE_URL}/hotels/locations?${params}`);
    return res.data.data as LocationSuggestion[];
  },
);

// Async thunk to fetch hotels
export const fetchHotels = createAsyncThunk(
  "search/fetchHotels",
  async (filters: SearchFilters) => {
    const params = new URLSearchParams();
    if (filters.location) {
      const location = filters.location;
      if (location.type === "city") {
        params.append("city", location.name);
      } else if (location.type === "hotel") {
        params.append("name", location.name);
      }
    }
    (filters.accessibilityFeatures || []).forEach((key) => {
      params.append("features", key);
    });
    if (filters.checkIn) {
      params.append("checkInDate", dayjs(filters.checkIn).format("YYYY-MM-DD"));
    }
    if (filters.checkOut) {
      params.append(
        "checkOutDate",
        dayjs(filters.checkOut).format("YYYY-MM-DD"),
      );
    }
    if (filters.rooms) {
      params.append("rooms", filters.rooms.toString());
    }
    const res = await axios.get(
      `${API_BASE_URL}/hotels/search?${params.toString()}`,
    );
    return res.data as Hotel[];
  },
);

const initialState: SearchState = {
  filters: {
    location: null,
    checkIn: dayjs().toISOString(),
    checkOut: dayjs().add(1, "day").toISOString(),
    guests: 1,
    rooms: 1,
    accessibilityFeatures: [],
  },
  locationSuggestions: [],
  isFetchingHotels: false,
  searchError: null,
  isFetchingSuggestions: false,
  suggestionError: null,
  hotels: [],
  shouldFetchHotels: false,
};

const searchSlice = createSlice({
  name: "search",
  initialState,
  reducers: {
    updateFilters: (state, action: PayloadAction<Partial<SearchFilters>>) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    setSearchRequested: (state) => {
      state.shouldFetchHotels = true;
    },
    clearSearchRequested: (state) => {
      state.shouldFetchHotels = false;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchHotels.pending, (state) => {
        state.isFetchingHotels = true;
        state.searchError = null;
      })
      .addCase(fetchHotels.fulfilled, (state, action) => {
        state.hotels = action.payload;
        state.isFetchingHotels = false;
        state.shouldFetchHotels = false;
      })
      .addCase(fetchHotels.rejected, (state, action) => {
        state.isFetchingHotels = false;
        state.searchError = action.error.message ?? "Unknown error";
        state.shouldFetchHotels = false;
      })
      .addCase(fetchLocations.pending, (state) => {
        state.isFetchingSuggestions = true;
        state.suggestionError = null;
      })
      .addCase(fetchLocations.fulfilled, (state, action) => {
        state.locationSuggestions = action.payload;
        state.isFetchingSuggestions = false;
      })
      .addCase(fetchLocations.rejected, (state, action) => {
        state.isFetchingSuggestions = false;
        state.suggestionError = action.error.message ?? "Unknown error";
      });
  },
});

export const { updateFilters, setSearchRequested, clearSearchRequested } =
  searchSlice.actions;
export default searchSlice.reducer;
