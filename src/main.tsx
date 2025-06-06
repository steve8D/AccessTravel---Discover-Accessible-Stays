import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";
import AppRouter from "./App.tsx";
import { Client as Styletron } from "styletron-engine-monolithic";
import { Provider as StyletronProvider } from "styletron-react";
import { BaseProvider, LightTheme } from "baseui";
import { Provider } from "react-redux";
import { store } from "./ReduxStoreConfiguration";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Provider store={store}>
      <StyletronProvider value={new Styletron()}>
        <BaseProvider theme={LightTheme}>
          <BrowserRouter>
            <AppRouter />
          </BrowserRouter>
        </BaseProvider>
      </StyletronProvider>
    </Provider>
  </StrictMode>,
);
