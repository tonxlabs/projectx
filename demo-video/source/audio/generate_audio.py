from pathlib import Path
import json
import re
import subprocess

ROOT = Path(__file__).resolve().parent
SCENES = [
    (0, 7, "Meet Project X. A clearer way to run creator campaigns."),
    (7, 19, "Start with a brief. Define the videos, fixed fee, deadline, and revision rounds. Set usage rights up front, so everyone knows what they're agreeing to."),
    (19, 30, "Find creators by style, language, and location. Invite Ananya to your campaign. She reviews the offer and accepts this version of the terms."),
    (30, 42, "For creators, the next step is clear. Review the assignment, upload the videos, and track each submission from processing to ready for review."),
    (42, 54, "Back with the brand, feedback stays beside the work. Review version two, leave a comment, and approve that exact asset when it's ready."),
    (54, 66, "Once the agreed conditions are met, content is ready to use. Your library shows the permitted channels, territory, and dates, beside each asset."),
    (66, 77, "Creators can see what they're owed and when it's due. Here, the eight thousand rupee gross fee is awaiting finance review."),
    (77, 87, "See campaign progress in one place, with the next action clearly shown. Project X. Good work, made together."),
]

timings = []
for index, (scene_start, scene_end, narration) in enumerate(SCENES, 1):
    dest = ROOT / f"scene-{index:02d}.aiff"
    start = scene_start + 0.75
    for rate in [160, 163, 165]:
        subprocess.run(["/usr/bin/say", "-v", "Samantha", "-r", str(rate), "-o", str(dest), narration], check=True)
        info = subprocess.check_output(["/usr/bin/afinfo", str(dest)], text=True)
        duration = float(re.search(r"estimated duration:\s*([0-9.]+)", info).group(1))
        if start + duration <= scene_end - 0.4:
            break
    assert start + duration <= scene_end - 0.4, f"Scene {index} is too long: {duration:.2f}s"
    timings.append({"file": str(dest), "start": start, "duration": duration, "text": narration})
    print(f"Scene {index}: start={start:.2f}s, duration={duration:.3f}s, end={start+duration:.3f}s, rate={rate}", flush=True)

(ROOT / "timing.json").write_text(json.dumps(timings, indent=2) + "\n")
(ROOT / "narration.txt").write_text("Project X concept demo narration\nVoice: Samantha | target rate: 160 words per minute\n\n" + "\n\n".join(f"Scene {i} ({start:.2f}s–{end:.2f}s)\n{text}" for i, (start, end, text) in enumerate(SCENES, 1)) + "\n")
print("Words:", sum(len(text.split()) for _, _, text in SCENES))
