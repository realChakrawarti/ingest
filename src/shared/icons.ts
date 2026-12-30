import { Archive, BookOpen, type LucideIcon } from "lucide-react";

/**
 * Central registry of frequently used icons.
 * Keep names domain-oriented so call sites don't hardcode lucide glyphs.
 */
export const AppIcons = {
  feed: BookOpen,
  pick: Archive,
} as const satisfies Record<string, LucideIcon>;

export type AppIconKey = keyof typeof AppIcons;
