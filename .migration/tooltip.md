# tooltip

2026-11-24 — golden pair via merge / engine; migrated to Base UI Portal > Positioner > Popup anatomy, explicit positioner forwarding, and the Base UI arrow while retaining local colors and sizing.

## Changed

- `src/shared/ui/tooltip.tsx`: replaced `radix-ui` with `@base-ui/react/tooltip`; added the Provider `delay` prop, Positioner `side`/`sideOffset`/`align`/`alignOffset` forwarding, transition attributes, and a primary-colored Arrow. Replaced Radix state animations with `data-starting-style`/`data-ending-style` transitions.
- `src/widgets/just-the-tip.tsx`: changed `TooltipTrigger asChild` to `render` and tightened children to a single React element as required by the polymorphic API.
- `src/shared/ui/sidebar.tsx`: changed `delayDuration={0}` to `delay={0}` and `TooltipTrigger asChild` to `render={button}`.
- `grep -nE 'radix-ui|@radix-ui|IconPlaceholder' src/shared/ui/tooltip.tsx` returned no matches; the sidebar's remaining Radix import is for its own pending Slot migration.
- `bunx tsc --noEmit --pretty false` passed after wrapper and consumer changes.

## Left alone

- Local tooltip dimensions, rounded corners, and primary color were retained instead of adopting registry-only foreground/background variants.
- Other sidebar Slot usages remain for the sidebar component's own migration.

## Behavior changes

- Tooltip open/close animation now uses Base UI transition hooks rather than Radix `data-state` keyframe utilities.
- The provider now follows the Base UI golden default `delay=0`; Radix's provider default was 700ms. Explicit sidebar delay remains zero.
- `disableHoverableContent` maps to Base UI Root `disableHoverablePopup`; no current consumer uses it.

## Verify by hand

- Hover and keyboard-focus tooltip triggers in filter chips and the sidebar; check immediate/delay feel.
- Verify arrow placement on all four sides, collision flipping, and that moving into the tooltip does not unexpectedly dismiss it.
