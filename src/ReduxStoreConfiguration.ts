import { configureStore } from "@reduxjs/toolkit";
import searchReducer from "./slices/searchAccommodationSlice.ts";
import checkoutReducer from "./slices/checkoutSlice.ts";

export const store = configureStore({
  reducer: {
    search: searchReducer,
    checkout: checkoutReducer,
  },
});
