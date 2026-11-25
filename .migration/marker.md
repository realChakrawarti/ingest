# marker

2026-11-24 — golden pair via merge / engine; replaced Radix Slot with Base UI `useRender`/`mergeProps` while retaining the local marker variants and data attributes.

## Changed

- `src/shared/ui/marker.tsx`: removed `radix-ui` Slot and changed `Marker` from `asChild` to Base UI's `render` prop; preserved `data-slot="marker"`, `data-variant`, CVA variants, `MarkerIcon`, and `MarkerContent`.
- `grep -nE 'radix-ui|@radix-ui|IconPlaceholder' src/shared/ui/marker.tsx` returned no matches.
- `bunx tsc --noEmit --pretty false` passed.

## Left alone

- The existing edit-feed separator marker consumer was not changed because it does not use `asChild`.
- No registry-only visual changes were applied.

## Behavior changes

- `Marker asChild` is replaced by `render={<Child />}`; no current call sites used `asChild`.

## Verify by hand

- Inspect default, separator, and border markers in the edit-feed view.
- If using `render`, confirm the custom element receives the marker classes, variant data attribute, and refs.
