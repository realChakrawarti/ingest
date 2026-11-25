# accordion

2026-11-24 — golden pair via merge / engine; migrated to Base UI Accordion Panel anatomy, array values, and panel-height transitions while preserving local classes.

## Changed

- `src/shared/ui/accordion.tsx`: replaced `radix-ui` with `@base-ui/react/accordion`; mapped Content to Panel, changed the chevron selector to `data-panel-open`, and added `--accordion-panel-height` with starting/ending height transitions.
- `src/widgets/faq-section.tsx`: removed `type="single"`/`collapsible` and changed `defaultValue` to `["faq-0"]`.
- `src/app/styles/globals.css`: removed the unused Radix accordion keyframes and `--radix-accordion-content-height` references.
- `grep -nE 'radix-ui|@radix-ui|IconPlaceholder' src/shared/ui/accordion.tsx` returned no matches; the global stylesheet has no remaining Radix accordion variable.
- `bunx tsc --noEmit --pretty false` passed.

## Left alone

- The local Lucide chevron and item/trigger/content styling were retained instead of importing registry-only icon placeholders or visual variants.
- Other disclosure components were left for their own commits.

## Behavior changes

- Base UI accordion values are always arrays, and single mode is collapsible by default; the FAQ consumer now uses the array form.
- Open/close animation uses Base UI height transition hooks rather than the removed Radix keyframe animation.

## Verify by hand

- Open the FAQ sheet, expand several questions, and close the open question again.
- Verify the initial first question, chevron rotation, height animation, and keyboard interaction.
