import { combineReducers, configureStore } from "@reduxjs/toolkit";
import searchReducer from "./slices/searchAccommodationSlice.ts";
import checkoutReducer from "./slices/checkoutSlice.ts";
import reservationReducer from "./slices/reservationSlice.ts";
import reviewsReducer from "./slices/reviewSlice.ts";
import hotelDetailsReducer from "./slices/hotelDetailsSlice.ts";

const rootReducer = combineReducers({
  search: searchReducer,
  checkout: checkoutReducer,
  reservation: reservationReducer,
  reviews: reviewsReducer,
  hotelDetails: hotelDetailsReducer,
});

export const setupStore = (preloadedState?: Partial<RootState>) => {
  return configureStore({
    reducer: rootReducer,
    preloadedState,
  });
};

export type RootState = ReturnType<typeof rootReducer>;
export type AppStore = ReturnType<typeof setupStore>;
export type AppDispatch = AppStore["dispatch"];
