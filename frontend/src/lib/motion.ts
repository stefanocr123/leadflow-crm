// Apple-feel motion constants. Durations in ms, easings as CSS cubic-bezier strings.
// Keep these aligned with --ease-apple in styles.css so JS-driven and CSS-driven
// animations feel identical.

export const DURATION = {
  instant: 120,
  fast: 200,
  normal: 320,
  slow: 500,
  spring: 700,
} as const;

export const EASE = {
  // Default Apple-like ease-out — covers 90% of UI motion.
  apple: "cubic-bezier(0.25, 1, 0.5, 1)",
  // Snappier ease-out for taps and small UI bits.
  snap: "cubic-bezier(0.32, 0.72, 0, 1)",
  // Subtle overshoot for "spring" feel (toast slide-in, modal pop).
  spring: "cubic-bezier(0.34, 1.56, 0.64, 1)",
  // Standard ease-in for exits.
  exit: "cubic-bezier(0.5, 0, 0.75, 0)",
  // Linear for progress bars / shimmering skeletons.
  linear: "linear",
} as const;

export const STAGGER = {
  listItem: 40,
  view: 60,
  card: 80,
} as const;
