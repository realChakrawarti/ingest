# toggle

2026-11-24 — golden pair via merge / engine; migrated to Base UI's callable Toggle primitive and preserved the local CVA variants and classes.

## Changed

- `src/shared/ui/toggle.tsx`: replaced Radix `Toggle.Root` with `@base-ui/react/toggle`; changed `data-[state=on]` styling to `data-pressed`; replaced the unavailable primitive `displayName` with a wrapper display name.
- `grep -nE 'radix-ui|@radix-ui|IconPlaceholder' src/shared/ui/toggle.tsx` returned no matches.
- `bunx tsc --noEmit --pretty false` passed.

## Left alone

- `toggle-group.tsx` still imports `toggleVariants`; that export remains unchanged pending its own migration.
- No registry-only size or icon-placeholder changes were applied.

## Behavior changes

- `asChild` is replaced by Base UI's `render` prop. No direct standalone `Toggle asChild` call site was present.

## Verify by hand

- Press and unpress standalone toggles with mouse and keyboard.
- Check outline/default variants, disabled styling, and the pressed background/text colors.
