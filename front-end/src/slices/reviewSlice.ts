import {
  createSlice,
  createAsyncThunk,
  type PayloadAction,
} from "@reduxjs/toolkit";
import type { Review } from "../types";
import type { ReservationStatus } from "../types/reservation";

const API_BASE_URL = "http://localhost:8080/api";

interface ReviewsState {
  reviews: Review[];
  isUpdatingStatus: boolean;
  updateStatusError: string | null;
}

const initialState: ReviewsState = {
  reviews: [],
  isUpdatingStatus: false,
  updateStatusError: null,
};

export const addReviewAndUpdateStatus = createAsyncThunk(
  "reviews/addReviewAndUpdateStatus",
  async (
    { review, reservationId }: { review: Review; reservationId: string },
    { dispatch, rejectWithValue },
  ) => {
    try {
      // First add the review locally (synchronous action)
      dispatch(addReview(review));

      // Then update the reservation status if the reservation was checked out
      const response = await fetch(
        `${API_BASE_URL}/reservations/${reservationId}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            status: "reviewed" as ReservationStatus,
          }),
        },
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(
          errorData.message || `HTTP error! status: ${response.status}`,
        );
      }

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.message || "Failed to update reservation status");
      }

      return data.data;
    } catch (error) {
      console.error("Error in addReviewAndUpdateStatus:", error);
      return rejectWithValue(
        error instanceof Error
          ? error.message
          : "Failed to process review and update status",
      );
    }
  },
);

const reviewsSlice = createSlice({
  name: "reviews",
  initialState,
  reducers: {
    addReview: (state, action: PayloadAction<Review>) => {
      state.reviews.push(action.payload);
    },
  },
  extraReducers: (builder) => {
    builder
      // Handle addReviewAndUpdateStatus cases
      .addCase(addReviewAndUpdateStatus.pending, (state) => {
        state.isUpdatingStatus = true;
        state.updateStatusError = null;
      })
      .addCase(addReviewAndUpdateStatus.fulfilled, (state) => {
        state.isUpdatingStatus = false;
      })
      .addCase(addReviewAndUpdateStatus.rejected, (state, action) => {
        state.isUpdatingStatus = false;
        state.updateStatusError = action.payload as string;
      });
  },
});

export const { addReview } = reviewsSlice.actions;
export default reviewsSlice.reducer;
