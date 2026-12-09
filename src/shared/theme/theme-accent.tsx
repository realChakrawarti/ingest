"use client";

import { useEffect } from "react";

import {
  DEFAULT_OKLCH_COLOR,
  formatOklch,
  getAccentForeground,
  parseOklch,
  THEME_ACCENT_STORAGE_KEY,
  type OklchColor,
} from "~/shared/utils/oklch";

const DEFAULT_COLOR = parseOklch(DEFAULT_OKLCH_COLOR) as OklchColor;

/**
 * Applies the given accent color to the document root. The derived palette is
 * computed in CSS from `--theme-accent`, so setting these properties (and the
 * `data-theme-accent` flag) is all that is needed to re-theme the app.
 */
export function applyThemeAccent(color: OklchColor) {
  const root = document.documentElement;

  root.style.setProperty("--theme-accent", formatOklch(color));
  root.style.setProperty(
    "--theme-accent-foreground",
    getAccentForeground(color)
  );
  root.setAttribute("data-theme-accent", "true");
}

export function getStoredThemeAccent(): OklchColor {
  try {
    const storedColor = window.localStorage.getItem(THEME_ACCENT_STORAGE_KEY);
    const parsedColor = storedColor ? parseOklch(storedColor) : null;

    if (parsedColor) {
      return parsedColor;
    }
  } catch {
    // Storage can be unavailable in privacy-restricted browser contexts.
  }

  return DEFAULT_COLOR;
}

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
