import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import type { Review } from "../types";
import { auth } from "../config/firebase-config.ts";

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

export const fetchReviewImage = createAsyncThunk(
  "reviews/fetchReviewImage",
  async (imageId: string, { rejectWithValue }) => {
    try {
      const response = await fetch(`${API_BASE_URL}/images/${imageId}`, {
        method: "GET",
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const blob = await response.blob();
      return URL.createObjectURL(blob);
    } catch (error) {
      return rejectWithValue(
        error instanceof Error ? error.message : "Failed to fetch review image",
      );
    }
  },
);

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
    {
      review,
      reservationId,
      imageFile,
    }: {
      review: Review;
      reservationId: string;
      imageFile?: File;
    },
    { rejectWithValue },
  ) => {
    try {
      const formData = new FormData();
      const user = auth.currentUser;
      const token = user ? await user.getIdToken() : "";

      formData.append("reviewData", JSON.stringify(review));
      formData.append("reservationId", reservationId);

      if (imageFile) {
        formData.append("image", imageFile);
      }

      // Use the new endpoint that handles both operations in a single request
      const response = await fetch(
        `${API_BASE_URL}/reviews/user/${review.userId}`,
        {
          method: "POST",
          headers: {
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: formData,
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
        throw new Error(
          `Failed to process review and update status: ${data.message}`,
        );
      }

      return data.data;
    } catch (error) {
      console.error("Error in addReviewAndUpdateStatus:", error);
      return rejectWithValue(
        error instanceof Error
          ? `Failed to process review and update status: ${error.message}`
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
      // Handle fetchReviewImage cases
      .addCase(fetchReviewImage.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchReviewImage.fulfilled, (state) => {
        state.isLoading = false;
      })
      .addCase(fetchReviewImage.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });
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
