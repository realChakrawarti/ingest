# visually-hidden

2026-11-24 — engine (no registry pair exists); replaced the Radix VisuallyHidden primitive with the standard Tailwind `sr-only` element.

## Changed

- `src/shared/ui/visually-hidden.tsx`: removed `radix-ui` and now renders the existing children inside `<span className="sr-only">`; the default export is unchanged.
- `grep -nE 'radix-ui|@radix-ui|IconPlaceholder' src/shared/ui/visually-hidden.tsx` returned no matches.
- `bunx tsc --noEmit --pretty false` passed.

## Left alone

- Existing `sr-only` spans in dialog/sidebar code were not rewritten; they already use the recommended native pattern.
- No Base UI counterpart exists for this utility.

## Behavior changes

- Content remains available to assistive technology but is no longer rendered through Radix's primitive; the wrapper only accepted children, so no props were removed.

## Verify by hand

- Inspect a visually hidden label with a screen reader or accessibility tree.
- Confirm the content is not visible and does not affect layout.
