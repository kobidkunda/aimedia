# Kalpivo Design System

> **Brand:** Kalpivo  
> **Tagline:** Every model. Every creative. One platform.  
> **Document type:** Product design specification, brand system and UX source of truth  
> **Scope:** Public website, acquisition funnels, authentication, customer workspace, AI model APIs, AI creation tools, editor, billing, support, administration and responsive behavior  
> **Purpose:** Define how every Kalpivo surface must look, feel and help the user accomplish meaningful work. This is a design specification, not an engineering implementation plan.

---

## 1. Product Design North Star

Kalpivo must feel like a **premium AI model and creative operating system** rather than a collection of unrelated generators, provider integrations and editing tools. The product must visibly connect model access, product imagery, video creation and advertising into one coherent workflow.

The central customer journey is:

```text
Discover → Try → Create → Refine → Organize → Collaborate → Export → Measure → Upgrade
```

Every page must reinforce at least one of these outcomes:

- Help a visitor understand the value quickly.
- Help a new customer reach the first useful result quickly.
- Help an active customer complete work without losing context.
- Help a team review and approve work efficiently.
- Help an administrator operate the platform safely.
- Help the customer understand credits, plans and value before purchasing.

The interface should make customers feel:

> “My project is already becoming real. Paying is the fastest and safest way to complete something valuable.”

Purchase persuasion must come from visible value, progress, proof and transparency. It must not come from fake scarcity, hidden restrictions or manipulative cancellation flows.

---

## 2. Brand Experience

### 2.1 Brand promise and positioning

Kalpivo connects AI models to commercially useful creative output.

The permanent brand line is:

> **Every model. Every creative. One platform.**

The supporting descriptor is:

> **AI Model APIs, Product Images, Videos and Ad Generation**

The brand promise must be evident in product structure, not only in marketing copy. A user should be able to move from choosing a model to creating, refining, organizing and exporting media without feeling that they have entered unrelated tools.

### 2.2 Brand personality

Kalpivo should communicate:

- Intelligent without feeling cold
- Creative without feeling chaotic
- Premium without feeling exclusive or ornamental
- Fast without feeling disposable
- Technically credible without forcing jargon on non-technical users
- Commercially useful rather than experimental for its own sake
- Transparent about model cost, credits, processing and limitations
- Reliable enough for developers, brands, agencies and marketing teams

The design must avoid the appearance of a generic neon AI dashboard. Spectrum color is a brand signature, not permission to make every surface glow. Marketing may feel expressive and cinematic; creation and administrative surfaces must remain focused, calm and operational.

### 2.3 Logo system

The Kalpivo logo is a bold navy wordmark with a four-point creation spark positioned at the upper-right of the final letter. The spark represents the moment a model becomes a useful creative result.

Required brand assets:

- **Primary wordmark:** Navy `Kalpivo` wordmark with violet-to-magenta spark.
- **Reversed wordmark:** White wordmark and white or spectrum spark on dark navy.
- **Single-color wordmark:** Entire mark in navy, white or black only when production requires one color.
- **Horizontal lockup:** Wordmark with the tagline aligned to its right.
- **Stacked lockup:** Wordmark above the tagline.
- **App mark:** Bold `K` with the spark at the upper-right.
- **Favicon:** Simplified `K` and spark with no wordmark.

Logo rules:

- The wordmark spelling is always **Kalpivo** with a capital `K` and lowercase remaining letters.
- Preserve the spark position, proportion and four-point geometry.
- Clear space around the logo must be at least the height of the spark on every side.
- Minimum digital width: 112px for the wordmark, 28px for the app mark and 16px for the favicon.
- Use the full-color mark primarily on white, soft white or deep navy.
- Do not stretch, rotate, outline, add shadows, place inside an arbitrary badge or recolor individual letters.
- Do not use the spectrum gradient inside the complete wordmark; the wordmark remains navy or white and the spark carries the expressive accent.
- Do not place the tagline below the logo when it would render below 11px.

### 2.4 Signature visual language

The visual identity is built from five recognizable elements:

1. **Deep navy authority** — navy wordmarks, headings, premium panels and focused editor surfaces.
2. **Kalpivo Spectrum** — a controlled blue-to-yellow gradient representing the journey from model input to final creative output.
3. **Creation spark** — the four-point spark used as a logo detail, generation-complete cue and restrained decorative motif.
4. **Bold rounded typography** — confident Satoshi headings paired with highly readable Inter body text.
5. **Clean outline iconography** — rounded, consistent icons for APIs, images, video, voice and campaigns.

The Kalpivo Spectrum follows this order and must not be randomly rearranged:

```text
Ocean Blue → Violet → Magenta → Coral → Orange → Sunshine
```

Use the spectrum for:

- Primary marketing CTA backgrounds
- Hero mesh lighting
- Thin section rules and progress lines
- Active generation moments
- Premium upgrade accents
- Charts that represent a continuous sequence
- Branded social and launch material

Do not use the complete spectrum for:

- Long text backgrounds
- Dense tables
- Every card border
- Destructive actions
- Semantic status colors
- Form validation
- More than one dominant element in the same viewport

### 2.5 Icon language

Icons use a clean outline system with rounded corners and a consistent 2px optical stroke at 24px. Filled icons are reserved for selected navigation, compact mobile controls and app-store imagery.

Core product-category mapping:

| Product area | Signature color | Default icon metaphor |
|---|---|---|
| Kalpivo API and Models | Ocean Blue | Cube, nodes or model layers |
| Product Images and Studio | Violet | Image frame or creation spark |
| Video and Editor | Magenta | Video frame or play shape |
| Ads and Campaigns | Orange | Megaphone or campaign ray |
| Voice and Audio | Coral | Waveform or microphone |
| Brand and Assets | Sunshine with navy | Diamond, library or shield |

Category color helps orientation but never replaces a text label.

### 2.6 Surface separation

Use visual styles according to context:

| Surface | Design treatment |
|---|---|
| Marketing and acquisition | White canvas, spectrum mesh, bold Satoshi typography, large product previews and one dominant gradient CTA |
| Authentication | Calm split layout, restrained blue-violet light, strong trust messaging and minimal decoration |
| Customer dashboard | Light workspace, ocean-blue primary actions, violet selection accents and compact information density |
| AI studio | Light controls with deep-navy preview or generation surface; spectrum appears mainly in progress and creation moments |
| Video editor | Deep navy workspace with low-glare panels, ocean-blue focus and magenta timeline media accents |
| Billing | White and warm-soft surfaces, tabular numerics, clear comparison and restrained spectrum savings cues |
| Admin | Dense operational surfaces, minimal decorative color, explicit status, risk and audit context |

### 2.7 Brand architecture

Use the Kalpivo master brand consistently across the product family:

- **Kalpivo API** — unified model access and developer infrastructure
- **Kalpivo Models** — model catalogue, comparison and playground
- **Kalpivo Studio** — image, video, voice and creative generation
- **Kalpivo Ads** — product advertisements and campaign workflows
- **Kalpivo Video** — video generation, editing and export
- **Kalpivo Brands** — brand kits, products, characters, voices and assets

Sub-products use the same wordmark. Do not create unrelated logos for each module. Differentiate modules through label, icon and assigned category color.

---

## 3. Color System

### 3.1 Core brand tokens

- **Kalpivo Navy** (`{colors.brand-navy}` — `#0B1B4D`): Primary wordmark, headings, premium text and high-authority surfaces.
- **Ocean Blue** (`{colors.primary}` — `#2D7FF9`): Application primary action, links, selected controls and API category color.
- **Ocean Blue Hover** (`{colors.primary-hover}` — `#176BE6`): Hover state for solid primary actions.
- **Ocean Blue Press** (`{colors.primary-press}` — `#0E55BF`): Pressed state for solid primary actions.
- **Ocean Blue Soft** (`{colors.primary-soft}` — `#EAF3FF`): Selected rows, chips and quiet blue surfaces.
- **Violet** (`{colors.violet}` — `#7B4DFF`): Creative selection, focus emphasis, image category and cool gradient stop.
- **Violet Soft** (`{colors.violet-soft}` — `#F0EBFF`): Selected creative controls and empty-state accents.
- **Magenta** (`{colors.magenta}` — `#FF2D8E`): Video category and energetic spectrum accent.
- **Coral** (`{colors.coral}` — `#FF6A5C`): Voice, human warmth and warm spectrum transition.
- **Orange** (`{colors.orange}` — `#FF9D2E`): Ads, campaigns and action-oriented spectrum accent.
- **Sunshine** (`{colors.sunshine}` — `#FFC93A`): Brand-assets category, highlight and final spectrum stop.

### 3.2 Kalpivo Spectrum gradients

Primary signature gradient:

```css
--gradient-kalpivo: linear-gradient(
  90deg,
  #2D7FF9 0%,
  #7B4DFF 24%,
  #FF2D8E 49%,
  #FF6A5C 67%,
  #FF9D2E 84%,
  #FFC93A 100%
);
```

Supporting gradients:

```css
--gradient-kalpivo-cool: linear-gradient(135deg, #2D7FF9 0%, #7B4DFF 54%, #FF2D8E 100%);
--gradient-kalpivo-warm: linear-gradient(135deg, #FF2D8E 0%, #FF6A5C 42%, #FF9D2E 72%, #FFC93A 100%);
--gradient-kalpivo-dark: radial-gradient(circle at 24% 12%, rgba(123,77,255,.28), transparent 38%),
                         radial-gradient(circle at 78% 70%, rgba(255,45,142,.20), transparent 42%),
                         #07142E;
```

Gradient rules:

- The complete spectrum is a brand signature and should remain recognizable across launches, hero sections and high-value conversion moments.
- Solid Ocean Blue is the default application action because it is faster to scan and easier to validate for accessibility.
- Gradient buttons are reserved for primary marketing actions and premium creation moments.
- Never place small white text over the yellow portion without a navy backing or contrast-safe treatment.
- Never use gradient fills to communicate error, warning or success.

### 3.3 Surface tokens

- **Canvas** (`{colors.canvas}` — `#FFFFFF`): Main page background.
- **Canvas Soft** (`{colors.canvas-soft}` — `#F7F9FF`): Dashboard sections and alternating marketing bands.
- **Canvas Violet** (`{colors.canvas-violet}` — `#F7F4FF`): Creative onboarding, templates and selected editorial bands.
- **Canvas Warm** (`{colors.canvas-warm}` — `#FFF7EF`): Storytelling, annual savings and campaign sections.
- **Dark Canvas** (`{colors.canvas-dark}` — `#07142E`): Editor and high-focus operational environments.
- **Dark Panel** (`{colors.panel-dark}` — `#0D1B3D`): Editor side panels and premium modules.
- **Dark Panel Raised** (`{colors.panel-dark-raised}` — `#13244A`): Selected and floating dark controls.
- **Hairline** (`{colors.hairline}` — `#E3E8F2`): Borders and dividers.
- **Hairline Strong** (`{colors.hairline-strong}` — `#CAD4E5`): Inputs and stronger separation.
- **Overlay** (`{colors.overlay}` — `rgba(3, 10, 31, 0.68)`): Modal and preview overlays.

### 3.4 Text tokens

- **Ink** (`{colors.ink}` — `#0B1B4D`): Primary text and headings.
- **Ink Secondary** (`{colors.ink-secondary}` — `#26365F`): Supporting headings and labels.
- **Ink Mute** (`{colors.ink-mute}` — `#64708A`): Helper text and metadata.
- **Ink Mute 2** (`{colors.ink-mute-2}` — `#7B8499`): Secondary navigation and disabled metadata.
- **On Primary** (`{colors.on-primary}` — `#FFFFFF`): Text on blue, violet and dark surfaces.
- **On Dark Secondary** (`{colors.on-dark-secondary}` — `#B9C5DC`): Supporting text on navy surfaces.
- **On Warm** (`{colors.on-warm}` — `#5B3511`): Text over pale orange or yellow surfaces.

### 3.5 Semantic colors

Semantic colors are independent from the brand spectrum and are required inside customer and admin applications.

- **Success** (`{colors.success}` — `#168A5B`)
- **Success Soft** (`{colors.success-soft}` — `#E9F8F1`)
- **Warning** (`{colors.warning}` — `#D78212`)
- **Warning Soft** (`{colors.warning-soft}` — `#FFF4DC`)
- **Error** (`{colors.error}` — `#D8425B`)
- **Error Soft** (`{colors.error-soft}` — `#FDECEF`)
- **Processing** (`{colors.processing}` — `#2D7FF9`)
- **Processing Soft** (`{colors.processing-soft}` — `#EAF3FF`)
- **Neutral** (`{colors.neutral}` — `#7B8499`)

Never rely on color alone. Every state must include an icon and readable label.

### 3.6 Data visualization

Use color according to meaning, not decoration:

- Single-series operational charts use Ocean Blue.
- Comparison series use Ocean Blue, Violet, Magenta, Orange and a neutral gray in that order.
- Continuous creation funnels may use the Kalpivo Spectrum in sequence.
- Revenue and cost charts must not use success and error colors unless the values truly represent positive and negative state.
- Charts require labels, legends, textual summaries and contrast-safe hover states.

### 3.7 CSS token reference

```css
:root {
  --color-brand-navy: #0B1B4D;
  --color-primary: #2D7FF9;
  --color-primary-hover: #176BE6;
  --color-primary-press: #0E55BF;
  --color-primary-soft: #EAF3FF;
  --color-violet: #7B4DFF;
  --color-magenta: #FF2D8E;
  --color-coral: #FF6A5C;
  --color-orange: #FF9D2E;
  --color-sunshine: #FFC93A;
  --color-canvas: #FFFFFF;
  --color-canvas-soft: #F7F9FF;
  --color-canvas-warm: #FFF7EF;
  --color-canvas-dark: #07142E;
  --color-panel-dark: #0D1B3D;
  --color-hairline: #E3E8F2;
  --color-ink: #0B1B4D;
  --gradient-kalpivo: linear-gradient(90deg, #2D7FF9 0%, #7B4DFF 24%, #FF2D8E 49%, #FF6A5C 67%, #FF9D2E 84%, #FFC93A 100%);
}
```

---

## 4. Typography

### 4.1 Font families

Kalpivo uses a two-family system:

- **Satoshi** — display, marketing headlines, product page titles, major card headings and the visual tone surrounding the wordmark. Use weights 500, 600 and 700.
- **Inter** — body copy, controls, tables, forms, metadata, code-adjacent content and dense operational interfaces. Use weights 400, 500 and 600.

Fallback stacks:

```css
--font-display: "Satoshi", "Manrope", "Inter", system-ui, sans-serif;
--font-ui: "Inter", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
--font-mono: "JetBrains Mono", "SFMono-Regular", Consolas, monospace;
```

Self-host approved font files where licensing permits. Do not load font files from unknown CDNs. If Satoshi is unavailable, use Manrope as the approved display fallback and preserve the defined weights and tracking.

Global settings:

```css
font-feature-settings: "ss01", "cv02", "cv03";
text-rendering: optimizeLegibility;
```

Numeric settings:

```css
font-variant-numeric: tabular-nums lining-nums;
font-feature-settings: "ss01", "tnum", "lnum";
```

### 4.2 Type hierarchy

| Token | Family | Desktop | Mobile | Weight | Tracking | Use |
|---|---|---:|---:|---:|---:|---|
| `{typography.display-xxl}` | Satoshi | 72px | 44px | 700 | -2.4px | Homepage hero and major launch statement |
| `{typography.display-xl}` | Satoshi | 56px | 38px | 700 | -1.8px | Marketing section opener |
| `{typography.display-lg}` | Satoshi | 40px | 32px | 700 | -1.1px | Page hero and pricing title |
| `{typography.display-md}` | Satoshi | 30px | 26px | 600 | -0.6px | Application page title |
| `{typography.heading-lg}` | Satoshi | 24px | 22px | 600 | -0.35px | Major cards and drawers |
| `{typography.heading-md}` | Satoshi | 20px | 19px | 600 | -0.2px | Panel heading |
| `{typography.heading-sm}` | Satoshi | 16px | 16px | 600 | -0.05px | Compact section heading |
| `{typography.body-lg}` | Inter | 18px | 17px | 400 | 0 | Marketing lead and onboarding explanation |
| `{typography.body-md}` | Inter | 15px | 15px | 400 | 0 | Default application body |
| `{typography.body-sm}` | Inter | 14px | 14px | 400 | 0 | Supporting UI |
| `{typography.body-tabular}` | Inter | 14px | 14px | 500 | -0.15px | Credits, money, time, metrics and counts |
| `{typography.caption}` | Inter | 13px | 13px | 400 | 0 | Metadata and helper text |
| `{typography.micro}` | Inter | 11px | 11px | 500 | 0 | Fine print |
| `{typography.micro-cap}` | Inter | 10px | 10px | 600 | 0.6px | Eyebrows, environment labels and compact badges |
| `{typography.code}` | JetBrains Mono | 13px | 13px | 400 | 0 | API examples, IDs, payloads and logs |

### 4.3 Typography rules

- Satoshi creates the recognizable Kalpivo brand voice. Use it for hierarchy, not for dense tables or long body copy.
- Marketing headlines are bold and confident, with short line lengths and deliberate negative tracking.
- Application page titles use Satoshi 600; operational density must not be reduced merely to appear editorial.
- Inter is the default for controls, body copy, tables and administration.
- Buttons use weight 600 and sentence case; never use bold uppercase labels.
- Prices, credits, percentages, latency, durations and counts always use tabular figures.
- API payloads, model identifiers and logs use the mono family, never the display family.
- Long-form text should remain under approximately 65 characters per line.
- Avoid all-caps except tiny micro-labels and environment indicators.
- Never use pure black text; use Kalpivo Navy or the defined ink tokens.
- Do not recreate the custom Kalpivo wordmark by typing the name in Satoshi. Always use the approved logo asset.

### 4.4 Copy hierarchy and emphasis

- Use navy for primary headlines.
- Use one spectrum-highlighted phrase at most in a marketing headline.
- Gradient text is allowed only at display sizes of 32px or larger and must have an accessible non-gradient fallback.
- Do not apply gradient text to body copy, prices, form labels or status messages.
- Links use Ocean Blue and receive an underline on hover or when embedded inside paragraphs.

---

## 5. Layout and Spacing

### 5.1 Spacing scale

- `{spacing.xxs}` — 2px
- `{spacing.xs}` — 4px
- `{spacing.sm}` — 8px
- `{spacing.md}` — 12px
- `{spacing.lg}` — 16px
- `{spacing.xl}` — 24px
- `{spacing.xxl}` — 32px
- `{spacing.3xl}` — 48px
- `{spacing.huge}` — 64px
- `{spacing.section}` — 96px

### 5.2 Marketing layout

- Maximum content width: 1200–1280px.
- Hero may extend to 1440px.
- Section padding: 80–112px desktop, 56–72px tablet, 40–56px mobile.
- Use generous whitespace around proof and conversion content.
- Avoid more than three equally weighted CTAs in one viewport.

### 5.3 Application layout

- Customer sidebar: 232–256px desktop.
- Admin sidebar: 240–272px desktop.
- Top navigation: 64–72px.
- Main workspace padding: 24–32px desktop, 16–20px tablet, 12–16px mobile.
- Dense tables may use 12–16px row padding.
- Creation tools should prioritize the preview canvas over secondary controls.

### 5.4 Grid rules

- Marketing: 12-column grid.
- Customer dashboard: 12-column responsive grid.
- Admin: 12-column grid with table-first layouts.
- Editor: fixed side rails plus flexible canvas and timeline.
- Mobile: single primary column; supporting detail moves to bottom sheets.

---

## 6. Elevation and Depth

| Level | Treatment | Use |
|---|---|---|
| 0 | Flat | Default page surfaces |
| 1 | `0 1px 3px rgba(0,55,112,.08)` | Simple cards and inputs |
| 2 | `0 8px 24px rgba(0,55,112,.08), 0 2px 6px rgba(0,55,112,.04)` | Floating product UI, drawers and menus |
| 3 | `0 20px 60px rgba(12,24,60,.14)` | Hero product mockups and premium modals |
| 4 | Organic gradient mesh | Marketing atmosphere and brand depth |

Rules:

- Use spacing and typography before adding borders.
- Use borders before adding shadows.
- Do not place cards inside cards unless the inner object is independently actionable.
- Editor panels use tonal separation rather than large shadows.

---

## 7. Shape System

| Token | Value | Use |
|---|---:|---|
| `{rounded.xs}` | 4px | Tiny labels and table chrome |
| `{rounded.sm}` | 6px | Inputs and compact controls |
| `{rounded.md}` | 8px | Alerts and table action menus |
| `{rounded.lg}` | 12px | Cards and pricing tiers |
| `{rounded.xl}` | 16px | Dashboard panels and previews |
| `{rounded.2xl}` | 20px | Hero mockups and major modals |
| `{rounded.pill}` | 9999px | Buttons, chips and status tags |

Primary marketing buttons must remain pill-shaped. Application tool buttons may use 8–10px radii when a pill would reduce scan speed.

---

## 8. Motion and Feedback

- Button response: 140–180ms.
- Drawer transition: 220–300ms.
- Modal transition: 180–240ms.
- Result entrance: soft scale from 0.98 to 1 with fade.
- Template hover: silent preview with 180ms crossfade.
- Job progress: calm continuous movement, not flashing.
- Mesh background: very slow breathing motion.
- Timeline clips: direct drag response without decorative inertia.
- Reduced-motion preference must disable non-essential movement.

Avoid glowing, bouncing or pulsing CTAs used only to demand attention.

---

## 9. Conversion and Ethical FOMO

### 9.1 Conversion philosophy

The platform should make the customer purchase because the value is visible and the next step is clear.

Use:

- First-result ownership
- Transparent credit estimates
- Visible progress
- Real usage proof
- Real queue speed
- Saved-time estimates
- Clear annual savings
- Preserved unfinished work
- Genuine promotional expiry
- Relevant upgrade recommendations

Do not use:

- Fake viewer counts
- Fake purchases
- Resetting countdown timers
- Artificial stock language
- Hidden renewal terms
- Forced annual plans
- Preselected expensive tiers
- Difficult cancellation
- False “only one left” messaging

### 9.2 Approved FOMO patterns

Examples:

```text
1,248 creators used this template this week.
```

```text
Fast generation queue is available now.
```

```text
Your campaign is 80% complete. Three scenes are ready.
```

```text
At your current usage, credits are expected to last four more days.
```

```text
Yearly billing saves ₹4,800 over twelve months.
```

```text
This verified offer ends 14 July 2026 at 11:59 PM IST.
```

All usage, savings and countdown values must come from real data.

### 9.3 Purchase moments

The strongest upgrade moments are:

- After the first useful result appears
- Before HD, 4K or watermark-free export
- When selecting a premium model
- When generating additional scenes
- When a credit forecast predicts interruption
- When collaboration exceeds the current plan
- When multiple output formats are ready
- When the user has already invested time in a project

The user must always see what remains available without upgrading.

---

## 10. Navigation Architecture

### 10.1 Public website

```text
Logo
Products
Solutions
Models
Templates
Tools
Resources
Pricing

Sign in
Start creating
```

The navigation may be transparent over the hero mesh and becomes white after scrolling.

The header uses the primary Kalpivo wordmark. The footer uses the stacked lockup with the tagline and a thin Kalpivo Spectrum rule. Product-family names appear as text labels, never as independent logos.

### 10.2 Customer application

```text
Home
Create
Projects
Assets
Templates
Brand
Tools
Analytics

Jobs
Notifications
Billing
Help
```

`Create` is the strongest navigation action.

### 10.3 Mobile customer navigation

```text
Home
Create
Projects
Assets
More
```

Do not force frequent actions into a hidden hamburger menu.

### 10.4 Admin application

```text
Overview

People
  Users
  Workspaces
  Roles

AI Operations
  Providers
  Models
  Routing
  Jobs
  Queues
  Workers

Business
  Plans
  Credits
  Subscriptions
  Payments
  Invoices

Content
  Templates
  CMS
  SEO
  Promotions

Trust
  Moderation
  Support
  Security
  Audit

Platform
  Media
  Storage
  Infrastructure
  Backups
  Settings
```

Admin navigation must display the active environment: Development, Staging or Production.

---

# 11. Global Components

## 11.1 Primary buttons

### `button-primary-marketing`

- Background: `{gradients.kalpivo}`
- Text: `{colors.on-primary}`
- Padding: 11px 20px desktop, minimum 44px height mobile
- Radius: `{rounded.pill}`
- Optional icon: right-aligned arrow or creation spark
- Hover: translate upward by no more than 1px and increase saturation slightly; never add a large glow
- Pressed: remove translation and apply a subtle navy overlay
- Focus: 2px Ocean Blue ring with a 2px white separation
- Disabled: use neutral fill rather than a faded rainbow

### `button-primary-application`

- Background: `{colors.primary}`
- Text: `{colors.on-primary}`
- Hover: `{colors.primary-hover}`
- Pressed: `{colors.primary-press}`
- Radius: 8–10px in dense tools or `{rounded.pill}` in onboarding and account surfaces
- Height: 36–40px desktop, minimum 44px touch

Marketing surfaces have only one dominant gradient CTA per section. Application surfaces use solid Ocean Blue for the highest-frequency action.

## 11.2 Secondary button

**`button-secondary-pill`**

- White or transparent background
- Ocean Blue text and border
- Same pill geometry
- Used for lower-priority actions such as preview, compare or watch demo

## 11.3 Application action button

**`button-application`**

- Radius: 8–10px
- Height: 36–40px desktop, 44px touch
- May use neutral, Ocean Blue, success or danger treatment according to action

## 11.4 Inputs

Inputs must include:

- Persistent labels
- Visible focus state
- Helper or validation text
- Error icon and text
- Clear disabled state
- Minimum 40px desktop height and 44px mobile height

Prompt inputs may be larger and include:

- Character count
- Improve prompt
- Prompt history
- Saved prompt
- Cost preview

## 11.5 Cards

### `card-feature-light`

White surface, 32px padding, 12–16px radius, hairline border.

### `card-pricing`

White surface, structured feature list, fixed CTA position and numeric price treatment.

### `card-pricing-featured`

Deep navy surface, white text, spectrum highlight and “Recommended” proof.

### `card-warm-band`

Warm-soft surface used for storytelling, annual savings and the final CTA. Add a thin Kalpivo Spectrum rule rather than filling the entire card with the gradient.

### `card-dashboard`

White or soft surface, 16–24px padding, 12–16px radius, tabular data.

### `card-job`

Includes thumbnail, current step, progress, ETA, credits and available actions.

## 11.6 Status chip

Status chips must include a label and optional icon:

- Ready
- Processing
- Queued
- Needs review
- Failed
- Refunded
- Suspended
- Approved

## 11.7 Global job tray

Persistent customer component:

```text
Jobs
2 processing
1 ready
1 needs attention
```

Expanded view contains:

- Thumbnail
- Job name
- Current stage
- Progress
- Estimated completion
- Credits reserved
- Cancel, retry or view result

## 11.8 Credit indicator

Display more than a raw balance:

```text
12,450 credits
≈ 8 standard videos
Renews in 12 days
```

Expanded state:

- Available credits
- Reserved credits
- Monthly allocation
- Usage forecast
- Buy credits
- Upgrade plan

## 11.9 Command search

`⌘ K` / `Ctrl K` opens global navigation, projects, assets, tools and actions.

## 11.10 Drawers

Use drawers for:

- Asset details
- User details
- Model details
- Job details
- Template details
- Payment details

Use full pages for long workflows, editing and complex configuration.

## 11.11 Brand icon and creation spark

**`icon-category`**

- Default size: 24px with a 2px rounded outline.
- Category colors follow the mapping in Section 2.5.
- Selected state may use a soft category-color background with navy label text.
- Do not mix outline, filled, 3D and emoji icon styles in the same navigation family.

**`spark-kalpivo`**

- Four-point geometry derived from the logo spark.
- Used for completed generation, AI-assisted action, premium creation and small brand punctuation.
- Not used for ordinary settings, destructive actions, warnings or every AI-labelled feature.
- Decorative use is limited to three visible sparks in one viewport unless the surface is an intentionally branded launch asset.

---

# 12. Public Website Page Design

## 12.1 Homepage `/`

### Goal

Communicate within five seconds that Kalpivo connects leading AI models to market-ready creative output, then move the visitor into a useful creation flow.

### Hero structure

- A small brand eyebrow may read `Every model. Every creative. One platform.`
- Kalpivo Spectrum mesh occupies the upper third without reducing headline contrast.
- Left side: bold Satoshi headline.
- Right side: composited product workflow showing product image, storyboard, generated scenes and export.
- One dominant Kalpivo Spectrum CTA.

Recommended headline:

> One product image. An entire campaign.

Supporting copy:

> Generate product images, short videos, voiceovers and platform-ready advertisements from one connected creative workspace.

Primary CTA:

> Create your first campaign

Supporting trust row:

```text
No payment card required
Starter credits included
Commercial-ready exports
```

### Hero interaction

Allow users to choose an outcome:

- Sell a product
- Animate an image
- Create a social video
- Build a campaign
- Edit AI clips
- Remove a visible watermark

The hero product preview changes according to the selected outcome.

### Homepage section order

1. Trust and platform proof
2. Outcome selector
3. Product advertisement workflow
4. Generate–edit–export connected workspace
5. Model comparison
6. Time and cost comparison
7. Trending templates
8. Customer results
9. Pricing preview
10. Trust and security
11. Warm-soft final CTA band with a restrained spectrum rule

### Conversion details

- Show real project or user totals only.
- Show estimated first-result time.
- Display current starter-credit value.
- Use “Continue with your product” after upload.
- Preserve uploaded work when sign-in is required.

## 12.2 Features `/features`

Organize by workflow, not by a generic icon grid:

- Create
- Refine
- Organize
- Collaborate
- Export
- Measure

Each feature band includes:

- Outcome-led headline
- Short explanation
- Product UI demonstration
- Result example
- Relevant CTA

Alternate white, soft-violet and warm-soft surfaces.

## 12.3 Product Advertisement Builder Landing `/product-ads`

The page should make the commercial workflow tangible.

Hero:

> Turn product photographs into complete campaigns.

Show the full sequence:

```text
Product → Audience → Concept → Storyboard → Generate → Edit → Export
```

Sections:

- Packaging accuracy and identity lock
- Campaign concept examples
- Storyboard control
- Scene replacement
- Multi-format export
- Brand kit compatibility
- Customer proof
- Plan recommendation

Primary CTA:

> Build my product campaign

## 12.4 Solutions pages

Required routes:

```text
/solutions/ecommerce
/solutions/fmcg
/solutions/agencies
/solutions/creators
/solutions/marketing-teams
/solutions/local-business
/solutions/social-media
```

Each page includes:

- Industry-specific problem
- Recommended workflow
- Relevant templates
- Example outputs
- Estimated time saved
- Customer evidence
- CTA that starts the exact workflow

## 12.5 Models `/models`

Design for non-technical customers.

Model cards show:

- Best use case
- Input types
- Quality
- Speed
- Product accuracy
- Character consistency
- Duration and resolution
- Approximate credit cost
- Example output

Allow comparison of two to four models and provide “Recommend for me.”

## 12.6 Templates `/templates`

Use a visual marketplace with:

- Large preview cards
- Silent motion preview on hover
- Trending, New and Recommended sections
- Industry, platform, aspect ratio and complexity filters
- Template detail drawer

Each card includes:

- Required inputs
- Output format
- Estimated credits
- Usage count
- Rating or completion rate
- “Use template” CTA

## 12.7 Tools `/tools`

Group by outcome:

- Video tools
- Image tools
- Audio tools
- Watermark tools
- Conversion tools

Each tool landing page includes:

- Immediate upload area
- Supported formats
- File-size limits
- Processing privacy
- Before/after sample
- Expected processing time
- Related paid workflow

## 12.8 Pricing `/pricing`

Headline:

> Choose how often you create—not how technical you are.

Plan order:

- Free
- Creator
- Pro
- Agency
- Enterprise

Use monthly/yearly toggle with explicit annual savings.

Each plan includes:

- Monthly credits
- Approximate images and videos
- Premium model access
- Export quality
- Storage
- Team seats
- Queue priority
- Commercial use
- Rollover policy

The Pro plan uses the deep-navy featured card.

Include an interactive usage calculator and show the recommended plan with an evidence-based explanation.

## 12.9 Customers `/customers`

Case studies are organized by result:

- Faster content production
- Lower campaign cost
- Higher engagement
- Better brand consistency

Each case study includes:

- Challenge
- Previous process
- Platform process
- Time saved
- Cost saved
- Final outputs
- Customer quotation
- “Recreate this workflow” CTA

## 12.10 Enterprise `/enterprise`

Use a serious deep-navy hero and fewer playful effects.

Emphasize:

- SSO
- Role controls
- Private storage
- Volume pricing
- Audit logs
- Data retention
- Priority processing
- Dedicated support

## 12.11 Integrations `/integrations`

Group cards by:

- Storage
- Social media
- Ecommerce
- Messaging
- Analytics
- Developer tools

Each integration shows setup complexity, available actions and data access.

## 12.12 Resources and Blog

Resource hub groups content by audience and outcome.

Article pages include:

- Reading progress
- Sticky contents
- Inline product media
- Related template
- Workflow CTA
- FAQ section
- Updated date

## 12.13 Trust `/trust`

Explain in plain language:

- File privacy
- Encryption
- Data retention
- Account security
- Payment security
- Responsible AI
- Copyright reporting
- Service status

## 12.14 Contact `/contact`

Separate contact flows:

- Sales
- Enterprise
- Support
- Partnerships
- Billing
- Copyright

Show expected response time before submission.

---

# 13. Authentication and Purchase Entry Pages

## 13.1 Shared authentication layout

Desktop:

```text
Product proof and trust       Authentication form
```

The left side may show a restrained product preview and customer evidence. The right side remains calm and focused.

Mobile displays the form, logo, one compact proof point and support access.

## 13.2 Sign in `/login`

Include:

- Google or supported social sign-in
- Email
- Password
- Show password
- Remember device
- Forgot password
- Create account
- Security reassurance

When the user arrives from protected work, show:

> Continue your unfinished campaign.

The intended route and draft state must remain visible.

## 13.3 Sign up `/signup`

Request only:

- Name
- Email
- Password
- Terms consent

Value panel:

```text
Starter credits included
No payment card required
Private projects
Create a real first result
```

Do not request company, phone or industry before account creation.

## 13.4 Email verification

Show:

- Destination email
- Open email app
- Resend countdown
- Change email
- Contact support

Preserve the customer’s draft project.

## 13.5 Forgot and reset password

Use one focused card with:

- Email confirmation
- Resend guidance
- Link expiry
- Password strength
- Password match
- Session revocation option

## 13.6 Two-factor authentication

Use six digit fields with paste support, recovery code option and trusted-device control.

## 13.7 Workspace invitation

Show:

- Inviter
- Workspace
- Role
- Accessible projects
- Shared credits
- Accept or decline

## 13.8 Plan recommendation

Do not force payment before the customer experiences value.

Preferred sequence:

```text
Signup → First project → First preview → Plan recommendation → Payment → Premium export
```

## 13.9 Checkout

Two-column desktop layout:

- Left: plan, benefits, renewal, cancellation, tax and total
- Right: payment form, billing details, coupon and security

Mobile uses a sticky order summary.

No hidden fees, preselected add-ons or concealed renewal terms.

## 13.10 Purchase success

Show immediate unlocked value:

```text
Pro workspace activated
20,000 credits added
Premium models unlocked
Priority queue activated
HD exports enabled
```

Primary CTA:

> Continue my campaign

---

# 14. Customer Application Pages

## 14.1 Customer dashboard `/app`

### New customer

- First-project CTA
- Activation checklist
- Starter credits
- Recommended templates
- Sample project

### Returning customer

- Continue working
- Active jobs
- Results ready to review
- Recent projects
- Credit forecast
- Recommended workflow

### High-usage customer

- Campaign performance
- Credit optimization
- Team approvals
- Upcoming renewal
- Brand activity

Avoid meaningless vanity metrics.

## 14.2 Create hub `/app/create`

Task-first cards:

- Create product advertisement
- Generate video
- Animate image
- Generate product image
- Build long video
- Join clips
- Create voiceover
- Remove watermark

Each card displays:

- Required input
- Typical duration
- Estimated credits
- Example output
- Recommended customer level

## 14.3 Image studio

Three-panel desktop layout:

```text
Configuration        Large result canvas        History and versions
```

Controls:

- Prompt
- Improve prompt
- Reference images
- Model recommendation
- Aspect ratio
- Style
- Output count
- Negative prompt
- Seed
- Product lock
- Brand lock

Always display the estimated cost before generation.

Result actions:

- Compare
- Edit
- Upscale
- Animate
- Add to project
- Download

## 14.4 Video studio

Modes:

- Text to video
- Image to video
- First and last frame
- Reference video
- Product video

Beginner mode shows intent, duration, aspect ratio, motion and style.

Professional mode exposes camera, seed, guidance, motion strength, negative prompt, audio and model-specific settings.

Result actions:

- Extend
- Create variation
- Replace segment
- Add audio
- Send to editor
- Join clip
- Export

## 14.5 Product advertisement builder

Use the guided workflow:

```text
Product → Campaign → Concept → Storyboard → Generate → Edit → Export
```

### Product step

- Front, rear and side images
- Extracted product information
- Logo lock
- Label lock
- Product-color lock
- Approved claims
- Prohibited changes

### Campaign step

- Goal
- Audience
- Platform
- Language
- CTA
- Offer
- Tone
- Duration

### Concept step

Show three meaningfully different approaches and estimated cost.

### Storyboard step

Every scene card includes:

- Scene purpose
- Visual direction
- Script
- Dialogue
- Duration
- Model
- Credit estimate
- Approval state

Allow one scene to be regenerated without restarting the entire campaign.

### Export step

Offer:

- 9:16 Reel
- 16:9 website video
- 1:1 social post
- WhatsApp Status
- Product-page video

## 14.6 Long video / AI Director

Storyboard-first workspace:

- Left: story structure, characters, products, locations and brand
- Centre: scene board
- Right: selected-scene properties
- Bottom: sequence timeline

Show projected total credits and allow staged generation.

## 14.7 Video editor

Use deep navy for focus.

```text
Top: project, undo, collaborators, save, export
Left: assets, scenes, text, audio, brand, AI tools
Centre: preview canvas
Right: properties and AI actions
Bottom: multi-track timeline
```

Essential features:

- Uploaded and generated media
- Multi-track timeline
- Trim, split, duplicate and reorder
- Text overlays
- Captions
- Brand elements
- TTS
- Music
- Sound effects
- Transitions
- Aspect ratio presets
- Safe-area guides
- Autosave
- Version history
- Comments
- Server-side render state

Premium actions are marked before the customer invests work.

## 14.8 Smart clip joiner

Flow:

```text
Select clips → Arrange → Analyze continuity → Fix → Export
```

Show seam analysis:

- Motion match
- Color match
- Audio continuity
- Frame continuity
- Recommended transition

## 14.9 Watermark removal

Focused sequence:

```text
Upload → Detect → Review → Process → Compare → Download
```

Include:

- Supported format
- File-size limit
- Ownership confirmation
- Privacy statement
- Before/after zoom
- Batch processing
- Honest failure explanation

Do not claim invisible-provenance removal.

## 14.10 Projects

Project card:

- Thumbnail
- Project type
- Updated time
- Completion
- Collaborators
- Assets
- Jobs
- Export status

Project detail tabs:

- Overview
- Storyboard
- Generations
- Editor
- Assets
- Exports
- Comments
- Activity
- Settings

## 14.11 Asset library

Filters:

- Uploaded
- Generated
- Edited
- Image
- Video
- Audio
- Favorite
- Project
- Model
- Date

Detail drawer:

- Preview
- Prompt
- Model
- Dimensions
- Duration
- Version history
- Usage
- Related projects
- Retention
- Download

## 14.12 Templates

Customer sections:

- Recommended
- Trending
- New
- Recently used
- Saved
- Industry
- Platform

Template detail includes inputs, credits, formats, editable elements, reviews and use action.

## 14.13 Brand kit

Sections:

- Logos
- Colors
- Fonts
- Voice
- CTA styles
- Claims
- Product references
- Restrictions

Show brand completeness and accuracy guidance. Kalpivo itself is the default example: navy wordmark, spectrum spark, category icon mapping, Satoshi headings and Inter body typography.

## 14.14 Product library

Product profile:

- Reference gallery
- Packaging text
- Logo
- Colors
- Dimensions
- Approved claims
- Markets
- Audience
- Price
- Prohibited changes

Display an Identity Lock confidence indicator.

## 14.15 Character and voice library

Character profiles include visual references, expressions, wardrobe, traits, voice, consent and restrictions.

Voice profiles include audio sample, language, tone, ownership, consent and usage history.

## 14.16 Jobs

Tabs:

- Running
- Scheduled
- Complete
- Failed
- History

Failure card must explain:

- What failed
- Whether credits were restored
- Recommended fix
- Retry
- Alternate model
- Support link

## 14.17 Export centre

Presets:

- Instagram Reel
- YouTube Short
- YouTube landscape
- Square advertisement
- WhatsApp Status
- Website hero
- Product marketplace video

Pre-export validation:

- Resolution
- Duration
- File size
- Safe area
- Captions
- Audio
- Black frame
- Corruption check

## 14.18 Analytics

Answer practical questions:

- What did I create?
- Which tools used the most credits?
- Which template performed best?
- Which exports were downloaded?
- Where can I save credits?
- What should I create next?

Every insight includes a useful action.

## 14.19 Billing and credits

Show:

- Current plan
- Available credits
- Reserved credits
- Renewal allocation
- Usage forecast
- Top-up options
- Payment methods
- Invoices
- Credit ledger

Any savings recommendation must be based on actual usage.

## 14.20 Team workspace

Features:

- Members
- Roles
- Shared projects
- Shared credits
- Review requests
- Comments
- Approvals
- Activity
- Permissions

Use a visual project board with clear review status.

## 14.21 Settings

Sections:

- Profile
- Account
- Brand preferences
- Security
- Sessions
- Notifications
- Connected apps
- API
- Privacy
- Data export
- Delete account

Show a persistent unsaved-changes footer.

## 14.22 Help and support

Include:

- Search
- Contextual tutorials
- Prompt guidance
- System status
- Ticket history
- Chat
- Report generation issue

Opening support from a failed job automatically includes job context.

---

# 15. Admin Application Pages

Admin UX must prioritize evidence, safety and speed over decoration.

## 15.1 Admin overview

Top summary:

- Revenue
- Provider cost
- Gross margin
- New users
- Active users
- Running jobs
- Failed jobs
- Storage
- Incidents

Middle modules:

- Revenue versus cost
- Model usage
- Queue health
- Provider health
- Payment status

Priority rail:

- Critical alerts
- Approvals required
- Expiring credentials
- High-value refunds

## 15.2 Users

Table:

- User
- Workspace
- Plan
- Credits
- Projects
- Country
- Last active
- Risk
- Status

User detail drawer:

- Overview
- Credits
- Payments
- Projects
- Jobs
- Security
- Moderation
- Support
- Audit

Sensitive actions require reason, scope, effect, confirmation and audit record.

## 15.3 Workspaces

Show owner, members, seats, shared credits, storage, projects, plan, SSO and account health.

Use real growth signals:

- Near seat limit
- Near storage limit
- Frequent top-ups
- Multi-brand behavior

## 15.4 Roles and permissions

Use a matrix for View, Create, Edit, Delete, Approve, Export and Manage.

Clearly distinguish inherited and direct permissions. Flag dangerous combinations.

## 15.5 Providers

Provider overview:

- Health
- Success rate
- Latency
- Spend
- Daily limit
- Credential state
- Webhook state
- Queue depth
- Failover order

Provider detail tabs:

- Configuration
- Models
- Usage
- Cost
- Errors
- Logs
- Webhooks
- Credentials
- Limits

## 15.6 Models

Table:

- Model
- Provider
- Capability
- Quality
- Speed
- Raw cost
- Customer credits
- Margin
- Success rate
- Status

Detail drawer:

- Request schema
- Response mapping
- Pricing rule
- Supported inputs
- Example output
- Test generation
- Performance history

## 15.7 Routing

Use a readable rule builder:

```text
When: Product video, 9:16, ≤10 seconds, Pro plan
Use: Model A
Fallback: Model B
Final fallback: Mock provider
```

Show historical success, average cost, duration, margin and expected quality.

## 15.8 Jobs

Table:

- Job
- User
- Project
- Model
- Provider
- Queue
- Progress
- Cost
- Credits
- Status
- Created

Detail:

- Timeline
- Inputs
- Request
- Provider response
- Worker
- Output
- Reservation
- Settlement
- Refund
- Retries
- Logs

## 15.9 Queues and workers

Queue cards:

- Waiting
- Active
- Delayed
- Failed
- Oldest job
- Throughput

Worker cards:

- Status
- Version
- CPU
- Memory
- Concurrency
- Current job
- Last heartbeat
- Recent errors

## 15.10 Credits and pricing

Use a pricing simulator:

```text
Provider cost + processing + storage + margin = customer credits
```

Show effects across duration, resolution, model, plan and currency.

Prevent publishing pricing below the configured margin threshold.

## 15.11 Plans

Configure:

- Credits
- Storage
- Models
- Resolution
- Duration
- Team seats
- Priority
- API access
- Retention
- Commercial rights

Before saving, show the number of existing subscribers affected.

## 15.12 Subscriptions

Views:

- Active
- Trial
- Past due
- Cancelled
- Expired
- Churn risk

Show renewal forecast and dunning status.

## 15.13 Payments and invoices

Payment detail:

- Customer
- Amount
- Tax
- Gateway
- Attempts
- Webhook events
- Subscription
- Invoice
- Refunds

Reconciliation compares gateway, payment, invoice and credit ledger.

## 15.14 Projects and media

Search by user, workspace, project, file, job, prompt, model, date and moderation status.

Bulk cleanup displays objects affected, recovered storage, users affected and recovery window.

## 15.15 Moderation

Three-column layout:

```text
Queue | Content preview | Policy and action
```

Show prompt, input, output, detection, confidence, policy, user history, reports and appeal.

Actions:

- Approve
- Reject
- Quarantine
- Warn
- Suspend
- Escalate

## 15.16 Support

One support workspace combines:

- Conversation
- User
- Workspace
- Project
- Job
- Credits
- Payment
- Moderation
- Audit

## 15.17 CMS and SEO

CMS editor:

- Markdown
- Inline media
- Live preview
- SEO title
- Description
- Canonical URL
- Schema
- Internal links
- Index status
- Publish schedule

SEO dashboard:

- Indexed pages
- Broken links
- Missing metadata
- Schema status
- Organic traffic
- Ranking opportunities

## 15.18 Promotions

Campaign editor:

- Name
- Audience
- Offer
- Start and end
- Usage cap
- Plan
- Country
- Exclusions
- Display surfaces

The system should flag resetting timers, contradictory dates, expired offers and misleading scarcity language.

## 15.19 Referrals and affiliates

Show partner, clicks, signups, paid users, revenue, commission, fraud risk and payout.

## 15.20 Security and audit

Show suspicious sign-ins, MFA adoption, SSO, blocked IPs, revoked sessions, admin actions, secret rotation and compliance tasks.

Audit detail includes before and after values.

## 15.21 Infrastructure

Service cards:

- Web
- PostgreSQL
- Redis
- MinIO
- Generation workers
- Media workers
- System workers
- SMTP
- Payment gateway

Each card shows health, version, latency, resources, last incident and deployment.

## 15.22 Backups

Show last successful backup, verification, retention, destination, restore test, recovery point and recovery time.

A backup cannot be labeled healthy unless a restore has been tested.

## 15.23 Admin settings

Groups:

- General
- Branding
- Authentication
- Registration
- Uploads
- AI providers
- Models
- Billing
- Email
- Storage
- Security
- Rate limits
- Features
- Maintenance
- Localization

Display a persistent unsaved-change summary.

---

# 16. Empty, Loading, Processing and Error States

## 16.1 Empty states

Every empty state includes:

- Explanation
- One primary next action
- Example or sample content
- Optional documentation link

Example:

> Your first campaign starts with one product image.

Primary CTA:

> Upload product

## 16.2 Loading states

Use skeletons matching the final structure. Avoid generic center-screen spinners except during very short blocking actions.

## 16.3 Generation processing

Show:

- Current stage
- Progress
- Estimated time
- Credits reserved
- Cancel availability
- Continue elsewhere

## 16.4 Failure states

Explain:

- What failed
- What was preserved
- Whether credits were charged or refunded
- Recommended fix
- Retry
- Alternate model or workflow
- Support access

Example:

```text
Generation did not complete.
No credits were charged.
The provider timed out. Retry or use the faster recommended model.
```

## 16.5 Insufficient credits

Show:

- Required credits
- Available credits
- Smallest suitable top-up
- Recommended plan
- Confirmation that project state remains saved

---

# 17. Responsive Behavior

## 17.1 Breakpoints

| Name | Width | Behavior |
|---|---:|---|
| Wide | ≥1440px | Full hero mesh and product composition |
| Desktop | 1024–1439px | Standard layout and sidebar |
| Tablet | 768–1023px | Reduced grid, collapsible sidebars and two-column pricing |
| Mobile | <768px | Single-column marketing, bottom navigation and bottom sheets |

## 17.2 Marketing mobile

- Hero display reduces to 38–42px.
- Product mockup uses an art-directed crop.
- Pricing becomes single-column.
- CTA remains visible without covering content.
- Gradient mesh repositions rather than disappearing.

## 17.3 Customer mobile

Focus on:

- Upload
- Generate
- Review
- Approve
- Comment
- Download
- Job monitoring

Use bottom sheets, full-screen preview and a sticky primary action.

## 17.4 Editor mobile

Use:

- Full-screen preview
- Bottom tool tray
- Horizontal timeline
- One selected track at a time
- Bottom-sheet properties
- Large touch controls

Do not compress the entire desktop editor into the mobile viewport.

## 17.5 Touch targets

- Minimum 44×44px for primary interactions.
- Inputs minimum 44px height.
- At least 8px spacing between adjacent touch actions.

---

# 18. Accessibility

- WCAG AA contrast minimum across all surfaces.
- Keyboard access for all interactive components.
- Visible 2px focus ring using Ocean Blue with a violet outer halo and adequate contrast.
- Semantic page landmarks.
- Form labels remain visible.
- Error summaries link to invalid fields.
- Charts include textual summaries.
- Status never depends on color alone.
- Captions and transcripts supported for video.
- Reduced-motion support.
- Zoom up to 200% without loss of core actions.
- Screen-reader labels for icon-only buttons.
- Drag-and-drop actions must have keyboard alternatives.

---

# 19. Content and Microcopy

## 19.1 Voice

- Clear
- Confident
- Commercially useful
- Reassuring
- Non-technical by default
- Honest about limitations

## 19.2 Good examples

Homepage:

> One product. An entire campaign.

Signup:

> Create your first real result before choosing a paid plan.

Pricing:

> Credits follow the work you create—not arbitrary feature limits.

Upgrade:

> Keep your campaign moving.

Result ready:

> The hardest part is finished. Review your result and turn it into a complete campaign.

## 19.3 Avoid

- “Revolutionary” without proof
- “Unlimited” when limits exist
- “Guaranteed” for AI output quality
- “Only today” without a real expiry
- Technical model language before the user chooses an advanced mode
- Blaming the user for provider failures

---

# 20. Do and Don’t Rules

## Do

- Use the gradient mesh on marketing heroes.
- Preserve one dominant Kalpivo Spectrum CTA per marketing band; use Ocean Blue for primary actions inside the application.
- Use product interfaces and real outputs as primary visual proof.
- Keep display typography thin and editorial.
- Use `tnum` for numeric values.
- Show cost before generation.
- Preserve work after errors and authentication interruptions.
- Explain credit refunds clearly.
- Use deep navy for the editor and premium pricing.
- Personalize dashboard content according to user maturity.
- Make every insight actionable.

## Don’t

- Do not turn every section into a card grid.
- Do not add multiple competing filled CTAs.
- Do not use Magenta, Coral, Orange or Sunshine as standalone primary button colors; use Ocean Blue or the approved Kalpivo Spectrum gradient.
- Do not hide plan limits until export.
- Do not use fake FOMO.
- Do not show generic failure messages.
- Do not make admin actions possible without audit context.
- Do not compress desktop editor patterns directly onto mobile.
- Do not show vanity analytics without customer action.
- Do not use screenshots as the final application UI.

---

# 21. Design Review Checklist

A page is design-complete only when all applicable items are satisfied.

## Visual system

- [ ] Correct surface family is used.
- [ ] Gradient mesh is present on marketing hero when applicable.
- [ ] Only one dominant filled marketing CTA exists per band.
- [ ] Typography follows the defined hierarchy.
- [ ] Numeric values use tabular figures.
- [ ] Spacing and radii follow tokens.

## User experience

- [ ] Primary user goal is obvious within five seconds.
- [ ] Primary action is visible without scrolling when appropriate.
- [ ] Loading, empty, success and error states are designed.
- [ ] Credit impact is shown before paid work.
- [ ] User inputs are preserved after failure.
- [ ] Upgrade messaging explains concrete unlocked value.

## Conversion

- [ ] Social proof is genuine and sourced from real data.
- [ ] Savings claims are mathematically accurate.
- [ ] Countdown timers use server expiry.
- [ ] Renewal and cancellation terms are visible.
- [ ] No deceptive preselection or hidden add-on exists.

## Accessibility

- [ ] Keyboard navigation works.
- [ ] Focus states are visible.
- [ ] Labels and errors are readable.
- [ ] Contrast meets requirements.
- [ ] Mobile touch targets meet minimum size.
- [ ] Reduced-motion behavior is defined.

## Responsive

- [ ] Desktop, tablet and mobile compositions are intentionally designed.
- [ ] Product mockups use art-directed crops.
- [ ] Navigation remains usable.
- [ ] Tables have mobile alternatives.
- [ ] Editor controls remain usable without crowding.

---

# 22. Iteration Guide

1. Treat this file as the source of truth for visual and UX decisions.
2. Extend an existing token before introducing a new one.
3. Add new component variants under the relevant component section.
4. Add new page requirements under the appropriate page family.
5. Keep marketing, customer and admin surface rules distinct.
6. Use one visual reference per focused page during design review.
7. Validate content, empty states, error states and mobile behavior—not only the default desktop state.
8. Run the design specification linter when available:

```bash
npx @google/design.md lint design.md
```

9. Record material visual-system changes in a change log at the bottom of this document.

---

# 23. Design Change Log

## Current revision

- Renamed the design system and product identity to **Kalpivo**.
- Added the approved tagline: **Every model. Every creative. One platform.**
- Added primary, reversed, monochrome, app-mark and favicon logo rules.
- Added the six-stop Kalpivo Spectrum and category color mapping.
- Added Satoshi display typography, Inter UI typography and JetBrains Mono for developer surfaces.
- Added gradient accessibility, iconography, spark usage and brand architecture rules.
- Reframed the complete visual system under the Kalpivo master brand.
- Replaced the previous indigo-led identity with the approved Kalpivo Navy, Ocean Blue and six-stop Kalpivo Spectrum system; adopted Satoshi for display typography and Inter for UI/body text.
- Added complete website page specifications.
- Added authentication and checkout specifications.
- Added complete customer workspace specifications.
- Added complete admin application specifications.
- Added ethical conversion and FOMO rules.
- Added generation, billing, editor and operational states.
- Added responsive, mobile, accessibility, content and review standards.
