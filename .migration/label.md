# label

2026-11-24 — golden pair via merge / engine; replaced the Radix Label primitive with a native label while preserving the local `labelVariants` styling.

## Changed

- `src/shared/ui/label.tsx`: removed `@radix-ui` Label usage and now renders a native `<label>` with the existing classes and props.
- `grep -nE 'radix-ui|@radix-ui|IconPlaceholder' src/shared/ui/label.tsx` returned no matches.
- `bunx tsc --noEmit --pretty false` passed.

## Left alone

- Form controls and consumers that import `Label` were not otherwise changed; the native label keeps the existing export and styling.
- No Base UI Label primitive exists, so no replacement dependency was introduced.

## Behavior changes

- Radix's `asChild` composition is no longer available; use a native label or compose the desired element directly. No `Label asChild` call sites were present.

## Verify by hand

- Click a label associated with an input and confirm focus/activation.
- Check disabled peer styling and checkbox/radio labels in the edit forms.
