import { useEffect, useState } from "react";
import { Routes, Route, Outlet } from "react-router";
import { CircularProgress, Box } from "@mui/material";
import Nav from "./Nav";
import AuthNav from "./AuthNav";
import HomePage from "./HomePage";
import SearchResultsPage from "./SearchResultsPage";
import CheckoutForm from "./Checkout";
import HotelDetailsPage from "./components/HotelDetailsPage/HotelDetailsPage.tsx";
import Reservations from "./components/Reservations.tsx";
import Login from "./Login.tsx";
import CreateUser from "./CreateUser.tsx";
import ManageAccount from "./ManageAccount.tsx";
import NotFoundPage from "./NotFoundPage.tsx";
import { useAppDispatch, useAppSelector } from "./ReduxHooks.ts";
import { auth } from "./config/firebase-config.ts";
import NotificationSnackbar from "./components/NotificationSnackbar";
import { onAuthStateChanged } from "firebase/auth";
import { setUser, performLogout } from "./slices/userSlice.ts";

const AppLayout = () => {
  const loggedIn = useAppSelector((state) => state.user.loggedIn);
  const user = useAppSelector((state) => state.user.user);
  let displayName = "User";
  if (user && user.firstName) {
    displayName = `${user.firstName} ${user.lastName}`;
  }

  return (
    <>
      {loggedIn ? <AuthNav name={displayName} /> : <Nav />}
      <main>
        <Outlet />
      </main>
      <NotificationSnackbar />
    </>
  );
};

export default function AppRouter() {
  const dispatch = useAppDispatch();
  const [authReady, setAuthReady] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (currentUser && currentUser.email) {
        dispatch(setUser({ email: currentUser.email, uid: currentUser.uid }));
      } else {
        dispatch(performLogout());
      }
      setAuthReady(true);
    });
    return () => unsubscribe();
  }, [dispatch]);

  if (!authReady) {
    return (
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "100vh",
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Routes>
      <Route path="/" element={<AppLayout />}>
        <Route index element={<HomePage />} />
        <Route path="/checkout" element={<CheckoutForm />} />
        <Route path="search" element={<SearchResultsPage />} />
        <Route path="/account/trips" element={<Reservations />} />
        <Route path="/account" element={<ManageAccount />} />
        <Route path="hotels/:id" element={<HotelDetailsPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/create-user" element={<CreateUser />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
