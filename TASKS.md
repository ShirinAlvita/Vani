# Vani delivery tasks

## Done locally

- [x] Mobile-first Vani interface and navigation
- [x] Explicit-start browser voice flow with text fallback
- [x] Confirmation-first reminders, draft messages, plan review, Security Center
- [x] Server API validation and local persistence
- [x] Supabase PostgreSQL schema and RLS policy draft
- [x] Environment-variable template and security documentation

## Requires credentials or account approval

- [ ] Create public GitHub repository `vani` and push this project (no secrets or production credentials committed)
- [ ] Provision Supabase; execute schema; configure Auth and server JWT verification
- [ ] Add Sarvam API key; implement/validate Saaras and Bulbul server calls in deployed environment
- [ ] Authorize Wispr Flow Remote MCP if the hackathon rules permit its use
- [ ] Create Railway project, set variables, deploy, and verify URL on desktop + mobile

## Before production launch

- [ ] Replace the development `MemoryStore` and `x-vani-user` identity path
- [ ] Add rate limits, CSP, audit redaction, service-specific retries, and observability
- [ ] Add push/email notification worker for confirmed reminders
- [ ] Conduct accessibility, language, and security testing with representative users
