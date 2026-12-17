# Security policy

## API keys
- Never commit real provider API keys, `.env` files, tokens, or credentials.
- The browser app removes the legacy `gl_key` localStorage entry and does not persist newly entered personal Groq keys.
- For a private Netlify deployment, set `GROQ_API_KEY` in Netlify environment variables so the key remains server-side.
- The included serverless proxy is not an authenticated public SaaS gateway. Do not expose it to unrestricted public traffic until authentication, durable rate limiting, quotas, and abuse monitoring have been implemented.
- If a key was ever committed or shared, revoke it and create a new one.

## Reporting
Do not publish credentials or private user videos in public issue reports. Report security issues privately to the repository owner.
