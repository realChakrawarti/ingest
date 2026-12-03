# select

2026-11-24 — golden pair via merge / engine; migrated to Base UI Positioner/Popup/List anatomy with local popper defaults, scroll arrows, item indicators, and label-preserving consumers.

## Changed

- `src/shared/ui/select.tsx`: replaced `radix-ui` with `@base-ui/react/select`; mapped Viewport to List, Label to GroupLabel, ScrollUp/DownButton to ScrollUp/DownArrow, and Icon to `render`; moved positioning props to Positioner with `alignItemWithTrigger` (default `false` to preserve this wrapper's Radix `position="popper"` default), `align="start"`, and `sideOffset=4`; retained local classes and item anatomy.
- `src/views/public-feed/podcast-player.tsx`: added playback-rate `items` labels (`1x`, etc.) and guarded the nullable Base UI value callback.
- `src/widgets/user-settings.tsx`: added history-period `items` labels and guarded the nullable history callback.
- `src/widgets/feedback.tsx`: added icon-plus-type `items` labels and widened the value callback to `FeedbackType | null`.
- `grep -nE 'radix-ui|@radix-ui|IconPlaceholder' src/shared/ui/select.tsx` returned no matches.
- `bunx tsc --noEmit --pretty false` passed after wrapper and consumer changes.

## Left alone

- Local trigger, popup, item, and scroll-button styling was retained instead of adopting registry-only translucent/rounded variants.
- `src/shared/ui/command.tsx` was not changed; cmdk is not Radix.

## Behavior changes

- `position="popper"|"item-aligned"` is replaced by `alignItemWithTrigger`; no consumer passed `position`, and the wrapper preserves its previous popper default.
- Base UI `Select.Value` renders raw values without `items`; the three current consumers now provide labels to preserve their previous display.
- `onValueChange` can receive `null`; all current handlers now guard it. Base UI scroll arrows do not render on touch input.

## Verify by hand

- Open playback, history, and feedback selects; verify labels, selected checkmarks, typeahead, arrow-key navigation, and scroll arrows.
- Check popper placement at viewport edges, outside-click/Escape dismissal, focus return, and nullable/cleared values.
