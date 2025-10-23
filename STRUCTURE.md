# Project Structure

## /app
- `layout.tsx` - Root layout with providers
- `page.tsx` - Landing page (Master Cold Calling hero)

## /components
- `/sections` - Client-side page layouts
- `/ui` - shadcn components

## /lib
- `supabase.ts` - Supabase client configuration (anon and service role)
- `utils.ts` - Utility functions (shadcn default)

## /app/api
- `/elevenlabs/webhook/route.ts` - ElevenLabs webhook receiver (logs to Supabase)

## /database
- `setup-supabase.sql` - Complete Supabase schema (tables, indexes, RLS)
- `/migrations` - Database migration files

## /scripts
- `setup-elevenlabs-agents.ts` - Creates 10 ElevenLabs agents via API and seeds `prospects`

## Root docs
- `SETUP_INSTRUCTIONS.md` - Setup guide (envs, schema, agent script)