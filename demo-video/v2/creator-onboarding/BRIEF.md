# Brief: creator-onboarding demo video

You are building one of two concept demo videos for "Project X", a creator-marketing platform that is fully designed on paper but not built. A second agent is building the other video in a separate sandbox at the same time. You cannot coordinate with it, so follow the shared identity section below exactly — the two videos must look like the same product.

You are running unattended in a cloud session. Nobody is watching and nobody will answer questions, so never stop to ask: make a sensible choice, record it in your report, and keep going until the video is rendered, committed and pushed.

## Where things are

Repo `tonxlabs/projectx`, branch `demo-videos`. If your checkout is on a different branch, fetch and base your work on `origin/demo-videos`. Read these before designing anything:

- `docs/README.md` — what the product is.
- `docs/19-onboarding-activation.md` — the onboarding journeys. Section 4 (creator journey) is the source for your script.
- `docs/01-product-requirements.md` sections 1–4 and `docs/10-business-model-india-europe.md` sections 1 and 3 — scope and positioning.
- `demo-video/README.md`, `demo-video/output/contact-sheet.png`, `demo-video/output/Project-X-Product-Demo.mp4` — the v1 demo you are replacing. `demo-video/source/*.swift` is a macOS-only renderer; use it as a reference for layout and sample data only, do not reuse it.

## The goal

The owner wants a video that looks like a screen recording of a polished, working onboarding flow, to show to brands, creators and early backers and build traction. No real app is to be built: every screen is animation only — no auth, no backend, no app logic. The bar is a launch video from a top product company: someone watches it, believes the product exists, and wants it.

v1 falls short because it is a slideshow: one static app screenshot per scene, almost no motion, UI text too small to read on a phone, a robotic text-to-speech voice, and 87 seconds long. Beat it on motion, pacing, legibility and sound.

## Your video: creator onboarding

- Name: `creator-onboarding`. Vertical 1080×1920, 60 fps (drop to 30 only if a full render takes more than about 30 minutes), 40–50 seconds.
- Audience: a short-form creator who gets briefs in direct messages, terms in voice notes, and has to chase payment. It will play on Reels, Shorts and in WhatsApp shares, mostly muted, on a phone.
- Story: from an invitation to a submission that is ready for review — the "first useful outcome" defined in docs/19 section 4 — ending on knowing what is owed.
- Layout: a mobile app shown large — either a device frame about 85% of the frame width on a soft backdrop, or full-bleed app UI. Keep all essential text and action inside the social safe area: nothing important in the top 220 px, the bottom 420 px, or the right-hand 140 px.

Storyboard (timings approximate; cut on musical bar lines):

1. 0–3 s, hook. Big kinetic type on dark green, one line per beat: "Brief in DMs." "Terms in a voice note." "Payment… someday?" Then: "There's a clearer way." The logo resolves.
2. 3–8 s, invitation. A notification drops in: "Aroha Studio invited you to Everyday Essentials". A tap opens it; a quick sign-in sheet ("Continue with email") ends on an "Email verified" check — use that exact narrow label.
3. 8–15 s, minimal profile. "Tell brands what you make": the name "Ananya Rao" types in; language chips English and Hindi are tapped; niche chips Lifestyle and Home; format Short video. A row reads "Private by default — you choose what's discoverable" with the toggle left off. Tap Continue. Caption: "A profile that starts private."
4. 15–24 s, the offer (hero scene). The offer card expands into a terms sheet and the rows animate in one at a time: Deliverables — 2 vertical videos, 15–30 s. Fee — ₹8,000 per video, ₹16,000 total (gross). First draft due — 18 Nov, 6:00 PM IST. Revisions — 1 round included. Usage — Instagram · Organic, India, 20 Nov 2026 – 19 Feb 2027. Paid by — Aroha Studio, directly. She taps "Accept terms v1": a satisfying check burst, then "Agreement saved · v1". Caption: "See the fee, deadline and rights before you say yes."
5. 24–33 s, assignment and upload (second hero moment). A checklist: Terms accepted (done), Upload video 1, Upload video 2. She taps upload, picks a clip thumbnail, and a progress ring fills while the status moves through three distinct pills — Uploading, Processing, Ready for review. Caption: "Upload from your phone. Track every step."
6. 33–40 s, feedback and earnings. A notification: "Mira asked for a small change at 00:12". Version 2 goes up and is marked Approved. Then an earnings card: "₹8,000 · Owed for video 1 · Due 27 Nov 2026 · Awaiting finance review", with a short timeline showing approval and payment as separate steps. Caption: "Know what you're owed, and when it's due."
7. 40–45 s, end card. Logo, "Good work, made together.", and a smaller line "Free for creators".

If you have budget left after everything works, spend it polishing scenes 4 and 5 rather than adding scenes.

## Shared identity (identical in both videos)

- Name and tagline: "Project X" and "Good work, made together." Keep the wordmark, tagline and an optional end-card call-to-action line in one config constant so a rename is a one-line change and a re-render. Leave the call-to-action empty by default. The logo is a rounded-square green tile with a white X mark, next to a semibold wordmark, as in v1.
- Palette: canvas `#F4F2ED`, ink and dark surfaces `#152A27`, muted text `#6E7D75`, brand green `#096E52`, logo green on dark `#3B8F6E`, active nav `#305447`, mint `#E0F0E3`, hairline `#E0E6DE`, peach `#F0BA9E`, gold `#C97D36`, amber tint `#FCE8C2`, white.
- Type: Inter for UI. One expressive open-licensed display face for the hook and end-card headlines is welcome. Bundle fonts locally from open-licensed packages.
- Fictional world: brand Aroha Studio (India, home and lifestyle), marketer Mira, campaign "Everyday Essentials", creator Ananya Rao (Bengaluru; lifestyle; English + Hindi). Terms v1: 2 vertical videos of 15–30 s; ₹8,000 gross per video, ₹16,000 total; first draft due 18 Nov, 6:00 PM IST; 1 revision round; rights Instagram · Organic, India, 20 Nov 2026 – 19 Feb 2027; the brand pays the creator directly. First ₹8,000 milestone is "Awaiting finance review", due 27 Nov 2026.
- Art: illustrated vector avatars and product art only (v1 uses peach bottles labelled AROHA). No photos, no real logos.

## Motion and sound

- It should feel like a real phone screen recording shot with a smart camera: gentle zoom toward the active area (roughly 1.0 to 1.3), eased moves, and nothing static for more than about 1.5 seconds.
- Touch: a soft touch indicator that travels on curved paths, eases in and out, and leaves a small press ripple; buttons depress; sheets slide with momentum. Typing appears character by character with a natural cadence and a caret.
- State changes are the stars: pill morphs, check marks that draw on, progress rings, number count-ups, rows that enter with a 40–60 ms stagger. Use springs or cubic-bezier easing; no linear tweens. Move between scenes with shared elements or native-feeling push and sheet transitions, not fades to black.
- Captions: one short line per beat, at least 56 px, high contrast, consistent position inside the safe area, animated in by word or line. The video must be fully understandable with the sound off.
- Audio: no synthetic voice. Generate an original music bed in code (for example Python and numpy: warm pads, a soft pluck, light percussion at about 100–110 BPM) plus subtle synthesized interface sounds — a tick on tap, a soft whoosh on transitions, a chime on success. No samples and no existing music. Normalize to about −16 LUFS with no clipping.

## Honesty rules (the docs are strict about these)

- Keep a small persistent label "Product concept · Demo data", as v1 does.
- No real people, photos, customer logos, testimonials, user counts, performance statistics, or time claims such as "in one minute".
- Do not use the words escrow, wallet or guaranteed payment, and no blanket "verified" trust badge. Approval, rights activation and payment are three separate visible states; an upload or an approval never shows as "paid".
- Name platforms in plain text only ("Instagram · Organic"); no third-party logos.

## How to build

- Render deterministically, frame by frame, then encode — never a real-time screen recording. Remotion (React and TypeScript) is a good fit; a hand-rolled page that seeks to time t, captured per frame by Playwright and encoded by ffmpeg, is equally fine. Your call. If you use anything with a non-permissive licence (Remotion has its own terms), record that in the README.
- You are in a Linux sandbox. Check what exists (node, python3, ffmpeg, chromium) and install what is missing. If headless Chromium is hard to get, try in order: a preinstalled browser, the Playwright or Remotion browser download, the system package manager. If no browser can be obtained at all, render the same storyboard without one (for example skia-canvas, or Python with skia or cairo) and say so in your report. ffmpeg can come from the system, `ffmpeg-static` or `imageio-ffmpeg`.
- Get the whole pipeline working end to end first with a rough low-resolution draft (all scenes blocked in, audio muxed) before polishing anything.
- Output: H.264, yuv420p, faststart, AAC stereo 48 kHz, under 50 MB.

## Review your own frames — this matters most

After each full draft, extract a frame about every 1.5 seconds, tile them into contact sheets, and actually open and look at the images. Check for clipped or overflowing text, overlapping layers, text too small to read on a phone, blank or duplicated frames, a teleporting touch indicator, anything essential outside the safe area, and off-palette colours. Fix what you find and repeat; do at least two full review passes before the final render. Then confirm duration, resolution, frame rate and the presence of an audio stream with ffprobe, and check the first and last frames are not blank.

## Deliver

- Before any other work, prove you can push: create branch `demo-video-creator` from `demo-videos`, add an empty commit and push it. If the push is rejected, keep working anyway and retry at the end; if it still fails, deliver the final files through whatever file-delivery tool the session offers and state plainly in your final message that nothing was pushed.
- Keep every change inside `demo-video/v2/creator-onboarding/` (include a `.gitignore` there for `node_modules` and frame dumps). Touch nothing else in the repo.
- Final files in `demo-video/v2/creator-onboarding/out/`: `creator-onboarding.mp4`, `creator-onboarding-poster.png`, `creator-onboarding-contact-sheet.png`, `creator-onboarding.srt`, plus `README.md` (stack, rebuild commands, licence notes) and `voiceover-script.md` (a scene-timed script a human could record later) in the video's folder.
- Commit sources and final outputs and push to a branch named `demo-video-creator` based on `demo-videos`. If your environment only lets you push to an auto-assigned branch, push there instead. Never push to `main` and do not open a pull request.

## Report back

In your final message give: the branch name and commit SHA; the output paths; measured duration, resolution, frame rate and file size from ffprobe; which rendering path you used; how many review passes you did and what they caught; anything you skipped, degraded or could not verify; and any licence caveats. Be plain about shortfalls — say so if a scene is weaker than planned. Also put this same report at the end of the folder's `README.md` under a `Build report` heading before your final commit, because the owner may only ever look at the branch.
