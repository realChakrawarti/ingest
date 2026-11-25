# sheet

2026-11-24 — golden pair via merge / engine; migrated the Dialog-based sheet to Base UI Backdrop/Popup with per-side starting/ending transforms and converted sheet consumers to `render`.

## Changed

- `src/shared/ui/sheet.tsx`: replaced Radix Dialog with `@base-ui/react/dialog`; mapped Overlay to Backdrop and Content to Popup; added `data-side={side}` and Base UI opacity/translate transition attributes for top/right/bottom/left sheets; retained local dimensions, close icon, and CVA variants.
- `src/widgets/faq-section.tsx` and `src/widgets/youtube/show-card-options.tsx`: converted button SheetTriggers to `render`.
- `src/widgets/youtube/components.tsx`: converted the div SheetTrigger to `render` with `nativeButton={false}`.
- `src/views/public-feed/post-detail-sheet.tsx`: replaced `SheetDescription asChild` with `render={<div />}` and preserved the description content.
- `grep -nE 'radix-ui|@radix-ui|IconPlaceholder' src/shared/ui/sheet.tsx` returned no matches; no sheet `asChild` call sites remain.
- `bunx tsc --noEmit --pretty false` passed after wrapper and consumer changes.

## Left alone

- Local sheet widths, padding, background, borders, and header/footer/title/description styles were retained.
- `src/shared/ui/command.tsx`, Sonner, and other non-Radix wrappers were intentionally untouched.

## Behavior changes

- Sheet animations now use Base UI starting/ending styles and full side translations rather than Radix `data-state` slide keyframes.
- `onOpenChange` callbacks receive an additional Base UI event-details argument; existing one-argument handlers remain type-safe.

## Verify by hand

- Open FAQ, video-description, post-detail, and mobile option sheets; close with the close button, Escape, and outside press.
- Check enter/exit transforms on all four sides, focus return, scrollable content, and the non-button description trigger's keyboard behavior.
