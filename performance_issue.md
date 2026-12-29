# Production Next.js Portfolio Audit

**Audit status:** Complete source-code review. Application source and configuration remain unchanged.

The repository uses Next.js 16.2.10, React 19.2.4, Tailwind CSS 4, MongoDB, Cloudflare R2, Motion, GSAP and OGL. The audit uses the installed Next.js documentation for version-specific behavior.

The most important findings concern administrative authorization, image optimization, database reliability, and continuously running gallery animations.

## Executive summary

| Area | Risk | Main finding |
|---|---|---|
| Production security | Critical | Administrative Server Actions lack authorization checks |
| Reliability | Critical | Database connection failure terminates the server process |
| LCP | High | Image optimization is globally disabled |
| INP | High | Continuous WebGL rendering and unbounded gallery rendering |
| CLS | High | Missing image dimensions and client-side layout changes |
| Responsive design | High | Mobile admin layout and several fixed-width controls |
| Accessibility | High | Missing modal focus management and insufficient contrast |
| SEO | Medium | Missing sitemap, robots configuration and social metadata |
| Code quality | Medium | TypeScript generated-route errors and Biome violations |

---

# 1. Critical — Fix immediately

## C1. Administrative Server Actions lack authorization

**Files**

- `src/proxy.ts:28`
- `src/backend/actions/category.action.ts:144`
- `src/backend/actions/image.action.ts:222`
- `src/backend/actions/announcement.action.ts:132`
- `src/backend/actions/contact.action.ts:128`
- `src/backend/actions/upload.action.ts:8`

**Issue**

The proxy checks authentication for `/admin/:path*`, but the underlying Server Actions perform database operations without independently verifying the caller's session and permissions.

Exposed actions could potentially allow unauthorized callers to modify or delete portfolio content, access private contact inquiries, obtain storage upload URLs, or access unpublished announcements.

**Recommended fix**

- Create a central, server-only `requireAdmin()` authorization helper.
- Call it inside every administrative read and mutation action before database access or unwanted side effects.
- Separate public announcement queries from administrative queries.
- Move internal email utilities into a `server-only` module.
- Validate administrative permissions against the database.

The installed Next.js data security guide (`node_modules/next/dist/docs/01-app/02-guides/data-security.md:337`) explicitly requires authorization within Server Actions.

## C2. Public test routes expose account creation and upload functionality

**Files**

- `src/app/test/signup/page.tsx:5`
- `src/app/test/upload-image/page.tsx`
- `src/backend/actions/auth.action.ts:12`
- `src/backend/models/user.model.ts:11`

**Issue**

The `/test/signup` route contains hardcoded account credentials and invokes a public signup action. The user model has no administrative role field, and successful authentication grants access to the admin routes.

Other test pages remain within the production App Router directory.

**Recommended fix**

- Remove production exposure of all `/test/*` routes.
- Replace public signup with a protected administrator provisioning process.
- Introduce explicit administrative permissions.
- Review existing accounts and rotate the hardcoded credentials if they were ever used.
- Add login rate limiting.

## C3. Database connection failures terminate the server

**File:** `src/backend/config/dbConnect.ts:9`

**Issue**

The database helper calls `process.exit(1)` at line 26 when MongoDB connection establishment fails. A temporary network interruption can therefore terminate the application process.

Additionally, concurrent requests do not share a cached connection promise.

**Recommended fix**

- Replace `process.exit(1)` with a propagated error.
- Cache the Mongoose connection and pending connection promise.
- Clear the cached promise after failure to permit retries.
- Configure reasonable connection timeouts.
- Render recoverable error states when the database is unavailable.

---

# 2. High — Noticeable impact

## Performance and Core Web Vitals

### H1. Next.js image optimization is disabled globally

**File:** `next.config.ts:5`

The configuration sets:

```ts
images: {
  unoptimized: true,
}
```

Every `next/image` component consequently receives original images without Next.js-generated responsive variants or modern-format conversion.

For a photography portfolio, this is likely one of the largest opportunities to improve loading performance.

**Recommended fix**

Remove the global `unoptimized` setting, configure WebP and optionally AVIF, and use properly sized image variants.

If R2 is intended to deliver images directly, implement Cloudflare image transformations or generate responsive derivatives during upload. Retain original-resolution photographs for full-size viewing.

### H2. Most gallery and announcement images bypass `next/image`

| File and line | Current implementation | Recommended fix |
|---|---|---|
| `src/frontend/components/public/gallery/GalleryGrid.tsx:115` | Lazy raw image without dimensions | Responsive `Image` with stored dimensions |
| `src/frontend/components/public/gallery/GalleryGrid.tsx:172` | Lazy raw image inside fixed aspect ratio | `Image` with `fill` and responsive `sizes` |
| `src/frontend/components/public/home/category/AccordionGallery.tsx:405` | Eager raw images | Lazy, optimized category thumbnails |
| `src/frontend/components/public/gallery/AlbumFolderGrid.tsx:51` | Lazy original-resolution covers | Responsive cover derivatives |
| `src/frontend/components/public/gallery/AlbumView.tsx:186` | Eager original-resolution thumbnails | Small thumbnail derivatives and lazy loading |
| `src/frontend/components/public/gallery/DriftGallery.tsx:370` | Eager raw images in repeated tiles | Optimized thumbnails and bounded rendering |
| `src/frontend/components/public/announcements/AnnouncementsSection.tsx:207` | Eager cover image | Responsive optimized cover |
| `src/frontend/components/public/announcements/AnnouncementsSection.tsx:347` | All card covers load eagerly | Lazy loading for cards below the fold |
| `src/frontend/components/common/MarkdownRenderer.tsx:145` | Lazy raw image without intrinsic dimensions | Validated URLs and reserved image dimensions |

Administrative image components also explicitly set `unoptimized` in:

- `src/frontend/components/admin/gallery/CategoryCard.tsx:69`
- `src/frontend/components/admin/gallery/AlbumCard.tsx:49`
- `src/frontend/components/admin/gallery/CategoryDetailView.tsx:520`

Full-size images in the lightbox and album zoom view can retain higher quality because users explicitly request them.

### H3. Masonry images cause layout shift

**Files**

- `src/frontend/components/public/gallery/GalleryGrid.tsx:114`
- `src/backend/models/images.model.ts:15`
- `src/backend/actions/image.action.ts:242`

Masonry images use `w-full h-auto` without width, height or a reserved aspect ratio. Cards expand after their images load, potentially moving entire columns.

**Recommended fix**

Store image width and height in MongoDB during upload, backfill existing images, return dimensions in the public image DTO and reserve the correct aspect ratio before image loading.

### H4. Large local image assets

The repository contains approximately **3.6 MiB of local JPEG images**.

| Image | Resolution | Size |
|---|---:|---:|
| midnight-cosmos.jpg | 1200 × 896 | 980 KiB |
| landscape-misty-peaks.jpg | 1376 × 768 | 836 KiB |
| about-artist.jpg | 1200 × 896 | 816 KiB |
| portrait-ethereal-gaze.jpg | 1376 × 768 | 648 KiB |
| about-image.jpeg | 1200 × 1600 | 392 KiB |

**Affected files**

- `src/frontend/components/public/home/about/AboutSection.tsx:53`
- `src/frontend/components/public/home/category/CategorySection.tsx:17`
- `src/frontend/components/public/home/galleryGlimpse/CircularGallery.tsx:574`

**Recommended fix**

Generate WebP/AVIF derivatives, starting with the images displayed on the home page. Choose compression settings through visual comparison to preserve the artwork's quality.

### H5. Every public page is dynamically rendered

**File:** `src/app/(public)/layout.tsx:6`

`force-dynamic` makes every public route render at request time, including the contact page. The layout also performs a database query to determine announcement visibility.

Cached portfolio content could substantially reduce database load and Time to First Byte.

**Recommended fix**

- Remove the layout-wide `force-dynamic`.
- Cache public database queries using `unstable_cache`, with explicit revalidation periods and cache tags.
- Invalidate affected caches after administrative changes.
- Use React `cache()` for request-level deduplication of announcement visibility.
- Keep private administrative queries uncached across users.

The existing application can use the Next.js caching APIs without Cache Components (`node_modules/next/dist/docs/01-app/02-guides/caching-without-cache-components.md:27`).

### H6. Home page waits for below-the-fold data before rendering the hero

**File:** `src/frontend/pages/public/home.page.tsx:9`

The hero, categories and gallery glimpse queries run in parallel, but rendering waits for all three to finish. A slow gallery aggregation can delay the first hero image and LCP.

**Recommended fix**

Render the hero in its own asynchronous Server Component and stream the category and gallery glimpse sections through separate `Suspense` boundaries with appropriately sized placeholders.

### H7. Circular WebGL gallery consumes resources while offscreen

**Files**

- `src/frontend/components/public/home/galleryGlimpse/GalleryGlimpseSection.tsx:60`
- `src/frontend/components/public/home/galleryGlimpse/CircularGallery.tsx:381`
- `src/frontend/components/public/home/galleryGlimpse/CircularGallery.tsx:560`
- `src/frontend/components/public/home/galleryGlimpse/CircularGallery.tsx:705`

The home page initializes the below-the-fold OGL gallery immediately. It loads image textures, duplicates gallery items, constructs high-resolution geometry and continuously renders through `requestAnimationFrame`.

This increases CPU usage, GPU memory consumption, battery drain and contention with initial page loading.

**Recommended fix**

- Dynamically import OGL through a client wrapper.
- Initialize the gallery using `IntersectionObserver` when it approaches the viewport.
- Suspend rendering when offscreen or the document is hidden.
- Share textures between duplicated items.
- Reduce geometry subdivisions and cap texture sizes.
- Provide a static gallery fallback for reduced-motion preferences and unsupported WebGL.

### H8. Gallery loads the entire collection into the browser

**Files**

- `src/backend/actions/image.action.ts:305`
- `src/frontend/pages/public/gallery.page.tsx:8`
- `src/frontend/components/public/gallery/GallerySection.tsx:154`

The public gallery retrieves every matching image record, serializes the collection into client props, and filters, sorts and renders it on the browser.

The cost scales with the portfolio's size.

**Recommended fix**

Implement server-side filtering, sorting and cursor-based pagination. Start with approximately 24 images per page, retain the selected category in the URL, and load additional pages as needed. Consider `useDeferredValue` for responsive search input.

### H9. Heavy animation and Markdown dependencies enter initial client bundles

**Files**

- `src/frontend/components/public/home/category/AccordionGallery.tsx:13`
- `src/frontend/components/public/home/galleryGlimpse/CircularGallery.tsx:3`
- `src/frontend/components/public/gallery/GalleryGrid.tsx:5`
- `src/frontend/components/public/announcements/AnnouncementsSection.tsx:15`

GSAP, OGL, Motion, DriftGallery and the Markdown renderer are imported eagerly. Some features are used only after scrolling, selecting a different gallery layout, or opening a modal.

**Recommended fix**

- Dynamically import DriftGallery, OGL, album modals and lightboxes.
- Defer GSAP for below-the-fold content.
- Use plain-text announcement summaries and load Markdown rendering when needed.
- Evaluate Motion's `LazyMotion` for simpler animations.

### H10. Above-the-fold content starts invisible

**Files**

- `src/frontend/components/public/gallery/GalleryHeader.tsx:33`
- `src/frontend/components/public/contact/ContactSection.tsx:9`
- `src/frontend/components/public/announcements/AnnouncementsSection.tsx:56`

Page headings and primary content start with `opacity: 0`, making their visibility dependent on JavaScript initialization and animation.

**Recommended fix**

Render primary headings and above-the-fold content visibly on first paint. Reserve entrance animations for secondary content, and support reduced-motion preferences.

---

## Responsiveness and accessibility

### H11. Admin layout is unsuitable for mobile screens

**Files**

- `src/app/(admin)/admin/layout.tsx:16`
- `src/frontend/components/admin/sidebar/AdminSidebar.tsx:13`

The sidebar has a fixed width of 240px. At a 320px viewport, the remaining nominal width is only 80px before content padding.

The parent also sets `overflow-hidden`, creating a risk of inaccessible clipped content.

**Recommended fix**

Use a mobile navigation drawer below the desktop breakpoint, set the main panel to `min-w-0 flex-1`, use `h-dvh`, and give wide tables their own scrollable containers. Adapt admin filters and toolbars to the available content width.

### H12. Hero thumbnails exceed the available tablet column width

**Files**

- `src/frontend/components/public/home/heroSection/HeroSection.tsx:112`
- `src/frontend/components/public/home/heroSection/HeroThumbnail.tsx:29`

At 1024px, the right hero column is approximately 430px wide. After its horizontal padding, roughly 334px remains. Two 160px thumbnails with a 16px gap require 336px.

The parent hides overflow, so clipping is possible at this breakpoint.

**Recommended fix**

Use a two-column thumbnail grid with `minmax(0, 1fr)`, fluid widths and a fixed aspect ratio. Test the breakpoint at 1024px and immediately above it.

### H13. Gallery filter drawer risks mobile overflow

**File:** `src/frontend/components/public/gallery/GalleryFilterBar.tsx:148`

The sort selector contains four options in a non-wrapping `inline-flex` group. At 320–360px, the combined labels, padding and gaps can exceed the content width.

**Recommended fix**

Switch to a two-column or wrapping arrangement on small screens. Add `min-w-0`, constrain selector widths, and expose the selected state using `aria-pressed`.

### H14. Modals lack complete keyboard focus management

**Files**

- `src/frontend/components/public/gallery/GalleryLightbox.tsx:63`
- `src/frontend/components/public/gallery/AlbumView.tsx:70`
- `src/frontend/components/public/announcements/AnnouncementDetailModal.tsx:92`
- `src/frontend/components/public/home/heroSection/HeroSection.tsx:211`

Several dialogs implement Escape handling and some ARIA attributes. Consistent initial focus, focus trapping and focus restoration are missing. The hero information modal also lacks dialog semantics.

Keyboard users can tab into background content while a modal is open.

**Recommended fix**

Introduce a shared accessible dialog primitive using native `<dialog>` or an accessible dialog library. Handle initial focus, Escape, background inertness, focus trapping, focus restoration and scroll locking centrally.

### H15. Hover-only interactions and small controls

**Files**

- `src/frontend/components/public/home/heroSection/HeroCarousel.tsx:67`
- `src/frontend/components/public/home/heroSection/HeroCarousel.tsx:115`
- `src/frontend/components/public/home/heroSection/HeroThumbnail.tsx:49`
- `src/frontend/components/public/gallery/GalleryGrid.tsx:124`
- `src/frontend/components/public/common/Footer.tsx:97`

Carousel arrows rely heavily on hover, pagination dots have very small hit areas, and gallery captions are hidden until hover. The hero arrow buttons also use `group-hover` without a corresponding parent group.

**Recommended fix**

Show necessary controls on touch devices, add `focus-visible` states, reserve approximately 44×44px for primary touch targets, and expose essential captions through focus and touch interactions.

### H16. Insufficient text contrast

**Files**

- `src/frontend/components/public/contact/ContactForm.tsx:291`
- `src/frontend/components/public/home/heroSection/HeroSection.tsx:133`
- `src/frontend/components/admin/gallery/CategoryDetailView.tsx:544`

Calculated contrast ratios for representative color values:

| Foreground | Background | Ratio | Normal text |
|---|---|---:|---|
| `#c2654d` | White | 3.99:1 | Fail |
| `#c2654d` | `#F6F2F5` | 3.60:1 | Fail |
| `#a89488` | White | 2.89:1 | Fail |
| `#c5b8b0` | White | 1.93:1 | Fail |

**Recommended fix**

Introduce accessible accent and muted-text color tokens. The existing darker `#a8522e` provides a suitable starting point for accent text and button backgrounds. Verify normal text against a minimum contrast ratio of 4.5:1.

### H17. Carousel and animated galleries lack consistent reduced-motion support

**Files**

- `src/frontend/components/public/home/heroSection/HeroSection.tsx:33`
- `src/frontend/components/public/home/heroSection/HeroSection.tsx:190`
- `src/frontend/components/public/gallery/DriftGallery.tsx:176`
- `src/frontend/components/public/home/galleryGlimpse/CircularGallery.tsx:705`

The hero advances every 5.5 seconds and provides only hover-based pausing. DriftGallery checks reduced motion but continues its animation loop.

**Recommended fix**

Add explicit pause/play controls, pause autoplay on keyboard focus and while modals are open, scope arrow-key navigation to the active carousel, and stop continuous animations when reduced motion is requested.

---

## Bugs and production reliability

### H18. Album loading has duplicate requests and race conditions

**File:** `src/frontend/components/public/gallery/GallerySection.tsx:55`

Selecting an album triggers loading directly and updates the URL. The `useSearchParams` effect can trigger the same load again. Browser navigation adds another loading mechanism.

An in-flight request can resolve after the user closes the album, reopening the modal unexpectedly. Failed requests also lack visible error feedback.

**Recommended fix**

Use the URL's `album` parameter as the single source of truth. Load each slug once, guard responses using a request identifier, invalidate pending requests on close, and display explicit loading and failure states.

### H19. Upload previews are revoked prematurely

**File:** `src/frontend/components/admin/gallery/UploadImageModal.tsx:63`

The effect revokes every previous image object URL whenever the `images` state changes.

Adding another file or editing a title can therefore revoke preview URLs for images that are still selected.

**Recommended fix**

Track allocated object URLs in a ref. Revoke individual URLs when their images are removed and clean up remaining URLs when the modal closes or unmounts.

### H20. Failed uploads leave orphaned storage objects

**Files**

- `src/frontend/components/admin/gallery/UploadImageModal.tsx:156`
- `src/backend/actions/image.action.ts:103`

Files upload to R2 sequentially, followed by one database save. If the third upload fails or the database save fails, earlier successful uploads remain in storage. Retrying creates additional objects.

**Recommended fix**

Track uploads using persistent object keys, make finalization idempotent, add limited upload concurrency, and introduce cleanup for abandoned uploads. Validate file size, count, format, category existence and album ownership server-side.

### H21. Category deletion leaves orphaned albums

**Files**

- `src/backend/actions/category.action.ts:259`
- `src/backend/actions/album.action.ts:227`
- `src/backend/actions/album.action.ts:350`

Category deletion removes the category and its images but leaves associated album records. Category and album deletions also use independent parallel database operations that can partially succeed.

The public album lookup can return an orphaned album directly by slug.

**Recommended fix**

Delete related categories, albums and images within a database transaction. Validate category visibility in the public album lookup and schedule storage cleanup after successful database changes.

### H22. Contact form is vulnerable to submission abuse and misleading success messages

**Files**

- `src/backend/actions/contact.action.ts:73`
- `src/frontend/components/public/contact/ContactForm.tsx:80`

Every valid public submission generates database writes and two email attempts, without rate limiting or idempotency.

The UI claims both recipients received confirmation even when the mail service reports a delivery failure.

**Recommended fix**

Apply rate limits and spam protection, introduce an idempotency key, persist submissions before email processing, and record notification delivery independently. Display accurate submission feedback based on the returned result.

### H23. Announcement dates can shift when edited and cause hydration mismatches

**Files**

- `src/frontend/components/admin/announcements/AnnouncementModal.tsx:93`
- `src/frontend/components/admin/announcements/AnnouncementModal.tsx:139`
- `src/frontend/components/public/announcements/AnnouncementsSection.tsx:242`

The editing form converts a date to UTC before placing it in a local datetime input. When submitted, it interprets that value as local time again.

Public date formatting also omits an explicit timezone, potentially producing different date strings during server rendering and browser hydration.

**Recommended fix**

Define the event timezone explicitly, likely `Asia/Kolkata` if all events use Indian local time. Convert consistently between stored timestamps and form input values, and use deterministic date formatting during SSR.

### H24. WebGL failures and resource disposal are incomplete

**File:** `src/frontend/components/public/home/galleryGlimpse/CircularGallery.tsx:740`

Cleanup cancels animation frames, removes event listeners and detaches the canvas. Explicit disposal of textures, programs, geometry and pending debounced work is missing.

The asynchronous initialization at line 790 also lacks a final rejection handler if WebGL initialization throws.

**Recommended fix**

Implement explicit resource disposal, clear pending timers, detach image load handlers, handle WebGL context failures, and render a conventional image gallery as a fallback.

### H25. Failed login attempts can produce no visible error

**Files**

- `src/backend/actions/auth.action.ts:58`
- `src/frontend/pages/admin/login.page.tsx:45`

Incorrect credentials return an `error` property, while the login UI checks `message`. Users can submit incorrect credentials without receiving meaningful feedback.

**Recommended fix**

Standardize the action response as a discriminated TypeScript union with a consistent error field. Show a generic invalid-credentials message and retain the existing accessible alert.

---

# 3. Medium/Low — Polish

| ID | File and line | Issue | Exact recommended fix |
|---|---|---|---|
| M1 | `src/frontend/components/public/home/heroSection/HeroCarousel.tsx:47` | `priority` is deprecated in Next.js 16. The `sizes` breakpoint also slightly overstates the desktop image width. | Use `preload` on the initial hero image and `sizes="(min-width: 1280px) 60vw, (min-width: 1024px) 58vw, 100vw"`. |
| M2 | `src/frontend/components/public/home/galleryGlimpse/GalleryGlimpseSection.tsx:66`, `src/frontend/components/public/home/galleryGlimpse/CircularGallery.tsx:39` | Lora is downloaded from Google again at runtime. | Reuse the self-hosted `next/font` family via `--font-lora`. Load only the required canvas font using `document.fonts.load()`. |
| M3 | `src/frontend/components/public/home/about/AboutSection.tsx:1`, `src/frontend/components/public/home/category/CategorySection.tsx:1`, `src/frontend/components/public/common/Footer.tsx:1` | Unnecessary client component boundaries increase hydration work. | Convert static sections to Server Components. Isolate interactive controls into small client components. |
| M4 | `src/frontend/components/public/home/category/AccordionGallery.tsx:162` | GSAP animates `flexGrow`, triggering layout recalculation. Multiple effects apply the layout. | Prefer transform-based transitions where feasible, consolidate layout updates and avoid permanent `will-change` declarations. |
| M5 | `src/frontend/components/public/home/category/AccordionGallery.tsx:85` | Mobile initially receives horizontal SSR layout and switches after hydration. | Determine orientation through responsive CSS or container queries and reserve the appropriate initial height. |
| M6 | `src/backend/actions/category.action.ts:324`, `src/backend/actions/album.action.ts:29` | MongoDB joins materialize all images to obtain a count and cover. Category covers are selected without deterministic sorting. | Use bounded cover lookups, `$count`, projections and explicit `position, _id` ordering. Validate compound indexes with query execution plans. |
| M7 | `src/backend/actions/announcement.action.ts:168` | Public announcements queries also compute unused administrative statistics. The public page caps results at 100 without pagination. | Separate public and administrative queries and paginate published announcements. |
| M8 | `src/frontend/components/admin/messages/AdminMessagesSection.tsx:56`, `src/frontend/components/admin/announcements/AdminAnnouncementsSection.tsx:99` | Each search keystroke triggers database requests. Overlapping responses can overwrite newer results. | Debounce search by 250–350ms and use request identifiers to discard stale results. |
| M9 | `src/backend/actions/contact.action.ts:143`, `src/backend/actions/announcement.action.ts:156` | Unescaped search input becomes a regular expression. Invalid patterns and expensive queries are possible. | Escape regex metacharacters, cap input length and pagination limits, and validate action arguments with Zod. |
| M10 | `src/frontend/components/admin/gallery/CategoryDetailView.tsx:85` | Switching albums while requests are pending can display stale images. | Scope requests to the current category and album identifiers and discard outdated responses. |
| M11 | `src/frontend/components/admin/gallery/CategoryDetailView.tsx:499` | Image ordering depends on native HTML drag-and-drop, which is difficult on touch devices and inaccessible by keyboard. | Add touch-capable ordering and accessible move-up/down controls. |
| M12 | `src/frontend/components/public/announcements/AnnouncementDetailModal.tsx:83` | Shared announcement URLs contain a hash that the announcements page never processes. Clipboard rejection is unhandled. | Implement `/announcements/[slug]` or resolve the hash on load. Catch clipboard errors and provide a copy fallback. |
| M13 | `src/frontend/components/public/common/Navbar.tsx:91` | Mobile navigation removes focus outlines and lacks Escape handling. | Add visible focus, `aria-controls`, Escape handling, active-link `aria-current` and a scrollable menu height for short screens. |
| M14 | `src/frontend/components/public/contact/ContactForm.tsx:37`, `src/backend/schemas/contact.schema.ts:3` | Client validation does not enforce server-side maximum lengths. Field errors lack accessible associations. | Reuse the shared schema, add `maxLength`, `aria-invalid`, `aria-describedby`, error IDs and first-invalid-field focus. |
| M15 | `src/frontend/components/public/common/Footer.tsx:19`, `src/frontend/components/public/contact/contact.data.ts:34` | Social links point to generic platform homepages. | Replace them with verified artist profile URLs and consolidate social/contact details into one data source. |
| M16 | `src/frontend/pages/public/home.page.tsx:19`, `src/frontend/components/public/home/heroSection/HeroSection.tsx:49` | Home page lacks a `main` landmark. Its primary heading disappears when no hero images exist. | Add `<main>`, a skip-to-content link and a permanent primary heading with an empty-gallery fallback. |
| M17 | `src/frontend/components/public/home/category/AccordionGallery.tsx:371` | Index-based keys and focusable hidden links risk incorrect component identity and keyboard navigation. | Pass stable category IDs, use semantic controls, and remove inactive links from the tab order. |
| M18 | `src/frontend/components/admin/messages/AdminMessagesSection.tsx:102` | Auto-mark-as-read updates local state without checking action success. | Check the returned success flag before updating message status and unread counters. |

---

# 4. Responsive viewport assessment

The following findings come from source-level inspection of Tailwind breakpoints, container dimensions, padding and layout rules.

| Viewport | Assessment | Main concerns |
|---|---|---|
| 320–360px | High risk | Admin sidebar, filter selectors, small targets, long lightbox captions |
| 375–480px | Moderate risk | Mobile modal heights, hidden gallery captions, touch navigation |
| 768–1024px | Moderate to high risk | Hero desktop breakpoint, cramped admin content, accordion resizing |
| 1280–1440px | Generally sound | Animation overhead, image loading, long descriptions |
| 1920px and above | Generally sound | Full-height hero and unnecessarily large image requests |

Most public sections use responsive grids, fluid widths and a `1440px` maximum content width. These are good foundations.

Additional responsive fixes:

- Use dynamic viewport units for mobile full-screen modals.
- Allow long category names and image descriptions to wrap.
- Make the mobile album details panel flexibly consume remaining height.
- Check the fixed transparent navbar against very dark and very light hero photographs.

Live browser verification is still required to confirm actual clipping, scroll widths, touch gestures and visual behavior at each viewport.

---

# 5. SEO and metadata

| Severity | Finding and location | Recommended fix |
|---|---|---|
| Medium | `src/app/layout.tsx:20` has minimal global metadata. | Add `metadataBase`, title template, an improved portfolio description, Open Graph and Twitter metadata. |
| Medium | `src/app/(public)/gallery/page.tsx:1` has no page-specific metadata. | Add a gallery title, description and canonical URL. |
| Medium | Missing `src/app/sitemap.ts` and `src/app/robots.ts`. | Generate a sitemap of public routes and published content. Exclude admin, login and test routes from indexing. |
| Medium | `src/app/(admin)/admin/layout.tsx:5` and `src/app/(admin)/login/page.tsx:4` lack no-index metadata. | Set `robots: { index: false, follow: false }`. |
| Medium | No dedicated Open Graph image. | Add `src/app/opengraph-image.jpg` or a generated `opengraph-image.tsx`. |
| Medium | Albums and announcements primarily exist as client-side modals. | Give individually shareable content canonical routes and dynamic metadata. |
| Low | `src/app/favicon.ico` exists, but no Apple touch icon or manifest is present. | Verify the favicon branding and add application icons. A manifest is optional for this portfolio. |

---

# 6. Error handling and build health

## Missing route boundaries — High

The repository has no custom `error.tsx`, `not-found.tsx`, `loading.tsx` or `global-error.tsx`.

Recommended additions:

- `src/app/error.tsx`
- `src/app/not-found.tsx`
- `src/app/(public)/gallery/loading.tsx`
- `src/app/(public)/announcements/loading.tsx`

Public page loaders also convert failed database queries into empty arrays in `src/frontend/pages/public/home.page.tsx:15` and `src/frontend/pages/public/gallery.page.tsx:14`. This makes service failures appear to visitors as empty portfolios.

Distinguish successful empty collections from failed data retrieval and provide retryable error states.

## TypeScript

| Check | Result |
|---|---|
| Source-only TypeScript compilation | **Passed — zero diagnostics** |
| Full TypeScript check | **Failed — two errors** |
| Cause | Stale `.next` route validators referencing a removed gallery layout |

The full check reports `TS2307` in `.next/types/validator.ts:174` and `.next/dev/types/validator.ts:174`.

**Recommended fix:** Regenerate Next.js route types using `next typegen`, then rerun TypeScript. A fresh production build should also verify the generated declarations.

## Linting

This repository uses Biome instead of ESLint.

| Check | Errors | Warnings |
|---|---:|---:|
| Biome check, including formatting and imports | 107 | 44 |
| Biome lint on source files | 43 | 44 |

The main violations are:

- Accessibility and semantic HTML.
- Array index keys.
- Hook dependencies.
- Non-interactive elements with event handlers.
- Missing button types.
- Import types and formatting.

The two hook-dependency diagnostics in `src/frontend/components/admin/gallery/CategoryDetailView.tsx:167` relate to an intentional refresh trigger. Preserve that refresh behavior when resolving the lint diagnostics.

---

# 7. Bundle-size assessment

The audit inspected the existing production build dated **December 5, 2026** and calculated the size of its route-manifest entry JavaScript chunks.

| Route | Raw JavaScript | Gzip estimate |
|---|---:|---:|
| Home | 379 KiB | 123 KiB |
| Gallery | 322 KiB | 98 KiB |
| Announcements | 426 KiB | 129 KiB |
| Contact | 269 KiB | 82 KiB |
| Admin gallery | 182 KiB | 47 KiB |

These are historical entry-chunk measurements. They exclude some framework/runtime resources and therefore do not represent complete page transfer sizes.

The announcements and home pages deserve particular attention when reducing client-side JavaScript.

---

# 8. Existing practices worth preserving

- **Fonts:** Roboto, Lora and Manrope use `next/font`, Latin subsetting and `display: "swap"`.
- **Hero images:** The primary carousel already uses `next/image` with an initial-load hint and `sizes`.
- **Image positioning:** Several grid variants correctly reserve an aspect ratio.
- **Server rendering:** Public page data is initially fetched server-side.
- **Parallel queries:** Home and gallery loaders already use `Promise.all`.
- **React Compiler:** Enabled in the Next.js configuration.
- **Contact validation:** Server-side Zod validation is present.
- **Markdown:** Sanitization is configured.
- **Effect cleanup:** Several intervals, observers and keyboard listeners are cleaned up correctly.
- **Animation libraries:** Locally bundled, with no external analytics or third-party script tags found in the source.

---

# 9. Recommended implementation order

| Phase | Scope | Priority |
|---|---|---|
| 1 | Server Action authorization, public test routes and database connection reliability | Critical |
| 2 | Image optimization, image dimensions, upload processing and responsive image delivery | High |
| 3 | Public caching, streaming, pagination and database query efficiency | High |
| 4 | Defer WebGL and animation dependencies, reduce client JS and pause offscreen animations | High |
| 5 | Fix album loading, upload previews, event dates and form reliability | High |
| 6 | Responsive layouts, accessible dialogs, keyboard navigation and contrast | High |
| 7 | SEO, remaining lint diagnostics and production verification | Medium |

## Performance verification targets

After implementation, measure the 75th-percentile Core Web Vitals against these targets:

- **LCP:** ≤ 2.5 seconds
- **INP:** ≤ 200 milliseconds
- **CLS:** ≤ 0.1

Measure each public route on mobile and desktop with cold and warm caches.

---

## Audit limitations

Current production Core Web Vitals, remote R2 image sizes, CDN cache headers and browser-rendered layouts were not measured. The application was not started, rebuilt or used to invoke production database actions during the audit to preserve the original read-only requirement.

**Implementation status:** Awaiting approval before applying fixes.

