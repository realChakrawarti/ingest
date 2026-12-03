# dialog

2026-11-24 — golden pair via merge / engine; migrated Dialog Overlay/Content to Base UI Backdrop/Popup with local modal styling and converted every trigger/close consumer to `render`.

## Changed

- `src/shared/ui/dialog.tsx`: replaced `radix-ui` with `@base-ui/react/dialog`; mapped Overlay to Backdrop and Content to Popup; replaced Radix state animations with opacity/scale transition attributes; added the client boundary; exported `DialogProps` as Root props with ReactNode children for compatibility.
- Converted `DialogTrigger asChild` to `render` in `src/views/edit-pick/add-video-dialog.tsx`, `src/views/edit-feed/update-feed-meta.tsx`, `src/views/edit-pick/update-pick-meta.tsx`, `src/views/dashboard/create-pick-dialog.tsx`, `src/views/dashboard/create-feed-dialog.tsx`, `src/views/edit-feed/add-channel-playlist-dialog.tsx`, `src/views/edit-feed/add-subreddit-dialog.tsx`, `src/views/edit-feed/add-podcast-dialog.tsx`, `src/widgets/feedback.tsx`, `src/widgets/user-settings.tsx`, and `src/widgets/item-card.tsx`.
- `src/widgets/item-card.tsx`: also converted `DialogClose asChild` to `render` and tightened its delete-modal children to a single React element.
- `grep -nE 'radix-ui|@radix-ui|IconPlaceholder' src/shared/ui/dialog.tsx` returned no matches; no modal `asChild` call sites remain.
- `bunx tsc --noEmit --pretty false` passed after wrapper and consumer changes.

## Left alone

- `src/shared/ui/command.tsx` was intentionally untouched because cmdk is not Radix; `DialogProps` keeps ReactNode children so no command edit was needed.
- Local dialog width, padding, close icon, header/footer, title, and description styling were retained rather than adopting registry-only visual variants.

## Behavior changes

- Dialog enter/exit animations use Base UI transition attributes instead of Radix `data-state` keyframe utilities.
- `onOpenChange` callbacks receive an additional Base UI event-details argument; existing one-argument handlers remain type-safe.
- Radix's separate outside/interaction dismissal callback props are not carried through; no current consumer used them.

## Verify by hand

- Open and close each add/edit dialog using its trigger, close icon, Cancel, Escape, and outside press.
- Confirm focus moves into the dialog and returns to the trigger, forms remain usable, and mobile overflow scrolling still works.
