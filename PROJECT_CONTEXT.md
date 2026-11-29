# Project context: Vani

Vani helps users in India accomplish routine digital tasks through natural multilingual conversations. The target users include people with limited digital literacy, so clarity, large controls, predictable confirmation, and forgiving recovery from speech errors are core product requirements rather than polish.

## Product principles

1. The user stays in control: listen only on tap, show transcription, clarify uncertainty, and confirm consequential actions.
2. Multi-language conversations are normal. Preserve context across a switch in script or language.
3. Protect people first: Safe Mode is on by default; no automated payments, no automatic message sending, and cautious security analysis.
4. Privacy is explicit: raw audio is not stored by default; third-party audio processing is disclosed.

## Current implementation boundary

The local application is deliberately service-free and demonstrates the complete interaction loop with browser capabilities and server-side fallbacks. `supabase/schema.sql` and `.env.example` define the production path, but no secret, external account, repository, or deployment is assumed. The UI labels unavailable integrations honestly.
