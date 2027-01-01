# Hearing Tracker

A minimal mobile-first PWA for organising lecture hearing paths and resuming direct audio files.

## Current prototype

- Create named hearing paths.
- Add lectures using a title and a **direct audio file URL**.
- Automatically save playback position while the in-app audio player is active.
- Resume from the saved position.
- Mark lectures complete manually or automatically when the audio ends.
- Store the library locally in the browser.
- Install as a PWA and cache the app shell for offline access.

## Important limitation

This first version cannot inspect playback inside a separate Radha Shyam Prabhu website tab. Browsers isolate websites from each other. To track that site's embedded player automatically, we need to inspect its player and choose a compatible integration (for example, a site-supported media URL or a browser extension). Do not assume background JavaScript runs continuously. The browser's media playback may continue in the background, but progress updates can be throttled when the app is suspended.

## Deploy

The included GitHub Actions workflow deploys the static app to GitHub Pages on pushes to `main`. In repository settings, set Pages to **GitHub Actions** if it is not selected automatically.

## Data

All paths and progress are stored in this browser's local storage. They are not synced across devices or backed up to GitHub.