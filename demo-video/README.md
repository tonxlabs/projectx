# Project X product concept demo

The deliverable is `output/Project-X-Product-Demo.mp4`: an 87-second, 1920×1080 narrated video with captions and original ambient music.

The video visualizes the future creator marketing product described in `../docs/`. It is a scripted UI simulation with fictional people, campaign data, and graphics. It is not a recording of an implemented app. “Project X” remains the working name.

## Story

| Time | Scene |
| --- | --- |
| 0–7 s | Product introduction |
| 7–19 s | Campaign brief and compensation |
| 19–30 s | Creator discovery, invitation, and accepted terms |
| 30–42 s | Mobile creator workspace and submission |
| 42–54 s | Version-specific content review |
| 54–66 s | Content library and usage rights |
| 66–77 s | Creator compensation and finance review |
| 77–87 s | Campaign progress and closing |

The sample assignment has two videos at ₹8,000 gross each, totaling ₹16,000. The earnings view shows the first ₹8,000 milestone awaiting finance review. Approval, license conditions, and payment review remain distinct.

## Editable production sources

- `source/UI.swift`: animated screens and vector artwork.
- `source/main.swift`: H.264 rendering, caption layout, narration/music composition.
- `source/audio/narration.txt`: script; macOS Samantha synthesized narration.
- `source/audio/timing.json`: actual narration clip timing.
- `source/audio/generate_audio.py`: narration regeneration.
- `source/audio/generate_ambient.py`: original instrumental generation, no samples.
- `source/audio/mix.wav`: narration and music combined into one stereo track for player compatibility.
- `source/inspect-video.swift`: decoded-frame and media-metadata inspection.
- `output/Project-X-Demo-Captions.srt`: separate caption file, also burned into video.

The renderer uses macOS AppKit and AVFoundation with no downloaded dependencies. To rebuild on this workspace:

```sh
xcrun swiftc -O -suppress-warnings source/UI.swift source/main.swift -o source/render-demo
source/render-demo
```

For a still preview:

```sh
source/render-demo --preview 51 output/preview-51.png
```

Review artifacts in `output/` include representative frames and a contact sheet.
