import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { auth } from "../config/firebase-config.ts";
import axios from "axios";

const API_BASE_URL = "http://localhost:8080/api";

interface AccessProfileState {
  profile: string[];
  enabled: boolean;
  isLoading: boolean;
  error: string | null;
}

const initialState: AccessProfileState = {
  profile: [],
  enabled: true,
  isLoading: false,
  error: null,
};

export const fetchAccessProfile = createAsyncThunk(
  "accessProfile/fetchAccessProfile",
  async (uid: string) => {
    const user = auth.currentUser;
    if (!user) throw new Error("Not authenticated");
    const token = await user.getIdToken();

    const response = await axios.get(`${API_BASE_URL}/users/${uid}/access`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    return response.data as { profile: string[]; enabled: boolean };
  },
);

export const saveAccessProfile = createAsyncThunk(
  "accessProfile/saveAccessProfile",
  async ({ uid, profile }: { uid: string; profile: string[] }) => {
    const user = auth.currentUser;
    if (!user) throw new Error("Not authenticated");
    const token = await user.getIdToken();

    const response = await axios.put(
      `${API_BASE_URL}/users/${uid}/access`,
      profile,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    );

    return response.data as string[];
  },
);

export const patchAccessProfile = createAsyncThunk(
  "accessProfile/patchAccessProfile",
  async ({
    uid,
    add,
    remove,
  }: {
    uid: string;
    add?: string[];
    remove?: string[];
  }) => {
    const user = auth.currentUser;
    if (!user) throw new Error("Not authenticated");
    const token = await user.getIdToken();

    const response = await axios.patch(
      `${API_BASE_URL}/users/${uid}/access`,
      { add, remove },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    );

    return response.data as string[];
  },
);

export const toggleProfileEnabled = createAsyncThunk(
  "accessProfile/toggleProfileEnabled",
  async ({ uid, enabled }: { uid: string; enabled: boolean }) => {
    const user = auth.currentUser;
    if (!user) throw new Error("Not authenticated");
    const token = await user.getIdToken();

    const response = await axios.patch(
      `${API_BASE_URL}/users/${uid}/access/toggle`,
      { enabled },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    );

    return response.data as { enabled: boolean };
  },
);

const accessProfileSlice = createSlice({
  name: "accessProfile",
  initialState,
  reducers: {
    setProfile: (state, action) => {
      state.profile = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAccessProfile.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchAccessProfile.fulfilled, (state, action) => {
        state.isLoading = false;
        state.profile = action.payload.profile;
        state.enabled = action.payload.enabled;
      })
      .addCase(fetchAccessProfile.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message ?? "Failed to fetch profile";
      })

      .addCase(saveAccessProfile.fulfilled, (state, action) => {
        state.profile = action.payload;
      })

      .addCase(patchAccessProfile.fulfilled, (state, action) => {
        state.profile = action.payload;
      })

      .addCase(toggleProfileEnabled.fulfilled, (state, action) => {
        state.enabled = action.payload.enabled;
      });
  },
});

export const { setProfile } = accessProfileSlice.actions;
export const selectAccessProfile = (state: {
  accessProfile: AccessProfileState;
}) => state.accessProfile;

export default accessProfileSlice.reducer;
