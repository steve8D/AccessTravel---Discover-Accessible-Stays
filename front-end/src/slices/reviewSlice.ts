import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import type { Review } from "../types";
import type { ReservationStatus } from "../types";

const API_BASE_URL = "http://localhost:8080/api";

interface ReviewsState {
  reviews: Review[];
  isUpdatingStatus: boolean;
  updateStatusError: string | null;
  isLoading: boolean;
  error: string | null;
}

const initialState: ReviewsState = {
  reviews: [],
  isUpdatingStatus: false,
  updateStatusError: null,
  isLoading: false,
  error: null,
};

export const fetchReviewsByHotelId = createAsyncThunk(
  "reviews/fetchReviewsByHotelId",
  async (hotelId: string, { rejectWithValue }) => {
    try {
      const response = await fetch(`${API_BASE_URL}/reviews/hotel/${hotelId}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(
          errorData.message || `HTTP error! status: ${response.status}`,
        );
      }

      const data = await response.json();
      // Transform _id to id for each review
      const transformedData = (data.data || []).map(
        (review: { _id: string; [key: string]: unknown }) => {
          const { _id, ...rest } = review;
          return {
            ...rest,
            id: _id.toString(), // Convert _id to id
          };
        },
      );
      return transformedData;
    } catch (error) {
      console.error("Error fetching reviews by hotel ID:", error);
      return rejectWithValue(
        error instanceof Error
          ? error.message
          : "Failed to fetch reviews for this hotel",
      );
    }
  },
);

export const addReviewAndUpdateStatus = createAsyncThunk(
  "reviews/addReviewAndUpdateStatus",
  async (
    { review, reservationId }: { review: Review; reservationId: string },
    { rejectWithValue },
  ) => {
    try {
      const reviewResponse = await fetch(
        `${API_BASE_URL}/reviews/user/${review.userId}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify(review),
        },
      );

      if (!reviewResponse.ok) {
        const errorData = await reviewResponse.json();
        throw new Error(
          errorData.message || `HTTP error! status: ${reviewResponse.status}`,
        );
      }

      const reviewData = await reviewResponse.json();

      if (!reviewData.success) {
        throw new Error(reviewData.message || "Failed to create review");
      }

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
  reducers: {},
  extraReducers: (builder) => {
    builder
      // Handle fetchReviewsByHotelId cases
      .addCase(fetchReviewsByHotelId.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchReviewsByHotelId.fulfilled, (state, action) => {
        state.isLoading = false;
        // Replace existing reviews for this hotel with the fetched ones
        state.reviews = action.payload;
      })
      .addCase(fetchReviewsByHotelId.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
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

export default reviewsSlice.reducer;
