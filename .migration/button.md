# button

2026-11-24 — golden pair via merge; migrated to the real Base UI Button primitive while preserving local `clickable`, sizing, and variant styling.

## Changed

- `src/shared/ui/button.tsx`: replaced the Radix `Slot`/`asChild` composition with `ButtonPrimitive` from `@base-ui/react/button`; retained the local class variants and `data-variant`/`data-size` hooks. The public polymorphism API is now Base UI's `render` prop.
- `grep -nE 'radix-ui|@radix-ui|IconPlaceholder' src/shared/ui/button.tsx` returned no matches.
- `bunx tsc --noEmit --pretty false` passed after the change.

## Left alone

- `src/shared/ui/alert-dialog.tsx` and other consumers of `buttonVariants` were not changed; the variant export remains compatible.
- Non-Radix wrappers and unrelated registry styling drift were intentionally left untouched.

## Behavior changes

- `asChild` is no longer accepted by `Button`; use `render={<Child />}` for polymorphic rendering. No direct `Button asChild` call sites were present.

## Verify by hand

- Click each button variant and size, including an icon-only button.
- Check keyboard focus, disabled behavior, and a `render`-based link or custom element.
