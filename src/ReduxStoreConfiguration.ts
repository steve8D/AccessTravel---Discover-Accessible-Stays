import { configureStore } from "@reduxjs/toolkit";
import searchReducer from "./slices/searchAccommodationSlice.ts";

export const store = configureStore({
  reducer: {
    search: searchReducer,
  },
});
