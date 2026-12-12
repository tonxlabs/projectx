# Hero tunnel video

The landing hero background is one pre-rendered, seamlessly looping video
(`public/videos/hero/tunnel-{desktop,phone}-{light,dark}.mp4`) instead of a live
3D scene. A browser plays a single video smoothly on any device, while animating
3D walls with many live clips made the page stutter.

- `tunnel.html` is the scene: 3D walls of creator clips drifting towards the viewer.
- `render.mjs` steps it frame by frame (24 fps, one 24 s loop) and encodes the MP4s
  and poster frames with ffmpeg.
- `clips/` holds the source clips. They are Mixkit free-licence clips (see `clips/SOURCES.md`).

To change the look, edit `tunnel.html` and run, from `apps/web`:

```sh
node scripts/hero-tunnel/render.mjs            # all four variants (takes about 12 minutes)
node scripts/hero-tunnel/render.mjs tunnel-desktop-light   # just one
```

It needs ffmpeg and Playwright's Chromium (set `PLAYWRIGHT_CHROMIUM_PATH` to use an installed one).
Keep the theme colours in `tunnel.html` in step with `app/globals.css`.
