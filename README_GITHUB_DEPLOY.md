# Good Listner Studio — GitHub & Netlify Deployment (v17 security update)

## Project architecture
This project remains a static HTML/CSS/JavaScript PWA. It is not a React/Vite/Next.js project. `index.html` is the main app; `mp4-muxer.js` supports the existing browser export pipeline. Existing templates, fonts, canvas effects, PWA and local project/video library are retained.

## What changed in this package
- Removed persistent Groq API key storage (`gl_key`) from browser localStorage. A personal key entered in the box is held only in the current page session.
- Added optional Netlify Functions for server-side Groq transcription and chat requests. The server key is read from `GROQ_API_KEY`; it is never returned to browser JavaScript.
- Added request validation, payload limits, upstream timeouts, no-store responses, and basic security headers.
- Bumped service-worker cache to v17 so deployed clients fetch the updated app.
- Added `.gitignore` and `.env.example` (placeholder only).

## Run locally
You can open `index.html` for basic static functionality, or serve the folder over localhost (recommended for PWA features). Browser-local Whisper needs internet for its first model download and needs sufficient RAM/CPU. The Netlify server functions do not run by opening the HTML file directly.

## Publish to GitHub
1. Create a new GitHub repository.
2. Extract this ZIP.
3. Upload the **contents** of this folder to the repository root (so `index.html` is at root, not nested one extra folder).
4. Do not upload a real `.env` file or API key.
5. Commit and push.

## Deploy with secure Groq server key on Netlify
1. Import the GitHub repository into Netlify (recommended) or connect the repository in Netlify.
2. Build settings: Publish directory `.`; Functions directory `netlify/functions` (already in `netlify.toml`). No frontend build command is required.
3. In Netlify Site configuration → Environment variables, add `GROQ_API_KEY` with your Groq secret key. Do not put it in `index.html`, GitHub, `.env` committed to Git, or screenshots.
4. Trigger a new deploy after adding the variable.
5. In the app choose the Groq engine and leave the personal key field empty. The app will call `/.netlify/functions/groq-audio` and `/.netlify/functions/groq-chat`.
6. If you are hosting on GitHub Pages or another static host without server functions, the server proxy will not exist. Use the free browser-local Whisper engine, or enter your own Groq key for that session only. Do not use a shared/public key in the browser.

## Security and privacy notes
- A server-side key is safer than a key embedded in the browser, but these starter functions do not implement durable per-user quotas, authentication, or distributed rate limiting. Before opening a public service to everyone, add identity/authentication, rate limits (e.g. a supported rate-limit store), abuse monitoring, and usage caps. Otherwise a public endpoint can consume your Groq quota.
- Audio submitted to the Groq proxy is sent to Groq for processing. Update your privacy notice and obtain user consent before enabling this for other people.
- The personal BYOK field sends requests directly from the browser to Groq and is intended only for a user's own key. It is session-only and is not a secure way to distribute a shared API key.
- If a key was previously committed to a public repository or shared deployment, revoke/rotate it at the provider.
- The local Whisper engine runs on the user's device. Model download, device performance, memory, and internet access for the initial model download affect speed.
- Export resolution/FPS depends on browser codec support and device hardware. 4K/60 fps is not guaranteed on every device.

## Existing video export
The app already uses browser Canvas with WebCodecs/MP4 muxing where supported and a MediaRecorder fallback. FFmpeg has deliberately not been added: this project has no demonstrated need for a server-side transcode rewrite, and FFmpeg/WASM would add significant download, memory, hosting and licensing complexity. Reassess only if a concrete export requirement cannot be met by the current engine.

## Test checklist before public launch
- [ ] Local Whisper works with no Groq key.
- [ ] Netlify Groq proxy works with `GROQ_API_KEY` set and personal key field empty.
- [ ] Personal BYOK works only when a user enters their own key; reload does not restore it.
- [ ] No real API key appears in GitHub source, browser localStorage, or logs.
- [ ] Test Hindi, Hinglish, English, music and speech.
- [ ] Test short and long video export, MP4 playback, audio sync and cancellation.
- [ ] Test Chrome, Edge, Android Chrome and Safari/iOS separately.
- [ ] Test offline/PWA caching and clear-cache/update flow.
- [ ] Add authentication, durable rate limiting and usage caps before public multi-user launch.

## License
Keep `FONT-LICENSES.txt` and all existing notices when redistributing the bundled fonts. Review the licenses of any new third-party package before adding it.
