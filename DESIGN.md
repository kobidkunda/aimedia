# AI Media Platform Design System

> **Document type:** Product design specification and UX source of truth  
> **Scope:** Public website, acquisition funnels, authentication, customer workspace, AI creation tools, editor, billing, support, administration and responsive behavior  
> **Purpose:** Define what every page must look like, feel like and help the user accomplish. This document is a design specification, not an engineering implementation plan.

---

## 1. Product Design North Star

The platform must feel like a **premium AI creative operating system** rather than a collection of unrelated generators.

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

### 2.1 Brand personality

The product should communicate:

- Creative ambition
- Premium craftsmanship
- Technical reliability
- Speed without chaos
- Commercial usefulness
- Transparent value
- Safe control

The design must avoid looking like a generic neon AI dashboard. The visual identity should remain editorial, spacious and confident on marketing pages, while becoming focused and operational inside the application.

### 2.2 Signature visual language

The existing visual system remains the foundation:

- Organic gradient-mesh backdrop on marketing heroes
- Pastel cream, sherbet orange, lavender, indigo, ruby and magenta
- White and cool off-white content surfaces
- Deep navy product mockups, editor chrome and featured pricing surfaces
- A single indigo primary CTA in each marketing band
- Thin editorial display typography with negative tracking
- Pill-shaped actions
- Cream interlude sections
- Subtle shadows and hairline borders
- Tabular figures for money, credits, durations, counts and analytics

### 2.3 Surface separation

Use visual styles according to context:

| Surface | Design treatment |
|---|---|
| Marketing and acquisition | White canvas, gradient mesh, editorial typography, large product previews |
| Authentication | Calm split layout, restrained mesh, strong trust messaging |
| Customer dashboard | Light workspace, indigo selection, compact information density |
| AI studio | Light controls with deep-navy preview or generation surface |
| Video editor | Deep navy workspace with low-glare panels |
| Billing | White and cream surfaces, tabular numerics, clear comparison |
| Admin | Dense operational surfaces, minimal decorative effects, explicit status and risk |

---

## 3. Color System

### 3.1 Brand and accent tokens

- **Indigo** (`{colors.primary}` — `#533afd`): Primary conversion action, selected state and important links.
- **Indigo Deep** (`{colors.primary-deep}` — `#4434d4`): Hover and deeper gradient stop.
- **Indigo Press** (`{colors.primary-press}` — `#2e2b8c`): Pressed state.
- **Indigo Soft** (`{colors.primary-soft}` — `#665efd`): Product UI accents and chart emphasis.
- **Indigo Subdued** (`{colors.primary-bg-subdued-hover}` — `#b9b9f9`): Soft chip and selected-background color.
- **Brand Dark 900** (`{colors.brand-dark-900}` — `#1c1e54`): Featured pricing, dark application chrome and premium surfaces.
- **Ink Navy** (`{colors.ink}` — `#0d253d`): Default text and deep product surface.
- **Ruby** (`{colors.ruby}` — `#ea2261`): Gradient accent and limited data visualization emphasis; never a primary button.
- **Magenta** (`{colors.magenta}` — `#f96bee`): Gradient highlight.
- **Sherbet** (`{colors.sherbet}` — `#f3a36c`): Warm mesh stop.
- **Cream Gold** (`{colors.lemon}` — `#9b6829`): Warm text/accent on cream surfaces.

### 3.2 Surface tokens

- **Canvas** (`{colors.canvas}` — `#ffffff`): Main page background.
- **Canvas Soft** (`{colors.canvas-soft}` — `#f6f9fc`): Dashboard sections and alternating marketing bands.
- **Canvas Cream** (`{colors.canvas-cream}` — `#f5e9d4`): Warm conversion and storytelling sections.
- **Dark Canvas** (`{colors.canvas-dark}` — `#081426`): Editor and high-focus operational environments.
- **Dark Panel** (`{colors.panel-dark}` — `#101e33`): Editor side panels and dark admin modules.
- **Hairline** (`{colors.hairline}` — `#e3e8ee`): Borders and dividers.
- **Hairline Input** (`{colors.hairline-input}` — `#a8c3de`): Default input border.
- **Overlay** (`{colors.overlay}` — `rgba(4, 12, 28, 0.64)`): Modal and preview overlays.

### 3.3 Text tokens

- **Ink** (`{colors.ink}` — `#0d253d`): Primary text.
- **Ink Secondary** (`{colors.ink-secondary}` — `#273951`): Supporting headings and labels.
- **Ink Mute** (`{colors.ink-mute}` — `#64748d`): Helper text and metadata.
- **Ink Mute 2** (`{colors.ink-mute-2}` — `#61718a`): Navigation and secondary labels.
- **On Primary** (`{colors.on-primary}` — `#ffffff`): Text on indigo or dark surfaces.
- **On Dark Secondary** (`{colors.on-dark-secondary}` — `#b7c3d7`): Supporting text on navy surfaces.

### 3.4 Semantic colors

Semantic colors are required inside customer and admin applications.

- **Success** (`{colors.success}` — `#16a36a`)
- **Success Soft** (`{colors.success-soft}` — `#e9f8f1`)
- **Warning** (`{colors.warning}` — `#e59b24`)
- **Warning Soft** (`{colors.warning-soft}` — `#fff5df`)
- **Error** (`{colors.error}` — `#dc4c64`)
- **Error Soft** (`{colors.error-soft}` — `#fdecef`)
- **Processing** (`{colors.processing}` — `#3478f6`)
- **Processing Soft** (`{colors.processing-soft}` — `#eaf2ff`)
- **Neutral** (`{colors.neutral}` — `#7b8798`)

Never rely on color alone. Every state must include an icon and readable label.

---

## 4. Typography

### 4.1 Font family

Preferred display and UI font:

- **Sohne**, weights 300 and 400, when legally licensed.
- **Inter**, weights 300, 400, 500 and 600, as the production-safe open-source substitute.

Global settings:

```css
font-feature-settings: "ss01";
```

Numeric settings:

```css
font-feature-settings: "ss01", "tnum";
```

### 4.2 Type hierarchy

| Token | Desktop | Mobile | Weight | Tracking | Use |
|---|---:|---:|---:|---:|---|
| `{typography.display-xxl}` | 64px | 40px | 300 | -1.5px | Homepage hero |
| `{typography.display-xl}` | 52px | 36px | 300 | -1.1px | Marketing section opener |
| `{typography.display-lg}` | 36px | 30px | 300 | -0.72px | Page hero and pricing title |
| `{typography.display-md}` | 28px | 24px | 300 | -0.32px | Application page title |
| `{typography.heading-lg}` | 22px | 20px | 400 | -0.22px | Major cards and drawers |
| `{typography.heading-md}` | 18px | 18px | 400 | -0.12px | Panel heading |
| `{typography.heading-sm}` | 16px | 16px | 500 | 0 | Compact section heading |
| `{typography.body-lg}` | 17px | 16px | 300 | 0 | Marketing lead |
| `{typography.body-md}` | 15px | 15px | 400 | 0 | Default application body |
| `{typography.body-sm}` | 14px | 14px | 400 | 0 | Supporting UI |
| `{typography.body-tabular}` | 14px | 14px | 400 | -0.3px | Credits, money, time and counts |
| `{typography.caption}` | 13px | 13px | 400 | -0.1px | Metadata and helper text |
| `{typography.micro}` | 11px | 11px | 400 | 0 | Fine print |
| `{typography.micro-cap}` | 10px | 10px | 500 | 0.1px | Eyebrow and labels |

### 4.3 Typography rules

- Marketing display type remains thin and editorial.
- Application page titles may use weight 400 for clarity.
- Buttons use weight 500, not bold uppercase text.
- Prices, credits, percentages and counts always use tabular figures.
- Long-form text should remain under approximately 65 characters per line.
- Avoid all-caps except tiny micro-labels.
- Never use pure black text.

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

## 11.1 Primary button

**`button-primary-pill`**

- Background: `{colors.primary}`
- Text: `{colors.on-primary}`
- Padding: 10px 18px desktop, minimum 44px height mobile
- Radius: `{rounded.pill}`
- Hover: `{colors.primary-deep}`
- Pressed: `{colors.primary-press}`
- Disabled: 45% opacity with explicit disabled cursor and helper text when necessary

Marketing surfaces should have only one dominant filled CTA per section.

## 11.2 Secondary button

**`button-secondary-pill`**

- White or transparent background
- Indigo text and border
- Same pill geometry
- Used for lower-priority actions such as preview, compare or watch demo

## 11.3 Application action button

**`button-application`**

- Radius: 8–10px
- Height: 36–40px desktop, 44px touch
- May use neutral, indigo, success or danger treatment according to action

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

Deep navy surface, white text, indigo highlight and “Recommended” proof.

### `card-cream-band`

Warm cream surface used for storytelling, annual savings and final CTA.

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

---

# 12. Public Website Page Design

## 12.1 Homepage `/`

### Goal

Communicate the primary commercial outcome within five seconds and move the visitor into a useful creation flow.

### Hero structure

- Organic gradient mesh occupies the upper third.
- Left side: thin editorial headline.
- Right side: composited product workflow showing product image, storyboard, generated scenes and export.
- One dominant CTA.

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
11. Cream final CTA band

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

Alternate white, soft and cream surfaces.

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

Show brand completeness and accuracy guidance.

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
- Visible focus ring using indigo with adequate contrast.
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
- Preserve one dominant indigo CTA per marketing band.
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
- Do not use ruby or magenta as primary button colors.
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

- Reframed the visual system for the AI Media Platform.
- Preserved the uploaded gradient mesh, indigo CTA, deep navy, typography, pill and tabular-number system.
- Added complete website page specifications.
- Added authentication and checkout specifications.
- Added complete customer workspace specifications.
- Added complete admin application specifications.
- Added ethical conversion and FOMO rules.
- Added generation, billing, editor and operational states.
- Added responsive, mobile, accessibility, content and review standards.