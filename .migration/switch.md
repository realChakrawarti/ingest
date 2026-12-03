# switch

2026-11-24 — golden pair via merge / engine; migrated Switch Root/Thumb to Base UI and updated checked/unchecked/disabled selectors without changing local dimensions.

## Changed

- `src/shared/ui/switch.tsx`: replaced `radix-ui` with `@base-ui/react/switch`; changed Radix state selectors to `data-checked`/`data-unchecked` and disabled styling to `data-disabled`.
- `src/views/dashboard/create-pick-dialog.tsx`, `src/views/dashboard/create-feed-dialog.tsx`, `src/views/edit-feed/update-feed-meta.tsx`, and `src/views/edit-pick/update-pick-meta.tsx`: converted their custom Switch background selectors to `data-checked`/`data-unchecked`; controlled checked handlers remain unchanged.
- `grep -nE 'radix-ui|@radix-ui|IconPlaceholder' src/shared/ui/switch.tsx` returned no matches; the final source sweep found no Radix switch selectors.
- `bunx tsc --noEmit --pretty false` and the final `bun run build` passed.

## Left alone

- Controlled checked handlers and form integration were not changed; only the four custom state-selector class names required updates.
- Registry-only size variants were not added to this customized wrapper.

## Behavior changes

- Base UI renders the root as a generic element with a hidden input rather than Radix's button; hidden-input form behavior remains available.

## Verify by hand

- Toggle switches with mouse and Space in feed and pick settings.
- Confirm checked colors, thumb travel, disabled opacity, and form values.
