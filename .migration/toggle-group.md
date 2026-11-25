# toggle-group

2026-11-24 — golden pair via merge / engine; migrated the callable ToggleGroup and Toggle item primitives and converted single-select consumers to Base UI array values.

## Changed

- `src/shared/ui/toggle-group.tsx`: replaced Radix Root/Item with `@base-ui/react/toggle-group` and `@base-ui/react/toggle`; retained the local CVA context, sizes, variants, and `ToggleGroupItem` export.
- `src/views/public-feed/filter-channel.tsx`: replaced `type="single"` and string values with arrays; handlers now store the first selected value or `null`.
- `src/widgets/user-settings.tsx`: converted playback-rate group value/handler to the array-based single-select API.
- `grep -nE 'radix-ui|@radix-ui|IconPlaceholder' src/shared/ui/toggle-group.tsx` returned no matches.
- `bunx tsc --noEmit --pretty false` passed after wrapper and consumer changes.

## Left alone

- `toggle.tsx` remains a separate migrated wrapper; its shared `toggleVariants` export is unchanged.
- No registry-only spacing/orientation styling was introduced.

## Behavior changes

- Base UI single-select values are arrays and an empty selection is `[]` rather than Radix's empty string; all current single-select consumers were updated.
- `type="single"` is no longer accepted; multiple selection now uses the `multiple` boolean when needed.

## Verify by hand

- Select and clear watched/duration filters and playback rates; verify query parameters and settings persist correctly.
- Check arrow-key navigation, Space activation, disabled items, and visual pressed states.
