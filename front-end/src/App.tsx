import { Routes, Route, Outlet } from "react-router";
import { Button } from "@mui/material";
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
import { setUser } from "./slices/userSlice.ts";

function App() {
  const loggedIn = useAppSelector((state) => state.user.loggedIn);
  const user = useAppSelector((state) => state.user.user);
  const dispatch = useAppDispatch();
  let displayName = "John Smith";
  if (user) {
    displayName = user.firstName + user.lastName;
  }
  const printTokenForDebug = async () => {
    if (auth.currentUser) {
      const val = await auth.currentUser.getIdToken();
      console.log(val);
    }
  };

  onAuthStateChanged(auth, (currentUser) => {
    if (currentUser && currentUser.email) {
      dispatch(setUser({ email: currentUser.email, uid: currentUser.uid }));
    }
  });

  return (
    <>
      {loggedIn ? <AuthNav name={displayName} /> : <Nav />}
      <main>
        <Outlet />
      </main>
      <Button
        variant="contained"
        size="small"
        onClick={printTokenForDebug}
        sx={{
          position: "fixed",
          bottom: "20px",
          right: "20px",
          zIndex: 1000,
        }}
      >
        Put token in console
      </Button>
      <NotificationSnackbar />
    </>
  );
}

export default function AppRouter() {
  return (
    <Routes>
      <Route path="/" element={<App />}>
        <Route index element={<HomePage />} />
        <Route path="/checkout" element={<CheckoutForm />} />,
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
