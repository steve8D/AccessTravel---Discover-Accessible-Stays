import type { AccessibilityFeatures } from "./types/accessibilityFeatures";

export const transformAccessibilityFeatures = (
  features: AccessibilityFeatures[],
) => {
  const accessibilityNeeds: string[] = [];

  features.forEach((feature) => {
    for (const [key, value] of Object.entries(feature.bathroom)) {
      if (value === true) {
        accessibilityNeeds.push(`bathroom.${key}`);
      }
    }
    for (const [key, value] of Object.entries(feature.room)) {
      if (value === true) {
        accessibilityNeeds.push(`room.${key}`);
      }
    }
    for (const [key, value] of Object.entries(feature.hotel)) {
      if (value === true) {
        accessibilityNeeds.push(`hotel.${key}`);
      }
    }
  });

  const uniqueAccessibilityNeeds = new Set(accessibilityNeeds);

  return Array.from(uniqueAccessibilityNeeds);
};
