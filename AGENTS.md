# Vani agent guidance

- Keep the app voice-first, but request microphone permission only after an explicit user action.
- Never retain raw audio by default. Keys remain server-only.
- Do not execute a payment, external message, or other sensitive action without an editable user confirmation.
- Never claim a link is safe; explain observable risk signals and advise an independent verification path.
- Preserve language and conversation context when adding intents; support code-mixed input.
- Before production deployment, replace development memory storage and header-based demo identity with verified Supabase authentication and RLS queries.
- Keep Sarvam and Wispr integrations honest: only use documented, authorized interfaces.
