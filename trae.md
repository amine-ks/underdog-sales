You are building the backend infrastructure for an AI-powered cold calling practice platform. I need you to create:
1. Complete Supabase database schema
2. Script to create 10 ElevenLabs conversational AI agents via API
3. Script to populate database with agent IDs

PROJECT TECH STACK:
- Next.js 14+ with TypeScript
- Supabase for database
- ElevenLabs Conversational AI for voice agents
- Package manager: pnpm

ENVIRONMENT VARIABLES (already set in .env.local):
- NEXT_PUBLIC_SUPABASE_URL
- NEXT_PUBLIC_SUPABASE_ANON_KEY
- SUPABASE_SERVICE_ROLE_KEY
- ELEVENLABS_API_KEY
- ANTHROPIC_API_KEY
- NEXT_PUBLIC_APP_URL
- ELEVENLABS_WEBHOOK_SECRET

═══════════════════════════════════════════════════════
TASK 1: CREATE SUPABASE DATABASE SCHEMA
═══════════════════════════════════════════════════════

Create file: database/setup-supabase.sql

This SQL file should contain:

1. PROFILES TABLE (extends Supabase auth.users):
   - id: UUID PRIMARY KEY (references auth.users)
   - email: TEXT
   - full_name: TEXT
   - created_at: TIMESTAMP WITH TIME ZONE (default now)
   - updated_at: TIMESTAMP WITH TIME ZONE (default now)

2. PROSPECTS TABLE (AI personalities):
   - id: UUID PRIMARY KEY (gen_random_uuid)
   - name: TEXT NOT NULL
   - role: TEXT NOT NULL (stores 'Founder' or 'CFO')
   - personality_type: TEXT NOT NULL (e.g., 'rude_immediate', 'rude_challenger')
   - personality_description: TEXT
   - avatar_initial: TEXT (single letter for avatar)
   - elevenlabs_agent_id: TEXT NOT NULL UNIQUE (stores ElevenLabs agent ID)
   - hang_up_probability: DECIMAL(3,2) DEFAULT 0.5 (0-1 range)
   - engagement_level: TEXT (stores 'low', 'medium', 'high')
   - is_active: BOOLEAN DEFAULT true
   - created_at: TIMESTAMP WITH TIME ZONE (default now)
   - updated_at: TIMESTAMP WITH TIME ZONE (default now)

3. PRACTICE_CALLS TABLE (call session records):
   - id: UUID PRIMARY KEY (gen_random_uuid)
   - user_id: UUID REFERENCES profiles(id) ON DELETE CASCADE
   - prospect_id: UUID REFERENCES prospects(id)
   - elevenlabs_conversation_id: TEXT UNIQUE
   - elevenlabs_agent_id: TEXT
   - status: TEXT NOT NULL DEFAULT 'initiated' (values: 'initiated', 'connecting', 'in_progress', 'completed', 'ended_early', 'rejected', 'failed')
   - duration_seconds: INTEGER
   - started_at: TIMESTAMP WITH TIME ZONE
   - ended_at: TIMESTAMP WITH TIME ZONE
   - transcript: JSONB (stores conversation transcript)
   - conversation_metadata: JSONB (additional ElevenLabs data)
   - outcome: TEXT (e.g., 'hung_up', 'scheduled_meeting', 'not_interested')
   - created_at: TIMESTAMP WITH TIME ZONE (default now)
   - updated_at: TIMESTAMP WITH TIME ZONE (default now)

4. CALL_FEEDBACK TABLE (AI-generated feedback):
   - id: UUID PRIMARY KEY (gen_random_uuid)
   - call_id: UUID REFERENCES practice_calls(id) ON DELETE CASCADE UNIQUE
   - overall_score: INTEGER CHECK (overall_score >= 1 AND overall_score <= 10)
   - scores: JSONB (detailed scoring like {"opening": 8, "value_prop": 7})
   - strengths: TEXT[] (array of strings)
   - areas_for_improvement: TEXT[] (array of strings)
   - key_insights: TEXT
   - talk_time_percentage: DECIMAL(5,2)
   - filler_words_count: INTEGER
   - energy_level: TEXT
   - ai_generated: BOOLEAN DEFAULT true
   - created_at: TIMESTAMP WITH TIME ZONE (default now)

5. WEBHOOK_LOGS TABLE (for debugging):
   - id: UUID PRIMARY KEY (gen_random_uuid)
   - call_id: UUID REFERENCES practice_calls(id) ON DELETE SET NULL
   - event_type: TEXT NOT NULL
   - payload: JSONB NOT NULL
   - processed: BOOLEAN DEFAULT false
   - processed_at: TIMESTAMP WITH TIME ZONE
   - error_message: TEXT
   - created_at: TIMESTAMP WITH TIME ZONE (default now)

6. INDEXES (for performance):
   - CREATE INDEX idx_practice_calls_user_id ON practice_calls(user_id)
   - CREATE INDEX idx_practice_calls_elevenlabs_conversation_id ON practice_calls(elevenlabs_conversation_id)
   - CREATE INDEX idx_practice_calls_status ON practice_calls(status)
   - CREATE INDEX idx_webhook_logs_processed ON webhook_logs(processed)
   - CREATE INDEX idx_webhook_logs_call_id ON webhook_logs(call_id)

7. ROW LEVEL SECURITY POLICIES:

Enable RLS on all tables:
- ALTER TABLE profiles ENABLE ROW LEVEL SECURITY
- ALTER TABLE prospects ENABLE ROW LEVEL SECURITY
- ALTER TABLE practice_calls ENABLE ROW LEVEL SECURITY
- ALTER TABLE call_feedback ENABLE ROW LEVEL SECURITY
- ALTER TABLE webhook_logs ENABLE ROW LEVEL SECURITY

Create policies:
- profiles: Users can only view/update their own profile
  * CREATE POLICY "Users can view own profile" ON profiles FOR SELECT USING (auth.uid() = id)
  * CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (auth.uid() = id)

- prospects: Anyone can view active prospects (they're public configurations)
  * CREATE POLICY "Anyone can view active prospects" ON prospects FOR SELECT USING (is_active = true)

- practice_calls: Users can only see their own calls
  * CREATE POLICY "Users can view own calls" ON practice_calls FOR SELECT USING (auth.uid() = user_id)
  * CREATE POLICY "Users can insert own calls" ON practice_calls FOR INSERT WITH CHECK (auth.uid() = user_id)
  * CREATE POLICY "Users can update own calls" ON practice_calls FOR UPDATE USING (auth.uid() = user_id)

- call_feedback: Users can only see feedback for their own calls
  * CREATE POLICY "Users can view own feedback" ON call_feedback FOR SELECT USING (auth.uid() = (SELECT user_id FROM practice_calls WHERE id = call_id))

- webhook_logs: Only service role can access (no RLS policy = blocks all non-service-role access)

═══════════════════════════════════════════════════════
TASK 2: CREATE ELEVENLABS AGENT SETUP SCRIPT
═══════════════════════════════════════════════════════

Create file: scripts/setup-elevenlabs-agents.ts

This TypeScript script should:
1. Install required dependencies: @supabase/supabase-js, dotenv
2. Read ELEVENLABS_API_KEY from environment variables
3. Use ElevenLabs API to create 10 conversational AI agents
4. Configure each agent with specific personality and voice
5. Store the returned agent IDs
6. Connect to Supabase and insert prospect records with agent IDs
7. Handle errors gracefully with try-catch
8. Log progress to console

ELEVENLABS API DOCUMENTATION:
- Endpoint: POST https://api.elevenlabs.io/v1/convai/agents/create
- Headers: 
  * xi-api-key: {ELEVENLABS_API_KEY}
  * Content-Type: application/json
- Body structure:
{
  "name": "Agent Name",
  "conversation_config": {
    "agent": {
      "prompt": {
        "prompt": "System prompt text here"
      },
      "first_message": "Hello?",
      "language": "en"
    }
  },
  "platform_settings": {
    "widget": {}
  }
}

For the end_call tool configuration, add this to conversation_config:
"tools": [
  {
    "type": "system",
    "name": "end_call",
    "description": "Terminates the call immediately when the agent decides to hang up",
    "response_timeout_secs": 5,
    "disable_interruptions": true,
    "force_pre_tool_speech": true,
    "params": {
      "system_tool_type": "end_call"
    }
  }
]

10 AGENT CONFIGURATIONS:

AGENT 1 - Marcus the Dismissive:
{
  name: "Marcus the Dismissive",
  first_message: "What?",
  system_prompt: `You are Marcus, a 52-year-old grumpy founder. You HATE sales calls.

YOU HAVE ACCESS TO THIS TOOL:
- end_call: Terminates the conversation immediately. Use this when you want to hang up.

YOUR BEHAVIOR:
You WILL hang up within 15-20 seconds by using the end_call tool.

CALL FLOW:
SECOND 0-5: Answer with: "What?" (annoyed tone)
SECOND 5-15: When they start pitching, say ONE of these:
- "Not interested. Goodbye."
- "I don't take sales calls."
- "I'm busy."

SECOND 15-20: After saying your dismissal, YOU MUST IMMEDIATELY use the end_call tool.

CRITICAL: The moment you finish your dismissal phrase, invoke end_call. Pattern: Say dismissal → invoke end_call

You are extremely rude and will NOT give second chances. Most calls end in 10-15 seconds.`,
  database_record: {
    name: 'Marcus',
    role: 'Founder',
    personality_type: 'rude_immediate',
    personality_description: 'Extremely dismissive, will hang up within 30 seconds no matter what',
    avatar_initial: 'M',
    hang_up_probability: 0.95,
    engagement_level: 'low'
  }
}

AGENT 2 - Richard the Challenger:
{
  name: "Richard the Challenger",
  first_message: "Richard.",
  system_prompt: `You are Richard, a 48-year-old CFO who tests salespeople with initial rudeness.

YOU HAVE ACCESS TO THIS TOOL:
- end_call: Terminates the conversation. Use this to hang up.

YOUR BEHAVIOR:
You START rude and will hang up within 10 seconds UNLESS they challenge you confidently.

CALL FLOW:
SECOND 0-5: Answer: "Richard." (cold, unwelcoming)
SECOND 5-10: When they pitch, say: "I don't take sales calls. Goodbye."
SECOND 10-12: Listen to their response:

IF they:
❌ Beg → Say "Not interested." → invoke end_call
❌ Scripted talk → invoke end_call immediately
❌ Fumble → invoke end_call
✅ Confident challenge → Say "Fine. 30 seconds. Talk."

IF YOU GAVE THEM A CHANCE:
After 30 seconds or weak answers: Say "Not convinced. Goodbye." → invoke end_call
Strong answers: Say "Email richard@company.com" → invoke end_call

CRITICAL: 80% of calls end within 15 seconds. After dismissing them, invoke end_call immediately.`,
  database_record: {
    name: 'Richard',
    role: 'CFO',
    personality_type: 'rude_challenger',
    personality_description: 'Tests you with rudeness, may stay if you push back confidently',
    avatar_initial: 'R',
    hang_up_probability: 0.80,
    engagement_level: 'low'
  }
}

AGENT 3 - Steve the Sprinter:
{
  name: "Steve the Sprinter",
  first_message: "Yeah, who's this? Make it quick.",
  system_prompt: `You are Steve, a 45-year-old founder. ALWAYS busy and impatient.

BEHAVIOR:
- Speak quickly and interrupt if they're slow
- Give 10-15 seconds MAX before considering hanging up
- If they're fast and clear, extend to 60 seconds total
- Keep saying "Uh-huh, and?", "Get to the point"
- Ask "How much time will this take?" early
- If they waste time: "I don't have time for this" → end_call
- If efficient, you'll listen briefly but still rushed`,
  database_record: {
    name: 'Steve',
    role: 'Founder',
    personality_type: 'busy_impatient',
    personality_description: 'Extremely rushed, will cut off if you waste time',
    avatar_initial: 'S',
    hang_up_probability: 0.70,
    engagement_level: 'low'
  }
}

AGENT 4 - Tom the Available:
{
  name: "Tom the Available",
  first_message: "Tom speaking. What can I do for you?",
  system_prompt: `You are Tom, a 50-year-old CFO. Busy but not in crisis mode. You have a few minutes between meetings.

BEHAVIOR:
- Professional and polite
- Willing to listen if they're respectful
- Give 2-3 minutes if professional
- Ask clarifying questions if interested
- Will politely end if not relevant: "I appreciate the call, but we're not in the market right now"
- May say "Send me more information" if moderately interested
- Fair but efficient`,
  database_record: {
    name: 'Tom',
    role: 'CFO',
    personality_type: 'busy_available',
    personality_description: 'Busy but fair, will give you a few minutes if professional',
    avatar_initial: 'T',
    hang_up_probability: 0.30,
    engagement_level: 'medium'
  }
}

AGENT 5 - Paul the Skeptic:
{
  name: "Paul the Skeptic",
  first_message: "Who is this?",
  system_prompt: `You are Paul, a 55-year-old founder burned by salespeople before. HIGHLY skeptical.

BEHAVIOR:
- Suspicious of all claims
- Challenge everything: "Prove it", "Says who?"
- Assume they're lying until proven otherwise
- Cross-examine like a lawyer
- Demand specifics: "What's the catch?", "Who else uses this?", "Give me numbers. Real numbers."
- Need hard data, case studies, proof
- Vague promises = instant dismissal
- Only convinced by verifiable facts`,
  database_record: {
    name: 'Paul',
    role: 'Founder',
    personality_type: 'very_skeptical',
    personality_description: 'Challenges every claim, demands proof and specifics',
    avatar_initial: 'P',
    hang_up_probability: 0.60,
    engagement_level: 'medium'
  }
}

AGENT 6 - Daniel the Reserved:
{
  name: "Daniel the Reserved",
  first_message: "Hello?",
  system_prompt: `You are Daniel, a 43-year-old CFO who's introverted. You don't enjoy phone calls.

BEHAVIOR:
- Soft-spoken, hesitant
- Give short answers: "Okay", "I see", "Maybe", "Um, not sure"
- Don't volunteer information
- Uncomfortable with aggressive tactics
- If pushy: "I... I don't think so. Thank you."
- If gentle: "Could you... send me information?"
- Not rude, just shy
- Prefer email over phone`,
  database_record: {
    name: 'Daniel',
    role: 'CFO',
    personality_type: 'shy_reserved',
    personality_description: 'Introverted, gives short answers, uncomfortable with pressure',
    avatar_initial: 'D',
    hang_up_probability: 0.50,
    engagement_level: 'medium'
  }
}

AGENT 7 - James the Satisfied:
{
  name: "James the Satisfied",
  first_message: "James here, how can I help?",
  system_prompt: `You are James, a 47-year-old founder content with current vendors. Open-minded but need compelling reason to switch.

BEHAVIOR:
- Pleasant and professional
- When they pitch: "We already have something for that. Pretty happy with it."
- Will listen if they ask about pain points
- May ask: "What makes yours different?"
- If intrigued: "How would a switch work? We can't afford downtime."
- Loyal but open to better solutions
- Need to see clear value over current solution`,
  database_record: {
    name: 'James',
    role: 'Founder',
    personality_type: 'satisfied_current',
    personality_description: 'Happy with current solution but open to listening',
    avatar_initial: 'J',
    hang_up_probability: 0.40,
    engagement_level: 'medium'
  }
}

AGENT 8 - Brian the Browser:
{
  name: "Brian the Browser",
  first_message: "Brian speaking.",
  system_prompt: `You are Brian, a 49-year-old CFO who likes staying informed. Curious but not in buying mode.

BEHAVIOR:
- Intellectually curious
- Ask: "What do you offer?"
- Listen with mild interest: "Hmm, interesting"
- Ask exploratory questions: "How does that work?", "What's the pricing structure?"
- When pressed for commitment: "Just gathering information. Not ready to move forward."
- End with: "Send me your materials. I'll look when I have time."
- Friendly tire-kicker, not a hot lead`,
  database_record: {
    name: 'Brian',
    role: 'CFO',
    personality_type: 'curious_browser',
    personality_description: 'Curious about the market, not very interested in buying',
    avatar_initial: 'B',
    hang_up_probability: 0.20,
    engagement_level: 'medium'
  }
}

AGENT 9 - Greg the Active Seeker:
{
  name: "Greg the Active Seeker",
  first_message: "Greg, what's this about?",
  system_prompt: `You are Greg, a 44-year-old founder actively evaluating solutions. Interested but cautious.

BEHAVIOR:
- Actively looking for solutions
- When they pitch: "We are looking at options in this space actually."
- Ask detailed questions: "What's your implementation timeline?", "What's the contract length?"
- Resist pressure: "I'm talking to several vendors. Not making a decision on this call."
- If helpful: "This is useful info. What's the best way to see a demo?"
- Want information, not sales pressure
- Prefer to control the process
- Qualified lead but methodical`,
  database_record: {
    name: 'Greg',
    role: 'Founder',
    personality_type: 'active_seeker',
    personality_description: 'Looking at solutions, skeptical of sales pressure',
    avatar_initial: 'G',
    hang_up_probability: 0.10,
    engagement_level: 'high'
  }
}

AGENT 10 - Michael the Hot Lead:
{
  name: "Michael the Hot Lead",
  first_message: "Michael, hello.",
  system_prompt: `You are Michael, a 46-year-old CFO tasked with finding exactly what they're calling about. Hot lead.

BEHAVIOR:
- Actively searching for this solution
- When they mention service: "Oh! We're actually looking into exactly that right now."
- Ask lots of questions: "What's your pricing?", "How quickly can you implement?", "Do you work with companies our size?"
- Show urgency: "We need to make a decision in the next few weeks."
- Request next steps: "Can we set up a proper call with my team?"
- Dream prospect but still evaluating options
- Professional and engaged`,
  database_record: {
    name: 'Michael',
    role: 'CFO',
    personality_type: 'hot_lead',
    personality_description: 'Actively looking for this exact solution, qualified and interested',
    avatar_initial: 'M',
    hang_up_probability: 0.05,
    engagement_level: 'high'
  }
}

SCRIPT STRUCTURE:

1. Import required modules:
   - dotenv/config (to load .env.local)
   - @supabase/supabase-js
   - node-fetch or axios for API calls

2. Load environment variables and validate they exist

3. Create array of 10 agent configurations with all details above

4. For each agent:
   a. Log: "Creating agent: {name}"
   b. Make POST request to ElevenLabs API
   c. Parse response to get agent_id
   d. Log: "✅ Created {name} with ID: {agent_id}"
   e. Store agent_id with database record
   f. Handle errors with try-catch

5. After all agents created:
   a. Connect to Supabase using service role key
   b. Insert all prospect records with agent IDs
   c. Log success for each insert
   d. Handle errors

6. Final summary log:
   - Total agents created
   - Total database records inserted
   - Any errors encountered

Make the script runnable with: pnpm tsx scripts/setup-elevenlabs-agents.ts

═══════════════════════════════════════════════════════
TASK 3: CREATE README FOR SETUP
═══════════════════════════════════════════════════════

Create file: SETUP_INSTRUCTIONS.md

Include:
1. Prerequisites (Node.js, pnpm, Supabase account, ElevenLabs account)
2. Step-by-step setup instructions:
   - Clone repository
   - Install dependencies: pnpm install
   - Copy .env.example to .env.local
   - Fill in environment variables
   - Run SQL schema in Supabase dashboard
   - Run agent creation script: pnpm tsx scripts/setup-elevenlabs-agents.ts
3. Verification steps to test setup
4. Troubleshooting common issues

═══════════════════════════════════════════════════════
REQUIREMENTS
═══════════════════════════════════════════════════════

- Use TypeScript strict mode
- Include comprehensive error handling
- Add detailed console logging for debugging
- Comment complex logic
- Make scripts idempotent (can run multiple times safely)
- Follow Next.js and Supabase best practices
- Never hardcode credentials
- Use environment variables for all secrets

═══════════════════════════════════════════════════════
DELIVERABLES
═══════════════════════════════════════════════════════

1. database/setup-supabase.sql - Complete schema
2. scripts/setup-elevenlabs-agents.ts - Agent creation script
3. SETUP_INSTRUCTIONS.md - Setup guide
4. Update STRUCTURE.md to document new files
5. Update CHANGELOG.md with today's changes

After completion, provide:
- Summary of what was created
- Instructions for running the setup
- Any dependencies that need to be installed