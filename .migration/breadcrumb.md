# breadcrumb

2026-11-24 — golden pair via merge / engine; replaced Radix Slot with Base UI `useRender`/`mergeProps` for the polymorphic link while preserving the local breadcrumb UI.

## Changed

- `src/shared/ui/breadcrumb.tsx`: removed `@radix-ui/react-slot`; `BreadcrumbLink` now accepts Base UI's `render` prop and retains the local hover styling and other breadcrumb exports.
- `grep -nE 'radix-ui|@radix-ui|IconPlaceholder' src/shared/ui/breadcrumb.tsx` returned no matches.
- `bunx tsc --noEmit --pretty false` passed.

## Left alone

- Local Lucide separator/ellipsis icons and the existing `Breadcrumb` separator prop were retained.
- Registry-only icon placeholders and unrelated sizing drift were not imported; no breadcrumb consumers required edits.

## Behavior changes

- `BreadcrumbLink asChild` is replaced by `render={<Link />}`; no current call sites used `asChild`.

## Verify by hand

- Navigate a rendered breadcrumb link with mouse and keyboard.
- Check the current-page semantics, separator icon, ellipsis, and screen-reader labels.
