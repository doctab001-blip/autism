"""Records every fixed line in the "Emma" voice (Kokoro bf_emma, Apache-2.0) into public/voice.

Usage, from the repo root:
  npx tsx scripts/voice-lines.ts > lines.json
  python scripts/make-voice.py lines.json <folder holding kokoro-v1.0.onnx and voices-v1.0.bin>
Needs kokoro-onnx, soundfile and ffmpeg. Lines already recorded are skipped.
"""
import hashlib, json, pathlib, subprocess, sys

from kokoro_onnx import Kokoro

lines = json.load(open(sys.argv[1], encoding="utf-8"))
model = pathlib.Path(sys.argv[2])
out = pathlib.Path("public/voice")
out.mkdir(parents=True, exist_ok=True)
kokoro = Kokoro(str(model / "kokoro-v1.0.onnx"), str(model / "voices-v1.0.bin"))
manifest = {}
for text in lines:
    name = hashlib.sha1(text.encode()).hexdigest()[:12]
    manifest[text] = name
    target = out / f"{name}.mp3"
    if target.exists():
        continue
    spoken = text.replace("’", "'").replace("“", '"').replace("”", '"')
    samples, rate = kokoro.create(spoken, voice="bf_emma", speed=0.9, lang="en-gb")
    subprocess.run(
        ["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(rate), "-ac", "1", "-i", "-",
         "-af", "loudnorm=I=-18:TP=-2,aresample=24000", "-c:a", "libmp3lame", "-b:a", "32k", str(target)],
        input=samples.tobytes(), check=True,
    )
for old in out.glob("*.mp3"):
    if old.stem not in manifest.values():
        old.unlink()
pathlib.Path("src/data/voiceClips.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
print(len(manifest), "clips")
