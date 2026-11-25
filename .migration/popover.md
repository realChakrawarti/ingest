# popover

2026-11-24 — golden pair via merge / engine; migrated to Base UI Portal > Positioner > Popup anatomy with explicit positioner forwarding and local popup styling.

## Changed

- `src/shared/ui/popover.tsx`: replaced `radix-ui` with `@base-ui/react/popover`; moved `align`, `alignOffset`, `side`, and `sideOffset` to Positioner; replaced Radix state animations with Base UI transition attributes; retained the exported `PopoverAnchor` as an inert fragment because Base UI has no direct Anchor part.
- `src/widgets/user-settings.tsx`, `src/widgets/youtube/show-card-options.tsx`, `src/views/dashboard/index.tsx`, and `src/views/edit-pick/video-card.tsx`: converted PopoverTrigger `asChild` compositions to `render`; the div-based video-card trigger sets `nativeButton={false}`.
- `grep -nE 'radix-ui|@radix-ui|IconPlaceholder' src/shared/ui/popover.tsx` returned no matches.
- `bunx tsc --noEmit --pretty false` passed after wrapper and consumer changes.

## Left alone

- Local border, padding, width, shadow, and rounded styling were retained instead of adopting registry-only visual variants.
- The separate SheetTrigger and DialogTrigger consumers in the touched files remain for their own component migrations.

## Behavior changes

- Popover open/close animation uses Base UI transition hooks rather than Radix `data-state` keyframe utilities.
- `PopoverAnchor` is now inert passthrough only; custom anchoring should use Positioner's `anchor` API. No current consumer uses `PopoverAnchor`.
- `asChild` is replaced by `render` at trigger call sites.

## Verify by hand

- Open each dashboard, video-card, and settings popover; check focus entry, outside-click dismissal, Escape, and focus return.
- Check `side="top"`, `align="end"`, collision behavior, and the div-based trigger's keyboard accessibility.
