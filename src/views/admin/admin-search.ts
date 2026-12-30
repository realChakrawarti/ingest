import type { AdminItem } from "./types";

export type AdminQuery = {
  /** Case-insensitive substring match on the raw user id. */
  user: string | null;
  /** Normalized type filter. */
  type: "feed" | "pick" | null;
  /** Raw invalid type value, when a `type:` token is not feed|pick. */
  invalidType: string | null;
  /** Remaining free text (title/description). */
  text: string;
};

const QUALIFIER_RE = /^(user|type):(\S*)$/i;

/**
 * Parse a GitHub-style query string into structured filters.
 * Tokens matching `user:<value>` / `type:<value>` are qualifiers;
 * everything else accumulates as free text. Last qualifier of each
 * kind wins. All matching is done client-side against AdminItem[].
 */
export function parseAdminQuery(raw: string): AdminQuery {
  const tokens = raw.split(/\s+/).filter(Boolean);

  let user: string | null = null;
  let type: AdminQuery["type"] = null;
  let invalidType: string | null = null;
  const textParts: string[] = [];

  for (const token of tokens) {
    const match = QUALIFIER_RE.exec(token);
    if (!match) {
      textParts.push(token);
      continue;
    }

    const key = match[1].toLowerCase();
    const value = (match[2] ?? "").toLowerCase();

    if (key === "user") {
      user = value ? value : null;
      continue;
    }

    if (!value) {
      // Bare `type:` — no filter, no error.
      type = null;
      invalidType = null;
      continue;
    }
    if (value === "feed" || value === "pick") {
      type = value;
      invalidType = null;
    } else {
      type = null;
      invalidType = value;
    }
  }

  return {
    invalidType,
    text: textParts.join(" ").trim(),
    type,
    user,
  };
}

export function filterAdminItems(
  items: AdminItem[],
  query: AdminQuery
): AdminItem[] {
  const textNeedle = query.text.toLowerCase();
  const textWords = textNeedle.split(/\s+/).filter(Boolean);

  return items.filter((item) => {
    if (query.invalidType) {
      return false;
    }
    if (query.type && item.type !== query.type) {
      return false;
    }
    if (
      query.user &&
      !item.userId.toLowerCase().includes(query.user.toLowerCase())
    ) {
      return false;
    }
    if (textWords.length > 0) {
      const haystack = `${item.title} ${item.description}`.toLowerCase();
      if (!textWords.every((word) => haystack.includes(word))) {
        return false;
      }
    }
    return true;
  });
}

export type QueryTokenKind = "text" | "user" | "type";
export type QueryToken = {
  text: string;
  kind: QueryTokenKind;
};

/**
 * Split raw input into renderable tokens, keeping whitespace runs.
 * Used by the highlighted-input overlay (qualifier keys get accent color).
 */
export function tokenize(raw: string): QueryToken[] {
  if (!raw) {
    return [];
  }
  return raw
    .split(/(\s+)/)
    .filter((part) => part.length > 0)
    .map((part) => {
      const match = QUALIFIER_RE.exec(part);
      if (match) {
        return {
          kind: match[1].toLowerCase() === "user" ? "user" : "type",
          text: part,
        };
      }
      return { kind: "text" as const, text: part };
    });
}
