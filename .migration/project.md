# project

2026-11-24 — whole-project golden-pair merge/engine migration; all 23 Radix-importing wrappers in `src/shared/ui` now use Base UI or the documented native replacements, Sonner has been replaced by Base UI Toast, and the final production build passes.

## Changed

- `components.json`: switched the shadcn style from `radix-luma` to `base-luma` in the preparation commit so future component additions use Base UI variants.
- `package.json` / `bun.lock`: installed `@base-ui/react@1.9.0` alongside Radix during migration, then removed direct dependencies on `radix-ui`, `@radix-ui/react-dialog`, `@radix-ui/react-separator`, `@radix-ui/react-slot`, and `@radix-ui/react-tooltip` after the final wrapper was finalized. Removed `sonner` after migrating all toast consumers to Base UI Toast. The lockfile was updated by Bun.
- Migrated and committed individually: accordion, alert-dialog, avatar, breadcrumb, button, checkbox, collapsible, dialog, dropdown-menu, label, marker, popover, select, separator, sheet, sidebar, slider, switch, tabs, toggle-group, toggle, tooltip, and visually-hidden. Each has a self-contained per-component report in `.migration/`.
- Replaced `src/shared/ui/sonner.tsx` with `src/shared/ui/toast.tsx`: a global Base UI toast manager and compatible `toast(title, options)` helper now support existing titles, descriptions, actions, IDs, types, and durations. Updated 25 consumer imports and the app layout. Toasts default to a 10-second timeout, limit three visible toasts, show a close button, and render top-center on mobile/top-right on desktop.
- Swept all application consumers for `asChild`, single-value accordion/toggle-group APIs, select positioning/null values, select labels, tooltip delay props, slider anatomy/callbacks, overlay positioning, menu parts, and Radix CSS variables/state selectors. Converted all polymorphic call sites to `render` and added `nativeButton={false}` where non-button triggers required it.
- Final sweep: no `radix-ui`/`@radix-ui` imports, `asChild`, `--radix-*` variables, conflict markers, or Radix switch selectors remain in `src`. The derived UI count is **0 wrappers remain on Radix**.
- Verification: `bunx tsc --noEmit --pretty false` passed throughout the final sweep, and `bun run build` passed after Radix and Sonner removal with all 27 static pages generated. No Sonner imports or Sonner-only layout props remain.

## Left alone

- `src/shared/ui/command.tsx` (cmdk) was intentionally not touched. cmdk legitimately retains transitive Radix packages in the lockfile, including `@radix-ui/react-dialog`; this does not leave any project wrapper on Radix.
- `src/shared/ui/table.tsx` retains its own `data-[state=selected]` styling, and the sidebar retains its own `data-[state=collapsed]` layout state. These are local attributes, not Radix primitive selectors.
- cmdk's `onSelect` was recognized as a non-Radix API and left unchanged.
- No registry-only visual restyling was applied to customized wrappers; local classes and exports were preserved wherever the primitive mapping allowed it.

## Behavior changes

- Per-component reports flag Base UI behavior deltas, including manual tab activation, array-based accordion/toggle-group values, Base UI transition animations, tooltip provider delay, menu checkbox/radio close defaults, and select nullable values/label handling.
- `AlertDialogAction` is now a plain Button and no longer automatically closes the dialog; controlled close behavior requires manual QA. Base UI alert-dialog initial focus also differs from Radix's Cancel-first default.
- `PopoverAnchor` is an inert compatibility fragment; custom anchors should use Positioner's `anchor` API. Label and VisuallyHidden use native elements because Base UI has no direct counterparts.
- Toasts changed from Sonner's infinite duration, one visible toast, and bottom-center placement to a 10-second timeout, three visible toasts, and responsive top placement. Base UI also provides F6 viewport navigation and up/right swipe dismissal.

## Verify by hand

- Run the one-minute checklist in each per-component report, prioritizing alert-dialog Continue/Cancel behavior, dialog/sheet focus return, menu/select keyboard navigation and typeahead, tooltip delay/arrow placement, and slider commit/seek behavior.
- Exercise sidebar desktop/mobile collapse, favorite-feed disclosure, active links, and tooltip behavior.
- Verify switch colors, select visible labels, and all create/edit forms in both light and dark modes.
- Trigger several toasts to verify the 10-second timeout, three-toast limit, close/action buttons, and top-center mobile versus top-right desktop placement.
