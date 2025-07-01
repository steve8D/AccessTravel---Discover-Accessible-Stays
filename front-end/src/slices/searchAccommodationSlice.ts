import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import {
  type AccessibilityFeatures,
  type SearchFilters,
  type SearchState,
} from "../types";
import dayjs from "dayjs";

const initialState: SearchState = {
  filters: {
    location: "Vancouver, Canada",
    checkIn: dayjs().toISOString(),
    checkOut: "",
    guests: 1,
    rooms: 1,
    accessibilityFeatures: [] as AccessibilityFeatures[],
  },
  isLoading: false,
  error: null,
};

const searchSlice = createSlice({
  name: "search",
  initialState,
  reducers: {
    updateFilters: (state, action: PayloadAction<Partial<SearchFilters>>) => {
      state.filters = { ...state.filters, ...action.payload };
    },
  },
});

export const { updateFilters } = searchSlice.actions;

export default searchSlice.reducer;
