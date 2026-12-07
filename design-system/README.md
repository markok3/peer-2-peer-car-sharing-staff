# Midnight Pink design system

The visual foundation for the car sharing frontend: **Next.js + Tailwind CSS v4 + shadcn/ui**.
It is a theme, not a component library. shadcn/ui provides the components; this folder decides how they look.

| File | What it is |
|---|---|
| `src/app/globals.css` | The theme itself: shadcn variables for light and dark, extra roles (brand, highlight, status, map markers), Tailwind v4 `@theme` with palettes, type scale, radius and shadows. **Source of truth.** |
| `design-system/tokens.json` | The same values in hex, for places CSS variables can't reach: map style JSON, emails, OG images. Update it when `globals.css` changes. |
| `design-system/preview.html` | Open in a browser to see the theme applied to sample screens in light and dark. |
| `design-system/README.md` | This guide: colour roles, typography, spacing, accessibility rules. |

## The palette in one line

Brand pink `#d746a4` on cool white `#f8fafc`, navy `#1e1b4b` as the second colour, sky `#0ea5e9` as a small accent, slate text `#0f172a`.
Use roughly **60% background and cards, 30% navy and neutrals, 10% pink and sky.** Pink is for the one action that matters on a screen (Search, Book now, List your car), not for decoration everywhere.

## How it is wired

- `src/app/globals.css` holds the theme and is imported once by `src/app/layout.tsx`.
- `layout.tsx` loads **Onest** (Latin and Cyrillic) with `next/font` as `--font-onest`; `globals.css` maps it to `font-sans`. `font-mono` is the system monospace font, with no web font.
- `next-themes` (in `src/components/providers/ThemeProvider.tsx`) sets the `.dark` class on `<html>`; the variables switch with it. Use `dark:` utilities only for exceptions.
- `components.json` points shadcn/ui at `globals.css` with CSS variables on, so `npx shadcn@latest add <component>` gives components that already use this theme.

## Colour

### Palettes

Available as utilities (`bg-pink-600`, `text-midnight-900`, `border-sky-200`). ★ marks the palette's anchor colours. Prefer the semantic roles below in components; reach for palette steps only for illustrations, charts and one-offs.

| Step | pink | midnight | sky | slate |
|---|---|---|---|---|
| 50 | `#fef2f8` | `#f2f4fe` | `#f0f9ff` | `#f8fafc` ★ |
| 100 | `#ffe4f3` | `#e3e6fc` | `#e0f2fe` | `#f1f5f9` |
| 200 | `#ffcbe8` | `#c9cffa` | `#bae6fd` | `#e2e8f0` |
| 300 | `#fea6d8` | `#a8aff5` | `#7dd3fc` | `#cbd5e1` |
| 400 | `#ef76bf` | `#8289e8` | `#38bdf8` | `#94a3b8` |
| 500 | `#d746a4` ★ | `#6365cf` | `#0ea5e9` ★ | `#64748b` |
| 600 | `#b52f87` ★ | `#4b4ab1` | `#0284c7` | `#475569` |
| 700 | `#96266f` | `#3a388f` | `#0369a1` | `#334155` |
| 800 | `#782159` | `#2a296d` | `#075985` | `#1e293b` |
| 900 | `#601c47` | `#1e1b4b` ★ | `#0c4a6e` | `#0f172a` ★ |
| 950 | `#3e102d` | `#0e0e2c` | `#082f49` | `#020617` |

Status colours use Tailwind's built-in `green`, `amber` and `red` scales.

### Semantic roles

These are the variables every screen should use. Each is a utility: `--primary` gives `bg-primary`, `text-primary`, `border-primary`, `ring-primary`, and so on.

| Variable | Light | Dark | Use for |
|---|---|---|---|
| `--background` | `#f8fafc` | `#0e0e2c` | Page background. |
| `--foreground` | `#0f172a` | `#f8fafc` | Body text and headings. |
| `--card` | `#ffffff` | `#191a39` | Cards: car listing cards, booking summary, panels. |
| `--card-foreground` | `#0f172a` | `#f8fafc` | Text on cards. |
| `--popover` | `#ffffff` | `#222444` | Popovers, dropdown menus, date picker, command palette. |
| `--popover-foreground` | `#0f172a` | `#f8fafc` | Text in popovers. |
| `--primary` | `#b52f87` | `#ef76bf` | Primary actions (Book now, Search, List your car), selected states, active tab. The accessible pink: #d746a4 fails behind white text. |
| `--primary-foreground` | `#ffffff` | `#0e0e2c` | Text and icons on primary. |
| `--secondary` | `#1e1b4b` | `#3a388f` | Navy fill: secondary buttons, header bar, owner-side emphasis. |
| `--secondary-foreground` | `#ffffff` | `#ffffff` | Text and icons on secondary. |
| `--muted` | `#f1f5f9` | `#222444` | Quiet backgrounds: tabs list, skeletons, table stripes, disabled fills. |
| `--muted-foreground` | `#475569` | `#94a3b8` | Secondary text: meta, helper text, placeholders, timestamps. |
| `--accent` | `#f2f4fe` | `#2a2b52` | shadcn's hover/highlight background for ghost buttons, menu items, calendar days. Not the brand sky accent (that is --highlight). |
| `--accent-foreground` | `#1e1b4b` | `#f8fafc` | Text on accent. |
| `--destructive` | `#dc2626` | `#f87171` | Destructive actions (Cancel booking, Delete listing) and errors. |
| `--destructive-foreground` | `#ffffff` | `#0e0e2c` | Text on destructive. |
| `--border` | `#e2e8f0` | `#343757` | Default borders and dividers. |
| `--input` | `#7d8ba1` | `#6b6f92` | Form control borders. Meets 3:1 against background and card. |
| `--ring` | `#b52f87` | `#fea6d8` | Focus ring. |
| `--brand` | `#d746a4` | `#ef76bf` | The brand pink #d746a4: logo, illustrations, display text 24px+, decorative fills. Not behind small white text. |
| `--brand-foreground` | `#ffffff` | `#0e0e2c` | Large text (24px+ or 18.66px bold) and icons on brand. In light, white on brand is only 3.96:1. |
| `--highlight` | `#0ea5e9` | `#38bdf8` | The brand sky accent #0ea5e9: icons, instant-book bolt, progress, map user location ring. Never behind white text. |
| `--highlight-foreground` | `#0f172a` | `#0f172a` | Text and icons on highlight (always dark). |
| `--highlight-text` | `#0369a1` | `#7dd3fc` | Sky-coloured text and links on background or card. |
| `--success` | `#047857` | `#34d399` | Solid success fills and icons. |
| `--success-foreground` | `#ffffff` | `#0e0e2c` | Text on success. |
| `--success-soft` | `#ecfdf5` | `#022c22` | Success badge and alert background. |
| `--success-soft-foreground` | `#047857` | `#6ee7b7` | Text on success-soft. |
| `--warning` | `#f59e0b` | `#fbbf24` | Solid warning fills and icons. |
| `--warning-foreground` | `#0f172a` | `#0f172a` | Text on warning (always dark). |
| `--warning-soft` | `#fffbeb` | `#451a03` | Warning badge and alert background. |
| `--warning-soft-foreground` | `#b45309` | `#fcd34d` | Text on warning-soft. |
| `--info` | `#0369a1` | `#38bdf8` | Solid info fills and icons. |
| `--info-foreground` | `#ffffff` | `#0e0e2c` | Text on info. |
| `--info-soft` | `#f0f9ff` | `#082f49` | Info badge and alert background. |
| `--info-soft-foreground` | `#0369a1` | `#7dd3fc` | Text on info-soft. |
| `--destructive-soft` | `#fef2f2` | `#450a0a` | Error badge and alert background. |
| `--destructive-soft-foreground` | `#b91c1c` | `#fca5a5` | Text on destructive-soft. |
| `--primary-soft` | `#fef2f8` | `#3a1330` | Pink-tinted background: active trip badge, selected filter chip. |
| `--primary-soft-foreground` | `#96266f` | `#fea6d8` | Text on primary-soft. |
| `--neutral-soft` | `#f1f5f9` | `#262947` | Neutral badge background (cancelled, draft, expired). |
| `--neutral-soft-foreground` | `#475569` | `#cbd5e1` | Text on neutral-soft. |
| `--marker-available` | `#b52f87` | `#ef76bf` | Map pin: car bookable for the searched dates. |
| `--marker-booked` | `#64748b` | `#94a3b8` | Map pin: car booked or unavailable for the searched dates. |
| `--marker-selected` | `#1e1b4b` | `#f8fafc` | Map pin: the hovered or open car. |
| `--marker-user` | `#0284c7` | `#38bdf8` | Map: the renter's own location dot. |
| `--chart-1` | `#d746a4` | `#ef76bf` | Charts: series 1 (earnings). |
| `--chart-2` | `#0ea5e9` | `#38bdf8` | Charts: series 2. |
| `--chart-3` | `#4b4ab1` | `#a8aff5` | Charts: series 3. |
| `--chart-4` | `#f59e0b` | `#fbbf24` | Charts: series 4. |
| `--chart-5` | `#059669` | `#34d399` | Charts: series 5. |
| `--sidebar` | `#1e1b4b` | `#090922` | Owner dashboard sidebar: navy in both themes. |
| `--sidebar-foreground` | `#e2e8f0` | `#cbd5e1` | Sidebar text. |
| `--sidebar-primary` | `#ef76bf` | `#ef76bf` | Sidebar active item fill. |
| `--sidebar-primary-foreground` | `#0e0e2c` | `#0e0e2c` | Text on sidebar-primary. |
| `--sidebar-accent` | `#2a296d` | `#1d1e3f` | Sidebar hover fill. |
| `--sidebar-accent-foreground` | `#ffffff` | `#f8fafc` | Text on sidebar-accent. |
| `--sidebar-border` | `#2a296d` | `#222444` | Sidebar dividers. |
| `--sidebar-ring` | `#fea6d8` | `#fea6d8` | Focus ring inside the sidebar. |

### Rules for the brand colours

- **Two pinks, on purpose.** `primary` (`#b52f87`) is the fill behind white text: buttons, selected chips, active tabs. `brand` (`#d746a4`) is the logo pink, for illustrations, the logo and display text 24px or larger. White on `#d746a4` is 3.96:1, which fails for normal-size text.
- **Sky never sits behind white text.** `highlight` (`#0ea5e9`) is for icons, the instant-book bolt, progress bars and the user's map location. Text on it is dark (`highlight-foreground`). Sky-coloured text uses `highlight-text`.
- **shadcn's `accent` is not the brand accent.** In shadcn, `accent` is the hover background of ghost buttons, menu items and calendar days, so here it is a faint navy tint. The brand sky accent is `highlight`.
- **Navy is the secondary.** `secondary` buttons are solid navy. For a quiet button use shadcn's `outline` or `ghost` variant.
- **One primary action per view.** If two things compete, the second one is `secondary` or `outline`.

### Status colours

Every status has a solid role (`success`, `warning`, `info`, `destructive`) and a soft pair for badges and alerts (`success-soft` with `success-soft-foreground`, and so on). Soft pairs pass 4.5:1 in both themes.

Booking status mapping, to keep statuses consistent everywhere (badges, calendar, emails):

| Booking status | Colour role | Badge classes |
|---|---|---|
| Pending (waiting for the owner) | warning | `bg-warning-soft text-warning-soft-foreground` |
| Confirmed | info | `bg-info-soft text-info-soft-foreground` |
| Active (trip in progress) | primary | `bg-primary-soft text-primary-soft-foreground` |
| Completed | success | `bg-success-soft text-success-soft-foreground` |
| Cancelled / expired | neutral | `bg-neutral-soft text-neutral-soft-foreground` |
| Declined / payment failed | destructive | `bg-destructive-soft text-destructive-soft-foreground` |

Never use colour alone for a status: always show the word, and an icon where space allows.

### Map

Map libraries (MapLibre, Mapbox, Leaflet, Google Maps) take colour strings, not Tailwind classes. Read the theme at runtime so markers follow light and dark:

```ts
const css = getComputedStyle(document.documentElement);
const markerColor = {
  available: css.getPropertyValue("--marker-available").trim(),
  booked: css.getPropertyValue("--marker-booked").trim(),
  selected: css.getPropertyValue("--marker-selected").trim(),
  user: css.getPropertyValue("--marker-user").trim(),
};
```

If a library can't parse `oklch()`, take the hex from `tokens.json` (`theme.light` / `theme.dark`).

| Marker | Role | Notes |
|---|---|---|
| Available car | `marker-available` (pink) | Price pill markers: white card with `foreground` text, pink border or dot. |
| Booked / unavailable | `marker-booked` (slate) | Keep it visible but quiet; never hide unavailable cars without telling the renter. |
| Selected / hovered | `marker-selected` (navy, light in dark mode) | Raise with `shadow-md`, scale 1.1. Text on it is `background`. |
| Renter location | `marker-user` (sky) | Dot with a 3px white ring and a 20% sky halo. |

Base map: a light, low-saturation style in light mode and a dark navy style in dark mode, so pink markers are the most saturated thing on the map.

### Charts

`chart-1` to `chart-5` (pink, sky, navy, amber, green) are shadcn's chart variables. Owner earnings is always `chart-1`.

## Typography

**Onest** is the only typeface: headings, body, UI and prices, in Latin and Cyrillic. It loads through `next/font`, so there is no layout shift. Booking references, licence plates and VINs use `font-mono`, which is the system monospace font.

| Utility | Size / line height | Weight | Use |
|---|---|---|---|
| `text-display` | 48 / 56 | 700, -0.02em | Landing hero. Drop to `text-h1` below `md`. |
| `text-h1` | 36 / 44 | 700, -0.02em | Page titles. |
| `text-h2` | 30 / 38 | 600, -0.01em | Section titles. |
| `text-h3` | 24 / 32 | 600, -0.01em | Dialog titles, card group titles. |
| `text-h4` | 20 / 28 | 600 | Car name on the detail page, panel titles. |
| `text-body-lg` | 18 / 28 | 400 | Lead paragraphs, car descriptions. |
| `text-body` | 16 / 24 | 400 | Default text. Inputs are 16px so iOS doesn't zoom. |
| `text-body-sm` | 14 / 20 | 400 | Card meta, table cells, secondary text. |
| `text-label` | 14 / 20 | 500 | Labels, buttons, tabs. |
| `text-caption` | 12 / 16 | 500 | Badges, timestamps, helper text. The smallest size allowed. |
| `text-price` | 20 / 28 | 700 | Prices. Add `tabular-nums`. |

Each utility sets size, line height, weight and tracking together; override weight with `font-*` when needed. Tailwind's default `text-xs` … `text-9xl` still exist; prefer the named scale.

Rules: sentence case everywhere ("Book now", not "Book Now"); no all-caps labels; body text at most about 70 characters per line (`max-w-prose`); prices always show the currency and the unit ("€45 / day"); dates and times follow the user's locale through `Intl.DateTimeFormat`.

## Spacing and layout

Tailwind's default 4px scale (`p-1` = 4px, `p-4` = 16px). Use these steps so screens share a rhythm:

| Step | px | Use |
|---|---|---|
| `1`, `2` | 4, 8 | Icon to label, badge padding, tight stacks. |
| `3`, `4` | 12, 16 | Inside cards and inputs, gaps in forms. |
| `6` | 24 | Card padding on desktop, gap between cards. |
| `8`, `12` | 32, 48 | Between sections inside a page. |
| `16`, `24` | 64, 96 | Between landing-page bands. |

- Page container: `mx-auto max-w-page px-4 sm:px-6 lg:px-8` (1240px max).
- Car grids: 1 column below `sm`, 2 at `sm`, 3 at `lg`, 4 at `xl`, with `gap-6`.
- Search results with a map: list and map side by side from `lg`; below that, the map is a full-screen toggle.
- Touch targets are at least 44×44px (`min-h-11 min-w-11`). The mobile booking bar's main button is `h-12`.

## Radius

`--radius` is 12px; shadcn derives the rest from it.

| Utility | px | Use |
|---|---|---|
| `rounded-sm` | 8 | Inputs, small buttons, checkboxes. |
| `rounded-md` | 10 | Buttons, badges, menu items. |
| `rounded-lg` | 12 | Cards, popovers, the date picker. |
| `rounded-xl` | 16 | Dialogs, sheets, car photos inside cards. |
| `rounded-2xl` | 24 | Hero images, marketing blocks. |
| `rounded-full` | | Pills, avatars, price markers, filter chips. |

To make the whole UI sharper or softer, change only `--radius`.

## Elevation

Navy-tinted shadows in light mode, deeper black ones in dark mode (they switch with the theme).

| Utility | Use |
|---|---|
| `shadow-xs` | Inputs. |
| `shadow-sm` | Cards at rest. |
| `shadow-md` | Cards on hover, map markers. |
| `shadow-lg` | Dropdowns, popovers, date picker. |
| `shadow-xl` | Dialogs, bottom sheets. |

In dark mode, separate surfaces mainly by colour (`background` → `card` → `popover` get lighter) and borders, not shadows.

## Breakpoints

Tailwind defaults, mobile first: `sm` 640, `md` 768, `lg` 1024, `xl` 1280, `2xl` 1536. Design the 375px phone layout first; most renters search and book on a phone.

## Motion

Short and functional: 150ms for hover and colour changes, 200ms for popovers, 300ms for sheets and dialogs. Use `ease-standard` (`cubic-bezier(0.2, 0, 0, 1)`), `ease-enter` for things appearing and `ease-exit` for things leaving. `globals.css` turns animations off under `prefers-reduced-motion`.

## Accessibility

Target **WCAG 2.2 AA**.

- Text below 24px (or 18.66px bold) needs 4.5:1; large text, icons, focus rings and control borders need 3:1. Every pair below was measured.
- Focus is always visible: shadcn's `focus-visible:ring-ring/50` uses the pink `ring`. Don't remove outlines.
- Status is never colour alone: pair it with a word or an icon. Available and booked map markers also differ in lightness, not only hue.
- Disabled controls use `opacity-50` (shadcn default) and are not the only way to explain why an action is unavailable; say why in text ("Not available on these dates").
- Prices, dates and the total of a booking are real text, not images.

| Pair | Light | Dark | Minimum |
|---|---|---|---|
| `foreground` on `background` | 17.1 | 18.0 | 4.5 |
| `foreground` on `card` | 17.9 | 16.1 | 4.5 |
| `foreground` on `popover` | 17.9 | 14.3 | 4.5 |
| `muted-foreground` on `background` | 7.2 | 7.3 | 4.5 |
| `muted-foreground` on `card` | 7.6 | 6.6 | 4.5 |
| `muted-foreground` on `muted` | 6.9 | 5.8 | 4.5 |
| `primary-foreground` on `primary` | 5.6 | 7.2 | 4.5 |
| `secondary-foreground` on `secondary` | 16.0 | 9.8 | 4.5 |
| `accent-foreground` on `accent` | 14.6 | 12.8 | 4.5 |
| `destructive-foreground` on `destructive` | 4.8 | 6.8 | 4.5 |
| `primary` on `card` | 5.6 | 6.4 | 3 (large text / UI) |
| `primary` on `background` | 5.4 | 7.2 | 4.5 |
| `ring` on `background` | 5.4 | 10.4 | 3 (large text / UI) |
| `input` on `background` | 3.3 | 3.9 | 3 (large text / UI) |
| `input` on `card` | 3.5 | 3.5 | 3 (large text / UI) |
| `brand-foreground` on `brand` | 4.0 | 7.2 | 3 (large text / UI) |
| `brand` on `background` | 3.8 | 7.2 | 3 (large text / UI) |
| `highlight-foreground` on `highlight` | 6.4 | 8.3 | 4.5 |
| `highlight-text` on `background` | 5.7 | 11.3 | 4.5 |
| `highlight-text` on `card` | 5.9 | 10.1 | 4.5 |
| `success-foreground` on `success` | 5.5 | 9.8 | 4.5 |
| `warning-foreground` on `warning` | 8.3 | 10.7 | 4.5 |
| `info-foreground` on `info` | 5.9 | 8.8 | 4.5 |
| `success-soft-foreground` on `success-soft` | 5.2 | 9.9 | 4.5 |
| `warning-soft-foreground` on `warning-soft` | 4.8 | 10.4 | 4.5 |
| `info-soft-foreground` on `info-soft` | 5.6 | 8.3 | 4.5 |
| `destructive-soft-foreground` on `destructive-soft` | 5.9 | 8.5 | 4.5 |
| `primary-soft-foreground` on `primary-soft` | 6.9 | 8.9 | 4.5 |
| `neutral-soft-foreground` on `neutral-soft` | 6.9 | 9.5 | 4.5 |
| `marker-available` on `card` | 5.6 | 6.4 | 3 (large text / UI) |
| `marker-booked` on `card` | 4.8 | 6.6 | 3 (large text / UI) |
| `marker-selected` on `card` | 16.0 | 16.1 | 3 (large text / UI) |
| `marker-user` on `card` | 4.1 | 7.9 | 3 (large text / UI) |
| `sidebar-foreground` on `sidebar` | 13.0 | 13.2 | 4.5 |
| `sidebar-primary-foreground` on `sidebar-primary` | 7.2 | 7.2 | 4.5 |
| `sidebar-accent-foreground` on `sidebar-accent` | 12.8 | 15.3 | 4.5 |
| `sidebar-ring` on `sidebar` | 8.9 | 10.9 | 3 (large text / UI) |


## Changing the theme

1. Edit the variable in `src/app/globals.css` (both `:root` and `.dark`).
2. Check the pairs in the accessibility table still pass (the WebAIM contrast checker or Realtime Colors work).
3. Update the matching hex in `tokens.json`.

Need a new colour role? Add `--name` to `:root` and `.dark`, then `--color-name: var(--name);` to `@theme inline`, and the `bg-name` / `text-name` utilities exist.
