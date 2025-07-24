import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { type User, isPartialUser } from "../types/user.ts";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  reauthenticateWithCredential,
  updatePassword,
  EmailAuthProvider,
  getAuth,
} from "firebase/auth";
import { auth } from "../config/firebase-config.ts";
import { FirebaseError } from "@firebase/util";

const API_BASE_URL = "http://localhost:8080/api";

interface UserState {
  loggedIn: boolean;
  user: User;
}

const initialState: UserState = {
  loggedIn: false,
  user: {
    _id: "",
    uid: "",
    email: "",
    phone: "",
    firstName: "",
    lastName: "",
  },
};

async function getTheUserInfoAssociatedWithLogin(uid: string): Promise<{
  _id: string;
  phone: string;
  lastName: string;
  firstName: string;
}> {
  const response = await fetch(`${API_BASE_URL}/users/${uid}`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
  });
  if (!response.ok) {
    throw new Error("HTTP ERROR:" + response.status);
  }
  const json = await response.json();
  let data = { _id: "", phone: "", lastName: "", firstName: "" };
  if (json.success) {
    data = json.data as {
      _id: string;
      phone: string;
      lastName: string;
      firstName: string;
    };
  }
  return data;
}

async function setTheUserIDAssociatedWithCustomData(
  uid: string,
  phone: string,
  firstName: string,
  lastName: string,
): Promise<User> {
  const response = await fetch(`${API_BASE_URL}/users`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({
      uid: uid,
      phone: phone,
      firstName: firstName,
      lastName: lastName,
    }),
  });
  if (!response.ok) {
    throw new Error("HTTP ERROR:" + response.status);
  }

  const json = await response.json();

  return json.data as User;
}

export const createUser = createAsyncThunk(
  "users/create",
  async ({
    email,
    password,
    phone,
    firstName,
    lastName,
  }: {
    email: string;
    password: string;
    phone: string;
    firstName: string;
    lastName: string;
  }) => {
    const userCredentials = await createUserWithEmailAndPassword(
      auth,
      email,
      password,
    );
    const user = userCredentials.user;
    firstName = !firstName ? "" : firstName;
    lastName = !lastName ? "" : lastName;
    phone = !phone ? "" : phone;
    return await setTheUserIDAssociatedWithCustomData(
      user.uid,
      phone,
      firstName,
      lastName,
    );
  },
);

export const updateUserProfile = createAsyncThunk(
  "users/updateProfile",
  async ({
    uid,
    firstName,
    lastName,
    phone,
  }: {
    uid: string;
    firstName: string;
    lastName: string;
    phone: string;
  }) => {
    const auth = getAuth();
    const user = auth.currentUser;

    if (!user) {
      throw new Error("No user is authenticated to perform this action.");
    }

    const token = await user.getIdToken();

    const response = await fetch(`${API_BASE_URL}/users/${uid}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        firstName,
        lastName,
        phone,
      }),
    });

    const jsonResponse = await response.json();

    if (!response.ok) {
      throw new Error(jsonResponse.message || "Failed to update user profile.");
    }

    const result = jsonResponse.result;

    if (isPartialUser(result)) {
      return result;
    }

    throw new Error("Invalid user data returned from server.");
  },
);

export const updateUserPassword = createAsyncThunk(
  "users/updatePassword",
  async (
    {
      currentPassword,
      newPassword,
    }: {
      currentPassword: string;
      newPassword: string;
    },
    { rejectWithValue },
  ) => {
    const user = auth.currentUser;
    if (!user || !user.email) {
      return rejectWithValue("No user is currently signed in.");
    }

    const credential = EmailAuthProvider.credential(
      user.email,
      currentPassword,
    );

    try {
      await reauthenticateWithCredential(user, credential);
      await updatePassword(user, newPassword);

      return { success: true };
    } catch (error) {
      if (error instanceof FirebaseError) {
        if (error.code === "auth/invalid-credential") {
          return rejectWithValue(
            "The current password you entered is incorrect.",
          );
        }

        if (error.code === "auth/too-many-requests") {
          return rejectWithValue("Too many attempts. Please try again later.");
        }
      }

      return rejectWithValue(
        "An unexpected error occurred while updating the password.",
      );
    }
  },
);

export const loginUser = createAsyncThunk(
  "users/login",
  async ({ email, password }: { email: string; password: string }) => {
    const userCredentials = await signInWithEmailAndPassword(
      auth,
      email,
      password,
    );
    const user = userCredentials.user;
    const info: {
      _id: string;
      phone: string;
      lastName: string;
      firstName: string;
    } = await getTheUserInfoAssociatedWithLogin(user.uid);
    return {
      _id: info._id,
      uid: user.uid,
      email: email,
      phone: info.phone,
      lastName: info.lastName,
      firstName: info.firstName,
    };
  },
);

export const logoutUser = createAsyncThunk(
  "users/logout",
  async (_, { dispatch }) => {
    dispatch(performLogout());
    try {
      await signOut(auth);
    } catch (error) {
      console.log(error);
    }
  },
);

export const setUser = createAsyncThunk(
  "users/set",
  async ({ email, uid }: { email: string; uid: string }) => {
    const info: {
      _id: string;
      phone: string;
      lastName: string;
      firstName: string;
    } = await getTheUserInfoAssociatedWithLogin(uid);
    return {
      _id: info._id,
      uid: uid,
      email: email,
      phone: info.phone,
      lastName: info.lastName,
      firstName: info.firstName,
    };
  },
);

const userSlice = createSlice({
  name: "users",
  initialState,
  reducers: {
    performLogout: (state) => {
      state.user = initialState.user;
      state.loggedIn = false;
    },
  },
  extraReducers: (builder) => {
    builder.addCase(createUser.fulfilled, (state, action) => {
      state.user = action.payload;
      state.loggedIn = true;
    });
    builder.addCase(loginUser.fulfilled, (state, action) => {
      state.user = action.payload;
      state.loggedIn = true;
    });
    builder.addCase(setUser.fulfilled, (state, action) => {
      state.user = action.payload;
      state.loggedIn = true;
    });
    builder.addCase(updateUserProfile.fulfilled, (state, action) => {
      state.user = { ...state.user, ...action.payload };
    });
  },
});

export const { performLogout } = userSlice.actions;

export default userSlice.reducer;
