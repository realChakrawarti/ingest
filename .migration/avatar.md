# avatar

2026-11-24 — golden pair via merge / engine; swapped the Avatar primitive to Base UI with the existing local sizes, shape, and exports intact.

## Changed

- `src/shared/ui/avatar.tsx`: replaced `radix-ui` Avatar with `@base-ui/react/avatar`; retained `Avatar`, `AvatarImage`, and `AvatarFallback` plus their local class names.
- `grep -nE 'radix-ui|@radix-ui|IconPlaceholder' src/shared/ui/avatar.tsx` returned no matches.
- `bunx tsc --noEmit --pretty false` passed.

## Left alone

- Avatar consumers and their custom rounded/sizing classes were not changed.
- Registry-only additions such as `AvatarBadge` and `AvatarGroup` were not introduced because they were not part of this project's wrapper.

## Behavior changes

- `AvatarFallback` now uses Base UI's `delay` prop instead of Radix's `delayMs`; no current call site passes either prop.

## Verify by hand

- Load channel and user avatars, including broken-image fallback and initials.
- Check the rounded and non-rounded avatar variants in the sidebar and feed dialogs.
