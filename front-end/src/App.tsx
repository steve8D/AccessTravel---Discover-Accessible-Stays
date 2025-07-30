import { useEffect, useState, useRef } from "react";
import { Routes, Route, Outlet, useLocation, useNavigate } from "react-router";
import { CircularProgress, Box } from "@mui/material";
import Nav from "./Nav";
import AuthNav from "./AuthNav";
import HomePage from "./HomePage";
import SearchResultsPage from "./SearchResultsPage";
import CheckoutForm from "./Checkout";
import HotelDetailsPage from "./components/HotelDetailsPage/HotelDetailsPage.tsx";
import Reservations from "./components/Reservations.tsx";
import ManageAccount from "./ManageAccount.tsx";
import AccessibilityProfile from "./AccessibilityProfile.tsx";
import NotFoundPage from "./NotFoundPage.tsx";
import { useAppDispatch, useAppSelector } from "./ReduxHooks.ts";
import { auth } from "./config/firebase-config.ts";
import NotificationSnackbar from "./components/NotificationSnackbar";
import { onAuthStateChanged } from "firebase/auth";
import { setUser, performLogout } from "./slices/userSlice.ts";
import { showNotification } from "./slices/notificationSlice.ts";
import { openLoginModal } from "./slices/uiSlice.ts";
import { fetchAccessProfile } from "./slices/a11yProfileSlice";

const AppLayout = () => {
  const { loggedIn, user } = useAppSelector((state) => state.user);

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
  const { loggedIn, user } = useAppSelector((state) => state.user);
  const location = useLocation();
  const navigate = useNavigate();
  const wasOnAccountPageRef = useRef(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser && currentUser.email) {
        await dispatch(
          setUser({ email: currentUser.email, uid: currentUser.uid }),
        );
      } else {
        dispatch(performLogout());
      }
      setAuthReady(true);
    });
    return () => unsubscribe();
  }, [dispatch]);

  useEffect(() => {
    if (!authReady) return;

    const pathname = location.pathname;
    const isAccountRoute = pathname.startsWith("/account");

    wasOnAccountPageRef.current = isAccountRoute;

    if (isAccountRoute && !loggedIn) {
      dispatch(
        showNotification({
          message: "You must be logged in to access this page.",
          severity: "warning",
        }),
      );

      if (!wasOnAccountPageRef.current) {
        dispatch(openLoginModal());
      }

      setTimeout(() => {
        navigate("/");
      }, 2000);
    }
  }, [authReady, location.pathname, loggedIn, dispatch, navigate]);

  useEffect(() => {
    if (loggedIn && user?.uid) {
      dispatch(fetchAccessProfile(user.uid));
    }
  }, [dispatch, loggedIn, user?.uid]);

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
        <Route
          path="/account/accessibility"
          element={<AccessibilityProfile />}
        />
        <Route path="/account" element={<ManageAccount />} />
        <Route path="hotels/:id" element={<HotelDetailsPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
