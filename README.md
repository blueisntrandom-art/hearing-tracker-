# Lecture Paths / Hearing Tracker

PWA for radheshyamdas.com lecture folders.

- Paste a folder URL; recursively load subfolders.
- Stream audio from the site's /api/audio/{audio_id} endpoint.
- IndexedDB stores paths, lecture metadata and progress on this device only.
- Save position during playback and on pause/seek/background/pagehide.
- Last played lecture is current; auto-complete at 95% or ended; manual completion/undo.
- Media Session metadata and lock-screen transport controls.
- Export/import JSON progress backups.
- Service worker caches app shell only; never caches audio.

## Required setup
GitHub Pages is static and cannot fetch the source HTML directly because radheshyamdas.com does not provide browser CORS headers. Deploy worker/site-index.js as a Cloudflare Worker, then open Settings in the app and paste its workers.dev URL. The Worker only permits https://www.radheshyamdas.com, stores no user data and caches parsed folders for six hours.

## Deploy
Set GitHub Settings → Pages → Source to GitHub Actions. The app will be at https://blueisntrandom-art.github.io/hearing-tracker-/ .

## Validation still required
Test the parser on the Radhanath Swami folder, a nested semester folder, and the largest Srila Prabhupada folder. Confirm order and pagination. Test locked audio and Android background playback on the installed PWA. This is an implementation milestone, not a verified production release.