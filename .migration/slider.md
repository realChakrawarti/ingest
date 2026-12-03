# slider

2026-11-24 — golden pair via merge / engine; migrated to Base UI Root > Control > Track > Indicator with indexed thumbs and preserved the custom `showThumb` API and local appearance.

## Changed

- `src/shared/ui/slider.tsx`: replaced `radix-ui` with `@base-ui/react/slider`; added the required Control part, renamed Range to Indicator, added `thumbAlignment="edge"`, generated indexed thumbs for array values, and retained `showThumb`, dimensions, colors, and focus styling. The wrapper is generic over number/array values so existing handlers remain typed.
- Reviewed `src/views/public-feed/podcast-player.tsx` and `src/widgets/user-settings.tsx`; their existing array values and `value[0]` handlers are compatible with the generic wrapper, so no consumer edits were needed.
- `grep -nE 'radix-ui|@radix-ui|IconPlaceholder' src/shared/ui/slider.tsx` returned no matches.
- `bunx tsc --noEmit --pretty false` passed.

## Left alone

- Player seek/volume behavior and settings percentage handlers were not changed.
- Registry-only thumb dimensions and color variants were not adopted.

## Behavior changes

- Base UI adds the interactive Control and uses `thumbAlignment="edge"`; thumb positioning and hidden range-input semantics now follow Base UI.
- `onValueCommit` is renamed `onValueCommitted`, and `inverted` is not supported; neither prop is used by current consumers. Base UI also adds event-details to callbacks.

## Verify by hand

- Drag and keyboard-adjust seek, volume, watched-percentage, and grayscale sliders.
- Confirm `showThumb={false}` hides the seek thumb while track seeking still works, and visible thumbs stay inside the track at min/max.
- Check commit behavior if a future consumer uses `onValueCommitted`.
