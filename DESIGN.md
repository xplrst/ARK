---
version: "DESIGN.md Pro"
name: Agentic Research Kit (ARK)
description: "Dark obsidian technical-editorial design system for the Agentic Research Kit overview page and Material Design 3 telemetry observatory. Uses deep #0b0c0e and #131314 surfaces, 1px #23252a hairline structural borders, cobalt-periwinkle #a8c7fa primary actions, Plus Jakarta Sans display headlines, DM Sans prose, and tabular JetBrains Mono metrics."
polarity: dark

colors:
  primary: "#a8c7fa"
  on-primary: "#062e6f"
  primary-container: "#0842a0"
  secondary: "#7fcfff"
  tertiary: "#6dd58c"
  canvas: "#0b0c0e"
  surface: "#131314"
  surface-container-low: "#1b1b1d"
  surface-container: "#1e1f20"
  surface-container-high: "#282a2c"
  surface-container-highest: "#333537"
  ink: "#f1f3f4"
  ink-body: "#e8eaed"
  ink-secondary: "#b8bcc2"
  ink-muted: "#9aa0a6"
  outline: "#3c4043"
  outline-variant: "#23252a"
  success: "#6dd58c"
  success-container: "#0f3d21"
  warning: "#fdd663"
  warning-container: "#423308"
  error: "#f2b8b5"
  error-container: "#8c1d18"

typography:
  display:
    fontFamily: Plus Jakarta Sans
    fontSize: 54px
    fontWeight: 600
    lineHeight: 58px
    letterSpacing: -0.025em
  heading:
    fontFamily: Plus Jakarta Sans
    fontSize: 36px
    fontWeight: 600
    lineHeight: 42px
    letterSpacing: -0.02em
  subheading:
    fontFamily: Plus Jakarta Sans
    fontSize: 20px
    fontWeight: 600
    lineHeight: 26px
    letterSpacing: -0.01em
  body:
    fontFamily: DM Sans
    fontSize: 16px
    fontWeight: 400
    lineHeight: 26px
    letterSpacing: 0
  body-sm:
    fontFamily: DM Sans
    fontSize: 14px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0
  button:
    fontFamily: DM Sans
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0
  label:
    fontFamily: DM Sans
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0
  mono:
    fontFamily: JetBrains Mono
    fontSize: 13px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0

rounded:
  none: 0px
  xs: 4px
  sm: 6px
  md: 8px
  lg: 12px
  xl: 16px
  full: 9999px

spacing:
  xxs: 4px
  xs: 8px
  sm: 12px
  md: 16px
  lg: 24px
  xl: 32px
  xxl: 48px
  section: 80px

components:
  nav-top-bar:
    backgroundColor: "{colors.canvas}"
    borderColor: "{colors.outline-variant}"
    textColor: "{colors.ink-muted}"
    height: 64px
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.button}"
    rounded: "{rounded.md}"
    padding: 10px 20px
    height: 40px
  button-tab-active:
    backgroundColor: "{colors.surface-container-high}"
    borderColor: "{colors.outline}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.sm}"
    padding: 8px 14px
  card-bento:
    backgroundColor: "{colors.surface}"
    borderColor: "{colors.outline-variant}"
    textColor: "{colors.ink-body}"
    rounded: "{rounded.lg}"
    padding: 28px
  card-kpi:
    backgroundColor: "{colors.surface-container-low}"
    borderColor: "{colors.surface-container-high}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: 20px
  code-block:
    backgroundColor: "{colors.canvas}"
    borderColor: "{colors.outline-variant}"
    textColor: "{colors.ink-secondary}"
    typography: "{typography.mono}"
    rounded: "{rounded.md}"
    padding: 16px
  notice-confound:
    backgroundColor: "{colors.warning-container}"
    borderColor: "{colors.warning}"
    textColor: "{colors.warning}"
    typography: "{typography.label}"
    rounded: "{rounded.md}"
    padding: 12px 16px
  footer-quiet:
    backgroundColor: "{colors.canvas}"
    borderColor: "{colors.outline-variant}"
    textColor: "{colors.ink-muted}"
    typography: "{typography.label}"
    padding: 40px 0
---

## Overview

**Agentic Research Kit (`ARK`)** uses a dark obsidian technical-editorial visual language shared across the root Overview & Landing Page (`/`), the centralized `/theme.ts` token module, and the embedded Material Design 3 Telemetry Observatory (`/research` and `/research/dashboard`).

The visual architecture follows a strict **60-30-10 color budget**:
- **60% Dominant Neutral Ground:** Deep obsidian (`{colors.canvas}` `#0b0c0e`) on the landing canvas and charcoal (`{colors.surface}` `#131314`) inside observatory cards and the embedded dashboard.
- **30% Structural Surfaces & Hairlines:** Elevated M3 tonal containers (`{colors.surface-container-low}` `#1b1b1d`, `{colors.surface-container-high}` `#282a2c`) separated cleanly with 1px hairlines (`{colors.outline-variant}` `#23252a`) rather than heavy drop shadows.
- **10% Focused Accents:** Cobalt-periwinkle (`{colors.primary}` `#a8c7fa`) reserved strictly for primary CTAs, active data series, and keyboard `:focus-visible` outlines, paired with semantic status tokens (`{colors.tertiary}`, `{colors.warning}`, `{colors.error}`) that always include explicit text labels.

**Key Characteristics:**
- Asymmetric editorial hero split (`7 / 5` columns on desktop) anchored by a crisp 16:9 isometric visual and followed by a full-width 4-column grounded proof strip.
- Three-zone single-row Top Navigation Bar (`Brand wordmark` — `4 text links` — `1 primary CTA`).
- Zero static metadata pills: informational tags, schema versions, and timestamps render as clean unboxed text separated by `·` or `/`.
- Tabular numeral discipline (`tabular-nums`) across all token weights, costs, and SVG charts so numbers align vertically during filtering.

## Colors

### Brand & Accent
- **Primary Cobalt-Periwinkle** (`{colors.primary}` — `#a8c7fa`): Primary CTA fills (`Open Observatory`, `Open Live Observatory`), keyboard focus rings, and uncached-input chart series.
- **On Primary** (`{colors.on-primary}` — `#062e6f`): High-contrast dark cobalt labels inside primary CTA buttons.
- **Primary Container** (`{colors.primary-container}` — `#0842a0`): Active toggle highlight surface (`Extended Reasoning Enabled`).
- **Secondary Sky** (`{colors.secondary}` — `#7fcfff`): Visible output chart series and secondary telemetry callouts.
- **Tertiary Emerald** (`{colors.tertiary}` — `#6dd58c`): Prefix-cache hit series, `RETAIN` pruning status, and recommended plan highlights.

### Surfaces & Containers
- **Canvas** (`{colors.canvas}` — `#0b0c0e`): Root landing page background, sticky header backdrop, code blocks, and footer.
- **Surface** (`{colors.surface}` — `#131314`): M3 Observatory ground, bento feature cards, and interactive preview panels.
- **Surface Container Low** (`{colors.surface-container-low}` — `#1b1b1d`): KPI cards, pricing rows, and inspector summary panels.
- **Surface Container** (`{colors.surface-container}` — `#1e1f20`): Secondary nested panels inside the standalone observatory.
- **Surface Container High** (`{colors.surface-container-high}` — `#282a2c`): Active segmented tabs and inner card borders.
- **Surface Container Highest** (`{colors.surface-container-highest}` — `#333537`): Subtle hover states on interactive table rows.

### Text & Borders
- **Ink** (`{colors.ink}` — `#f1f3f4`): Display headlines (`h1`–`h3`) and primary numeric KPI values.
- **Ink Body** (`{colors.ink-body}` — `#e8eaed`): Standard body copy, inline code, and table labels.
- **Ink Secondary** (`{colors.ink-secondary}` — `#b8bcc2`): Multi-line editorial descriptions and section subheadings.
- **Ink Muted** (`{colors.ink-muted}` — `#9aa0a6`): Kickers, column headers, axis labels, and footer navigation links (WCAG AA compliant against `#0b0c0e` and `#131314`).
- **Outline** (`{colors.outline}` — `#3c4043`): Active segmented tab borders.
- **Outline Variant** (`{colors.outline-variant}` — `#23252a`): Standard 1px structural hairline dividers and card frames.

### Semantic Status Roles
- **Success** (`{colors.success}` — `#6dd58c` on `{colors.success-container}` `#0f3d21`): `RETAIN` and `RECOMMENDED` plan states.
- **Warning** (`{colors.warning}` — `#fdd663` on `{colors.warning-container}` `#423308`): Extended reasoning (`thoughts`), `COMPRESS_SPEC`, `[PENDING_RUN]` status, and `> 15%` cache-asymmetry banners.
- **Error** (`{colors.error}` — `#f2b8b5` on `{colors.error-container}` `#8c1d18`): `PRUNE_OR_GATE` flags and rejected candidate paths.

## Typography

### Font Families (2+1 System)
1. **Display (`Plus Jakarta Sans`):** Geometric neo-grotesque for `h1`–`h3` and brand wordmark (`600` SemiBold, tight negative tracking).
2. **Body & Controls (`DM Sans`):** Readable UI and technical prose (`400` Regular, `500` Medium, `600` SemiBold).
3. **Data & Code (`JetBrains Mono`):** Monospace outlier used strictly for code blocks, `SKILL.md` paths, SHA-256 hashes, and `tabular-nums` telemetry figures.

### Hierarchy

| Token | Family | Size | Weight | Line Height | Tracking | Use |
|---|---|---|---|---|---|---|
| `{typography.display}` | Plus Jakarta Sans | `clamp(2.25rem, 4vw, 3.35rem)` | 600 | 1.08 | -0.025em | Hero headline (`[text-wrap:balance]`) |
| `{typography.heading}` | Plus Jakarta Sans | 36px (`2.25rem`) | 600 | 1.15 | -0.02em | Major section titles (`h2`) |
| `{typography.subheading}` | Plus Jakarta Sans | 20px (`1.25rem`) | 600 | 1.30 | -0.01em | Bento article titles (`h3`) |
| `{typography.body}` | DM Sans | 16px (`1rem`) | 400 | 1.65 | 0 | Hero lead & section prose (`max-w-[60ch]`) |
| `{typography.body-sm}` | DM Sans | 14px (`0.875rem`) | 400 | 1.55 | 0 | Card prose & interactive controls |
| `{typography.button}` | DM Sans | 14px (`0.875rem`) | 600 | 20px | 0 | Primary CTAs (`Open Observatory`) |
| `{typography.label}` | DM Sans | 12px (`0.75rem`) | 500 | 16px | 0 | Kickers, table headers, quiet footer |
| `{typography.mono}` | JetBrains Mono | 13px (`0.8125rem`) | 400–600 | 20px | 0 | `tabular-nums` KPIs, CLI snippets, paths |

### Principles
- Light text on obsidian grounds uses clean `1.55`–`1.65` body line-height and `>= 4.5:1` foreground contrast.
- Headlines constrain measure (`[text-wrap:balance]`) so trailing lines never strand an isolated orphan word.
- Every numeric metric column applies `font-variant-numeric: tabular-nums`.

## Layout

### Spacing System
- Base unit `4px` (`{spacing.xxs}`) with `8px` (`{spacing.xs}`), `12px` (`{spacing.sm}`), `16px` (`{spacing.md}`), `24px` (`{spacing.lg}`), `32px` (`{spacing.xl}`), `48px` (`{spacing.xxl}`), and `80px` (`{spacing.section}`) vertical section rhythm.

### Grid & Container
- **Max Content Width:** `1200px` centered (`mx-auto px-6`), leaving generous dark negative space on `1440px+` desktop viewports.
- **Hero Split:** 12-column asymmetric split (`7` text / `5` visual, `items-stretch`) above a 4-column grounded proof strip.
- **Asymmetric Bento:** 3-column desktop grid pairing `col-span-2` marquee capabilities with `col-span-1` focused callouts (`01.`–`04.`).

### Responsive Strategy
- **Desktop (`>= 1024px`):** Full 3-zone top bar, 12-column hero split, 4-column proof strip, and 3-column asymmetric bento.
- **Tablet (`768px`–`1023px`):** 2-column KPI grids, stacked hero media below headline, and horizontal scroll overflow wrappers on wide data tables.
- **Mobile (`< 768px`):** Single-column flow with `>= 40px` touch targets, `h-16` sticky header (`< 15%` viewport height), and single-line `whitespace-nowrap` action buttons.

## Elevation & Depth

| Level | Treatment | Use |
|---|---|---|
| 0 | Flat `#0b0c0e` canvas + 1px `#23252a` divider | Main sections, proof strip, footer |
| 1 | `#131314` surface + 1px `#23252a` hairline | Bento cards, preview panel, pricing container |
| 2 | `#1b1b1d` container + 1px `#282a2c` hairline | KPI subcards, inspector trace summary, table hover |

Surface hierarchy relies strictly on subtle dark luminance steps (`<= 12%` delta) and 1px hairlines rather than drop shadows or frosted glass blobs.

## Shapes

### Border Radius Scale
- `{rounded.none}` (`0px`): Full-bleed section borders and embedded observatory iframe.
- `{rounded.xs}` (`4px`): Legend swatches, chart bars, and inline format toggle buttons.
- `{rounded.sm}` (`6px`): Segmented tabs and code-copy buttons.
- `{rounded.md}` (`8px`): Primary CTA buttons, KPI cards, and CLI code blocks.
- `{rounded.lg}` (`12px`): Bento capability cards, interactive preview shell, and hero media frame.

### Media Geometry
- Hero focal rendering uses `16:9` aspect framing (`object-cover`) with a subtle bottom dark scrim (`from-[#0B0C0E]/70`).
- Multi-repo topology diagram uses `4:3` framing (`object-cover`) inside the `04.` capability card.

## Components

- **`nav-top-bar`**: 64px sticky single-row header with three zones separated by `gap-8`: single-element wordmark (`Agentic Research Kit`), 4 single-line text links (`Capabilities`, `Observatory`, `Methodology`, `Integration`), and 1 primary CTA (`Open Observatory`).
- **`button-primary`**: `{colors.primary}` (`#a8c7fa`) background, `{colors.on-primary}` (`#062e6f`) 600-weight label, `{rounded.md}` (`8px`), `whitespace-nowrap shrink-0`, `<= 150ms` hover transition.
- **`button-tab`**: Functional `<button role="tab">` elements switching the 5 observatory panels, 4 research questions, and 4 host framework integration guides.
- **`card-bento`**: `{colors.surface}` (`#131314`) container with `1px` `{colors.outline-variant}` border, natural editorial numbering (`01.`–`04.`), and zero nested card borders.
- **`observatory-frame`**: Dedicated `/research` and `/research/dashboard` route view rendering `/research/index.html` at `calc(100vh - 3rem)` beneath a 48px return bar (`Return to Overview`).
- **`footer-quiet`**: Bordered `#0b0c0e` footer containing only wordmark, concise descriptor, and navigation links.

## Do's and Don'ts

### Do
- Consume semantic CSS custom properties and TypeScript constants from `/theme.ts` so landing pages and `/research` stay token-synchronized.
- Pair every semantic status color (`#6dd58c`, `#fdd663`, `#f2b8b5`) with explicit text (`RETAIN`, `COMPRESS_SPEC`, `PRUNE_OR_GATE`, `CACHE_ASYMMETRY_DETECTED`).
- Enforce `tabular-nums` and `JetBrains Mono` on all token weights, cost rows, and SVG axis readouts.
- Keep all metadata unboxed using `·` or `/` typographic separators.

### Don't
- Don't wrap static metadata (categories, schema versions, counts) in rounded pill capsules.
- Don't prefix headings with code-comment slashes (`//`, `>_`) or place pulsing dots next to titles or brand marks.
- Don't place thick `border-l-4` left accent stripes on cards or callouts.
- Don't fabricate observed metrics—keep uninstrumented traces explicitly marked as `[PENDING_RUN]`.
