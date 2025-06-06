import type { AccessibilityFeatures } from "../types/accessibilityFeatures.ts";

export const sampleAccessibilityFeaturesData: AccessibilityFeatures = {
  bathroom: {
    rollInShower: false,
    turningSpaceOver60In: false,
    toiletGrabBars: false,
    showerSeat: false,
    doorWidthOver32In: false,
  },
  room: {
    bedHeightOver25In: false,
    bedHeightUnder25In: false,
    freeSpaceUnderBed: false,
    doorWidthOver32In: false,
    smoothFlooring: false,
  },
  hotel: {
    poolLift: false,
    stepFreeEntrance: false,
  },
};

// Array of key-value pairs for top filters
// Format: ["category.featureName", "Display Label"]
export const topAccessibilityFilters: [string, string][] = [
  ["bathroom.rollInShower", "Roll-in Shower"],
  ["bathroom.toiletGrabBars", "Toilet Grab Bars"],
  ["bathroom.doorWidthOver32In", 'Bathroom Door Width > 32"'],
  ["room.doorWidthOver32In", 'Room Door Width > 32"'],
  ["room.freeSpaceUnderBed", "Free Space Under Bed"],
];

// Additional features for the "Show More" section
export const additionalAccessibilityFilters: [string, string][] = [
  ["room.smoothFlooring", "Smooth Flooring"],
  ["hotel.stepFreeEntrance", "Step-free Entrance"],
  ["bathroom.turningSpaceOver60In", 'Turning Space Over 60"'],
  ["bathroom.showerSeat", "Shower Seat"],
  ["room.bedHeightOver25In", 'Bed Height Over 25"'],
  ["room.bedHeightUnder25In", 'Bed Height Under 25"'],
  ["hotel.poolLift", "Pool Lift"],
];
