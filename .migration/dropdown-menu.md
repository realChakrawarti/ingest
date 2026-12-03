# dropdown-menu

2026-11-24 — golden pair via merge / engine; migrated the complete DropdownMenu wrapper to Base UI Menu parts, including submenu positioning and split item indicators, with no consumer changes required.

## Changed

- `src/shared/ui/dropdown-menu.tsx`: replaced Radix DropdownMenu with `@base-ui/react/menu`; mapped Root/Trigger/Group/Portal/Sub/RadioGroup, Content to Portal > Positioner > Popup, SubTrigger to SubmenuTrigger, Label to GroupLabel, and ItemIndicator to CheckboxItemIndicator/RadioItemIndicator.
- Main Content forwards `align`, `alignOffset`, `side`, and `sideOffset` to Positioner. SubContent composes the public Content wrapper with `align="start"`, `alignOffset={-3}`, `side="right"`, and `sideOffset={0}` as required for submenu alignment.
- Replaced Radix state animations with Base UI transition attributes and added `data-popup-open` submenu styling; retained local classes and all public `DropdownMenu*` exports.
- `grep -nE 'radix-ui|@radix-ui|IconPlaceholder' src/shared/ui/dropdown-menu.tsx` returned no matches. No consumers import this wrapper.
- `bunx tsc --noEmit --pretty false` passed.

## Left alone

- No application files were changed because there are no dropdown-menu consumers.
- Local Lucide icons and styling were retained instead of registry-only icon placeholders and visual variants.

## Behavior changes

- Base UI menu item `onSelect` becomes `onClick` and `textValue` becomes `label`; no current consumers use either prop.
- Base UI CheckboxItem/RadioItem `closeOnClick` defaults to false, unlike Radix's close-on-select behavior; no current consumers use these items, and no override was added.
- Menu open/close animation uses Base UI transition hooks rather than Radix keyframes.

## Verify by hand

- Exercise a menu and submenu with pointer, arrow keys, Home/End, typeahead, and Escape; check submenu alignment and focus return.
- If checkbox/radio items are added later, explicitly decide whether `closeOnClick` should be enabled for Radix-like dismissal.
