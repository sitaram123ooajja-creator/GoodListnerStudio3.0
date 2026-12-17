# v17 — security and GitHub deployment update

- Removed persistent storage of the Groq API key in browser localStorage. Legacy `gl_key` is cleared on app load.
- Personal BYOK is now session-only.
- Added optional Netlify Functions for Groq audio transcription and AI chat, with server-side `GROQ_API_KEY`.
- Added request validation, payload size limits, upstream timeouts, and no-store responses.
- Added `netlify.toml`, `.gitignore`, `.env.example`, `SECURITY.md`, and a privacy-notice template.
- Bumped the service-worker cache from v16 to v17.
- Preserved the existing static app, Canvas renderer, MP4 muxer, templates, fonts, PWA and browser-local library.
