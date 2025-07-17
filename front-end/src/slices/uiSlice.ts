import { createSlice } from "@reduxjs/toolkit";

interface UIState {
  isLoginModalOpen: boolean;
  isSignupModalOpen: boolean;
}

const initialState: UIState = {
  isLoginModalOpen: false,
  isSignupModalOpen: false,
};

const uiSlice = createSlice({
  name: "ui",
  initialState,

  reducers: {
    openLoginModal: (state) => {
      state.isLoginModalOpen = true;
      state.isSignupModalOpen = false;
    },
    closeLoginModal: (state) => {
      state.isLoginModalOpen = false;
    },
    openSignupModal: (state) => {
      state.isSignupModalOpen = true;
      state.isLoginModalOpen = false;
    },
    closeSignupModal: (state) => {
      state.isSignupModalOpen = false;
    },
  },
});

export const {
  openLoginModal,
  closeLoginModal,
  openSignupModal,
  closeSignupModal,
} = uiSlice.actions;

export default uiSlice.reducer;
