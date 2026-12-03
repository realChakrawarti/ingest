# separator

2026-11-24 — golden pair via merge / engine; migrated to the callable Base UI Separator while preserving local orientation classes.

## Changed

- `src/shared/ui/separator.tsx`: replaced Radix `Separator.Root` with `@base-ui/react/separator`; removed the unsupported `decorative` prop and added the client boundary required by the primitive.
- `grep -nE 'radix-ui|@radix-ui|IconPlaceholder' src/shared/ui/separator.tsx` returned no matches.
- `bunx tsc --noEmit --pretty false` passed.

## Left alone

- Sidebar and content consumers were not changed; their orientation and class-based sizing remain supported.
- Non-Radix wrappers were intentionally untouched.

## Behavior changes

- Base UI separators are always semantic (`role="separator"`); Radix's `decorative` escape hatch is no longer exposed. No consumer passed `decorative`.

## Verify by hand

- Inspect horizontal and vertical separators in the dashboard, feed, and sidebar layouts.
- Confirm a vertical separator stretches to its container and remains exposed correctly to assistive technology.
