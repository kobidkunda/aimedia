# Complete User-Facing Page Architecture

The platform should feel like **one creative workspace**, not a collection of disconnected AI tools. Current leading platforms increasingly combine generation, editing,([Adobe Help Center][1])nvironment. Adobe Firefly now centralizes creation, editing, projects, and asset management; Runway organizes work around sessions, assets, projects, and shared workspaces; Krea and Higgsfield emphasize multi-model generation and comparison. ([Adobe Help Center][1])d primary navigation

Keep the main navigation extremely small:

| Navigation item | Destination               |
| --------------- | ------------------------- |
| Home            | `/app`                    |
| Create          | `/app/create`             |
| Projects        | `/app/projects`           |
| Assets          | `/app/assets`             |
| Templates       | `/app/templates`          |
| Tools           | `/tools`                  |
| Brand           | `/app/brand-kits`         |
| Credits         | Credit indicator/dropdown |
| Profile         | Account menu              |

Do not place every generator or model in the main sidebar. Users should first choose an outcome such as **Create a product ad**, **Animate an image**, or **Join AI clips**. Model selection should be secondary.

---

# 1. Public Marketing Pages

| Route                   | Page                          | Features                                                                                                | Phase   |
| ----------------------- | ----------------------------- | ------------------------------------------------------------------------------------------------------- | ------- |
| `/`                     | Homepage                      | Product value, interactive demo, featured tools, examples, models, templates, testimonials, pricing CTA | Launch  |
| `/features`             | Platform features             | Generation, editing, smart stitching, watermark tools, brand kits, collaboration                        | Launch  |
| `/ai-video-generator`   | Video generator landing       | Text-to-video, image-to-video, supported models, examples, FAQ                                          | Launch  |
| `/ai-image-generator`   | Image generator landing       | Text, references, editing, styles and product imagery                                                   | Launch  |
| `/product-ad-generator` | Product advertisement landing | Product upload to finished advertisement workflow                                                       | Launch  |
| `/ai-video-editor`      | AI video editor landing       | Join, trim, transitions, audio, subtitles, branding and export                                          | Launch  |
| `/models`               | Model directory               | Search and compare supported AI models                                                                  | Launch  |
| `/models/[slug]`        | Model detail                  | Capabilities, examples, supported inputs, pricing and limitations                                       | Launch  |
| `/compare-models`       | Public model comparison       | Compare quality, speed, input types and approximate credit usage                                        | Phase 2 |
| `/templates`            | Public template gallery       | Browse advertisements, Reels, product videos and storyboards                                            | Launch  |
| `/templates/[slug]`     | Template preview              | Preview, required inputs, duration, formats and “Use template”                                          | Launch  |
| `/tools`                | Free tools directory          | All free image, video and audio utilities                                                               | Launch  |
| `/use-cases`            | Use-case directory            | Ecommerce, FMCG, restaurants, agencies, real estate and creators                                        | Launch  |
| `/use-cases/[slug]`     | Use-case landing              | Relevant workflows, templates, examples and CTA                                                         | Launch  |
| `/pricing`              | Pricing                       | Plans, credits, model costs, project passes and BYOK options                                            | Launch  |
| `/enterprise`           | Agency/enterprise             | Teams, workspaces, API, white-label and security                                                        | Phase 3 |
| `/showcase`             | Showcase                      | Curated public creations and before/after examples                                                      | Phase 2 |
| `/changelog`            | Product changelog             | New tools, models, fixes and watermark profile updates                                                  | Launch  |
| `/status`               | Status page                   | Application, generation providers, storage and queue status                                             | Launch  |
| `/about`                | About                         | Company and product mission                                                                             | Launch  |
| `/contact`              | Contact                       | General, sales, partnership and legal enquiries                                                         | Launch  |

## Homepage UX

The homepage hero should present one large command input:

```text
What do you want to create?
[ Describe your video or choose a workflow… ]

[Product Ad] [Animate Image] [Join Clips] [Remove Watermark]
```

Under it:

* Upload image button
* Example prompts
* Recent/trending templates
* “Try without signing up” where safe
* Clear credit estimate before generation
* No large model list in the hero
* Mobile bottom-sheet workflow selector

---

# 2. Authentication Pages

| Route                 | Page                           | Features                                              |
| --------------------- | ------------------------------ | ----------------------------------------------------- |
| `/login`              | Sign in                        | Email, Google login, password, remember device        |
| `/signup`             | Registration                   | Minimal registration, terms acceptance, referral code |
| `/verify-email`       | Email verification             | Resend link and change email                          |
| `/forgot-password`    | Password recovery              | Email recovery request                                |
| `/reset-password`     | Reset password                 | New password and security validation                  |
| `/two-factor`         | Two-factor challenge           | Authenticator or recovery code                        |
| `/auth/callback`      | Social authentication callback | Loading, error and retry handling                     |
| `/invite/[token]`     | Workspace invitation           | Workspace, role, inviter and accept invitation        |
| `/account-suspended`  | Suspended account              | Reason, duration and appeal link                      |
| `/account-restricted` | Restricted account             | Restricted functionality and resolution steps         |

## Authentication UX

* Avoid collecting company name, job title and phone during signup.
* Ask only for email/password or social login.
* Save unfinished work before requiring registration.
* After social login, return the user to the exact workflow they started.
* Show passwordless email login as an optional method.
* Explain suspicious-login restrictions clearly.

---

# 3. User Onboarding

| Route                       | Page                | Features                                             |
| --------------------------- | ------------------- | ---------------------------------------------------- |
| `/onboarding/welcome`       | Welcome             | Product overview and estimated setup time            |
| `/onboarding/goals`         | Creation goals      | Ads, social media, ecommerce, films, personal use    |
| `/onboarding/experience`    | Skill level         | Beginner, creator, professional or agency            |
| `/onboarding/brand`         | Brand setup         | Optional logo, colours, product and website          |
| `/onboarding/preferences`   | Default preferences | Language, aspect ratio, output type and quality      |
| `/onboarding/first-project` | Guided creation     | Start from prompt, product, image, template or clips |
| `/onboarding/complete`      | Completion          | Suggested next action and starter credits            |

## Onboarding rules

* Maximum three required screens.
* Every optional step must have “Skip.”
* Show progress.
* Let users start with their own media immediately.
* Provide a sample project for users without assets.
* Do not explain every feature upfront.
* Use contextual tips inside the actual editor.

---

# 4. User Dashboard

| Route                  | Page               | Features                                                                         |
| ---------------------- | ------------------ | -------------------------------------------------------------------------------- |
| `/app`                 | Personal dashboard | Continue projects, recent generations, quick actions, templates and credit usage |
| `/app/activity`        | Activity feed      | Generations, exports, comments, approvals and shared activity                    |
| `/app/recent`          | Recent work        | Recently opened projects and assets                                              |
| `/app/favourites`      | Favourites         | Saved projects, assets, templates and prompts                                    |
| `/app/notifications`   | Notifications      | Completed jobs, failures, comments, credits and billing                          |
| `/app/getting-started` | Learning checklist | First generation, first export, brand kit and first project                      |

## Dashboard design

The dashboard should be different for new and returning users.

### New user

* Large “Create your first video” card
* Product-ad workflow
* Animate-image workflow
* Free watermark remover
* Sample templates
* Remaining starter credits

### Returning user

* Continue last project
* Running generation jobs
* Recent assets
* Credit consumption
* Recommended next actions
* Failed jobs requiring attention

---

# 5. Create Hub

| Route                       | Page                 | Features                                                       |
| --------------------------- | -------------------- | -------------------------------------------------------------- |
| `/app/create`               | Create hub           | Searchable workflow selector with personalised recommendations |
| `/app/create/video`         | Video creation entry | Select text, image, reference, product or storyboard workflow  |
| `/app/create/image`         | Image creation entry | Generate, edit, restyle, product scene and background          |
| `/app/create/ad`            | Advertisement entry  | Product, URL, script or template-based advertisement           |
| `/app/create/audio`         | Audio creation entry | Voiceover, music, effects, dubbing or speech cleanup           |
| `/app/create/from-template` | Template creation    | Choose template and supply required inputs                     |
| `/app/create/from-url`      | URL-to-content       | Extract product/site information and create campaign assets    |
| `/app/create/import`        | Import project       | Upload clips, images, audio or supported project package       |

## Create hub categories

```text
Popular
Video
Image
Product Ads
Social Media
Audio
Editing
Free Tools
Automations
```

Every workflow card should show:

* What it creates
* Approximate time
* Credit range
* Input requirements
* Example result
* Beginner/pro label

---

# 6. AI Video Generation Pages

Users should be able to select orientation, model, output count, duration and references, similar to the structured generation controls available in Google Flow. Flow also supports reusable project assets and named character or object references, showing the importance of keeping references attached to the project. ([Google Help][2])e | Features |
|---|---|---|
| `/app/generate/video` | Unified video generator | Prompt, mode, references, model, duration, ratio and outputs |
| `/app/generate/text-to-video` | Text-to-video | Prompt, camera, movement, style, audio and negative prompt |
| `/app/generate/image-to-video` | Image-to-video | Image upload, motion prompt, camera movement and subject lock |
| `/app/generate/reference-to-video` | Reference-to-video | Multiple subject, product, environment and style references |
| `/app/generate/first-last-frame` | First/last frame | Opening and closing frames with transition instructions |
| `/app/generate/video-to-video` | Video transformation | Restyle, replace environment, preserve motion and structure |
| `/app/generate/extend-video` | Video extension | Extend before/after, continuation prompt and frame extraction |
| `/app/generate/motion-transfer` | Motion transfer | Character image plus reference motion video |
| `/app/generate/lip-sync` | Lip-sync | Video, speech/voice, language and expression controls |
| `/app/generate/talking-avatar` | Talking avatar | Character, script, voice, background and framing |
| `/app/generate/effects` | Video effects | Preconfigured viral and cinematic effects |
| `/app/generate/batch` | Batch generation | Prompt variations, multiple models and controlled batches |

## Unified generator layout

### Left panel

* Workflow
* Input media
* Prompt
* References
* Settings

### Centre

* Large preview
* Input crop/position controls
* Generated variations
* Comparison mode

### Right panel

* Model recommendation
* Credit estimate
* Quality/speed selection
* Prompt warnings
* Advanced controls

### Bottom generation bar

* Cost
* Expected duration
* Generate button
* Number of outputs
* Queue status

---

# 7. AI Image Generation Pages

| Route                           | Page                      | Features                                         |
| ------------------------------- | ------------------------- | ------------------------------------------------ |
| `/app/generate/image`           | Unified image generator   | Prompt, references, style, size and model        |
| `/app/generate/text-to-image`   | Text-to-image             | Prompt, style, composition and output count      |
| `/app/generate/image-edit`      | Prompt-based image edit   | Add, remove, replace or modify elements          |
| `/app/generate/product-image`   | Product imagery           | Product upload, scene, background and camera     |
| `/app/generate/background`      | Background generation     | Remove and replace product/image background      |
| `/app/generate/character-sheet` | Character reference sheet | Front, side, expressions and clothing references |
| `/app/generate/storyboard`      | Storyboard imagery        | Convert script into consistent scene frames      |
| `/app/generate/variations`      | Image variations          | Preserve subject while changing scene or style   |
| `/app/generate/upscale-image`   | Image enhancement         | Upscale, denoise, face repair and sharpen        |

---

# 8. Product Advertisement Builder

Marketing-focused platforms increasingly provide dedicated workflows for product videos, URL-to-video, photo-to-video and UGC advertisements rather than exposing only raw generation models. ([Pollo AI][3])e | Features |
|---|---|---|
| `/app/ad-builder` | Advertisement dashboard | Create and manage ad projects |
| `/app/ad-builder/new` | New advertisement | Choose product, URL, uploaded media or blank |
| `/app/ad-builder/product` | Product information | Product images, name, benefits, audience and price |
| `/app/ad-builder/concept` | Concept selection | AI-generated hooks, styles and campaign directions |
| `/app/ad-builder/storyboard` | Storyboard | Scenes, shot descriptions, dialogue and duration |
| `/app/ad-builder/generate` | Scene generation | Generate, compare and approve each scene |
| `/app/ad-builder/edit` | Advertisement editor | Timeline, voice, music, captions, logo and CTA |
| `/app/ad-builder/variants` | Campaign variants | Hooks, offers, languages and aspect ratios |
| `/app/ad-builder/export` | Export package | Reel, Short, landscape, square and WhatsApp versions |

## Product-ad workflow

```text
Upload product
      ↓
Confirm extracted details
      ↓
Choose target audience
      ↓
Select advertisement concept
      ↓
Review storyboard
      ↓
Generate scenes
      ↓
Replace weak scenes
      ↓
Edit final advertisement
      ↓
Export campaign package
```

## Essential advertisement controls

* Keep product unchanged
* Keep packaging text unchanged
* Product visibility percentage
* Target platform
* Offer and MRP
* Website and phone
* Logo safe area
* CTA timing
* Voice language/accent
* Music mood
* Subtitle style
* Legal disclaimer
* Output duration
* Multiple hooks

---

# 9. AI Director and Long-Video Builder

| Route                      | Page                   | Features                                              |
| -------------------------- | ---------------------- | ----------------------------------------------------- |
| `/app/director`            | AI Director            | Describe the complete video outcome                   |
| `/app/director/script`     | Script                 | Generate, import or edit script                       |
| `/app/director/scenes`     | Scene planner          | Divide into scenes and estimate duration              |
| `/app/director/storyboard` | Storyboard             | Visual frame, prompt, camera, dialogue and continuity |
| `/app/director/cast`       | Characters/products    | Attach reusable references                            |
| `/app/director/generate`   | Scene generation board | Generate and approve scenes individually              |
| `/app/director/assembly`   | Automatic assembly     | Join scenes with transitions and audio                |
| `/app/director/review`     | Quality review         | Continuity, audio, product and character checks       |
| `/app/director/export`     | Final export           | Output settings and platform variants                 |

## Scene card features

Each scene should show:

* Scene number
* Target duration
* Storyboard image
* Prompt
* Character references
* Product references
* Camera direction
* Dialogue
* Selected model
* Estimated credit cost
* Generated versions
* Approved version
* Continuity warnings

---

# 10. Multi-Model Comparison

Krea and Higgsfield promote access to multiple video models in one workspace, including side-by-side comparison and refinement. ([Krea][4])e | Features |
|---|---|---|
| `/app/compare` | Comparison setup | One prompt, input and selected models |
| `/app/compare/[id]` | Comparison result | Side-by-side outputs, cost, time and ratings |
| `/app/model-recommender` | Model recommendation | Select outcome and receive model recommendations |
| `/app/model-benchmarks` | Personal benchmarks | User’s previous results grouped by model |

## Comparison criteria

* Prompt adherence
* Product accuracy
* Character consistency
* Motion quality
* Camera control
* Audio quality
* Generation time
* Credit cost
* Resolution
* User rating

The user should be able to select the winning output and send it directly to the editor.

---

# 11. Prompt Studio

| Route                      | Page                | Features                                             |
| -------------------------- | ------------------- | ---------------------------------------------------- |
| `/app/prompts`             | Prompt library      | Saved, recent, favourite and shared prompts          |
| `/app/prompts/new`         | Prompt builder      | Guided prompt creation                               |
| `/app/prompts/[id]`        | Prompt details      | Versions, results, models and variables              |
| `/app/prompt-enhancer`     | Prompt enhancement  | Rewrite for a specific model and workflow            |
| `/app/prompt-checker`      | Prompt preflight    | Dialogue length, complexity, contradictions and cost |
| `/app/prompt-continuation` | Continuation prompt | Analyse previous clip and generate next-scene prompt |
| `/app/prompt-variables`    | Prompt variables    | Reusable character, product and scene tokens         |

## Prompt preflight results

* Number of actions
* Estimated spoken duration
* Camera conflicts
* Product-description conflicts
* Character-description drift
* Unsupported parameters
* Recommended duration
* Recommended model
* Cheaper model alternative
* Estimated generation cost
* Failure-risk score

---

# 12. Video Editor

Adobe’s current browser video editor includes trimming, cutting, text, audio, generated clips, motion controls and timeline operations. This supports making the timeline editor a core workspace rather than a disconnected downloadable utility. ([Adobe Help Center][5])e | Features |
|---|---|---|
| `/app/editor/[projectId]` | Full video editor | Timeline, preview, media, text, audio and export |
| `/app/editor/[projectId]/review` | Review mode | Comments, markers, approvals and comparison |
| `/app/editor/[projectId]/versions` | Version history | Autosaves, named versions and restoration |
| `/app/editor/[projectId]/exports` | Export history | Previous exports, settings and downloads |

## Editor layout

```text
┌────────────────────────────────────────────────────┐
│ Project name     Undo Redo     Credits     Export │
├──────────┬───────────────────────────┬─────────────┤
│ Assets   │                           │ Properties  │
│ Scenes   │       Video preview       │ AI actions  │
│ Text     │                           │ Clip config │
│ Audio    │                           │             │
├──────────┴───────────────────────────┴─────────────┤
│                    Timeline                        │
└────────────────────────────────────────────────────┘
```

## Editor features

### Timeline

* Drag and drop
* Trim
* Split
* Reorder
* Duplicate
* Group
* Lock
* Hide/mute
* Ripple delete
* Timeline zoom
* Snap
* Markers
* Multiple video/audio tracks
* Keyboard shortcuts

### AI actions

* Remove visible watermark
* Extend clip
* Create transition
* Match colour
* Stabilize
* Remove music
* Replace dialogue
* Generate sound effect
* Upscale
* Remove background
* Reframe subject
* Create subtitles
* Repair poor frames

### Text and branding

* Headline overlays
* Animated captions
* Product benefits
* Price
* Offer
* Logo
* CTA
* Website
* Phone number
* Lower thirds
* Safe-area guides

---

# 13. Smart Clip Joiner

| Route                       | Page                | Features                                         |
| --------------------------- | ------------------- | ------------------------------------------------ |
| `/tools/video-joiner`       | Public basic joiner | Upload, reorder and join clips                   |
| `/app/joiner`               | Smart joiner        | Project-based multi-clip joining                 |
| `/app/joiner/[id]`          | Joiner workspace    | Transition repair, audio matching and continuity |
| `/app/joiner/[id]/analysis` | Continuity report   | Visual, audio, product and character consistency |
| `/app/joiner/[id]/export`   | Joiner export       | Quality and format selection                     |

## Smart joiner features

* Automatic clip ordering
* Detect overlapping frames
* Best cut-point detection
* Direct join
* Crossfade
* Motion-matched cut
* Optical-flow bridge
* AI-generated bridge
* Audio crossfade
* Loudness matching
* Colour matching
* Frame-rate normalization
* Resolution normalization
* Duplicate clip detection
* Black-frame detection
* Export validation

---

# 14. Free Watermark Tools

| Route                             | Page                    | Features                                      |
| --------------------------------- | ----------------------- | --------------------------------------------- |
| `/tools/image-watermark-remover`  | Image watermark remover | Single/batch, local processing and comparison |
| `/tools/video-watermark-remover`  | Video watermark remover | Upload, detection, progress and preview       |
| `/tools/gemini-watermark-remover` | SEO-specific page       | Gemini visible watermark workflow             |
| `/tools/veo-watermark-remover`    | SEO-specific page       | Supported visible Veo watermark workflow      |
| `/tools/watermark-checker`        | Detection checker       | Detect known visible watermark profiles       |
| `/tools/batch-watermark-remover`  | Batch tool              | Multiple image processing and ZIP export      |

## Watermark UX

* “Processing stays on this device” indicator where applicable
* Supported/unsupported status before processing
* Before/after slider
* Zoom into processed area
* Preserve original file
* Batch download
* No-watermark-found message
* Failed-sample opt-in submission
* Clear statement that invisible provenance technology is not affected

---

# 15. Additional Free Media Tools

## Video tools

| Route                           | Page             | Features                               |
| ------------------------------- | ---------------- | -------------------------------------- |
| `/tools/video-trimmer`          | Trim video       | Start/end controls and preview         |
| `/tools/video-compressor`       | Compress video   | Target size or quality                 |
| `/tools/video-resizer`          | Resize video     | Social presets and subject positioning |
| `/tools/video-converter`        | Convert video    | MP4, WebM and MOV                      |
| `/tools/video-cropper`          | Crop video       | Ratio presets and free crop            |
| `/tools/video-speed`            | Change speed     | Slow down and accelerate               |
| `/tools/video-loop`             | Loop video       | Seamless loop settings                 |
| `/tools/video-to-gif`           | GIF maker        | Frame rate, size and loop              |
| `/tools/extract-frames`         | Frame extractor  | Start, final or interval frames        |
| `/tools/add-subtitles`          | Subtitle tool    | Upload or automatic transcription      |
| `/tools/add-audio`              | Audio overlay    | Add music or voice                     |
| `/tools/remove-audio`           | Remove audio     | Silent export                          |
| `/tools/extract-audio`          | Extract audio    | MP3/WAV export                         |
| `/tools/remove-music`           | Remove music     | Preserve dialogue where supported      |
| `/tools/video-metadata-remover` | Metadata cleaner | Remove unnecessary metadata            |

## Image tools

| Route                           | Page               | Features                       |
| ------------------------------- | ------------------ | ------------------------------ |
| `/tools/image-compressor`       | Image compression  | Batch and target quality       |
| `/tools/image-resizer`          | Resize image       | Dimensions and social presets  |
| `/tools/image-converter`        | Convert image      | PNG, JPEG, WebP and AVIF       |
| `/tools/background-remover`     | Background removal | Transparent or replacement     |
| `/tools/image-upscaler`         | Upscale image      | Resolution and enhancement     |
| `/tools/product-background`     | Product background | Scene and ecommerce background |
| `/tools/image-metadata-remover` | Metadata cleaner   | Privacy-focused export         |

---

# 16. Audio Studio

| Route                       | Page                | Features                                   |
| --------------------------- | ------------------- | ------------------------------------------ |
| `/app/audio`                | Audio dashboard     | Voice, music, dubbing and recent audio     |
| `/app/audio/voiceover`      | Voiceover           | Script, voice, language and timing         |
| `/app/audio/text-to-speech` | Text-to-speech      | Voice selection and delivery controls      |
| `/app/audio/voice-library`  | Voice library       | Licensed, saved and favourite voices       |
| `/app/audio/voice-clone`    | Voice cloning       | Consent, samples and verification          |
| `/app/audio/dubbing`        | Dubbing             | Video upload, language and speaker mapping |
| `/app/audio/music`          | Music generation    | Mood, duration and intensity               |
| `/app/audio/sound-effects`  | Sound effects       | Prompt, duration and preview               |
| `/app/audio/separation`     | Stem separation     | Dialogue, music and effects                |
| `/app/audio/cleanup`        | Audio cleanup       | Denoise, normalize and enhance             |
| `/app/audio/lip-sync`       | Lip synchronization | Video, speech and language                 |

---

# 17. Projects

Runway uses projects as shared spaces containing sessions, workflows, and assets, with project-level membership and credit tracking. This is a useful model for keeping complex creative work organized. ([Runway][6])e | Features |
|---|---|---|
| `/app/projects` | Projects grid/list | Search, sort, folders, filters and status |
| `/app/projects/new` | New project | Blank, template, product ad, storyboard or import |
| `/app/projects/[id]` | Project overview | Assets, scenes, generations, exports and collaborators |
| `/app/projects/[id]/generations` | Project generations | All generation jobs and versions |
| `/app/projects/[id]/assets` | Project assets | Uploaded and generated media |
| `/app/projects/[id]/storyboard` | Project storyboard | Ordered scenes and prompts |
| `/app/projects/[id]/exports` | Project exports | Download history and export variants |
| `/app/projects/[id]/activity` | Project activity | Changes, comments and approvals |
| `/app/projects/[id]/settings` | Project settings | Name, visibility, members, retention and deletion |
| `/app/projects/trash` | Deleted projects | Restore or permanently delete |

## Project card

* Thumbnail
* Project name
* Type
* Last modified
* Collaborators
* Running jobs
* Storage used
* Export status
* Favourite
* Context menu

---

# 18. Asset Library

Unified asset management is present in current Runway and Firefly workspace designs, reducing repeated uploads and helping users move assets between ideation, generation, and editing. ([Runway][7])e | Features |
|---|---|---|
| `/app/assets` | All assets | Grid/list, filter, search and bulk actions |
| `/app/assets/images` | Images | Uploaded and generated images |
| `/app/assets/videos` | Videos | Uploaded, generated and edited videos |
| `/app/assets/audio` | Audio | Voiceovers, music and uploaded audio |
| `/app/assets/documents` | Documents | Scripts, briefs and product data |
| `/app/assets/uploads` | Uploads | Original uploaded media |
| `/app/assets/generated` | Generated assets | AI-generated outputs |
| `/app/assets/favourites` | Favourite assets | Saved assets |
| `/app/assets/collections` | Collections | Custom groups and folders |
| `/app/assets/[id]` | Asset details | Preview, metadata, history and related projects |
| `/app/assets/trash` | Asset trash | Restore and permanent deletion |

## Asset actions

* Preview
* Rename
* Add tags
* Move to collection
* Add to project
* Use as reference
* Animate
* Edit
* Upscale
* Remove background
* Send to timeline
* Download
* Duplicate
* Share
* Delete

---

# 19. Brand Kits

Brand Kits should organize reusable logos, colours, fonts, product references, locations, images and videos. Runway currently describes brand kits as reusable collections of visual references, while Canva uses brand kits and locked templates to support consistency and approvals. ([Runway][8])e | Features |
|---|---|---|
| `/app/brand-kits` | Brand-kit list | Personal and shared brand kits |
| `/app/brand-kits/new` | Create brand kit | Name, logo, colours and fonts |
| `/app/brand-kits/[id]` | Brand overview | Assets, rules, products and templates |
| `/app/brand-kits/[id]/logos` | Logos | Primary, secondary and icon variants |
| `/app/brand-kits/[id]/colours` | Colours | Brand palette and usage |
| `/app/brand-kits/[id]/fonts` | Fonts | Heading, body and subtitle fonts |
| `/app/brand-kits/[id]/products` | Products | Product references and packaging rules |
| `/app/brand-kits/[id]/guidelines` | Guidelines | Voice, claims, safe areas and prohibited changes |
| `/app/brand-kits/[id]/templates` | Brand templates | Locked reusable designs |

---

# 20. Product Library

| Route                           | Page              | Features                                     |
| ------------------------------- | ----------------- | -------------------------------------------- |
| `/app/products`                 | Product list      | Search, categories, brands and status        |
| `/app/products/new`             | Add product       | Images, information, benefits and rules      |
| `/app/products/[id]`            | Product details   | References, attributes, videos and campaigns |
| `/app/products/[id]/references` | Reference media   | Front, back, sides, label and scale          |
| `/app/products/[id]/claims`     | Approved claims   | Benefits, compliance and prohibited wording  |
| `/app/products/[id]/campaigns`  | Product campaigns | Ads and generated content                    |
| `/app/products/import`          | Bulk import       | CSV, URL or ecommerce platform import        |

## Product profile fields

* Product name
* Brand
* Category
* Description
* Benefits
* Price/MRP
* Website
* CTA
* Reference photographs
* Packaging colours
* Logo
* Label protection
* Dimensions
* Approved claims
* Prohibited alterations
* Target customers
* Available languages

---

# 21. Character and Identity Library

| Route                             | Page              | Features                                  |
| --------------------------------- | ----------------- | ----------------------------------------- |
| `/app/characters`                 | Character library | Saved characters and avatars              |
| `/app/characters/new`             | Create character  | Images, appearance and voice              |
| `/app/characters/[id]`            | Character profile | References, description and usage history |
| `/app/characters/[id]/references` | Reference set     | Front, side, full body and expressions    |
| `/app/characters/[id]/wardrobe`   | Wardrobe          | Reusable clothing and accessories         |
| `/app/characters/[id]/voice`      | Voice             | Authorized linked voice                   |
| `/app/characters/[id]/consent`    | Consent           | Authorization and usage restrictions      |
| `/app/avatar`                     | Personal avatar   | Create and manage own avatar              |

---

# 22. Templates and Workflows

Node-based workflows allow users to chain generation, editing, enhancement, and output steps into reusable pipelines. Krea and Runway both currently support node-oriented creative workflows. ([Krea][9])e | Features |
|---|---|---|
| `/app/templates` | Template library | Search by industry, format and objective |
| `/app/templates/[id]` | Template preview | Preview, inputs, cost and outputs |
| `/app/templates/saved` | Saved templates | Favourites and recently used |
| `/app/templates/mine` | My templates | User-created templates |
| `/app/templates/create` | Template creator | Convert project into reusable template |
| `/app/workflows` | Workflow library | Saved automation workflows |
| `/app/workflows/new` | Workflow builder | Node-based pipeline creation |
| `/app/workflows/[id]` | Workflow editor | Nodes, variables, testing and versions |
| `/app/workflows/runs` | Workflow runs | Current and previous executions |

## Example workflow

```text
Upload product
   ↓
Remove background
   ↓
Generate product scene
   ↓
Animate scene
   ↓
Add voiceover
   ↓
Add subtitles
   ↓
Resize to 9:16
   ↓
Export
```

---

# 23. Generation History and Job Tracking

| Route                        | Page               | Features                                          |
| ---------------------------- | ------------------ | ------------------------------------------------- |
| `/app/generations`           | Generation history | All image, video, audio and processing jobs       |
| `/app/generations/running`   | Active jobs        | Progress, queue position and cancel               |
| `/app/generations/completed` | Completed jobs     | Results, cost and actions                         |
| `/app/generations/failed`    | Failed jobs        | Error explanation, refund and retry               |
| `/app/generations/[id]`      | Job detail         | Prompt, settings, model, cost, inputs and outputs |

## Job card

* Thumbnail
* Status
* Model
* Workflow
* Submitted time
* Estimated completion
* Credits reserved
* Progress
* Cancel
* Open project

## Failed job experience

Never show only “Generation failed.”

Show:

* Plain-language reason
* Whether credits were refunded
* Suggested correction
* Retry button
* Change model button
* Contact support button
* Technical details in expandable area

---

# 24. Export and Download Centre

| Route               | Page           | Features                                 |
| ------------------- | -------------- | ---------------------------------------- |
| `/app/exports`      | Export centre  | Running, completed and failed exports    |
| `/app/exports/new`  | Export setup   | Format, resolution, ratio and quality    |
| `/app/exports/[id]` | Export details | Progress, settings and validation report |
| `/app/downloads`    | Downloads      | Generated files and expiration dates     |

## Export presets

* Instagram Reel
* Instagram Post
* YouTube Short
* YouTube landscape
* Facebook video
* LinkedIn video
* WhatsApp Status
* Amazon product video
* Flipkart product video
* Website hero video
* Custom dimensions

## Export quality report

* Duration
* Resolution
* Frame rate
* Codec
* File size
* Audio status
* Subtitle status
* Safe-area validation
* Black-frame check
* Corrupt-frame check
* Download expiry

---

# 25. Publishing and Content Calendar

Canva currently combines creation, collaboration, scheduling, publishing, and social content management, showing the value of extending the workflow beyond download. ([Canva][10])e | Features |
|---|---|---|
| `/app/publish` | Publishing dashboard | Connected accounts and scheduled content |
| `/app/publish/new` | New publication | Asset, platform, caption and schedule |
| `/app/calendar` | Content calendar | Month/week view and campaign status |
| `/app/social-accounts` | Connected accounts | Connect and manage supported platforms |
| `/app/campaigns` | Campaign overview | Group related videos and posts |
| `/app/campaigns/[id]` | Campaign detail | Assets, schedule, channels and performance |

Phase 3 or later.

---

# 26. Collaboration and Workspaces

Shared workspaces and role-based access are established patterns in current creative platforms. Runway supports Admin, Editor, Billing Admin, and Viewer-style workspace access, with project-level membership controlling asset visibility. ([Runway][11])e | Features |
|---|---|---|
| `/app/workspaces` | Workspace switcher | Personal and team workspaces |
| `/app/workspaces/new` | Create workspace | Name, industry and plan |
| `/app/workspace/members` | Members | Invite, remove and change roles |
| `/app/workspace/projects` | Shared projects | Team project access |
| `/app/workspace/assets` | Shared assets | Workspace media library |
| `/app/workspace/brands` | Shared brands | Team brand kits |
| `/app/workspace/billing` | Workspace billing | Shared credits, plan and invoices |
| `/app/workspace/settings` | Workspace settings | Name, defaults, permissions and deletion |

## User-facing roles

| Role            | Capability                                 |
| --------------- | ------------------------------------------ |
| Owner           | Full workspace and billing control         |
| Admin           | Members, projects, settings and generation |
| Editor          | Generate and edit                          |
| Reviewer        | Comment and approve                        |
| Viewer          | View and download allowed assets           |
| Billing manager | Billing and invoices only                  |

---

# 27. Reviews, Comments and Approvals

| Route               | Page               | Features                                          |
| ------------------- | ------------------ | ------------------------------------------------- |
| `/review/[token]`   | Public review link | View, comment and approve without full account    |
| `/app/reviews`      | Review dashboard   | Pending reviews and approvals                     |
| `/app/reviews/[id]` | Review detail      | Media, timestamp comments and version comparison  |
| `/app/approvals`    | Approval queue     | Awaiting approval, approved and changes requested |

## Review features

* Frame-specific comments
* Timeline comments
* Draw annotations
* Mention collaborators
* Approve
* Request changes
* Compare versions
* Download permission
* Expiry and password
* Client branding

---

# 28. Credits and Usage

| Route                  | Page             | Features                                             |
| ---------------------- | ---------------- | ---------------------------------------------------- |
| `/app/credits`         | Credit dashboard | Balance, included credits and usage forecast         |
| `/app/credits/history` | Credit ledger    | Purchases, grants, reservations, charges and refunds |
| `/app/credits/buy`     | Buy credits      | Credit packages and payment                          |
| `/app/usage`           | Usage analytics  | Usage by model, project, feature and member          |
| `/app/cost-estimator`  | Cost estimator   | Estimate project cost before generation              |

## Credit UX

Every paid action must display:

* Credits required
* Current balance
* Estimated provider time
* Refund policy
* Model alternative
* Cheaper option
* Quality difference
* Confirmation for expensive jobs

---

# 29. Plans, Billing and Invoices

| Route                          | Page               | Features                                          |
| ------------------------------ | ------------------ | ------------------------------------------------- |
| `/app/billing`                 | Billing overview   | Current plan, credits, payment method and renewal |
| `/app/billing/plans`           | Plans              | Compare and upgrade                               |
| `/app/billing/subscription`    | Subscription       | Renewal, change plan, cancel and pause            |
| `/app/billing/payment-methods` | Payment methods    | Add, remove and default                           |
| `/app/billing/transactions`    | Transactions       | Purchases, refunds and status                     |
| `/app/billing/invoices`        | Invoices           | View and download PDFs                            |
| `/app/billing/invoices/[id]`   | Invoice detail     | Items, tax and payment                            |
| `/app/billing/coupons`         | Coupon entry       | Apply promotional code                            |
| `/app/billing/byok`            | Bring your own key | Connect supported external providers              |

## Upgrade experience

Upgrade prompts should appear only when relevant:

* User selects premium model
* User reaches project limit
* User requests 1080p/4K
* User requests commercial feature
* User requests large batch
* User adds team member

Avoid blocking users with upgrade modals while they are still learning.

---

# 30. Referrals, Rewards and Affiliates

| Route             | Page                | Features                                     |
| ----------------- | ------------------- | -------------------------------------------- |
| `/app/rewards`    | Rewards dashboard   | Earned credits and available campaigns       |
| `/app/referrals`  | Referral programme  | Referral link, signups and rewards           |
| `/app/affiliate`  | Affiliate dashboard | Applications, links, conversions and payouts |
| `/app/promotions` | Promotions          | Active offers and eligibility                |

---

# 31. Developer and API Pages

| Route                     | Page                     | Features                                |
| ------------------------- | ------------------------ | --------------------------------------- |
| `/app/developer`          | Developer dashboard      | API usage, applications and quick start |
| `/app/developer/api-keys` | API keys                 | Create, name, restrict and revoke       |
| `/app/developer/webhooks` | Webhooks                 | URL, events, secret and logs            |
| `/app/developer/usage`    | API usage                | Requests, credits, errors and limits    |
| `/app/developer/logs`     | Request logs             | Status, latency and response            |
| `/docs/api`               | Public API documentation | Authentication, endpoints and examples  |
| `/docs/sdks`              | SDK documentation        | JavaScript and other supported SDKs     |

Phase 3.

---

# 32. Account Settings

| Route                           | Page              | Features                                            |
| ------------------------------- | ----------------- | --------------------------------------------------- |
| `/app/settings/profile`         | Profile           | Name, photo, profession and language                |
| `/app/settings/account`         | Account           | Email and account status                            |
| `/app/settings/security`        | Security          | Password, 2FA, sessions and devices                 |
| `/app/settings/preferences`     | Preferences       | Defaults for model, ratio, language and export      |
| `/app/settings/notifications`   | Notifications     | Email, browser and in-app controls                  |
| `/app/settings/privacy`         | Privacy           | Training preferences, retention and visibility      |
| `/app/settings/data`            | Data management   | Export or delete account data                       |
| `/app/settings/connected-apps`  | Connected apps    | Social, ecommerce and storage                       |
| `/app/settings/api-connections` | Personal API keys | BYOK provider credentials                           |
| `/app/settings/accessibility`   | Accessibility     | Motion, contrast, captions and keyboard preferences |

---

# 33. Help and Support

| Route                   | Page                    | Features                              |
| ----------------------- | ----------------------- | ------------------------------------- |
| `/help`                 | Help centre             | Search, categories and popular guides |
| `/help/getting-started` | Getting started         | First project and generation          |
| `/help/generation`      | Generation help         | Models, prompts and failures          |
| `/help/editing`         | Editing help            | Timeline and export                   |
| `/help/billing`         | Billing help            | Credits, plans and refunds            |
| `/help/safety`          | Safety help             | Consent and acceptable use            |
| `/app/support`          | Support dashboard       | Existing tickets and contact options  |
| `/app/support/new`      | New support ticket      | Category, project, job and attachment |
| `/app/support/[id]`     | Ticket conversation     | Messages and resolution               |
| `/app/feedback`         | Feedback                | Feature request, bug and rating       |
| `/app/report-problem`   | Report generation issue | Attach exact job and sample           |

## Contextual support

Every failed generation, payment, export or upload should have a direct support link that automatically attaches:

* Job ID
* Model
* Browser
* Error category
* Timestamp
* Relevant non-sensitive logs

---

# 34. Legal, Privacy and Trust Pages

| Route             | Page                   | Features                                |
| ----------------- | ---------------------- | --------------------------------------- |
| `/terms`          | Terms of service       | Platform usage terms                    |
| `/privacy`        | Privacy policy         | Processing and retention                |
| `/acceptable-use` | Acceptable-use policy  | Prohibited generation and media usage   |
| `/copyright`      | Copyright policy       | Reporting and takedown process          |
| `/consent-policy` | Face and voice consent | Authorization requirements              |
| `/refund-policy`  | Refund policy          | Failed jobs, credits and payments       |
| `/cookie-policy`  | Cookie policy          | Tracking and choices                    |
| `/licenses`       | Open-source licences   | Required notices                        |
| `/security`       | Security overview      | Data protection and infrastructure      |
| `/responsible-ai` | Responsible AI         | Disclosure and content guidance         |
| `/data-request`   | Privacy request        | Export or deletion request              |
| `/report-abuse`   | Abuse report           | Fraud, impersonation or harmful content |

---

# 35. Error and System-State Pages

| Route                     | Page                  | Features                                      |
| ------------------------- | --------------------- | --------------------------------------------- |
| `/404`                    | Not found             | Search, recent projects and home link         |
| `/500`                    | Application error     | Retry and support link                        |
| `/offline`                | Offline               | Connection status and locally available tools |
| `/maintenance`            | Maintenance           | Affected services and updates                 |
| `/unsupported-browser`    | Browser compatibility | Requirements and alternatives                 |
| `/storage-full`           | Storage limit         | Cleanup and upgrade options                   |
| `/credits-required`       | Insufficient credits  | Cost, packages and cheaper alternatives       |
| `/generation-unavailable` | Provider unavailable  | Alternative model and saved prompt            |
| `/upload-failed`          | Upload failure        | Resume, retry and file requirements           |
| `/payment-failed`         | Payment failure       | Cause, retry and alternate payment method     |

---

# Recommended User Navigation Structure

```text
Home

Create
├── Video
├── Image
├── Product Ad
├── AI Director
├── Audio
└── Model Comparison

Projects
├── All Projects
├── Shared
├── Favourites
└── Trash

Assets
├── Images
├── Videos
├── Audio
├── Collections
└── Uploads

Templates
├── Product Ads
├── Social Media
├── Storyboards
├── Ecommerce
└── My Templates

Brand
├── Brand Kits
├── Products
├── Characters
└── Voices

Tools
├── Watermark Tools
├── Video Tools
├── Image Tools
└── Audio Tools
```

---

# UX Requirements Across Every Page

## 1. Task-first, not model-first

Bad:

```text
Kling 3
Seedance 2
Veo 3.1
Wan
Hailuo
```

Better:

```text
Create a product advertisement
Animate a product photo
Create a talking presenter
Continue a video
Join AI clips
```

Show model choice inside advanced settings.

---

## 2. Beginner and Professional modes

### Beginner mode

* Recommended model selected automatically
* Only essential settings
* Plain-language labels
* Template suggestions
* Automatic prompt improvement

### Professional mode

* Full model controls
* Seed/reference options
* Negative prompt
* Camera controls
* Resolution
* FPS
* Advanced audio
* API/provider details where appropriate

---

## 3. Universal generation dock

A consistent bottom or side dock should appear throughout creation pages:

```text
Prompt | References | Model | Settings | Cost | Generate
```

The user should not learn a different interface for every model.

---

## 4. Never hide the cost

Before every generation display:

```text
Estimated cost: 120 credits
Balance after generation: 680 credits
Estimated completion: 2–4 minutes
```

Show a cheaper recommended option when relevant.

---

## 5. Preserve every input

If generation fails:

* Keep the prompt
* Keep uploaded references
* Keep settings
* Keep selected model
* Restore reserved credits
* Offer retry or alternate model

---

## 6. Job tray

A persistent job tray should remain accessible from every page:

```text
3 jobs running
1 completed
1 needs attention
```

Users should be free to continue working while generation runs.

---

## 7. Version history

Every generation and edit should preserve:

* Original input
* Prompt version
* Settings
* Model
* Output
* Edits
* Export

Users should be able to return to any previous version.

---

## 8. Mobile UX

Mobile should prioritize:

* Generate
* Upload
* Review
* Approve
* Download
* Comment
* Check jobs

The full multi-track editor can use a simplified mobile timeline rather than forcing the desktop layout into a small screen.

Use:

* Bottom navigation
* Bottom sheets
* Full-screen preview
* Swipe between outputs
* Large upload targets
* One primary action per screen

---

## 9. Accessibility

* Keyboard navigation
* Visible focus states
* Screen-reader labels
* Captions on tutorials
* Reduced-motion mode
* Sufficient contrast
* Do not communicate status only through colour
* Error summary at top of forms

---

## 10. Empty states

Never show a blank page.

For example, an empty Projects page should offer:

```text
Create Product Ad
Animate an Image
Start Blank Project
Try a Sample Project
Import Clips
```

---

# Recommended Page Count by Phase

| Phase              |               User-facing pages |
| ------------------ | ------------------------------: |
| MVP                |                           30–35 |
| Initial production |                           50–60 |
| Growth version     |                           75–90 |
| Full platform      | 100+ routes including SEO tools |

# Essential MVP User Pages

| Priority | Page                    |
| -------: | ----------------------- |
|        1 | Homepage                |
|        2 | Signup/login            |
|        3 | Onboarding              |
|        4 | User dashboard          |
|        5 | Create hub              |
|        6 | Unified video generator |
|        7 | Image-to-video          |
|        8 | Text-to-video           |
|        9 | Unified image generator |
|       10 | Product-ad builder      |
|       11 | Project list            |
|       12 | Project detail          |
|       13 | Asset library           |
|       14 | Generation history      |
|       15 | Job detail              |
|       16 | Smart clip joiner       |
|       17 | Video editor            |
|       18 | Image watermark remover |
|       19 | Video watermark remover |
|       20 | Free tools directory    |
|       21 | Model directory         |
|       22 | Template library        |
|       23 | Brand kits              |
|       24 | Product library         |
|       25 | Credit dashboard        |
|       26 | Buy credits             |
|       27 | Pricing/plans           |
|       28 | Billing and invoices    |
|       29 | Account settings        |
|       30 | Help/support            |
|       31 | Legal and privacy       |
|       32 | Error/status pages      |

The best initial experience is a **single project workspace** where users can generate, compare, edit, join, brand, and export without repeatedly downloading and re-uploading their media.

[1]: https://helpx.adobe.com/in/firefly/web/get-started/access-the-app/firefly-workspace-overview.html?utm_source=chatgpt.com "Firefly workspace overview"
[2]: https://support.google.com/flow/answer/16353334?co=GENIE.Platform%3DAndroid&hl=en&utm_source=chatgpt.com "Create videos in Google Flow - Android"
[3]: https://pollo.ai/m/makeugc?utm_source=chatgpt.com "MakeUGC AI Video Generator"
[4]: https://www.krea.ai/features/ai-video-generator?utm_source=chatgpt.com "Free AI Video Generator - Text to Video & Image to Video"
[5]: https://helpx.adobe.com/in/firefly/web/firefly-video-editor/about-firefly-video-editor/about-firefly-video-editor.html?utm_source=chatgpt.com "About Firefly video editor (beta)"
[6]: https://help.runwayml.com/hc/en-us/articles/52474899121555?utm_source=chatgpt.com "Introduction to Projects"
[7]: https://help.runwayml.com/hc/en-us/articles/24298206897043-Navigating-Runway?utm_source=chatgpt.com "Navigating Runway"
[8]: https://help.runwayml.com/hc/en-us/articles/47057921993491-Brand-Kits-for-Enterprises?utm_source=chatgpt.com "Brand Kits for Enterprises"
[9]: https://www.krea.ai/features/nodes?utm_source=chatgpt.com "AI Image and Video Node Workflows"
[10]: https://www.canva.com/social-media/?utm_source=chatgpt.com "Design Amazing Social Media Graphics and Content with ..."
[11]: https://help.runwayml.com/hc/en-us/articles/26120892253843-Introduction-to-workspaces?utm_source=chatgpt.com "Introduction to workspaces"
