// src/config/featureFlags.ts
// Feature flags for controlling app features

export const featureFlags = {
  // Enable/disable the SelectEvent screen
  // When false, app defaults to Wedding event type
  enableEventSelection: false,
} as const;

export type FeatureFlags = typeof featureFlags;
