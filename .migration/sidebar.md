# sidebar

2026-11-24 — golden pair via merge / engine; replaced all five Radix Slot compositions with Base UI `useRender`/`mergeProps`, preserving the customized sidebar layout, variants, and public exports.

## Changed

- `src/shared/ui/sidebar.tsx`: removed `radix-ui` Slot and added Base UI `useRender`/`mergeProps` for `SidebarGroupLabel`, `SidebarGroupAction`, `SidebarMenuButton`, `SidebarMenuAction`, and `SidebarMenuSubButton`; each now accepts `render` and forwards refs/props while emitting `data-slot`, `data-sidebar`, `data-size`, and `data-active` through state.
- `src/shared/ui/sidebar.tsx`: changed custom `data-[active=true]` selectors to Base UI presence selectors (`data-active`/`peer-data-active`) and Radix open-state hooks to `data-open`/`aria-expanded` as appropriate. Tooltip composition now renders through Base UI TooltipTrigger.
- `src/widgets/app-sidebar.tsx`: converted the CollapsibleTrigger SidebarGroupLabel and three Link-based SidebarMenuButton call sites from `asChild` to `render`; updated active/open classes to presence selectors.
- `grep -nE 'radix-ui|@radix-ui|IconPlaceholder' src/shared/ui/sidebar.tsx` returned no matches; the entire `src/shared/ui` directory has no remaining Radix imports or `asChild` usage.
- `bunx tsc --noEmit --pretty false` passed after wrapper and consumer changes.

## Left alone

- Sidebar state/cookie logic, mobile Sheet composition, Button/Input/Separator/Skeleton usage, and local sizing/styling were retained.
- `src/shared/ui/command.tsx` (cmdk), `src/shared/ui/sonner.tsx` (Sonner), and other non-Radix wrappers were intentionally untouched.

## Behavior changes

- All sidebar `asChild` APIs are replaced by Base UI `render`; the four current app-sidebar polymorphic call sites were migrated.
- Boolean active state is now emitted as a presence attribute, so `data-active` replaces `data-[active=true]` selectors.
- `SidebarMenuAction` hover-reveal now uses `aria-expanded` for the open-state case; no current consumer supplies `showOnHover`.

## Verify by hand

- Toggle desktop/mobile sidebars, collapse to icon mode, and use the keyboard shortcut.
- Navigate Home, Feeds, Picks, Watch later, History, and favorite-feed links; verify active styling, badges, and mobile close-on-navigate.
- Expand Favorite Feeds, test group/sub-button rendering with links, and check tooltip behavior in collapsed mode.
