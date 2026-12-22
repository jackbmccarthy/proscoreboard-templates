# Social graphics assets

Abstract backgrounds, transparent icons, photo/name frames and placeholders for the
template-first social graphics editor. The app reads `manifest.json`; users never browse
this folder directly.

- `backgrounds/<id>/master.webp` is the square image as generated (1254×1254, the image
  tool's largest size; never upscaled). The six social sizes beside it are cut from the
  master around the background's focus point: `square` 1080×1080, `portrait` 1080×1350,
  `story` 1080×1920, `landscape` 1600×900, `feed` 1200×628, `cover` 1640×630.
- `icons/`, `frames/` and `placeholders/` are sized to the brief, with transparent
  backgrounds where the brief asks for them.
- `manifest.json` lists every file with its size and sha256, plus the name, palette,
  layout, mood and tags used for search.
- `brief.json` is the generation brief (prompts and rules), kept for provenance. Its
  `master` block asks for 3840×3840; the generator's maximum was 1254×1254.

- `brief-events.json` adds 40 event and tournament backgrounds (`bg-event-*`: champion,
  finals, semifinals, groups, bracket, standings, announcement, recap, podium, draw), generated
  the same way at 1254×1254 with `codex exec` and cut to the same six sizes around their focus.

Files are immutable once published: never overwrite or rename one; add a new id instead.
No text, people, logos or flags appear in any asset.
