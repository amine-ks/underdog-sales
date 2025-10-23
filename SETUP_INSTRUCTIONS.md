# Setup Instructions

## Prerequisites
- Node.js 18+
- pnpm
- Supabase account and project
- ElevenLabs account with API access

## Steps
1. Clone repository
2. Install dependencies: `pnpm install`
3. Ensure `.env.local` exists and is filled:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `ELEVENLABS_API_KEY`
   - `ANTHROPIC_API_KEY`
   - `NEXT_PUBLIC_APP_URL`
   - `ELEVENLABS_WEBHOOK_SECRET`
4. Apply database schema:
   - Open Supabase SQL editor
   - Paste and run `database/setup-supabase.sql`
5. Create agents and seed prospects:
   - Run: `pnpm tsx scripts/setup-elevenlabs-agents.ts`

## Verification
- In Supabase, check tables: `prospects`, `practice_calls`, `call_feedback`, `webhook_logs`
- Confirm 10 prospects exist with `elevenlabs_agent_id` set

## Troubleshooting
- Missing env vars: ensure `.env.local` is complete
- ElevenLabs errors: verify `ELEVENLABS_API_KEY` and account permissions
- Supabase errors: verify service role key and URL
- Network issues: retry after a few minutes