# collapsible

2026-11-24 — golden pair via merge / engine; migrated the Root/Trigger/Content aliases to Base UI Root/Trigger/Panel and updated open-state consumers.

## Changed

- `src/shared/ui/collapsible.tsx`: replaced `radix-ui` with `@base-ui/react/collapsible`; mapped `CollapsibleTrigger` to `Trigger` and `CollapsibleContent` to `Panel`.
- `src/widgets/app-sidebar.tsx`: changed the favorite-feeds trigger styling from Radix `data-state=open` selectors to Base UI `data-panel-open` selectors, including chevron rotation.
- `grep -nE 'radix-ui|@radix-ui|IconPlaceholder' src/shared/ui/collapsible.tsx` returned no matches.
- `bunx tsc --noEmit --pretty false` passed after the wrapper and consumer changes.

## Left alone

- Other sidebar wrappers remain on their current primitives until their own migration; no unrelated sidebar restyling was applied.
- The public wrapper names and exports remain unchanged.

## Behavior changes

- Base UI exposes trigger state as `data-panel-open` rather than Radix's `data-state=open`; consumers were updated accordingly.

## Verify by hand

- Expand and collapse Favorite Feeds in the sidebar and verify the background and chevron rotation.
- Check keyboard activation and that the content remains collapsed after reloading when `defaultOpen` is not set.
