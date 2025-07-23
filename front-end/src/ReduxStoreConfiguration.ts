import { combineReducers, configureStore } from "@reduxjs/toolkit";
import searchReducer from "./slices/searchAccommodationSlice.ts";
import checkoutReducer from "./slices/checkoutSlice.ts";
import reservationReducer from "./slices/reservationSlice.ts";
import reviewsReducer from "./slices/reviewSlice.ts";
import userReducer from "./slices/userSlice.ts";
import notificationReducer from "./slices/notificationSlice";
import hotelDetailsReducer from "./slices/hotelDetailsSlice.ts";
import uiReducer from "./slices/uiSlice.ts";
import a11yProfileReducer from "./slices/a11yProfileSlice.ts";

const rootReducer = combineReducers({
  search: searchReducer,
  checkout: checkoutReducer,
  reservation: reservationReducer,
  reviews: reviewsReducer,
  user: userReducer,
  notification: notificationReducer,
  hotelDetails: hotelDetailsReducer,
  ui: uiReducer,
  accessibilityProfile: a11yProfileReducer,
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
