# tabs

2026-11-24 — golden pair via merge / engine; migrated Tabs Trigger/Content to Base UI Tab/Panel and updated active/disabled selectors while retaining local styling.

## Changed

- `src/shared/ui/tabs.tsx`: replaced `radix-ui` with `@base-ui/react/tabs`; mapped Trigger to Tab and Content to Panel; changed `data-[state=active]` to `data-active` and added `aria-disabled` variants.
- `grep -nE 'radix-ui|@radix-ui|IconPlaceholder' src/shared/ui/tabs.tsx` returned no matches.
- `bunx tsc --noEmit --pretty false` passed.

## Left alone

- Existing Tabs consumers did not use `activationMode`, `asChild`, or other removed props and required no call-site edits.
- Registry-only line variants and indicator styling were not added to this customized wrapper.

## Behavior changes

- Base UI defaults to manual tab activation; Radix's automatic activation is not silently restored. `Tabs.List activateOnFocus` can be opted into later if desired.
- Base UI defaults to the first tab when no value/defaultValue is supplied; review any intentionally initially-empty tab UI.

## Verify by hand

- Navigate tabs with arrow keys, Home/End, Enter, and Space in feed and edit views.
- Confirm active background/text styling, disabled tabs, and panel visibility.
