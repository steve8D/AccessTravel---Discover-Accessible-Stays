import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";
import AppRouter from "./App.tsx";
import { Provider } from "react-redux";
import { setupStore } from "./ReduxStoreConfiguration";
import { ThemeProvider } from "@mui/material/styles";
import theme from "./theme.ts";

const store = setupStore();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Provider store={store}>
      <ThemeProvider theme={theme}>
        <BrowserRouter>
          <AppRouter />
        </BrowserRouter>
      </ThemeProvider>
    </Provider>
  </StrictMode>,
);
