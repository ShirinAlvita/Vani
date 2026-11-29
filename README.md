# Vani

Vani is a mobile-first, multilingual voice assistant for everyday tasks in India. It supports Telugu, Hindi, Tamil, Kannada, Bengali, and English conversations, including code-mixed requests, with a safe confirmation-first action model.

## Run locally

Requires Node 20+ (no package installation needed):

```powershell
Copy-Item .env.example .env
node server.js
```

Open `http://localhost:3000`. The app runs in useful demo mode without credentials: reminders and drafts persist for the development server lifetime, browser speech recognition is used only after the user taps the microphone, and browser speech synthesis provides spoken responses.

## What works now

- Responsive Home, Conversations, Reminders, Automations, Messages, Security, Activity, and Settings screens.
- Explicit-start voice control with permission-denial guidance, text input fallback, listening/speaking states, and word-by-word spoken-response highlighting.
- Intent detection for reminders, edits to the latest reminder (including “30 minutes earlier”), message drafting, multi-step plan review, and security warnings.
- Editable confirmation step before reminders, drafts, and plans take effect. Drafts never send from this app. Payments are never initiated.
- Security Center detects common UPI, courier-link, job-fee, and urgency red flags, without making any safety guarantee.
- Node API input limits and validation; development records are keyed per demo user. A ready-to-run Supabase schema enables authentication-bound rows and RLS in production.

## Production integrations

| Capability | Production behavior | Local fallback |
| --- | --- | --- |
| Speech recognition | Sarvam Saaras v4 via server-only `SARVAM_API_KEY`; request `codemix` / word timestamps as appropriate | Browser `SpeechRecognition`, or typing |
| Speech output | Sarvam Bulbul v4 Flash via server-only key, language code selected from detected language | Browser `speechSynthesis` |
| Authentication and data | Supabase Auth + PostgreSQL schema in `supabase/schema.sql`; RLS required | Development-memory store |
| Wispr Flow | Optional account-authorized Remote MCP connection only | Disabled; no unofficial API |

Sarvam’s current documentation lists Saaras v4 for 23 language STT with `codemix` and Bulbul v4 Flash for Hindi, English, Bengali, Kannada, Tamil, and Telugu. See [Sarvam models](https://docs.sarvam.ai/api/getting-started/models), [STT overview](https://docs.sarvam.ai/api/api-guides-tutorials/speech-to-text/overview), and [Bulbul language codes](https://docs.sarvam.ai/api/api-guides-tutorials/text-to-speech/how-to/set-the-language). Wispr’s officially documented external mechanism is its account-authorized [Remote MCP server](https://docs.wisprflow.ai/articles/9551372685-connect-an-mcp-client-to-wispr-flow-remote-mcp-server); Vani does not claim a direct public API.

## Secure deployment checklist

1. Create a Supabase project, execute `supabase/schema.sql`, configure an authenticated server-side data adapter, and enable email/OTP login as appropriate.
2. Put `SARVAM_API_KEY`, Supabase keys, and optional `WISPR_FLOW_MCP_URL` in Railway variables. Never put them in client JavaScript or commit `.env`.
3. Replace the development `MemoryStore` before production. Validate Supabase JWTs server-side; derive `user_id` only from verified claims, not `x-vani-user`.
4. Use Sarvam only from the backend. Delete audio buffers immediately after the transcription completes; disclose temporary third-party processing in the privacy notice.
5. Keep confirmation mandatory for messages, calendar connections, and every sensitive action. Keep payments disabled.

## Railway

This repo includes `railway.toml`. On Railway, connect the GitHub repository, add the variables from `.env.example`, deploy, then check `/api/health` and test microphone permission from a mobile device. Do not mark an integration live until it is observed there.

## Tests

```powershell
node --test test/*.test.js
```
