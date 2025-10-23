-- Enable required extensions
create extension if not exists pgcrypto;

-- 1. PROFILES TABLE
create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- 2. PROSPECTS TABLE (AI personalities)
create table if not exists prospects (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  role text not null,
  personality_type text not null,
  personality_description text,
  avatar_initial text,
  elevenlabs_agent_id text not null unique,
  hang_up_probability numeric(3,2) default 0.5,
  engagement_level text,
  is_active boolean default true,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- 3. PRACTICE_CALLS TABLE (call session records)
create table if not exists practice_calls (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) on delete cascade,
  prospect_id uuid references prospects(id),
  elevenlabs_conversation_id text unique,
  elevenlabs_agent_id text,
  status text not null default 'initiated',
  duration_seconds integer,
  started_at timestamptz,
  ended_at timestamptz,
  transcript jsonb,
  conversation_metadata jsonb,
  outcome text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- 4. CALL_FEEDBACK TABLE (AI-generated feedback)
create table if not exists call_feedback (
  id uuid primary key default gen_random_uuid(),
  call_id uuid references practice_calls(id) on delete cascade unique,
  overall_score integer check (overall_score >= 1 and overall_score <= 10),
  scores jsonb,
  strengths text[],
  areas_for_improvement text[],
  key_insights text,
  talk_time_percentage numeric(5,2),
  filler_words_count integer,
  energy_level text,
  ai_generated boolean default true,
  created_at timestamptz default now()
);

-- 5. WEBHOOK_LOGS TABLE (for debugging)
create table if not exists webhook_logs (
  id uuid primary key default gen_random_uuid(),
  call_id uuid references practice_calls(id) on delete set null,
  event_type text not null,
  payload jsonb not null,
  processed boolean default false,
  processed_at timestamptz,
  error_message text,
  created_at timestamptz default now()
);

-- 6. INDEXES
create index if not exists idx_practice_calls_user_id on practice_calls(user_id);
create index if not exists idx_practice_calls_elevenlabs_conversation_id on practice_calls(elevenlabs_conversation_id);
create index if not exists idx_practice_calls_status on practice_calls(status);
create index if not exists idx_webhook_logs_processed on webhook_logs(processed);
create index if not exists idx_webhook_logs_call_id on webhook_logs(call_id);

-- 7. ROW LEVEL SECURITY POLICIES
alter table profiles enable row level security;
alter table prospects enable row level security;
alter table practice_calls enable row level security;
alter table call_feedback enable row level security;
alter table webhook_logs enable row level security;

-- profiles policies
DROP POLICY IF EXISTS "Users can view own profile" ON profiles;
CREATE POLICY "Users can view own profile" ON profiles
FOR SELECT USING (auth.uid() = id);

DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
CREATE POLICY "Users can update own profile" ON profiles
FOR UPDATE USING (auth.uid() = id);

-- prospects policies
DROP POLICY IF EXISTS "Anyone can view active prospects" ON prospects;
CREATE POLICY "Anyone can view active prospects" ON prospects
FOR SELECT USING (is_active = true);

-- practice_calls policies
DROP POLICY IF EXISTS "Users can view own calls" ON practice_calls;
CREATE POLICY "Users can view own calls" ON practice_calls
FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert own calls" ON practice_calls;
CREATE POLICY "Users can insert own calls" ON practice_calls
FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own calls" ON practice_calls;
CREATE POLICY "Users can update own calls" ON practice_calls
FOR UPDATE USING (auth.uid() = user_id);

-- call_feedback policies
DROP POLICY IF EXISTS "Users can view own feedback" ON call_feedback;
CREATE POLICY "Users can view own feedback" ON call_feedback
FOR SELECT USING (
  auth.uid() = (
    SELECT user_id FROM practice_calls WHERE id = call_id
  )
);

-- webhook_logs: no policies (service role only)
-- Intentionally leave without policies to block non-service-role access