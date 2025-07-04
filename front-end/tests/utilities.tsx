import React, { PropsWithChildren } from "react";
import { render } from "vitest-browser-react";
import { setupStore } from "../src/ReduxStoreConfiguration";
import { Provider } from "react-redux";

// This utility function wraps the provided React element with the Redux Provider
export function renderWithProviders(
  ui: React.ReactElement,
  {
    preloadedState = {},
    // Automatically create a store instance if no store was passed in
    store = setupStore(preloadedState),
    ...renderOptions
  },
) {
  function Wrapper({ children }: PropsWithChildren<unknown>): JSX.Element {
    return <Provider store={store}>{children}</Provider>;
  }
  return { store, ...render(ui, { wrapper: Wrapper, ...renderOptions }) };
}
