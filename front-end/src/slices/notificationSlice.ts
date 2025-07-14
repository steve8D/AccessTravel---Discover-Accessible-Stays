import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";

// Define the type for the notification state
interface NotificationState {
  open: boolean;
  message: string;
  severity: "success" | "info" | "warning" | "error";
  autoHideDuration: number | null; // null means it won't auto-hide
}

// Define the initial state
const initialState: NotificationState = {
  open: false,
  message: "",
  severity: "info",
  autoHideDuration: 4000, // Default duration
};

// Create the slice
const notificationSlice = createSlice({
  name: "notification",
  initialState,
  reducers: {
    showNotification: (
      state,
      action: PayloadAction<{
        message: string;
        severity?: "success" | "info" | "warning" | "error";
        autoHideDuration?: number | null;
      }>,
    ) => {
      state.open = true;
      state.message = action.payload.message;
      state.severity = action.payload.severity || "info"; // Default to info
      state.autoHideDuration =
        action.payload.autoHideDuration === undefined
          ? 4000 // Default duration if not provided
          : action.payload.autoHideDuration; // Allow null to disable auto-hide
    },
    hideNotification: (state) => {
      state.open = false;
    },
  },
});

// Export actions and reducer
export const { showNotification, hideNotification } = notificationSlice.actions;
export default notificationSlice.reducer;
