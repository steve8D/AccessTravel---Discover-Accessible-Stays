export type AccessibilityFeatures = {
  bathroom: {
    [key: string]: boolean;
  };
  room: {
    [key: string]: boolean;
  };
  hotel: {
    [key: string]: boolean;
  };
};

export const AccessibilityFeatureState = {
  UNKNOWN: "unknown",
  EXISTS: "exists",
  DOES_NOT_EXIST: "doesNotExist",
} as const;

export type AccessibilityFeatureState =
  (typeof AccessibilityFeatureState)[keyof typeof AccessibilityFeatureState];
