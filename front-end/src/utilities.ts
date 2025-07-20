import type { AccessibilityFeatures } from "./types/accessibilityFeatures";
import {
  topAccessibilityFilters,
  additionalAccessibilityFilters,
} from "./data/accessibilityFeatures";

/**
 * Converts an accessibility feature key to its corresponding human-readable label
 * @param key The accessibility feature key in format "category.featureName"
 * @returns The human-readable label or the original key if no matching label is found
 */
export const accessibilityKeyToLabel = (key: string): string => {
  const allFilters = [
    ...topAccessibilityFilters,
    ...additionalAccessibilityFilters,
  ];

  const matchingEntry = allFilters.find(([id]) => id === key);

  return matchingEntry ? matchingEntry[1] : key;
};

/**
 * Transforms accessibility features from a structured format to a flat array of feature keys.
 *
 * This function takes an array of AccessibilityFeatures objects and flattens them into
 * a single array of unique accessibility feature identifiers. Each feature is represented
 * as a namespaced string in the format "category.featureName".
 *
 * @param features - Array of AccessibilityFeatures objects containing bathroom, room, and hotel accessibility features
 * @returns Array of unique accessibility feature keys in the format "category.featureName"
 *
 * @example
 * ```typescript
 * const features = [
 *   {
 *     bathroom: { grabBars: true, rollInShower: false },
 *     room: { wideDoorway: true, lowLightSwitches: true },
 *     hotel: { elevator: true, ramp: false }
 *   },
 *   {
 *     bathroom: { grabBars: true }, // Duplicate - will be removed
 *     room: { accessibleParking: true },
 *     hotel: { hearingLoop: true }
 *   }
 * ];
 *
 * const result = transformAccessibilityFeatures(features);
 * // Returns: ["bathroom.grabBars", "room.wideDoorway", "room.lowLightSwitches", "hotel.elevator", "room.accessibleParking", "hotel.hearingLoop"]
 * ```
 */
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

/**
 * Formats a string of digits into a standard US phone number.
 * (e.g., "1234567890" => "(123) 456-7890")
 * @param digits - The raw digit string.
 * @returns The formatted phone number string for display.
 */
export const formatPhoneNumberForDisplay = (digits: string): string => {
  if (!digits) return "";
  const areaCode = digits.slice(0, 3);
  const middle = digits.slice(3, 6);
  const last = digits.slice(6, 10);

  if (digits.length > 6) {
    return `(${areaCode}) ${middle}-${last}`;
  } else if (digits.length > 3) {
    return `(${areaCode}) ${middle}`;
  } else {
    return digits;
  }
};

/**
 * Processes phone number input to extract raw digits, handling backspacing.
 * @param newInputValue - The new value from the input element (e.g., e.target.value).
 * @param currentDigits - The current raw digits stored in your state.
 * @returns The new string of raw digits, limited to 10.
 */
export const getDigitsFromPhoneInput = (
  newInputValue: string,
  currentDigits: string,
): string => {
  let newRawDigits = newInputValue.replace(/\D/g, "");

  if (
    newRawDigits === currentDigits &&
    newInputValue.length < formatPhoneNumberForDisplay(currentDigits).length
  ) {
    newRawDigits = newRawDigits.slice(0, -1);
  }

  return newRawDigits.slice(0, 10);
};
