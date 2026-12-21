import React from "react";
import "./ThemeBackground.css";

// Flat page canvas that follows the theme tokens. The earlier starfield, orbit
// image, and beach scene were decorative depth with no job, so the background
// is one solid token colour per theme.
export default function ThemeBackground() {
    return <div className="theme-atmosphere" aria-hidden="true" />;
}
