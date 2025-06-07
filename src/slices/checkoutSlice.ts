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

type CheckoutActionPayload = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  cardholderName: string;
  cardNumber: number;
  expiryDate: number;
  cvv: number;
  country: string;
  postalCode: string;
  specialRequests: string;
};

export const checkoutSlice = createSlice({
  name: "checkout",
  initialState: {
    loading: false,
  },
  reducers: {},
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

export default checkoutSlice.reducer;
