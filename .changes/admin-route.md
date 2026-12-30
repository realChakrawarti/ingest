# `/admin` — Admin Route Spec (Brainstorm / Foundation)

> Status: **Implemented & verified (local emulators).** Purpose: the agreed foundation for the `/admin` route — an Authorization-Code-gated console to manage **Feeds and Picks** ("lists" was clarified to mean Picks).
>
> Implementation notes (2026-12-30):
> - `ADMIN_AUTHORIZATION_CODE` added to `.env.example` + `.env.local` (server-only, timing-safe compare, per-request validation, sessionStorage-only tab-scoped session). `proxy.ts` deliberately does NOT match `/admin` or `/api/admin/*`.
> - Endpoints: `POST /api/admin/verify` (naive per-IP throttle), `GET /api/admin/items` (unified feeds+picks scan), `PATCH|DELETE /api/admin/items/[type]/[id]`. Admin edits bypass the user-facing `allowMetadataUpdate` cooldown; delete cascades to `users/{uid}/feeds|picks/{id}` via `videoRef` (same semantics as existing deletes).
> - `createdAt` is now written for new feeds/picks; legacy docs fall back to Firestore `createTime` at read time (no migration).
> - UI: `/admin` lives in the normal `(views)` layout (sidebar + header, `noindex`). Gate → console. GitHub-style tokenized search (`user:` substring on UID, `type:feed|pick`, free text on title/description; last qualifier wins; qualifiers highlighted in `--primary`). Unified sortable table (User/Title/Created/Updated; default `updatedAt` desc). Row → right sheet (editable title/description, visibility toggle, feeds-only Force-refresh UI stub with `TODO(admin-refresh)`, Delete → AlertDialog confirm, Update with dirty-state tracking). Sidebar "Admin" item with lock icon appears while the tab session is valid.
> - Verified against emulators: auth (401/200), items list, PATCH (200/400/404/422), DELETE error paths, gate → unlock → table → search filter → sheet update persists → delete modal. Seed data restored afterwards.
> - Unit tests: `src/features/admin/admin-search.test.ts` (16 passing).
> - Known non-goals: force-refresh pipeline is a UI stub (integration pending, see §6.5/§12); everything in §16 remains out of scope.
>
> React Doctor fixes (2026-12-30, part 3) — top-3 findings only:
> 1. `no-high-complexity-react-function` on `AdminConsole` (cyclomatic 18 → split): cohesive data logic extracted to `use-admin-items.ts` (SWR + status + `applyUpdate`/`applyDelete`/`refresh`), render branches extracted to `admin-console-header.tsx` and `admin-console-results.tsx` (loading/error/empty/no-match/table). Behavior unchanged; verified in-browser.
> 2. `no-fetch-response-used-without-status-check` in `admin-fetch.ts`: body read is now gated behind a status check (`if (!response.ok)` deliberately parses the API's error envelope; 401 locks the session). Behavior preserved.
> 3. `no-loading-flag-reset-outside-finally` (×3): `setIsSubmitting`/`setIsSaving`/`setIsDeleting` moved into `finally` (with `catch` → toast) in `admin-gate.tsx` and `admin-item-sheet.tsx`.
> Verified with `bunx react-doctor@latest --verbose` → only remaining finding is `no-locale-format-in-render` (admin-table.tsx:40) — left for follow-up.
>
> React Doctor fixes (2026-12-30, part 4) — `no-locale-format-in-render`:
> `Intl.DateTimeFormat("en", …)` in `admin-table.tsx` now pins `timeZone: "UTC"` (locale was already pinned), so server markup and the browser format dates identically. Dates render in UTC; the exact ISO remains in each cell's `title`.
> Re-verified: `bunx react-doctor@latest --verbose` → **Score 100/100, no issues found.** Browser smoke test: table renders dates unchanged.
>
> Refinements (2026-12-30, part 2):
> 1. Gate redesigned without a `Card` — app-idiomatic layout: centered column, `bg-primary` marker bar + `RESTRICTED` kicker, `font-hilmar` wordmark, muted helper copy, lock-icon inline input, error state with `role="alert"`. Inferred from the hero/section patterns (`PublicMarker`, `font-hilmar`, muted-foreground text) instead of the card primitives.
> 2. New `Exit` action in the console header (`LogOut` icon) — calls `lock()` (clears `sessionStorage`) and routes to `/`. Sidebar Admin item disappears immediately; `/admin` reverts to the gate.
> 3. Sidebar: `AdminGroup` now renders directly after `UserGroup`, i.e. **above Home**.
> 4. Feed/Pick icons in `/admin` now match the sidebar (`BookOpen` / `Archive`) via the new central registry `src/shared/icons.ts` (`AppIcons.feed` / `AppIcons.pick`), which the sidebar also consumes. Extend this file for frequently used domain icons.
> 5. Sheet header now shows labelled rows below the edit label — `Feed ID:` / `Pick ID:` (item id) and `Owner ID:` (owner uid) — mono, truncated, `title` carries the full value on hover; copy buttons retain copy-to-clipboard with `aria-label`/`title` just like before.

---

## 1. Overview

Create a route `/admin` that:

1. Shows an input field for an **Authorization Code** (kept in `.env`). The code is validated **server-side on every request**. No Firebase sign-in is required or used. Access "session" lives **only as long as the browser tab is open** (`sessionStorage`), and must not survive a tab close.
2. Gives access to a **feed & pick management console**:
   - GitHub-style search bar with qualifier chips (`user:`, `type:`) rendered in the theme accent color, with tabs underneath that insert the qualifiers.
   - A unified table of feeds and picks (columns: user, title, description, status, created_at, updated_at).
   - Clicking a row opens a **right-side sheet** with editable title/description, status toggle, force-refresh (feeds only, UI-only for now), delete, and update.
   - Delete opens a **confirmation modal**.
   - `/admin` lives **inside the normal app layout flow** (sidebar + header). A sidebar item "Admin" with a lock icon appears when the admin session is valid — and stays visible while the tab lives, even if the user navigates away from `/admin`.

---

## 2. Decisions log (from Q&A)

| # | Question | Decision |
|---|----------|----------|
| 1 | What are "lists"? | **Picks** (the app's entity). Unified table = Feeds + Picks. |
| 2 | Auth model | No Firebase sign-in. If the Authorization Code is provided/valid, bypass **all** Firebase needs. The code is validated **server-side on each request** against the env var. Session must **not** survive tab close → `sessionStorage`, never cookies, never persisted. |
| 3 | Env var name | `ADMIN_AUTHORIZATION_CODE` (server-only, never `NEXT_PUBLIC_`). |
| 4 | "User" column identity | **Raw UID** only (no Firebase Auth lookup, no email/displayName). |
| 5 | `created_at` | **Add a `createdAt` field** to both feeds and picks documents. (Existing docs lack it — see §7.4 backfill.) |
| 6 | Search | `user:` matches **userId only**. `type:` and free text are filtered **client-side**. |
| 7 | Force refresh (feeds) | **UI button only for now.** Integration is handled manually later. Button must be a clearly-marked stub. |
| 8 | "Update" button | Saves title/description/status (i.e. writes the meta update). Yes. |
| 9 | Delete scope | Yes — remove the top-level document **and** the owner's user-subcollection doc (mirrors current `delete-feed.ts` / `delete-pick.ts`). |
| 10 | Layout placement | Inside the normal app flow (`(views)` layout). Add sidebar item "Admin" with a **lock icon** — shown only when the admin session is valid; persists across route changes within the tab. |
| 11 | GitHub-style qualifier styling | "Do the needful" → implement tokenized input with qualifiers colored by the theme accent (see §9.3). |

---

## 3. Context from the codebase (facts this spec builds on)

- **Stack**: Next.js 16 (App Router), React 19, Firebase (Admin SDK on server), Firestore, shadcn-style components in `src/shared/ui`, Tailwind v4, theme-accent system via `--theme-accent` / `--primary` (see `src/shared/theme/theme-accent-utils.ts`, `src/app/styles/globals.css`).
- **Entities**: `src/entities/feeds`, `src/entities/picks`. Firestore layout:
  - Top-level `feeds/{feedId}`, `picks/{pickId}`.
  - Ownership is **not** a field on the document. It lives in `videoRef` (a `DocumentReference` to `users/{userId}/feeds|picks/{id}`) and mirrored in user subcollections. → **Admin reads the owner UID from `videoRef` path** (`ref.parent.parent.id`). No schema change needed for ownership.
- **Timestamps**:
  - Feeds: `lastUpdatedAt` (top-level), `data.updatedAt` (nested). **No `createdAt`.**
  - Picks: `data.updatedAt` (nested). **No `createdAt`.**
  - Firestore doc metadata (`createTime` / `updateTime`) is available from Admin SDK snapshots — used as the read fallback for legacy docs without `createdAt`.
- **User profiles** (name/email/photo) live in Firebase Auth, not Firestore; per decision #4 we only show raw UIDs — **no Auth lookups needed at all**.
- **Existing delete flow**: `deleteFeed`/`deletePick` delete the top-level doc + `users/{uid}/feeds|picks/{id}` in a batch. Admin delete mirrors this but derives `uid` from the document's `videoRef` (admin doesn't act "as" a signed-in user).
- **`proxy.ts`** (Next middleware equivalent): verifies the Firebase **session cookie** for matched paths only. `/admin` and `/api/admin/*` are **not** in the matcher → they bypass Firebase entirely (required by decision #2). Admin API routes must enforce the code themselves. `proxy.ts` needs **no changes** (optionally a clarifying comment).
- **`/admin` must not** use `withAuth`, `getUserIdHeader`, or the Firebase session cookie.
- **Update cooldown**: `updateFeedMeta` / `updatePickMeta` are rate-limited via `allowMetadataUpdate(lastUpdatedAt)` (`appConfig.metadataUpdateCooldown`). Admin edits should **not** be blocked by the user-facing cooldown (flag for confirmation, see §15).
- **Feed content refresh** is external (`ENABLE_FEED_UPDATE` flag; no in-repo refresh endpoint). → Decision #7: UI-only stub.
- **UI building blocks already available**: `sheet.tsx`, `table.tsx`, `input.tsx`, `textarea.tsx`, `switch.tsx` / `toggle.tsx`, `badge.tsx`, `skeleton.tsx`, `alert-dialog.tsx`, `dialog.tsx`, toast system (`~/shared/ui/toast-manager`), `DeleteModal` pattern in `src/widgets/delete-modal.tsx`, `cn()` util, `command.tsx`.
- **Repo conventions**: `src/views/<feature>/` for page-level views, `src/widgets/` for shared widgets, `src/features/<feature>/` for stateful logic, `src/entities/<domain>/services|models` for data access, `NxResponse` envelope for API responses, `~/` import alias, FSD-ish layering.

---

## 4. Route & layout

- **Path**: `/admin` → `src/app/(views)/admin/page.tsx` (inside the `(views)` route group so it gets the normal app chrome: `AppSidebar` + `Header`, per decision #10).
- The page is a **client component** (gate state, sessionStorage). It renders:
  - **Locked state** (no valid session): centered Authorization Code entry card (see §8).
  - **Unlocked state**: the admin console (search + table + sheet) (see §9–§13).
- **Not** wrapped in `withAuth`; no Firebase dependency for access.
- The existing `(views)/layout.tsx` stays unchanged; it renders but `UserGroup` simply shows the signed-out state for anonymous visitors — acceptable and consistent with "normal flow of the application".
- `/admin` is not linked anywhere until the sidebar item appears (decision #10). No SEO concern; optionally add `robots: noindex` metadata for good hygiene.
- **API routes**: `src/app/api/admin/...` — also **not** in `proxy.ts`'s matcher (they aren't today). Each enforces `requireAdmin` itself (§6).

---

## 5. Auth model

### 5.1 What "session" means here

- On successful code entry, the client stores the raw code in **`sessionStorage`** under a namespaced key, e.g. `ingest.admin.code`.
- `sessionStorage` is scoped to the tab and destroyed when the tab closes (or is duplicated→stays, which matches "only when the tab is open"). **Never** cookies, `localStorage`, or tokens in the URL.
- Every admin API request sends the code in a custom header: `x-admin-authorization: <code>`.
- The server compares it against `process.env.ADMIN_AUTHORIZATION_CODE` using a **timing-safe** comparison (hash both sides with SHA-256, then `crypto.timingSafeEqual`). On mismatch/absence → `401`.
- On any `401` from an admin API (e.g. code rotated, or storage cleared), the client **clears the stored code and drops back to the locked state**.

### 5.2 Why this shape

- "Validate on each request made on server against env variable" — satisfied exactly: no server-side session store, no HMAC dance; each request is independently authorized. The server is stateless.
- Storing the raw code client-side is acceptable for an internal tool; it never leaves the origin except to our own API. (Alternative — derive a token — adds complexity with zero security gain since the server only knows the same secret.)
- Trade-off accepted: the code is the single factor; treat it as a high-value secret (long, random; rotation = change env var + redeploy).

### 5.3 Server-side guard

New helper: `src/shared/lib/admin/require-admin.ts`

```ts
requireAdmin(request: NextRequest): { ok: true } | { ok: false; response: NextResponse }
```

- Reads `x-admin-authorization` header.
- Reads `process.env.ADMIN_AUTHORIZATION_CODE` (fail closed if unset → 500 with generic message; never log the value).
- Timing-safe compare. Returns 401 `ApiError` (use existing `NxResponse` envelope with a dedicated code, e.g. `ADMIN_UNAUTHORIZED`).
- Used by **every** `/api/admin/*` route, now and in the future.

### 5.4 Verify endpoint (for the gate UI)

`POST /api/admin/verify`

- Body: `{ code: string }` (also accepts/validates the header — keep one code path simple: header only, or body only; pick **header** for uniformity).
- `200 { success: true }` / `401`.
- **Naive in-memory rate limit** per IP (e.g. 10 attempts / 10 min) to blunt brute force. Note: best-effort only on serverless (per-instance memory); document as such.
- The gate UI calls this once per submit; on success it writes `sessionStorage` and flips to unlocked.

### 5.5 Client session hook

`src/features/admin/use-admin-session.ts` (client)

- `useAdminSession()` → `{ code: string | null, unlock: (code) => void, lock: () => void }`.
- Reads/writes `sessionStorage`; exposes a stable boolean for the sidebar.
- Broadcasts a `window` `CustomEvent('admin-session-change')` on unlock/lock so all hook instances in the tab (sidebar ↔ page) update without a reload. Also listen to `storage` events (cross-tab) for good hygiene, though sessionStorage doesn't sync across tabs (fine).
- On 401: `lock()`.

### 5.6 `env.ts` / env files

- Add `ADMIN_AUTHORIZATION_CODE: z.string().min(1)` to `src/env.ts` schema (documents the requirement) — but the **guard reads `process.env.ADMIN_AUTHORIZATION_CODE` directly**, since `env.ts` is effectively type-only in this repo (only imported for types; it doesn't reliably run at runtime).
- Add the var (with a placeholder) to **`.env.example`** and **`.env.local`**. Never give it a `NEXT_PUBLIC_` prefix. Document rotation.

---

## 6. API design

All routes: JSON, `NxResponse` envelope, `requireAdmin` first.

### 6.1 `POST /api/admin/verify`

As §5.4. Exists purely so the gate can validate without loading data.

### 6.2 `GET /api/admin/items`

Returns the **unified** list (all feeds + all picks). **No pagination for now** (current scale is small; see §15).

- Scans `refs.feeds` and `refs.picks` (`collection.get()`).
- Maps each doc to a DTO:

```ts
type AdminItem = {
  id: string;
  type: "feed" | "pick";
  userId: string;        // from videoRef path (users/{uid}/...); "unknown" if missing
  title: string;
  description: string;
  isPublic: boolean;     // status → Public/Private
  createdAt: string;     // ISO; fallback: doc.createTime when field missing
  updatedAt: string;     // ISO; from data.updatedAt (Timestamp) → lastUpdatedAt → doc.updateTime
};
```

- Sorts by `updatedAt` desc before responding.
- **No user-data filtering server-side** — filtering/search happens client-side (decision #6). Server returns everything the admin is allowed to see (i.e. everything).

### 6.3 `PATCH /api/admin/items/[type]/[id]`

- `type` ∈ `feed | pick` (validated; 400 otherwise).
- Body (zod-validated): `{ title: string, description: string, isPublic: boolean }`.
- Writes via Admin SDK directly to `feeds/{id}` / `picks/{id}` — sets those fields + `lastUpdatedAt: now()`.
- **Bypasses** `allowMetadataUpdate` cooldown (admin override) — flagged for confirmation in §15.
- Feeds also keep existing readers fresh: `revalidatePath("/")`, `/explore`, `/explore/feeds`, `/explore/picks`, `/f/[id]` / `/p/[id]` as applicable.

### 6.4 `DELETE /api/admin/items/[type]/[id]`

- Reads the doc; derives owner uid from `videoRef` (`ref.parent.parent.id`). If missing/legacy: delete the top-level doc anyway, skip (or best-effort) the subcollection delete, report `warning` in response.
- Batch-deletes: top-level `feeds|picks/{id}` **and** `users/{uid}/feeds|picks/{id}` — same semantics as existing `delete-feed.ts` / `delete-pick.ts` (decision #9).
- `revalidatePath` the same public routes.
- Success → 200; missing doc → 404.

### 6.5 `POST /api/admin/items/feed/[id]/refresh` — **intentionally omitted**

Force refresh ships as a **UI-only stub** (decision #7). No route is created; the button calls a local `onForceRefresh` handler that shows a toast (e.g. "Force refresh isn't wired up yet") with a `TODO`. Integration is done manually later — the sheet leaves an obvious seam for it (§12).

---

## 7. Data model changes

### 7.1 Add `createdAt`

- `feeds` and `picks` documents gain a top-level `createdAt: Timestamp`.
- Set in **`create-feed.ts`** and **`create-pick.ts`** (`createdAt: Timestamp.now()` in the batched write — note: picks currently create `updatedAt` via `Timestamp.fromDate(...)`; follow same style).
- Models (`src/entities/feeds/models/index.ts`, `src/entities/picks/models/index.ts`): add `createdAt` to the document schemas as **optional** (`z.custom<Timestamp>(...).optional()`) so legacy docs still parse. If/when the admin DTO normalizes dates, keep it in the DTO layer only.
- `FeedMetaSchema` / `PickMetaSchema` are the user-editable meta shapes — **do not** add `createdAt` there (it's immutable, not user-editable).

### 7.2 `updatedAt` for the table

- Feeds & picks: use `data.updatedAt` (Timestamp) → ISO string; fallback `lastUpdatedAt` → Firestore `updateTime`. This matches how `getFeedByUser` / `getPickByUser` already surface `updatedAt` (`timestampUTC`).

### 7.3 DTO types

- `AdminItem` lives in e.g. `src/features/admin/types.ts` (shared between API route and client components) or `src/shared/types-schema/` if reused elsewhere. Prefer `src/features/admin/types.ts`; API imports from it.

### 7.4 Backfill for legacy docs (fallback instead of migration for now)

- The **read path** (§6.2) falls back to Firestore `snapshot.createTime` when `createdAt` is absent. No migration required to ship.
- Optional follow-up (separate task): one-off backfill script (`seed/` or a `scripts/` runner) to stamp `createdAt = createTime` on existing feeds/picks. Not part of this work.

---

## 8. Gate UI — `/admin` locked state

- Centered card (reuse `card.tsx`, `input.tsx`, `button.tsx`):
  - Lock icon + title "Admin Access", short copy ("Enter the admin authorization code to continue.").
  - **Password input** (`type="password"`, `autoFocus`, `autoComplete="off"`, `spellCheck={false}`), label visually hidden, `aria` wiring proper, submit on Enter.
  - Submit → `POST /api/admin/verify` (header).
  - On 401: inline error text + shake/subtle error state; clear input; increment local error count.
  - On 200: `unlock(code)` → sessionStorage + broadcast event → console renders.
- **No data prefetch** happens until unlocked.
- Rate-limit UX: after repeated failures show a cooldown message (mirrors server throttle).
- `noindex` + `robots` off; page title "Admin".

---

## 9. Admin console — search

GitHub-style search. Sits at the **top** of the console, full width, above the table.

### 9.1 Structure

```
┌─────────────────────────────────────────────┐
│ 🔍  <tokenized input>            ⌘K/hint?   │  ← input
├─────────────────────────────────────────────┤
│ [ user: ]  [ type: ]                        │  ← qualifier tabs (bottom row)
└─────────────────────────────────────────────┘
│ N results · filtered by: user:abc type:feed │  ← optional summary line
```

### 9.2 Qualifier tabs (bottom row)

- Two tabs/chips for now: **`user:`** and **`type:`**.
- Clicking a tab **inserts the qualifier token into the search box**:
  - `type:` → inserts `type:` (cursor placed right after it).
  - `user:` → inserts `user:` (cursor placed right after it).
  - Preserves existing content, e.g. current input `user:u1 <caret> type:feed` stays valid.
- Clicking again when the qualifier already exists → focuses/moves caret to its value instead of duplicating. (Nice-to-have; at minimum don't duplicate.)
- Tabs visually highlight when the corresponding qualifier is present in the input.
- Implementation: buttons with proper `aria-pressed`/state; keyboard reachable.

### 9.3 Tokenized input with colored qualifiers (decision #11)

GitHub renders qualifiers inline in accent color. Approach:

- **Overlay technique**: wrapper `div` `position: relative`; a backdrop `<div aria-hidden>` renders the same text with qualifier tokens wrapped in `<span class="text-primary …">` (and `type:`/`user:` values styled too, or value in a muted tone — decide during implementation; qualifier key must carry the accent); a transparent `<input>` on top with `color: transparent; caret-color: var(--color-foreground); background: transparent`. Identical `font`, `letter-spacing`, `padding`, `line-height`, `white-space: pre` so glyphs align exactly.
- **Colors**: qualifier keys (`user:`, `type:`) use the current theme accent — `text-primary` (which `globals.css` derives from `--theme-accent`), satisfying "colored with current theme color" and automatically following the theme picker. Free text stays foreground color. Unknown/invalid qualifier keys render as free text (no highlight).
- **Scroll sync**: input and backdrop scroll together (input `overflow-x: auto`; backdrop `transform: translateX(-scrollLeft)` on scroll — or keep `pre` single-line with same `scrollLeft`).
- Simpler fallback (if overlay proves fiddly across fonts): plain input + removable colored "token chips" rendered above/below the input field. Prefer overlay to honor the ask; treat chips as the documented fallback.
- Accessibility: the real `<input>` carries the accessible name; backdrop is `aria-hidden`. Announce result counts via `aria-live="polite"`.

### 9.4 Query semantics (client-side, decision #6)

Parse the raw string into `{ user?: string, type?: string, text: string }`:

- Split on whitespace. Tokens matching `^(user|type):(\S*)$` are qualifiers; everything else accumulates as free text (joined with single space).
- `user:` → case-insensitive **substring** match against `item.userId` (raw UID, decision #4/#6).
- `type:` → case-insensitive match against `"feed" | "pick"`; any other value → **no results** + inline subtle hint `Unknown type "…" — expected feed | pick` (graceful, not an error).
- Free text → case-insensitive substring match against `title` + `description`.
- Multiple occurrences of the same qualifier → **last one wins** (documented; simple and predictable).
- Empty query → all items.
- Parsing/filtering lives in a pure, unit-testable helper `parseAdminQuery(raw: string): AdminQuery` + `filterAdminItems(items, query): AdminItem[]` (e.g. `src/features/admin/admin-search.ts`). Candidates for vitest coverage.
- The tabs row and the token highlighting derive from the same parsed model — single source of truth.

### 9.5 Result summary / clear

- Right side of the tabs row (or under the input): `N result(s)` and a "Clear" affordance when the query is non-empty.

---

## 10. Admin console — unified table

Built with existing `src/shared/ui/table.tsx`. Unified rows for feeds and picks.

### 10.1 Columns

| Column | Notes |
|---|---|
| **User** | Raw UID (decision #4). Truncated middle (`abcd…wxyz`) with `title={uid}` and a copy-to-clipboard icon button. |
| **Type** | *Proposed addition*: small `Badge` (`Feed` / `Pick`, icon: `Rss` / `ListVideo` or similar). Needed to disambiguate a unified table. Placed as its own narrow column before Title, or as a leading icon in the Title cell — decide in review. Not one of the requested columns, flagging explicitly. |
| **Title** | Truncated, `title` attr for full text. |
| **Description** | Truncated (1–2 lines / max-width), muted, `title` attr. |
| **Status** | `Public` / `Private` badge (green/neutral). |
| **Created** | Locale date (e.g. `Dec 14, 2025`) + `title` with full timestamp; sortable. |
| **Updated** | Locale date, or relative ("3d ago") using existing `getTimeDifference`; sortable; **default sort: `updatedAt` desc**. |

### 10.2 Behavior

- **Default sort**: `updatedAt` desc. Clicking `Created` / `Updated` headers toggles asc/desc (indicator arrow). (Title/User sorting optional — keep scope; revisit if asked.)
- **Row click** → opens the detail sheet (§11) with that item. Row is keyboard-activatable (`tabIndex=0`, Enter/Space) with `role="row"` semantics kept intact — use `onClick` on `<TableRow>` + `onKeyDown`, `cursor-pointer`, hover highlight (`hover:bg-muted/50`).
- Copy-to-clipboard button inside User cell **must** `stopPropagation()` so it doesn't open the sheet.
- **Loading**: skeleton rows while `GET /api/admin/items` in flight (reuse `skeleton.tsx`).
- **Empty states**: (a) no data at all — "No feeds or picks found."; (b) no matches for the query — "Nothing matches `<raw query>`." + Clear button.
- **Errors**: fetch/401 handling — 401 clears the session and returns to the gate; other errors show an inline error with a Retry button.
- **No client pagination for now** — renders the full filtered list (expected scale is modest). If lists grow, add server-side pagination to `GET /api/admin/items` + client `?page=` (see §15).
- Data fetching: SWR (already used in the codebase) with a short `refreshInterval` **off** — manual refresh button next to the table header (↻) plus revalidation on sheet save/delete.

---

## 11. Row detail — right-side sheet

Opens on row click. Built on `src/shared/ui/sheet.tsx`, `side="right"`, width ~ `420–480px` (mobile: full-width).

### 11.1 Header

- Small `Badge` (`Feed` | `Pick`) + `id` (mono, truncated, copyable) + owner UID (mono, truncated, copyable).
- Close `X` (built into sheet).

### 11.2 Body (editable)

| Field | Control | Notes |
|---|---|---|
| **Title** | `Input` | Pre-filled; required; saved on Update. |
| **Description** | `Textarea` (rows ~4) | Pre-filled; required; saved on Update. |
| **Status** | Toggle/Segmented `Public` ↔ `Private` (maps to `isPublic`) | Immediate visual; saved only on Update (no autosave) — keeps Update semantics explicit. |
| **Force Refresh** — **feeds only** | `Button` variant `outline`, icon `RefreshCw` | **UI stub (decision #7)**: shows toast `Force refresh isn't wired up yet` (or `Feature coming soon`) and carries a clear `// TODO(admin-refresh): wire to refresh pipeline` marker. For picks the button is not rendered at all. |

Dirty-state tracking: Update button enabled only when title/description/status differ from loaded values.

### 11.3 Footer actions

- **Delete** (left, `variant="destructive"` / ghost-destructive, icon `Trash2`) → opens the confirmation modal (§12).
- **Update** (right, `variant="default"`) → `PATCH /api/admin/items/[type]/[id]` with the three fields; spinner while pending; success toast ("Feed updated.") and local list refresh; error toast on failure.
- Optionally a secondary **Done**/Close affordance (sheet close button suffices).

### 11.4 Sheet behavior

- Closing (Esc/outside/X) with unsaved changes → lightweight confirm? **Decision: keep simple — no blocking prompt; dirty state is lost.** (Revisit if annoying in practice; document.)
- After a successful delete → close sheet, remove row from list, toast "Feed deleted.", `router.refresh()` for good measure.
- Sheet is mounted per selected item; selection state lives in the console component (`const [selected, setSelected] = useState<AdminItem | null>(null)`).

---

## 12. Delete confirmation modal

- Built on `alert-dialog.tsx` (or reuse `src/widgets/delete-modal.tsx` pattern — prefer extending/reusing that widget if its API fits: `label`, `onDelete`, `isDeleting`).
- Title: **"Delete this {feed|pick}?"** — or reuse existing "Are you absolutely sure?" with item-specific body.
- Body: `This will permanently delete **{title}** and its link from the owner's account. This action cannot be undone.`
- Buttons: **Cancel** (default focus) / **Delete** (destructive, disabled + spinner while deleting).
- On confirm → `DELETE /api/admin/items/[type]/[id]` → on success: close modal + sheet, remove from list, toast, revalidate. On failure: error toast, modal stays open.
- No type-to-confirm requirement (not requested); the title in the body is enough confirmation friction.

---

## 13. Sidebar integration (decision #10)

File: `src/widgets/app-sidebar.tsx`.

- Add a conditional **Admin** item: `SidebarMenuButton` with `<Lock />` icon (lucide) linking to `/admin`, label "Admin".
- **Visibility**: only when `useAdminSession()` reports an unlocked session (sessionStorage flag). Placed in the `SidebarContent` flow (e.g. after the Explore/Local groups, before `SidebarFooter`) — or in the footer next to `ThemeToggle`/`UserSettings` if it fits the visual rhythm better; default: its own small `SidebarGroup` above the footer.
- "even if route gets changed" → visibility depends solely on sessionStorage, not on `pathname`. Navigating `/admin → /dashboard` keeps the item; closing the tab removes it.
- `usePathname()` still used for `data-active` styling of the item.
- The sidebar is a client component already, so reading sessionStorage in an effect (+ the `admin-session-change` event) is safe; guard for SSR (`useEffect`/`useSyncExternalStore` with server snapshot `false`).
- **Security note**: the sidebar item is cosmetic. Real enforcement is `requireAdmin` on every `/api/admin/*` route; the button merely reveals the route.

---

## 14. Proposed file map

**New**

```
src/app/(views)/admin/page.tsx                # route; locked vs unlocked console
src/features/admin/admin-console.tsx           # unlocked layout: search + table + sheet state
src/features/admin/admin-gate.tsx              # locked state: code entry card
src/features/admin/use-admin-session.ts        # sessionStorage hook + events
src/features/admin/admin-search.tsx            # tokenized input + qualifier tabs
src/features/admin/admin-search.ts             # parseAdminQuery / filterAdminItems (pure, tested)
src/features/admin/admin-table.tsx             # unified table
src/features/admin/admin-item-sheet.tsx        # right-side detail sheet
src/features/admin/admin-delete-modal.tsx      # AlertDialog confirm (or reuse widgets/delete-modal)
src/features/admin/types.ts                    # AdminItem DTO
src/shared/lib/admin/require-admin.ts          # server-only header check (timing-safe)
src/shared/lib/admin/admin-items.ts            # fetch/map/delete helpers (Admin SDK)
src/app/api/admin/verify/route.ts              # POST verify (+ naive rate limit)
src/app/api/admin/items/route.ts               # GET unified list
src/app/api/admin/items/[type]/[id]/route.ts   # PATCH (meta) · DELETE (cascade)
```

**Modified**

```
src/env.ts                                     # + ADMIN_AUTHORIZATION_CODE (zod, documented)
.env.example                                   # + ADMIN_AUTHORIZATION_CODE=<long-random-string>
.env.local                                     # + ADMIN_AUTHORIZATION_CODE=<value>  (manual)
src/entities/feeds/models/index.ts             # + optional createdAt on doc schema
src/entities/picks/models/index.ts             # + optional createdAt on doc schema
src/entities/feeds/services/create-feed.ts     # set createdAt on create
src/entities/picks/services/create-pick.ts     # set createdAt on create
src/widgets/app-sidebar.tsx                    # conditional Admin item (lock icon)
src/proxy.ts                                   # (no functional change) optional comment re /api/admin/*
```

No changes to `(views)/layout.tsx`, `next.config.mjs`, or Firestore rules (Admin SDK bypasses them).

---

## 15. Open items / confirm before implementation

1. **Type column**: requested columns were `user, title, description, status, created_at, updated_at` — but a unified table needs to distinguish feed vs pick. Proposed: narrow **Type** badge column (or leading icon in Title). Confirm.
2. **`allowMetadataUpdate` cooldown bypass** for admin edits — confirm admin should not be limited by the user-facing metadata-update cooldown. (Proposed: yes, bypass. Alternative: reuse the cooldown and surface the message.)
3. **`user:` match semantics**: proposed **case-insensitive substring** on the raw UID. Alternative: exact match. Substring is friendlier for long UIDs.
4. **Update `lastUpdatedAt` on admin save?** Proposed: yes (mirrors existing meta-update behavior). Alternative: leave untouched.
5. **Legacy `createdAt` backfill**: read-fallback to `createTime` now; optional one-off backfill script later — confirm that's acceptable (vs. backfill script in this change).
6. **Rate limiting** on `/api/admin/verify`: naive in-memory (best-effort on serverless) — acceptable, or skip entirely?
7. **Sidebar item placement**: own group above footer vs. inside footer next to ThemeToggle/UserSettings — pick during implementation w.r.t. visual fit.
8. **Sheet dirty-close**: no confirm dialog on Esc with unsaved changes — acceptable (proposed), or add one?
9. **Sorting**: only `Created`/`Updated` sortable — enough, or add `User`/`Title`?
10. **Scale ceiling**: `GET /api/admin/items` scans both collections fully. Fine today; if collections grow large, add server pagination + Firestore index. OK to defer.

## 16. Out of scope

- **Force-refresh integration** (decision #7) — UI stub only; pipeline wired manually later.
- Editing `list` contents (adding/removing channels/playlists/subreddits/podcasts/videos), pageviews, sync IDs, or any user data other than the three meta fields.
- Bulk actions (multi-select delete/update).
- Audit logging of admin actions (sensible future addition; not requested).
- E2E tests for the gate (manual verification + unit tests for the query parser proposed; can add Playwright later).
- Any change to Firebase security rules or custom claims (code-based auth by design).

## 17. Security notes (summary)

- `ADMIN_AUTHORIZATION_CODE`: server-only; long random string; never logged; never sent to `NEXT_PUBLIC_*`; rotation = env change + redeploy (all tabs instantly invalidated — clients bounce to gate on 401).
- Every `/api/admin/*` route calls `requireAdmin`; **no** admin route may rely on client-side gating or Firebase.
- Timing-safe comparison; generic 401 body (no oracle beyond yes/no, throttled).
- `sessionStorage` only → dies with the tab; nothing in cookies/`localStorage`/URLs.
- Admin SDK bypasses Firestore rules → authorization logic in `require-admin.ts` is the whole perimeter; keep it boring and centralized.
- Sidebar item is cosmetic; do not treat its visibility as authorization.

## 18. Suggested implementation order

1. Env var + zod schema + `require-admin.ts` + `POST /api/admin/verify` (gate works end-to-end with placeholder console).
2. Models: `createdAt` optional; set in create services; `AdminItem` DTO + `admin-items.ts` (fetch/map/delete).
3. `GET /api/admin/items` + `PATCH`/`DELETE` routes.
4. `/admin` page shell + gate UI + `use-admin-session`.
5. Console: search (parser + tokenized input + tabs) → table → sort.
6. Sheet (view/edit/save) → delete modal → toasts → revalidation.
7. Sidebar Admin item (lock icon) + `admin-session-change` wiring.
8. Unit tests for `parseAdminQuery`/`filterAdminItems`; manual pass through locked → unlocked → edit → delete → 401-rotation.
