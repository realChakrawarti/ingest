# sonner

2026-11-24 — Base UI registry Toast anatomy plus a compatibility helper; replaced Sonner with manager-driven Base UI Toast and applied the requested 10-second, three-toast, responsive-top behavior.

## Changed

- `src/shared/ui/toast.tsx`: added a global `Toast.createToastManager()` manager, a typed `toast(title, { description, action, duration, id, type })` helper, Lucide status/close icons, Base UI Provider/Portal/Viewport/Root/Content/Title/Description/Action/Close anatomy, and responsive top-anchored stacking. Defaults are `timeout={10000}`, `limit={3}`, and a close button.
- `src/shared/ui/sonner.tsx`: deleted after all consumers moved to the Base UI wrapper.
- `src/app/(views)/layout.tsx`: imports `Toaster` from `~/shared/ui/toast` and renders `<Toaster />`; removed Sonner-only `duration={Infinity}`, `visibleToasts={1}`, and `position="bottom-center"` props.
- Updated `toast` imports to `~/shared/ui/toast` in `src/features/auth/context-provider.tsx`, `src/widgets/feedback.tsx`, `src/widgets/item-card.tsx`, `src/widgets/youtube/components.tsx`, `src/widgets/user-settings.tsx`, `src/views/public-pick/share-pick.tsx`, `src/views/dashboard/pick-view.tsx`, `src/views/dashboard/create-feed-dialog.tsx`, `src/views/dashboard/index.tsx`, `src/views/dashboard/feed-view.tsx`, `src/views/dashboard/create-pick-dialog.tsx`, `src/views/edit-pick/update-pick-meta.tsx`, `src/views/explore/watch-history.tsx`, `src/views/edit-pick/add-video-dialog.tsx`, `src/views/edit-pick/index.tsx`, `src/views/public-feed/next-update-toast.tsx`, `src/views/edit-feed/update-feed-meta.tsx`, `src/views/public-feed/share-feed.tsx`, `src/views/edit-feed/select-form.tsx`, `src/views/edit-feed/index.tsx`, `src/views/edit-feed/playlist-selection-form.tsx`, `src/views/public-feed/add-to-fav.tsx`, `src/views/edit-feed/add-podcast-dialog.tsx`, `src/views/edit-feed/input-url-form.tsx`, and `src/views/edit-feed/add-subreddit-dialog.tsx`.
- `src/views/public-feed/next-update-toast.tsx`: its existing Refresh action and 10-second duration now map to Base UI `actionProps` and `timeout` through the helper; call-site behavior was preserved.
- `package.json` / `bun.lock`: removed the `sonner` dependency with Bun.
- `.migration/project.md`: updated the whole-project dependency, consumer-sweep, behavior, and verification summaries for the explicit Sonner-to-Base-UI migration.
- Final scans found no `from "sonner"`, `~/shared/ui/sonner`, `visibleToasts`, `duration={Infinity}`, or `position="bottom-center"` leftovers. `bunx tsc --noEmit --pretty false` and `bun run build` passed.

## Left alone

- Existing toast messages, descriptions, and action handlers were not rewritten beyond changing their import source.
- `next-themes` remains in the project for other UI; the toaster now relies on theme-aware CSS variables instead of Sonner's `theme` prop.
- cmdk and its transitive Radix dependencies remain intentionally untouched.

## Behavior changes

- Toast duration changed from infinite to 10 seconds; per-call `duration` values map to Base UI `timeout` milliseconds.
- Visible toast limit changed from one to three. Additional toasts remain managed by Base UI and excess entries are hidden/inert using `data-limited`.
- Placement changed from bottom-center to top-center on mobile and top-right at the `sm` desktop breakpoint.
- Base UI supplies F6 viewport navigation and up/right swipe dismissal. Theme styling comes from CSS variables rather than Sonner's `theme` prop.

## Verify by hand

- Trigger copy-link, login/logout, settings, and form toasts; verify title, description, and close behavior.
- Trigger the older-feed toast and activate Refresh; confirm the page reloads.
- Queue more than three toasts and confirm only three are visible and the rest remain managed.
- Confirm automatic dismissal after 10 seconds, hover/focus pause behavior, and F6 navigation.
- Resize below and above 640px to verify top-center mobile and top-right desktop placement, plus light/dark styling.
