# Audit: Markdown / linkify rendering vs TanStack Markdown

- **Date:** 2026-12-04
- **Branch:** `audit/dependencies`
- **Scope:** Evaluate replacing `react-markdown` + `remark-gfm` + `rehype-raw` + `rehype-sanitize` and `linkify-react` with [`@tanstack/markdown`](https://tanstack.com/markdown/latest) v1.2.1
- **Status:** No code changes made — decision record only

---

## Current usage

### 1. `src/widgets/markdown-html.tsx` — react-markdown stack

Consumed by 3 surfaces, all rendering **untrusted user content**:

| Surface | Content | Source |
| --- | --- | --- |
| `src/views/public-feed/post-comments.tsx` | `comment.body` | Reddit API |
| `src/views/public-feed/post-detail-sheet.tsx` | `post.postSelftext` | Reddit API |
| `src/views/public-feed/show-notes-sheet.tsx` | video `description` | YouTube API |

Pipeline: `remarkGfm` → `rehypeRaw` → `rehypeSanitize`, with component overrides:

- `a` → `CustomLink`: image-URL regex → renders `<img>` when `showImage`; `https://` links → `OutLink` (external icon, `_blank`, `rel="noopener noreferrer external"`); other links → plain text
- `h1` / `h2` → `h3` (typography demotion)

Load-bearing behaviors:

1. **Raw HTML + sanitization.** Reddit `body`/`selftext` embeds raw HTML (`<del>`, `<sub>`, `<a href>`, entities). `rehypeRaw` parses it and `rehypeSanitize` defuses it — parse **and** sanitize in one pipeline.
2. **GFM/CommonMark breadth.** Reddit content routinely uses setext headings, 4-space indented code blocks, bare-URL autolinks, entity soup (`&amp;`, `&#39;`).

### 2. `src/widgets/youtube/components.tsx` — linkify-react

Single usage: video description in a Sheet, rendered as **plain text** (`as="pre"`, `whitespace-pre-wrap`) with bare URLs linkified (`target="_blank"`, `rel="noopener noreferrer external"`, styled). No markdown semantics wanted — literal text + URL detection only.

---

## Candidate: `@tanstack/markdown` v1.2.1 (2026-11-19, MIT)

Pros (from docs + [size report](https://github.com/TanStack/markdown/blob/main/reports/sizes.md)):

- Zero runtime deps; React peer `>=18`; subpath exports (`./react`, `./parser`, `./html`, `./extensions/*`)
- React adapter ≈ **18 KB min / ~7.1 KB gzip** vs unified stack ≈ 119 KB min / ~36.8 KB gzip → potential ~30 KB gz saving
- Custom component mapping (`components={{ a: Link }}`) covers the `CustomLink` use case
- Safe defaults: raw HTML escaped unless `allowHtml`; `javascript:`/`vbscript:`/`file:`/dangerous `data:` URLs stripped; `urlTransform` hook for custom URL policy
- GFM-ish built-ins: tables, task lists, strikethrough, footnotes
- Actively maintained, trusted-publisher releases

Cons — its own documented limits (Overview, Syntax Profile, Security pages):

- **"Not a general HTML sanitizer."** `allowHtml: true` emits raw HTML **unsanitized** (`dangerouslySetInnerHTML` in the React renderer). Docs: "Do not enable this option for untrusted user content unless the result is sanitized."
- Full CommonMark/GFM conformance explicitly **not a project goal**
- **No** setext headings; **no** indented code blocks; frontmatter (`---`) extracted by default; entity decoding only partial; GFM autolink conformance not a goal
- Autolink literals are an opt-in, HTTP(S)-only extension
- Not designed for plain-text linkification of non-markdown content

---

## Verdicts

### `markdown-html.tsx` (Reddit/YouTube markdown) — ❌ do not replace

- With `allowHtml` disabled (required for untrusted content), raw HTML in Reddit posts renders as literal escaped garbage (`<del>text</del>` visible to users) → regression.
- With `allowHtml` enabled, unsanitized `dangerouslySetInnerHTML` of untrusted content → XSS hole; TanStack explicitly refuses to own sanitization, so a separate sanitizer would have to be bolted onto the string pipeline — erasing the bundle win and hand-rolling a security boundary.
- Setext headings and indented code blocks render wrong on real Reddit corpora; frontmatter default can swallow a leading `---`; entity decoding gaps.
- The unified stack currently does two jobs (parse + sanitize) that TanStack deliberately does one of.

### `youtube/components.tsx` (linkify-react) — ❌ category mismatch

- Input is plain text, not markdown. Any markdown parser reinterprets `*Subscribe*`, `#`, `>` etc. in YouTube descriptions as emphasis/headings/quotes instead of literal characters → visible regression on day one.
- TanStack's autolinks are an opt-in HTTP(S)-only extension inside markdown parsing; linkify also handles emails, @mentions, #hashtags.
- linkify-react is tiny, stable, and purpose-built. If dropping it were ever a goal, a ~30-line regex linker would be the leaner path — not a markdown parser.

---

## Recommendation

**Keep both current libraries.** `@tanstack/markdown` is the right tool for its stated target — controlled, app-authored docs/blog content with strict bundle budgets — and should be reconsidered if such a surface is added to this app. It is the wrong tool for untrusted, HTML-bearing, GFM-heavy Reddit content and for plain-text linkification.

Related: `slick-carousel` was flagged in the dependency audit as dead weight (no imports anywhere) and has since been removed from `package.json` (pending commit at time of writing).
