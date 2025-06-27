import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

const mockCall = (data: Record<string, unknown> | undefined) =>
  new Promise((resolve) => setTimeout(() => resolve(data), 1000));

export const createBooking = createAsyncThunk(
  "checkout/createBooking",
  async (payload: CheckoutActionPayload) => {
    const data = await mockCall(payload);
    return data;
  },
);

export type CheckoutState = {
  loading: boolean;
};

export type CheckoutActionPayload = {
  hotelId: string;
  hotelName: string;
  roomId: string;
  roomName: string;
  checkInDate: string; // YYYY-MM-DD format
  checkOutDate: string; // YYYY-MM-DD format
  totalPrice: number;
  guests: number;
  rooms: number;
  accessibilityNeeds: string[];
};

const initialCheckoutData: CheckoutActionPayload = {
  hotelId: "",
  hotelName: "",
  roomId: "",
  roomName: "",
  checkInDate: "",
  checkOutDate: "",
  totalPrice: 0,
  guests: 1,
  rooms: 1,
  accessibilityNeeds: [],
};

export const checkoutSlice = createSlice({
  name: "checkout",
  initialState: {
    checkoutData: initialCheckoutData,
    loading: false,
  },
  reducers: {
    setCheckoutData: (state, action) => {
      state.checkoutData = {
        ...state.checkoutData,
        ...action.payload,
      };
    },
    resetCheckoutData: (state) => {
      state.checkoutData = initialCheckoutData;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(createBooking.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(createBooking.pending, (state) => {
        state.loading = true;
      });
  },
});

export const { setCheckoutData, resetCheckoutData } = checkoutSlice.actions;

export default checkoutSlice.reducer;
