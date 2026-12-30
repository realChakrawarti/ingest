import { describe, expect, it } from "vitest";

import type { AdminItem } from "./types";
import { filterAdminItems, parseAdminQuery, tokenize } from "./admin-search";

const items: AdminItem[] = [
  {
    createdAt: "2025-12-01T00:00:00.000Z",
    description: "YouTube channels about cooking",
    id: "abc123",
    isPublic: true,
    title: "Cooking Feed",
    type: "feed",
    updatedAt: "2025-12-10T00:00:00.000Z",
    userId: "user-alpha",
  },
  {
    createdAt: "2025-11-20T00:00:00.000Z",
    description: "Picked tech videos",
    id: "def456",
    isPublic: false,
    title: "Tech Picks",
    type: "pick",
    updatedAt: "2025-12-13T00:00:00.000Z",
    userId: "user-beta",
  },
];

describe("parseAdminQuery", () => {
  it("returns an empty query for empty input", () => {
    expect(parseAdminQuery("")).toEqual({
      invalidType: null,
      text: "",
      type: null,
      user: null,
    });
  });

  it("parses a type qualifier", () => {
    expect(parseAdminQuery("type:feed").type).toBe("feed");
    expect(parseAdminQuery("TYPE:Pick").type).toBe("pick");
  });

  it("flags an invalid type value", () => {
    const query = parseAdminQuery("type:banana");
    expect(query.type).toBeNull();
    expect(query.invalidType).toBe("banana");
  });

  it("parses a user qualifier case-insensitively", () => {
    expect(parseAdminQuery("user:USER-ALPHA").user).toBe("user-alpha");
  });

  it("collects remaining tokens as free text", () => {
    const query = parseAdminQuery("user:u1 type:feed hello world");
    expect(query.text).toBe("hello world");
  });

  it("last qualifier of the same kind wins", () => {
    expect(parseAdminQuery("type:feed type:pick").type).toBe("pick");
    expect(parseAdminQuery("user:a user:b").user).toBe("b");
  });

  it("treats bare qualifiers as no filter", () => {
    expect(parseAdminQuery("type: user:")).toMatchObject({
      type: null,
      user: null,
      invalidType: null,
    });
  });
});

describe("filterAdminItems", () => {
  it("returns everything for an empty query", () => {
    expect(filterAdminItems(items, parseAdminQuery(""))).toHaveLength(2);
  });

  it("filters by type", () => {
    const result = filterAdminItems(items, parseAdminQuery("type:feed"));
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("abc123");
  });

  it("filters by userId substring", () => {
    const result = filterAdminItems(items, parseAdminQuery("user:beta"));
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("def456");
  });

  it("matches free text against title and description", () => {
    expect(
      filterAdminItems(items, parseAdminQuery("cooking"))[0]?.id
    ).toBe("abc123");
    expect(filterAdminItems(items, parseAdminQuery("picked"))[0]?.id).toBe(
      "def456"
    );
  });

  it("requires every free-text word to match", () => {
    expect(
      filterAdminItems(items, parseAdminQuery("cooking tech"))
    ).toHaveLength(0);
  });

  it("returns nothing for an invalid type", () => {
    expect(filterAdminItems(items, parseAdminQuery("type:banana"))).toHaveLength(
      0
    );
  });

  it("combines qualifiers and free text", () => {
    const result = filterAdminItems(
      items,
      parseAdminQuery("user:user type:pick tech")
    );
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("def456");
  });
});

describe("tokenize", () => {
  it("keeps whitespace tokens and flags qualifiers", () => {
    expect(tokenize("user:a type:feed hello")).toEqual([
      { kind: "user", text: "user:a" },
      { kind: "text", text: " " },
      { kind: "type", text: "type:feed" },
      { kind: "text", text: " " },
      { kind: "text", text: "hello" },
    ]);
  });

  it("returns an empty array for empty input", () => {
    expect(tokenize("")).toEqual([]);
  });
});
