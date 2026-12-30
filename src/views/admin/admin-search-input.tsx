"use client";

import type { KeyboardEvent } from "react";
import { useCallback, useRef } from "react";

import { Search, X } from "lucide-react";

import { cn } from "~/shared/utils/tailwind-merge";

import { tokenize } from "./admin-search";

const QUALIFIERS = [
  { label: "user:", value: "user:" },
  { label: "type:", value: "type:" },
] as const;

type Qualifier = (typeof QUALIFIERS)[number]["value"];

/** Insert a qualifier at the caret (replacing selection), or jump to an existing one. */
function insertQualifier(
  raw: string,
  caretStart: number,
  caretEnd: number,
  qualifier: Qualifier
): { value: string; caret: number } {
  const escaped = qualifier.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const existing = new RegExp(`(?:^|\\s)${escaped}\\S*`, "i").exec(raw);
  if (existing) {
    return { caret: existing.index + existing[0].length, value: raw };
  }

  const before = raw.slice(0, caretStart);
  const after = raw.slice(caretEnd);
  const needsLeadingSpace = before.length > 0 && !/\s$/.test(before);
  const needsTrailingSpace = after.length > 0 && !/^\s/.test(after);
  const inserted = `${needsLeadingSpace ? " " : ""}${qualifier}${
    needsTrailingSpace ? " " : ""
  }`;
  const next = `${before}${inserted}${after}`;
  const caret =
    before.length + (needsLeadingSpace ? 1 : 0) + qualifier.length;
  return { caret, value: next };
}

type AdminSearchProps = {
  value: string;
  onChange: (value: string) => void;
  invalidType: string | null;
  resultCount: number;
  className?: string;
};

export default function AdminSearch({
  value,
  onChange,
  invalidType,
  resultCount,
  className,
}: AdminSearchProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);

  const syncScroll = useCallback(() => {
    const input = inputRef.current;
    const backdrop = backdropRef.current;
    if (input && backdrop) {
      backdrop.scrollLeft = input.scrollLeft;
    }
  }, []);

  const focusQualifier = useCallback(
    (qualifier: Qualifier) => {
      const input = inputRef.current;
      const current = input?.value ?? value;
      const caretStart = input?.selectionStart ?? current.length;
      const caretEnd = input?.selectionEnd ?? current.length;
      const { value: next, caret } = insertQualifier(
        current,
        caretStart,
        caretEnd,
        qualifier
      );
      onChange(next);
      requestAnimationFrame(() => {
        const el = inputRef.current;
        if (el) {
          el.focus();
          el.setSelectionRange(caret, caret);
        }
      });
    },
    [onChange, value]
  );

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Escape" && value) {
      event.preventDefault();
      onChange("");
    }
  };

  const tokens = tokenize(value);
  const activeQualifiers = new Set(
    tokens.filter((t) => t.kind !== "text").map((t) => t.kind)
  );

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      {/* Tokenized input with highlighted qualifiers */}
      <div className="relative">
        <Search
          aria-hidden
          className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 z-10 size-4 -translate-y-1/2"
        />
        {/* Highlight layer (mirrors the input text) */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 overflow-hidden rounded-md border border-transparent"
        >
          <div
            ref={backdropRef}
            className="text-foreground flex h-full items-center overflow-hidden px-3 pl-9 text-sm whitespace-pre"
          >
            {tokens.map((token, index) => {
              if (token.kind === "text") {
                return <span key={index}>{token.text}</span>;
              }
              const separatorIndex = token.text.indexOf(":");
              const key = token.text.slice(0, separatorIndex + 1);
              const rest = token.text.slice(separatorIndex + 1);
              return (
                <span key={index}>
                  <span className="text-primary font-semibold">{key}</span>
                  <span>{rest}</span>
                </span>
              );
            })}
          </div>
        </div>
        <input
          ref={inputRef}
          aria-label="Search feeds and picks"
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          type="text"
          value={value}
          onChange={(event) => {
            onChange(event.target.value);
            syncScroll();
          }}
          onScroll={syncScroll}
          onKeyDown={handleKeyDown}
          placeholder="Search feeds & picks… e.g. user:abc type:feed query"
          className="caret-foreground placeholder:text-muted-foreground relative h-10 w-full rounded-md border border-input bg-transparent pr-9 pl-9 text-sm text-transparent outline-hidden focus-visible:ring-1 focus-visible:ring-ring"
        />
        {value ? (
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => onChange("")}
            className="text-muted-foreground hover:text-foreground absolute top-1/2 right-2 z-10 -translate-y-1/2 rounded-sm p-1 transition-colors"
          >
            <X className="size-4" />
          </button>
        ) : null}
      </div>

      {/* Qualifier tabs */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2" role="group" aria-label="Search filters">
          {QUALIFIERS.map((qualifier) => {
            const kind = qualifier.value.replace(":", "") as "user" | "type";
            const isActive = activeQualifiers.has(kind);
            return (
              <button
                key={qualifier.value}
                type="button"
                aria-pressed={isActive}
                onClick={() => focusQualifier(qualifier.value)}
                className={cn(
                  "rounded-md border px-2.5 py-1 font-mono text-xs transition-colors",
                  isActive
                    ? "border-primary/40 bg-primary/10 text-primary"
                    : "border-border text-muted-foreground hover:border-primary/40 hover:text-primary"
                )}
              >
                {qualifier.label}
              </button>
            );
          })}
          {invalidType ? (
            <p role="status" className="text-destructive text-xs">
              Unknown type “{invalidType}” — expected feed | pick
            </p>
          ) : null}
        </div>
        <p aria-live="polite" className="text-muted-foreground text-xs tabular-nums">
          {resultCount} {resultCount === 1 ? "result" : "results"}
        </p>
      </div>
    </div>
  );
}
