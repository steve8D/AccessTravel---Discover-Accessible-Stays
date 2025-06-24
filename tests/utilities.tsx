import React from "react";
import { render } from "vitest-browser-react";
import { store } from "../src/ReduxStoreConfiguration";
import { Provider } from "react-redux";
import { AccessibilityFeatures } from "../src/types";

// This utility function wraps the provided React element with the Redux Provider
export const renderWithProviders = (
  ui: React.ReactElement,
  p0?: {
    preloadedState: {
      search: {
        filters: { accessibilityFeatures: AccessibilityFeatures[] };
        isLoading: boolean;
      };
    };
  },
) => {
  return render(
    <Provider store={store}>{React.cloneElement(ui, { ...p0 })}</Provider>,
  );
};
