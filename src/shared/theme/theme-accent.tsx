"use client";

import { useEffect } from "react";

import { applyThemeAccent, getStoredThemeAccent } from "./theme-accent-utils";

/**
 * Applies the persisted accent color once on mount. Mounted at the app root
 * so the accent survives the mobile sidebar (a Sheet) unmounting its children.
 */
export default function ThemeAccent() {
  useEffect(() => {
    applyThemeAccent(getStoredThemeAccent());
  }, []);

  return null;
}
