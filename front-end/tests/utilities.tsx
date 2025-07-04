import React, { PropsWithChildren } from "react";
import { ComponentRenderOptions, render } from "vitest-browser-react";
import {
  setupStore,
  AppStore,
  RootState,
} from "../src/ReduxStoreConfiguration";
import { Provider } from "react-redux";

interface ExtendedRenderOptions
  extends Omit<ComponentRenderOptions, "queries"> {
  preloadedState?: Partial<RootState>;
  initStore?: AppStore;
}

// This utility function wraps the provided React element with the Redux Provider
export function renderWithProviders(
  ui: React.ReactElement,
  options: ExtendedRenderOptions = {},
) {
  const { preloadedState = {}, initStore, ...renderOptions } = options;
  const store = initStore || setupStore(preloadedState);
  function Wrapper({ children }: PropsWithChildren<unknown>): JSX.Element {
    return <Provider store={store}>{children}</Provider>;
  }
  return { store, ...render(ui, { wrapper: Wrapper, ...renderOptions }) };
}
 