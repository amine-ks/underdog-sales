# Changelog

## [UI Icons, Button Cursor, Webhook] - 2025-10-22

### Changed
- Replaced `lucide-react` icons with `@iconify/react` across UI components
- Ensured all buttons include `cursor-pointer` via base Button component

### Added
- `lib/supabase.ts` with anon and service role clients
- `app/api/elevenlabs/webhook/route.ts` to securely receive and log ElevenLabs webhooks
- Updated `STRUCTURE.md` to reflect new lib and API route