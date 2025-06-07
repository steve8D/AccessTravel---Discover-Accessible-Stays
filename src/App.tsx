import { Routes, Route, Outlet } from "react-router";
import { useState } from "react";
import { Button } from "baseui/button";
import Nav from "./Nav";
import AuthNav from "./AuthNav";
import HomePage from "./HomePage";
import SearchResultsPage from "./SearchResultsPage";
import CheckoutForm from "./Checkout";
import HotelDetailsPage from "./HotelDetailsPage.tsx";

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const toggleLogin = () => {
    setIsLoggedIn(!isLoggedIn);
  };

  return (
    <div>
      {isLoggedIn ? <AuthNav name={"Richard Stallman"} /> : <Nav />}
      <main>
        <Outlet />
      </main>
      {/* Auth Toggle UI --- To be removed later in dev */}
      <Button
        size="mini"
        onClick={toggleLogin}
        style={{
          position: "fixed",
          bottom: "20px",
          right: "20px",
          zIndex: 1000,
        }}
      >
        {isLoggedIn ? "Log Out" : "Log In"}
      </Button>
    </div>
  );
}

export default function AppRouter() {
  return (
    <Routes>
      <Route path="/" element={<App />}>
        <Route index element={<HomePage />} />
        <Route path="/checkout" element={<CheckoutForm />} />,
        <Route path="search" element={<SearchResultsPage />} />
        <Route path="hotels/*" element={<HotelDetailsPage />} />
      </Route>
    </Routes>
  );
}
