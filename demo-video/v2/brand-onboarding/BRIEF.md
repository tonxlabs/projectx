# Brief: brand-onboarding demo video

You are building one of two concept demo videos for "Project X", a creator-marketing platform that is fully designed on paper but not built. A second agent is building the other video in a separate sandbox at the same time. You cannot coordinate with it, so follow the shared identity section below exactly — the two videos must look like the same product.

You are running unattended in a cloud session. Nobody is watching and nobody will answer questions, so never stop to ask: make a sensible choice, record it in your report, and keep going until the video is rendered, committed and pushed.

## Where things are

Repo `tonxlabs/projectx`, branch `demo-videos`. If your checkout is on a different branch, fetch and base your work on `origin/demo-videos`. Read these before designing anything:

- `docs/README.md` — what the product is.
- `docs/19-onboarding-activation.md` — the onboarding journeys. Section 3 (brand journey) is the source for your script.
- `docs/01-product-requirements.md` sections 1–4 and `docs/10-business-model-india-europe.md` sections 1 and 3 — scope and positioning.
- `demo-video/README.md`, `demo-video/output/contact-sheet.png`, `demo-video/output/Project-X-Product-Demo.mp4` — the v1 demo you are replacing. `demo-video/source/*.swift` is a macOS-only renderer; use it as a reference for layout and sample data only, do not reuse it.

## The goal

The owner wants a video that looks like a screen recording of a polished, working onboarding flow, to show to brands, creators and early backers and build traction. No real app is to be built: every screen is animation only — no auth, no backend, no app logic. The bar is a launch video from a top product company: someone watches it, believes the product exists, and wants it.

v1 falls short because it is a slideshow: one static app screenshot per scene, almost no motion, UI text too small to read on a phone, a robotic text-to-speech voice, and 87 seconds long. Beat it on motion, pacing, legibility and sound.

## Your video: brand onboarding

- Name: `brand-onboarding`. Landscape 1920×1080, 60 fps (drop to 30 only if a full render takes more than about 30 minutes), 55–65 seconds.
- Audience: a D2C marketing lead or founder who runs creator campaigns across chat threads, spreadsheets and email. It will play on a website, LinkedIn and in pitch meetings.
- Story: from creating a workspace to the first creator accepting exact terms — the "first useful outcome" defined in docs/19 section 3.

Storyboard (timings approximate; cut on musical bar lines):

1. 0–4 s, hook. Dark green screen. Fragments of campaign chaos drift in — chat bubbles, a spreadsheet cell, an email subject, a filename — with lines like "which version is final?", "did we agree usage rights?", "payment status??", "v3_final_FINAL.mp4". They snap together and collapse into the Project X logo. Text: "Creator campaigns, scattered everywhere." then "One place for the whole thing."
2. 4–10 s, workspace setup. A clean setup card with a three-step indicator (Workspace → Company → First brief). The cursor types "Aroha Studio", picks country India and contract currency INR as two separate explicit fields, role Brand owner, clicks "Create workspace". The card expands into the app shell as the sidebar animates in. Caption: "Set up your workspace."
3. 10–24 s, first brief (hero scene). A guided "Your first brief" form fills in through real-looking interaction: campaign name "Everyday Essentials"; deliverables stepped from 1 to 2 vertical videos, 15–30 s; fixed fee ₹8,000 per video; first draft due 18 Nov, 6:00 PM IST via a date picker; 1 revision round included; usage rights chosen as chips — Instagram · Organic, India, 20 Nov 2026 – 19 Feb 2027. On the right, a "Terms v1" summary assembles line by line as each field is set, and the total counts up to ₹16,000 gross. Click "Publish brief": the status pill morphs from Draft to Published with a drawn check. Caption: "Brief, fee, deadline and usage rights — agreed up front."
4. 24–36 s, discover and invite. A creator grid slides in. Filter chips toggle on (Lifestyle, English + Hindi, India, Available now) and the cards filter and reflow. The cursor opens Ananya Rao's card into a profile drawer with portfolio thumbnails, then clicks "Invite to Everyday Essentials"; the invitation visibly sends. Caption: "Find creators by style, language and location."
5. 36–44 s, acceptance (second hero moment). A phone slides in beside the brand view showing Ananya's side: an offer card listing the exact terms. She taps "Accept terms v1". At that instant the brand side updates live — "Invited" becomes "Terms accepted" and a new assignment row appears with a next action. Caption: "She accepts this exact version of the terms."
6. 44–54 s, what happens next. Three quick beats of about 3 seconds each, each with a camera push-in: a review screen with a video player and a timestamped comment, version 2 approved; the content library with a usage-rights panel (channel, territory, dates); a payment card showing "₹8,000 · Awaiting finance review · Due 27 Nov 2026". Caption: "Review versions. Keep the rights. See what's owed."
7. 54–60 s, close. Campaign overview with numbers counting up (4 invited, 3 accepted, 2 submitted, 1 approved, 1 usable asset) and a "Next action: one submission needs your review" card. Then the end card: logo, "Good work, made together."

If you have budget left after everything works, spend it polishing scenes 3 and 5 rather than adding scenes.

## Shared identity (identical in both videos)

- Name and tagline: "Project X" and "Good work, made together." Keep the wordmark, tagline and an optional end-card call-to-action line in one config constant so a rename is a one-line change and a re-render. Leave the call-to-action empty by default. The logo is a rounded-square green tile with a white X mark, next to a semibold wordmark, as in v1.
- Palette: canvas `#F4F2ED`, ink and dark surfaces `#152A27`, muted text `#6E7D75`, brand green `#096E52`, logo green on dark `#3B8F6E`, active nav `#305447`, mint `#E0F0E3`, hairline `#E0E6DE`, peach `#F0BA9E`, gold `#C97D36`, amber tint `#FCE8C2`, white.
- Type: Inter for UI. One expressive open-licensed display face for the hook and end-card headlines is welcome. Bundle fonts locally from open-licensed packages.
- Fictional world: brand Aroha Studio (India, home and lifestyle), marketer Mira, campaign "Everyday Essentials", creator Ananya Rao (Bengaluru; lifestyle; English + Hindi). Terms v1: 2 vertical videos of 15–30 s; ₹8,000 gross per video, ₹16,000 total; first draft due 18 Nov, 6:00 PM IST; 1 revision round; rights Instagram · Organic, India, 20 Nov 2026 – 19 Feb 2027; the brand pays the creator directly. First ₹8,000 milestone is "Awaiting finance review", due 27 Nov 2026. Invent other creators as needed with plainly fictional names.
- Art: illustrated vector avatars and product art only (v1 uses peach bottles labelled AROHA). No photos, no real logos.

## Motion and sound

- It should feel like a real screen recording shot with a smart camera: gentle zoom toward the active area (roughly 1.0 to 1.4), eased pans, and nothing static for more than about 1.5 seconds.
- Cursor: curved paths, ease in and out, a small press ripple, buttons that depress. Typing appears character by character with a natural cadence and a caret.
- State changes are the stars: pill morphs, check marks that draw on, progress fills, number count-ups, lists that reflow with a 40–60 ms stagger. Use springs or cubic-bezier easing; no linear tweens. Move between scenes with shared elements or zoom-throughs, not fades to black.
- Captions: one short line per beat, at least 44 px, high contrast, consistent position, animated in by word or line. The video must be fully understandable with the sound off.
- Audio: no synthetic voice. Generate an original music bed in code (for example Python and numpy: warm pads, a soft pluck, light percussion at about 100–110 BPM) plus subtle synthesized interface sounds — a tick on click, a soft whoosh on transitions, a chime on success. No samples and no existing music. Normalize to about −16 LUFS with no clipping.

## Honesty rules (the docs are strict about these)

- Keep a small persistent label "Product concept · Demo data", as v1 does.
- No real people, photos, customer logos, testimonials, user counts, performance statistics, or time claims such as "in 5 minutes".
- Do not use the words escrow, wallet or guaranteed payment, and no blanket "verified" trust badge. Approval, rights activation and payment are three separate visible states.
- Name platforms in plain text only ("Instagram · Organic"); no third-party logos.

## How to build

- Render deterministically, frame by frame, then encode — never a real-time screen recording. Remotion (React and TypeScript) is a good fit; a hand-rolled page that seeks to time t, captured per frame by Playwright and encoded by ffmpeg, is equally fine. Your call. If you use anything with a non-permissive licence (Remotion has its own terms), record that in the README.
- You are in a Linux sandbox. Check what exists (node, python3, ffmpeg, chromium) and install what is missing. If headless Chromium is hard to get, try in order: a preinstalled browser, the Playwright or Remotion browser download, the system package manager. If no browser can be obtained at all, render the same storyboard without one (for example skia-canvas, or Python with skia or cairo) and say so in your report. ffmpeg can come from the system, `ffmpeg-static` or `imageio-ffmpeg`.
- Get the whole pipeline working end to end first with a rough low-resolution draft (all scenes blocked in, audio muxed) before polishing anything.
- Output: H.264, yuv420p, faststart, AAC stereo 48 kHz, under 50 MB.

## Review your own frames — this matters most

After each full draft, extract a frame about every 1.5 seconds, tile them into contact sheets, and actually open and look at the images. Check for clipped or overflowing text, overlapping layers, text too small to read, blank or duplicated frames, a teleporting cursor, captions that are cut off, and off-palette colours. Fix what you find and repeat; do at least two full review passes before the final render. Then confirm duration, resolution, frame rate and the presence of an audio stream with ffprobe, and check the first and last frames are not blank.

## Deliver

- Before any other work, prove you can push: create branch `demo-video-brand` from `demo-videos`, add an empty commit and push it. If the push is rejected, keep working anyway and retry at the end; if it still fails, deliver the final files through whatever file-delivery tool the session offers and state plainly in your final message that nothing was pushed.
- Keep every change inside `demo-video/v2/brand-onboarding/` (include a `.gitignore` there for `node_modules` and frame dumps). Touch nothing else in the repo.
- Final files in `demo-video/v2/brand-onboarding/out/`: `brand-onboarding.mp4`, `brand-onboarding-poster.png`, `brand-onboarding-contact-sheet.png`, `brand-onboarding.srt`, plus `README.md` (stack, rebuild commands, licence notes) and `voiceover-script.md` (a scene-timed script a human could record later) in the video's folder.
- Commit sources and final outputs and push to a branch named `demo-video-brand` based on `demo-videos`. If your environment only lets you push to an auto-assigned branch, push there instead. Never push to `main` and do not open a pull request.

## Report back

In your final message give: the branch name and commit SHA; the output paths; measured duration, resolution, frame rate and file size from ffprobe; which rendering path you used; how many review passes you did and what they caught; anything you skipped, degraded or could not verify; and any licence caveats. Be plain about shortfalls — say so if a scene is weaker than planned. Also put this same report at the end of the folder's `README.md` under a `Build report` heading before your final commit, because the owner may only ever look at the branch.
