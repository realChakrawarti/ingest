# alert-dialog

2026-11-24 — golden pair via merge / engine; migrated to Base UI Backdrop/Popup, replaced Cancel with Close, and replaced the unavailable Action primitive with a styled Button.

## Changed

- `src/shared/ui/alert-dialog.tsx`: replaced `radix-ui` with `@base-ui/react/alert-dialog`; mapped Overlay to Backdrop and Content to Popup; converted animations to Base UI transition attributes; changed `AlertDialogCancel` to `AlertDialogPrimitive.Close` with a rendered outline Button; changed `AlertDialogAction` to the project's Base UI Button; exported `AlertDialogProps` from Root props.
- `src/widgets/delete-modal.tsx`: converted `AlertDialogTrigger asChild` to `render` and tightened optional trigger children to a single React element.
- `grep -nE 'radix-ui|@radix-ui|IconPlaceholder' src/shared/ui/alert-dialog.tsx` returned no matches.
- `bunx tsc --noEmit --pretty false` passed after wrapper and consumer changes.

## Left alone

- The shared `buttonVariants` styling is retained indirectly through the real Base UI `Button` wrapper.
- Registry-only media/size layouts and unrelated dialog visual drift were not introduced.

## Behavior changes

- Base UI has no AlertDialog Action primitive. `AlertDialogAction` is now a plain Button and does not automatically close the dialog; controlled callers must close through their action/state logic. This is flagged for manual review, not silently patched.
- Base UI focuses the first tabbable element by default rather than Radix's Cancel-first default; no `initialFocus` override was added.
- Enter/exit animations use Base UI transition attributes instead of Radix keyframe utilities.

## Verify by hand

- Open each delete confirmation, cancel with the Cancel button and Escape, and verify focus return.
- Activate Continue for a feed, playlist, podcast, subreddit, and sync-ID deletion; specifically verify whether the parent closes the dialog and adjust controlled state later if required.
- Check disabled/deleting state and spinner behavior.
