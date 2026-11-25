# checkbox

2026-11-24 — golden pair via merge / engine; migrated Checkbox Root/Indicator to Base UI and rewrote state/disabled selectors while retaining local styling.

## Changed

- `src/shared/ui/checkbox.tsx`: replaced `radix-ui` with `@base-ui/react/checkbox`; changed `data-[state=checked]` to `data-checked` and disabled pseudo-classes to `data-disabled` selectors.
- `grep -nE 'radix-ui|@radix-ui|IconPlaceholder' src/shared/ui/checkbox.tsx` returned no matches.
- `bunx tsc --noEmit --pretty false` passed.

## Left alone

- Form consumers and the existing Lucide check icon were not changed.
- Registry-only styling and icon-placeholder infrastructure were intentionally not imported.

## Behavior changes

- Base UI uses a separate boolean `indeterminate` prop rather than `checked="indeterminate"`; no current call site uses the Radix indeterminate value.
- The root now renders Base UI's generic element with a hidden input rather than Radix's button element.

## Verify by hand

- Toggle checked and unchecked states with mouse, Space, and form submission.
- Verify disabled styling, focus indication, and any controlled checkbox in playlist and podcast forms.
