import { configureStore } from "@reduxjs/toolkit";
import searchReducer from "./slices/searchAccommodationSlice.ts";
import checkoutReducer from "./slices/checkoutSlice.ts";
import reservationReducer from "./slices/reservationSlice.ts";
import reviewsReducer from "./slices/reviewSlice.ts";

export const store = configureStore({
  reducer: {
    search: searchReducer,
    checkout: checkoutReducer,
    reservation: reservationReducer,
    reviews: reviewsReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
