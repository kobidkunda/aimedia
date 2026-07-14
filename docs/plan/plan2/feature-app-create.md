/app/create — Complete Product Design and Feature Specification

The entire /app/create area should behave as one connected creative workspace, not as separate tools with different interfaces.

The uploaded design system should remain consistent throughout:

Indigo #533AFD for the single primary action
Deep navy #0D253D and #1C1E54 for video, preview and editor surfaces
White and cool off-white working areas
Cream feature surfaces for recommendations and upgrade guidance
Thin editorial headings using Inter 300 as the practical Sohne substitute
Pill-shaped actions
Tabular figures for credits, duration, dimensions and costs
Subtle borders and limited shadows
Marketing gradients should appear only in onboarding, empty states and upgrade moments—not throughout the working interface
1. Complete /app/create Route Structure
/app/create
├── /blank
├── /from-template
├── /from-url
├── /import
├── /batch
├── /compare
│
├── /video
│   ├── /text-to-video
│   ├── /image-to-video
│   ├── /reference-to-video
│   ├── /first-last-frame
│   ├── /video-to-video
│   ├── /extend
│   ├── /motion-transfer
│   ├── /lip-sync
│   ├── /avatar
│   └── /effects
│
├── /image
│   ├── /text-to-image
│   ├── /edit
│   ├── /product
│   ├── /background
│   ├── /variations
│   ├── /character-sheet
│   ├── /storyboard
│   └── /upscale
│
├── /audio
│   ├── /voiceover
│   ├── /text-to-speech
│   ├── /dubbing
│   ├── /music
│   ├── /sound-effects
│   ├── /cleanup
│   └── /separation
│
├── /ad
│   ├── /new
│   ├── /product
│   ├── /campaign
│   ├── /concepts
│   ├── /storyboard
│   ├── /generate
│   ├── /edit
│   ├── /variants
│   └── /export
│
├── /editor
├── /join
├── /watermark
│   ├── /image
│   └── /video
│
└── /workflow
2. Shared Create Workspace Shell

Every /app/create/* page should use the same application shell.

2.1 Top bar

The top bar contains:

Back button
Breadcrumb
Editable project name
Project type
Autosave state
Last saved time
Undo
Redo
Version history
Collaborator avatars
Comments
Job tray
Credit balance
Notifications
Help
Profile menu
Primary contextual action

Example:

← Projects / Product Campaign

Summer Product Advertisement
Saved 12 seconds ago

Undo  Redo  Versions  Comments  12,450 credits  Generate
2.2 Left navigation rail

The left rail remains consistent:

Create
├── Video
├── Image
├── Product Ad
├── Audio
├── Editor
├── Join Clips
├── Watermark
├── Compare
└── Workflow

Secondary items:

Assets
Brand kit
Products
Characters
Templates
History
2.3 Main workspace

The centre area changes by tool but follows one rule:

Input creation pages use configuration + preview
Editors use canvas + timeline
Guided workflows use a stepper + focused workspace
Comparison pages use side-by-side outputs
Tools use upload + result comparison
2.4 Right inspector

The right inspector contains contextual information:

Selected object settings
Model recommendation
Credit estimate
Generation duration estimate
Output configuration
Quality warnings
Brand compliance
Product consistency
File metadata
Advanced settings

The inspector can collapse to give the canvas more space.

2.5 Persistent bottom job tray

The job tray must be accessible from every create page.

Collapsed:

3 jobs
2 processing · 1 ready

Expanded:

Output thumbnail
Workflow
Model
Progress
Queue position
Estimated completion
Credits reserved
Cancel
Open result
Retry
Report problem
2.6 Universal generation footer

Every generation page should use a consistent footer:

Model: Recommended
Outputs: 4
Estimated cost: 240 credits
Balance after: 12,210
Estimated time: 2–4 minutes

[Generate]

Never hide cost until after the user clicks.

3. /app/create — Main Create Hub
Purpose

Help users choose a goal without requiring them to understand AI models or technical terminology.

Layout
Header
What would you like to create today?

Below:

Search all workflows
Upload media shortcut
Recent project shortcut
Starter prompt input
Recommended action
Primary workflow cards
Create Product Advertisement
Generate Video
Animate Image
Generate Product Image
Edit Video
Join AI Clips
Create Voiceover
Remove Watermark

Each workflow card includes:

Animated preview
One-line outcome
Required input
Estimated time
Typical credits
Beginner or Professional label
Supported output formats
Continue button
Personalised sections
Continue where you left off
Recommended for you
Trending templates
Recently used tools
Brand-specific workflows
Free utilities
New capabilities
Empty state

For a new user:

Start with one product image

Upload your product and create:
• Product photographs
• Short advertisements
• Social posts
• Marketplace content
Small UX details
Hover previews must not autoplay with sound
Cards must show approximate credit ranges
“Recommended” must explain why
Recently used workflows appear first
Premium workflows have a visible icon before opening
Do not open an upgrade modal merely by opening a card
4. /app/create/blank
Purpose

Start an empty project without using a template.

Modules
Project setup
Project name
Workspace
Project type
Default aspect ratio
Default duration
Frame rate
Default export format
Brand kit
Product profile
Team members
Storage location
Retention period
Starting method
Upload assets
Start with prompt
Start with storyboard
Open blank editor
Import project
Add generated content later
Project presets
Social video
Product advertisement
YouTube video
Website hero
Product photography
Blank canvas
Primary action
Create Project
5. /app/create/from-template
Purpose

Create a project using an existing workflow or design template.

Modules
Template search
Keyword search
Industry
Goal
Platform
Duration
Aspect ratio
Media type
Language
Free/Premium
Beginner/Advanced
Brand compatible
Template card
Preview video/image
Template name
Required inputs
Number of scenes
Output duration
Estimated credits
Editing complexity
Supported ratios
Usage count
Rating
Save
Use template
Template detail drawer
Full preview
Scene list
Editable elements
Locked elements
Required product assets
Required logo or brand kit
Model requirements
Credit range
Expected processing time
Example exports
Reviews
Related templates
Start flow
Choose workspace
Choose project name
Choose brand kit
Choose product
Select output ratios
Confirm estimated cost
6. /app/create/from-url
Purpose

Create media from a product, ecommerce or website URL.

URL input
URL field
Paste-from-clipboard
Recent URLs
Supported website indication
Privacy explanation
Extraction modules

The system extracts:

Product title
Product images
Description
Price
MRP
Offer
Features
Benefits
Colours
Brand
Logo
Product category
Reviews
Existing media
Website CTA
Contact information
Review screen

Every extracted item must be editable.

Display:

Extracted from website
✓ Product name
✓ 6 product images
✓ Price
✓ 4 benefits
! Logo needs confirmation
! Product dimensions not found
Creation choices
Product advertisement
Product video
Product photographs
Social campaign
Marketplace images
Storyboard
Website hero
Safety
Do not invent product claims
Require confirmation of price
Require confirmation of certifications
Require permission confirmation
Store source URL and extraction date
7. /app/create/import
Purpose

Import existing assets or projects.

Import sources
Local files
Google Drive
Dropbox
OneDrive
Existing workspace
Public URL
ZIP project
Supported editor project
Cloud storage
Supported content
Video
Image
Audio
Subtitle
Script
PDF brief
Brand assets
Project archive
Upload manager
Multiple files
Folder upload
Drag-and-drop
Resume upload
Pause
Retry
Cancel
Duplicate detection
Filename conflict handling
File preview
Upload speed
Remaining time
Validation

Show:

Format
File size
Resolution
Duration
Frame rate
Codec
Audio tracks
Transparency
Malware scan
Upload checksum
Post-import options
Add to new project
Add to existing project
Open in editor
Create advertisement
Join videos
Generate variations
Organize into collection
8. /app/create/batch
Purpose

Create many related outputs from multiple products, prompts or input rows.

Input methods
Spreadsheet upload
CSV
Manual rows
Product library selection
Folder of images
API dataset
Duplicate existing project
Batch table

Columns:

Row number
Product
Input image
Prompt
Template
Model
Ratio
Output count
Estimated cost
Validation
Status
Batch actions
Add row
Duplicate row
Apply setting to all
Apply prompt to selected
Change model for selected
Remove invalid rows
Import CSV
Export CSV
Save batch preset
Validation summary
100 rows
92 ready
5 missing images
2 invalid URLs
1 insufficient permission
Generation control
Maximum concurrent jobs
Priority
Schedule time
Stop on error
Continue on error
Automatic fallback
Notify on completion
Result management
Grid
Table
Compare
Approve
Reject
Regenerate selected
Download selected
ZIP export
Add all to project
9. /app/create/compare
Purpose

Run one input through multiple models or settings.

Setup panel
Workflow
Prompt
Input media
Models
Number of outputs per model
Shared settings
Model-specific settings
Maximum budget
Comparison criteria
Comparison workspace

Each result displays:

Model
Provider
Generation time
Credit cost
Resolution
Duration
Prompt
Output
User rating
Product accuracy
Motion quality
Prompt adherence
Character consistency
Comparison modes
Side by side
Overlay
Before/after
Frame sync
Zoom sync
Audio sync
Blind test
Fullscreen
Actions
Select winner
Add winner to project
Regenerate one model
Modify prompt
Save benchmark
Send to editor
Download
Share comparison
10. Video Creation Pages
10.1 /app/create/video
Purpose

Video workflow landing page.

Modules
Video workflow selector
Recent video generations
Upload reference
Starter prompt
Recommended model
Template recommendations
Model availability
Queue status
Credit estimate
Workflow cards
Text to video
Image to video
Reference to video
First/last frame
Transform video
Extend video
Motion transfer
Lip sync
Talking avatar
Video effects
10.2 /app/create/video/text-to-video
Input modules
Prompt composer
Main prompt
Prompt enhancement
Prompt templates
Prompt history
Negative prompt
Scene description
Subject
Action
Environment
Camera
Lighting
Mood
Style
Time of day
Weather
Dialogue
Audio direction
Model selection
Recommended model
Quality-first
Speed-first
Budget-first
Model comparison
Model limitations
Availability
Current queue
Output controls
Aspect ratio
Duration
Resolution
Frame rate
Number of outputs
Seed
Creativity
Guidance
Motion intensity
Camera intensity
Loop
Native audio
Safety level
Preview area

Before generation:

Prompt visual summary
Storyboard preview
Estimated motion
Settings summary

After generation:

Video player
Variation carousel
Comparison
Frame extraction
Metadata
Quality report
Result actions
Download
Extend
Create variation
Send to editor
Add to project
Generate sound
Generate subtitles
Create next shot
Report issue
10.3 /app/create/video/image-to-video
Inputs
Source image
Crop
Image positioning
Subject selection
Motion region
Protected region
Start frame
Motion prompt
Camera movement
Background movement
Subject movement
Facial animation
Product lock
Logo lock
Text lock
Motion presets
Slow push-in
Orbit
Pan left/right
Tilt
Dolly
Product turntable
Floating
Parallax
Handheld
Cinematic reveal
Macro movement
Static camera
Image quality checks
Resolution
Blur
Compression
Face quality
Product visibility
Text readability
Transparency
Unsupported dimensions
Output actions
Compare motion presets
Generate continuation
Extract ending frame
Add audio
Add to storyboard
Send to editor
10.4 /app/create/video/reference-to-video
Reference types
Character
Product
Object
Clothing
Environment
Style
Camera
Previous scene
Reference manager

Each reference has:

Name
Type
Weight
Priority
Crop
Protected details
Allowed changes
Prohibited changes
Usage consent
Source project
Consistency controls
Character identity strength
Product identity strength
Environment consistency
Clothing lock
Colour lock
Logo lock
Face lock
Composition flexibility
Conflict detection

Warn when references conflict:

Character reference uses red clothing.
Prompt requests blue clothing.

Choose:
• Keep reference clothing
• Follow prompt
• Create controlled variation
10.5 /app/create/video/first-last-frame
Inputs
First frame
Last frame
Optional middle reference
Transition prompt
Subject continuity
Camera continuity
Object movement
Environmental change
Duration
Frame tools
Generate first frame
Generate last frame
Upload frame
Extract from existing video
Edit frame
Match dimensions
Match colour
Match subject scale
Continuity analysis
Subject match
Product match
Lighting match
Camera angle
Colour
Background
Motion complexity
10.6 /app/create/video/video-to-video
Inputs
Source video
Style prompt
Reference image
Mask
Preserve motion
Preserve camera
Preserve face
Preserve product
Replace background
Replace subject
Restyle intensity
Processing modes
Full restyle
Background replacement
Object replacement
Character replacement
Weather change
Time-of-day change
Artistic style
Product insertion
Clothing change
Source controls
Trim range
Frame rate
Audio handling
Stabilization
Crop
Motion analysis
Scene detection
10.7 /app/create/video/extend
Inputs
Existing video
Extend before
Extend after
Target duration
Continuation prompt
Reference ending frame
New action
New dialogue
Camera continuation
Audio continuation
Continuity modules
Last-frame analysis
Character continuity
Product continuity
Motion direction
Camera velocity
Lighting match
Audio match
Timeline preview

Display:

Original clip | Generated extension | Optional second extension
10.8 /app/create/video/motion-transfer
Inputs
Source character or product image
Motion reference video
Motion range
Body mapping
Face mapping
Hand mapping
Camera preservation
Background handling
Controls
Motion strength
Expression strength
Subject scale
Pose smoothing
Face preservation
Clothing preservation
Loop
Motion cleanup
Quality warnings
Hidden body parts
Excessive camera shake
Low-resolution subject
Mismatched body proportions
Motion outside frame
10.9 /app/create/video/lip-sync
Inputs
Source video
Audio upload
Text-to-speech
Speaker selection
Language
Voice
Mouth region
Face selection
Timing offset
Controls
Lip strength
Expression
Blink
Head motion
Preserve original audio
Replace original audio
Background audio
Noise reduction
Mouth detail enhancement
Multi-speaker support
Detect speakers
Assign voices
Set dialogue ranges
Preview per speaker
Correct speaker timing
10.10 /app/create/video/avatar
Inputs
Avatar selection
Create avatar
Script
Voice
Language
Background
Outfit
Framing
Camera
Gesture style
Avatar types
Personal avatar
Stock presenter
Product presenter
Illustrated character
Brand mascot
Uploaded talking portrait
Script controls
Scene breaks
Pronunciation
Pauses
Emphasis
Emotion
Speaking speed
Captions
Consent
Identity confirmation
Voice consent
Usage rights
Restricted-content notice
10.11 /app/create/video/effects
Effect categories
Cinematic
Product reveal
Transformation
Environment
Camera
Social trend
Seasonal
Stylized
Character
Brand
Effect card
Preview
Required input
Duration
Model
Cost
Editable prompt
Intensity
Compatibility
Effect customization
Subject
Environment
Colour
Intensity
Timing
Camera
Text
Sound
11. Image Creation Pages
11.1 /app/create/image
Modules
Image workflow selector
Prompt bar
Reference upload
Recent outputs
Product image shortcut
Editing shortcut
Template recommendations
Model recommendations
11.2 /app/create/image/text-to-image
Prompt modules
Main prompt
Enhance
Rewrite
Prompt templates
Negative prompt
Subject
Environment
Composition
Lens
Lighting
Colour palette
Style
Texture
Text in image
Output settings
Model
Aspect ratio
Width
Height
Number of images
Quality
Seed
Creativity
Guidance
Transparent background
Safety level
Result actions
Edit
Upscale
Animate
Remove background
Create variation
Add to product
Add to project
Download
11.3 /app/create/image/edit
Editing modes
Add object
Remove object
Replace object
Expand image
Change background
Change clothing
Restyle
Relight
Recolour
Repair face
Correct text
Tools
Brush
Eraser
Lasso
Rectangle
Subject detection
Object selection
Invert mask
Feather
Mask strength
Before/after
Prompt
Edit instruction
Protected objects
Allowed changes
Variation strength
Number of results
11.4 /app/create/image/product
Product input
Front image
Back image
Left
Right
Top
Bottom
Packaging close-up
Scale reference
Logo
Label
Product lock
Shape lock
Colour lock
Logo lock
Label lock
Size proportion
Material
Transparency
Cap/lid
Product contents
Scene settings
Studio
Lifestyle
Ecommerce
Retail shelf
Ingredient
Premium
Seasonal
Social advertisement
Transparent background
Camera settings
Front
Three-quarter
Macro
Top-down
Low angle
Floating
Group composition
Hero shot
Output requirements
Marketplace-compliant
White background
Shadow level
Reflection
Margin
Product coverage percentage
Output size
11.5 /app/create/image/background
Inputs
Image
Automatic subject detection
Manual correction
Background prompt
Reference background
Background colour
Modes
Remove only
Transparent
Solid colour
Gradient
Generated scene
Blur existing
Replace existing
Extend background
Refinement
Edge quality
Hair detail
Transparent object
Shadow
Reflection
Colour spill
Subject lighting match
Depth blur
11.6 /app/create/image/variations
Variation controls
Preserve subject
Preserve composition
Preserve face
Preserve product
Change background
Change colour
Change camera
Change style
Change lighting
Variation strength
Result grid
Select
Compare
Rate
Approve
Regenerate
Combine settings
Save favourite
Download batch
11.7 /app/create/image/character-sheet
Character inputs
Name
Description
Reference images
Age range
Appearance
Hair
Face
Body
Clothing
Accessories
Personality
Sheet outputs
Front
Side
Rear
Full body
Close-up
Expressions
Poses
Lighting variants
Outfit variants
Identity controls
Face lock
Body lock
Hair lock
Skin tone
Wardrobe consistency
Accessories
Allowed changes
11.8 /app/create/image/storyboard
Inputs
Script
Scene list
Number of frames
Character references
Product references
Location references
Style
Ratio
Scene card
Scene number
Description
Dialogue
Camera
Character
Product
Location
Duration
Storyboard frame
Regenerate
Approve
Board views
Grid
Timeline
Script
Shot list
Printable sheet
11.9 /app/create/image/upscale
Inputs
Image
Upscale target
Final dimensions
Face recovery
Text preservation
Product preservation
Denoise
Sharpen
Texture enhancement
Modes
Standard
Product
Portrait
Illustration
Text-heavy
Photograph
Comparison
100% zoom
Split slider
Detail crops
Before/after
File-size comparison
12. Audio Creation Pages
12.1 /app/create/audio
Modules
Voiceover
Text-to-speech
Dubbing
Music
Sound effects
Audio cleanup
Stem separation
Recent audio
Saved voices
12.2 /app/create/audio/voiceover
Inputs
Script
Voice
Language
Accent
Speaking style
Emotion
Speed
Pitch
Pronunciation
Pause markers
Timeline
Sentence blocks
Duration
Regenerate sentence
Insert silence
Move sentence
Add music
Add sound effect
Output
MP3
WAV
Add to project
Add to video
Save voice settings
Download
12.3 /app/create/audio/text-to-speech
Features
Long-form script
Paragraph separation
Multi-speaker
Pronunciation dictionary
Voice preview
Language detection
Emotion per paragraph
Speed per segment
Batch export
Timestamp generation
Subtitle generation
12.4 /app/create/audio/dubbing
Inputs
Video/audio
Source language
Target languages
Speaker detection
Voice assignment
Translation review
Lip-sync option
Modules
Transcript
Translation
Speaker mapping
Timing
Original audio mix
Background preservation
Preview
Per-language export
12.5 /app/create/audio/music
Inputs
Music prompt
Mood
Genre
Duration
Tempo
Energy
Instruments
Vocals/no vocals
Loop
Structure
Structure editor
Intro
Build
Peak
Breakdown
Ending
Outputs
Full mix
Instrumental
Stems
Loop
Add to project
Add to timeline
12.6 /app/create/audio/sound-effects
Inputs
Effect prompt
Duration
Intensity
Environment
Distance
Perspective
Loop
Variations
Categories
Nature
Technology
Product
Transition
Impact
Ambience
Human
Vehicle
Interface
12.7 /app/create/audio/cleanup
Tools
Noise reduction
Hum removal
Click removal
Echo reduction
Voice enhancement
Loudness normalization
Silence removal
Breath reduction
De-essing
Clipping repair
Comparison
Original
Cleaned
Voice only
Background only
Loudness graph
12.8 /app/create/audio/separation
Stem options
Voice
Music
Drums
Bass
Instruments
Effects
Background ambience
Controls
Number of stems
Separation quality
Preserve timing
Output format
Batch download
13. Product Advertisement Builder
13.1 /app/create/ad/new
Starting choices
Product library
Upload product
Product URL
Existing project
Template
Duplicate campaign
Start blank
Campaign goal
Product awareness
Offer
Product launch
Problem/solution
Retail promotion
Marketplace
Social engagement
Website conversion
13.2 /app/create/ad/product
Product modules
Product images
Name
Brand
Category
Price
Offer
Features
Benefits
Approved claims
Restricted claims
Logo
Packaging
Dimensions
Variants
Website
CTA
Target customer
Identity validation
Image coverage
Logo quality
Label visibility
Colour consistency
Missing angles
Packaging text
Product completeness score
13.3 /app/create/ad/campaign
Campaign inputs
Campaign objective
Audience
Age group
Geography
Language
Platform
Duration
Tone
Offer
CTA
Website
Phone
Legal disclaimer
Brand kit
Output targets
Reel
Short
Facebook
WhatsApp
Marketplace
Website
Display advertisement
13.4 /app/create/ad/concepts
Concept generation

Generate at least three different directions:

Product-first premium
Problem and solution
Lifestyle/emotional
Demonstration
Testimonial/UGC
Offer-first
Educational
Cinematic
Concept card
Title
Hook
Core idea
Visual direction
Script preview
Scene count
Duration
Music mood
Estimated cost
Suitable platforms
Expected audience response
Actions
Select concept
Combine concepts
Modify
Regenerate
Save
Share for approval
13.5 /app/create/ad/storyboard
Storyboard modules
Scene list
Script
Voiceover
Dialogue
Product placement
Camera
Duration
Transition
On-screen text
CTA
Legal text
Scene card actions
Generate reference image
Upload reference
Select model
Estimate cost
Duplicate
Reorder
Delete
Lock
Approve
Comment
Global controls
Total duration
Total estimated credits
Product visibility
Brand compliance
Pacing
Platform safe areas
13.6 /app/create/ad/generate
Generation board

Each scene displays:

Storyboard
Prompt
Model
Input references
Current generation
Alternatives
Progress
Cost
Approval
Actions
Generate selected
Generate all
Pause
Cancel
Retry failed
Change model
Create alternatives
Approve result
Cost protection

Before “Generate all”:

8 scenes
Estimated cost: 1,820 credits
Maximum possible cost: 2,160 credits
Balance after generation: 8,620
13.7 /app/create/ad/edit

This opens the native editor with advertisement-specific tools:

Scene timeline
Product overlays
Logo
Price
Offer
Benefits
Captions
Voiceover
Music
CTA
Website
Phone
Disclaimer
Brand safe areas
Platform safe areas
13.8 /app/create/ad/variants
Variant types
Different hook
Different CTA
Different offer
Different language
Different voice
Different audience
Different platform
Different aspect ratio
Different duration
Different opening scene
Variant matrix

Rows:

Campaign variation

Columns:

Platform
Hook
CTA
Language
Ratio
Duration
Estimated cost
Status
Batch generation
Select variants
Estimate total cost
Schedule
Generate
Compare performance prediction
13.9 /app/create/ad/export
Export formats
Instagram Reel
YouTube Short
Facebook feed
WhatsApp Status
Website hero
1:1 social
Marketplace
Custom
Export settings
Resolution
Frame rate
Codec
Bitrate
Audio
Captions
Burned subtitles
Logo
Watermark
File naming
Compression
Thumbnail
Metadata
Export quality checks
Product visible
Logo safe
Text safe
CTA present
Audio present
Caption timing
Black frame
Corrupt frame
Resolution
Duration
File size
Upgrade panel

Show the difference transparently:

Current plan
720p
Standard queue
Platform watermark

Pro
1080p / 4K
Priority export
No platform watermark
All campaign formats
14. /app/create/editor
Main layout
Top bar
Project · Undo · Redo · Save · Comments · Export

Left rail
Media · AI Assets · Text · Audio · Elements · Transitions
Filters · Effects · Brand · AI Tools

Centre
Preview canvas

Right inspector
Properties for selected element

Bottom
Multi-track timeline
Timeline features
Video tracks
Image tracks
Text tracks
Audio tracks
Overlay tracks
Drag
Trim
Split
Duplicate
Delete
Ripple delete
Group
Lock
Hide
Mute
Snap
Zoom
Markers
Loop region
Timeline ruler
Canvas features
Play
Pause
Frame forward/back
Zoom
Fit
Guides
Safe areas
Grid
Snap
Fullscreen
Background colour
Aspect ratio
AI actions
Extend clip
Replace scene
Remove object
Remove background
Add background
Upscale
Stabilize
Match colour
Generate transition
Generate audio
Generate voiceover
Create subtitles
Reframe
Repair frame
Autosave

Display:

Saving
Saved
Offline changes
Save failed
Retry
Version created
15. /app/create/join
Workflow
Step 1: Select clips
Upload
Assets
Projects
Recent outputs
Drag ordering
Trim preview
Step 2: Analyze

Analyze:

Resolution
Aspect ratio
Frame rate
Codec
Colour
Brightness
Motion
Audio loudness
Duplicate frames
Black frames
Step 3: Fix joins

Join options:

Direct cut
Crossfade
Motion match
Audio crossfade
Optical flow
AI bridge
Freeze-frame bridge
Generated transition
Seam card
Clip 1 → Clip 2

Motion       Good
Colour       Needs adjustment
Audio        Poor
Frame rate   Different

Recommended:
Colour match + audio crossfade
Step 4: Export
Resolution
Ratio
Codec
Audio
File size
Quality report
Download
Send to editor
16. Watermark Pages
16.1 /app/create/watermark/image
Modules
Upload
Automatic visible-watermark detection
Manual region selection
Detection confidence
Supported profile
Preview
Before/after slider
Zoom
Process
Download
Controls
Detection sensitivity
Manual brush
Feather
Preserve texture
Preserve text
Repair strength
Output format
Metadata removal
States
Watermark detected
No watermark detected
Unsupported watermark
Low-confidence detection
Processing
Completed
Failed
16.2 /app/create/watermark/video
Modules
Upload
Watermark detection
Time range
Position tracking
Static/dynamic watermark
Manual selection
Frame preview
Process estimate
Before/after preview
Export
Controls
Detection range
Track movement
Mask feather
Repair strength
Temporal consistency
Preserve subtitles
Preserve product text
Output codec
Resolution
Important honesty message
This tool processes visible overlays only.
It does not remove invisible provenance or ownership metadata.
17. /app/create/workflow
Purpose

Create repeatable automation pipelines.

Node types
Input
Upload
Product
URL
Prompt
Spreadsheet
API request
Scheduled trigger
AI generation
Generate image
Generate video
Edit image
Animate image
Generate voice
Generate music
Generate subtitle
Processing
Resize
Crop
Join
Compress
Remove background
Add branding
Add text
Add audio
Convert format
Logic
Condition
Branch
Loop
Approval
Delay
Retry
Fallback
Budget check
Output
Save to project
Export
Download ZIP
Webhook
Email
Cloud storage
Publish
Workflow editor
Canvas
Minimap
Zoom
Pan
Connect nodes
Validate
Test one node
Test full workflow
Input/output preview
Run history
Versions
Publish
Duplicate
Cost estimate

Show:

Estimated per run
Maximum per run
Monthly estimate
Expensive nodes
Cheaper alternatives
18. Shared States Every Page Must Include
Loading

Use page-shaped skeletons rather than centre-screen spinners.

Empty

Show:

What the page does
Required first step
Primary action
Example
Documentation
Processing

Show:

Current stage
Progress
Estimated remaining time
Credits reserved
Cancel availability
Failure

Always display:

Human-readable reason
Technical details in expandable section
Whether credits were charged
Whether credits were refunded
What inputs were preserved
Recommended correction
Retry
Alternative model
Contact support
Offline
Preserve current edits locally
Disable generation
Show reconnecting state
Retry automatically
Confirm when sync completes
Insufficient credits

Show:

Required amount
Available amount
Difference
Cheapest top-up
Appropriate plan
Cheaper model
Saved project confirmation
19. Mobile Behaviour

Mobile /app/create prioritises:

Upload
Prompt
Generate
Review
Approve
Download
Job monitoring
Mobile layout
Top project bar
Full-screen canvas
Bottom tool sheet
Sticky generation button
Swipeable outputs
Collapsible settings
Bottom navigation
Full-screen preview
No permanent right inspector
Mobile controls
Minimum 44px targets
Large upload area
Bottom-sheet model selector
Bottom-sheet ratio selector
Cost visible above Generate
Job tray accessible from bottom navigation
20. Mock API Development Behaviour

Because actual AI APIs may be mocked initially, the mock system must simulate the full real experience.

Mock job lifecycle
Draft
→ Validating
→ Queued
→ Processing
→ Downloading result
→ Verifying
→ Completed

Also simulate:

Provider timeout
Moderation rejection
Insufficient credits
Retry
Cancellation
Partial batch failure
Corrupt output
Delayed completion
Webhook completion
Mock output requirements
Use realistic images/videos
Store job records
Create project assets
Deduct and refund mock credits correctly
Update generation history
Allow download
Allow editor import
Preserve versions
Trigger notifications

Only provider generation is mocked. Everything else must function as production behaviour.

21. Required Analytics Events

Every creation page should record:

Create page viewed
Workflow selected
Input added
Template selected
Model selected
Advanced setting opened
Cost estimate viewed
Generation started
Generation cancelled
Generation completed
Generation failed
Result approved
Result rejected
Result downloaded
Result added to project
Result sent to editor
Upgrade viewed
Upgrade purchased

Do not store sensitive prompt or media data in analytics unless explicitly permitted.

22. Definition of Complete for Every /app/create Page

A page is not complete merely because it renders.

Every page must have:

Desktop layout
Tablet layout
Mobile layout
Loading state
Empty state
Validation state
Processing state
Success state
Failure state
Permission-denied state
Insufficient-credit state
Mock API integration
Persistent project storage
Generation history
Credit reservation
Credit settlement/refund
Notifications
Job tray integration
Accessibility
Keyboard navigation
Error recovery
Logging
Analytics
Unit tests
Integration tests
End-to-end tests
Visual regression tests
Documentation

The final experience should make every creation method feel like part of the same platform: choose an outcome, provide inputs, understand the cost, create, refine, organize and export without downloading and re-uploading between tools.