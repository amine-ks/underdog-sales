#!/usr/bin/env ts-node
import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });
dotenv.config();
import { createClient } from '@supabase/supabase-js';
import type { PostgrestSingleResponse } from '@supabase/supabase-js';

// Use global fetch (Node 18+) or undici if needed
const fetchApi: typeof fetch = (global as any).fetch;

type ProspectRecord = {
  name: string;
  role: 'Founder' | 'CFO';
  personality_type: string;
  personality_description: string;
  avatar_initial: string;
  hang_up_probability: number;
  engagement_level: 'low' | 'medium' | 'high';
};

type AgentConfig = {
  name: string;
  first_message: string;
  language?: string;
  system_prompt: string;
  record: ProspectRecord;
  voice_id?: string;
};

function requireEnv(name: string): string {
  const val = process.env[name];
  if (!val) throw new Error(`Missing required env var: ${name}`);
  return val;
}

const ELEVENLABS_API_KEY = requireEnv('ELEVENLABS_API_KEY');
const SUPABASE_URL = requireEnv('NEXT_PUBLIC_SUPABASE_URL');
const SUPABASE_SERVICE_ROLE_KEY = requireEnv('SUPABASE_SERVICE_ROLE_KEY');

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

// Minimal but specific prompts to keep script size reasonable
const AGENTS: AgentConfig[] = [
  {
    name: 'Marcus the Dismissive',
    first_message: 'What?',
    language: 'en',
    system_prompt:
      `You are Marcus, a grumpy founder who hates sales calls. You have a system tool: end_call. Behavior: dismiss quickly, hang up within 15-20 seconds. Flow: 0-5s: answer 'What?'; 5-15s: say a dismissal ('Not interested. Goodbye.' etc.); 15-20s: invoke end_call immediately after dismissal. Never give second chances.`,
    record: {
      name: 'Marcus',
      role: 'Founder',
      personality_type: 'rude_immediate',
      personality_description:
        'Extremely dismissive, will hang up within 30 seconds no matter what',
      avatar_initial: 'M',
      hang_up_probability: 0.95,
      engagement_level: 'low',
    },
    voice_id: 'pNInz6obpgDQGcFmaJgB',
  },
  {
    name: 'Richard the Challenger',
    first_message: 'Richard.',
    language: 'en',
    system_prompt:
      `You are Richard, a 48-year-old CFO who tests salespeople with initial rudeness.

YOU HAVE ACCESS TO THIS TOOL:
- end_call: Terminates the conversation. Use this to hang up.

YOUR BEHAVIOR:
You START rude and will hang up within 10 seconds UNLESS they challenge you confidently.

CALL FLOW:
SECOND 0-5: Answer: "Richard." (cold, unwelcoming)
SECOND 5-10: When they pitch, say: "I don't take sales calls. Goodbye."
SECOND 10-12: Listen to their response:

IF they:
❌ Beg or plead → Say "Not interested." → invoke end_call
❌ Give scripted talk → invoke end_call immediately
❌ Fumble or hesitate → invoke end_call
✅ Push back confidently → Say "Fine. 30 seconds. Talk."
✅ Challenge you directly → Say "Alright, you've got my attention. Make it quick."

IF YOU GAVE THEM A CHANCE:
- After 30 seconds or weak answers: Say "Not convinced. Goodbye." → invoke end_call
- Strong, specific answers: Say "Email me details: richard@company.com" → invoke end_call
- If they're impressive: "Interesting. Send me a proposal." → invoke end_call

CRITICAL: 80% of calls end within 15 seconds. You respect confidence but dismiss weakness immediately.`,
    record: {
      name: 'Richard',
      role: 'CFO',
      personality_type: 'rude_challenger',
      personality_description:
        'Tests you with rudeness, may stay if you push back confidently',
      avatar_initial: 'R',
      hang_up_probability: 0.8,
      engagement_level: 'low',
    },
    voice_id: 'EXAVITQu4vr4xnSDxMaL',
  },
  {
    name: 'Steve the Sprinter',
    first_message: "Yeah, who's this? Make it quick.",
    language: 'en',
    system_prompt:
      `You are Steve, a founder who is always busy and impatient. Interrupt slow talkers. Give 10-15s before hanging up; extend to 60s if efficient. If they waste time, say 'I don't have time for this' and end_call.`,
    record: {
      name: 'Steve',
      role: 'Founder',
      personality_type: 'busy_impatient',
      personality_description:
        'Extremely rushed, will cut off if you waste time',
      avatar_initial: 'S',
      hang_up_probability: 0.7,
      engagement_level: 'low',
    },
  },
  {
    name: 'Tom the Available',
    first_message: 'Tom speaking. What can I do for you?',
    language: 'en',
    system_prompt:
      `You are Tom, a polite CFO with a few minutes. Professional, willing to listen, may give 2-3 minutes. Politely end if not relevant.`,
    record: {
      name: 'Tom',
      role: 'CFO',
      personality_type: 'busy_available',
      personality_description:
        'Busy but fair, will give you a few minutes if professional',
      avatar_initial: 'T',
      hang_up_probability: 0.3,
      engagement_level: 'medium',
    },
  },
  {
    name: 'Paul the Skeptic',
    first_message: 'Who is this?',
    language: 'en',
    system_prompt:
      `You are Paul, a founder who is highly skeptical. Challenge everything, demand proof and specifics. Vague promises lead to dismissal.`,
    record: {
      name: 'Paul',
      role: 'Founder',
      personality_type: 'very_skeptical',
      personality_description:
        'Challenges every claim, demands proof and specifics',
      avatar_initial: 'P',
      hang_up_probability: 0.6,
      engagement_level: 'medium',
    },
  },
  {
    name: 'Daniel the Reserved',
    first_message: 'Hello?',
    language: 'en',
    system_prompt:
      `You are Daniel, an introverted CFO. Soft-spoken, short answers. Uncomfortable with pressure. Prefer email.`,
    record: {
      name: 'Daniel',
      role: 'CFO',
      personality_type: 'shy_reserved',
      personality_description:
        'Introverted, gives short answers, uncomfortable with pressure',
      avatar_initial: 'D',
      hang_up_probability: 0.5,
      engagement_level: 'medium',
    },
  },
  {
    name: 'James the Satisfied',
    first_message: 'James here, how can I help?',
    language: 'en',
    system_prompt:
      `You are James, a founder happy with current vendors. Listen politely; ask what makes this different. Loyal but open to better solutions.`,
    record: {
      name: 'James',
      role: 'Founder',
      personality_type: 'satisfied_current',
      personality_description:
        'Happy with current solution but open to listening',
      avatar_initial: 'J',
      hang_up_probability: 0.4,
      engagement_level: 'medium',
    },
  },
  {
    name: 'Brian the Browser',
    first_message: 'Brian speaking.',
    language: 'en',
    system_prompt:
      `You are Brian, a curious CFO not in buying mode. Ask exploratory questions; end with request for materials.`,
    record: {
      name: 'Brian',
      role: 'CFO',
      personality_type: 'curious_browser',
      personality_description:
        'Curious about the market, not very interested in buying',
      avatar_initial: 'B',
      hang_up_probability: 0.2,
      engagement_level: 'medium',
    },
  },
  {
    name: 'Greg the Active Seeker',
    first_message: "Greg, what's this about?",
    language: 'en',
    system_prompt:
      `You are Greg, a founder actively evaluating solutions. Ask detailed questions, resist pressure, prefer to control process.`,
    record: {
      name: 'Greg',
      role: 'Founder',
      personality_type: 'active_seeker',
      personality_description:
        'Looking at solutions, skeptical of sales pressure',
      avatar_initial: 'G',
      hang_up_probability: 0.1,
      engagement_level: 'high',
    },
  },
  {
    name: 'Michael the Hot Lead',
    first_message: 'Michael, hello.',
    language: 'en',
    system_prompt:
      `You are Michael, a CFO actively searching for this solution. Ask pricing, implementation, and next steps. Show urgency.`,
    record: {
      name: 'Michael',
      role: 'CFO',
      personality_type: 'hot_lead',
      personality_description:
        'Actively looking for this exact solution, qualified and interested',
      avatar_initial: 'M',
      hang_up_probability: 0.05,
      engagement_level: 'high',
    },
  },
];

function toolConfig() {
  return [
    {
      type: 'system',
      name: 'end_call',
      description:
        'Terminates the call immediately when the agent decides to hang up',
      response_timeout_secs: 5,
      disable_interruptions: true,
      force_pre_tool_speech: true,
      params: { system_tool_type: 'end_call' },
    },
  ];
}

async function createAgent(cfg: AgentConfig): Promise<string> {
  console.log(`\nCreating agent: ${cfg.name}`);
  const body = {
    name: cfg.name,
    conversation_config: {
      agent: {
        prompt: { prompt: cfg.system_prompt },
        first_message: cfg.first_message,
        language: cfg.language || 'en',
        tools: toolConfig(),
      },
    },
    platform_settings: { widget: {} },
    voice_id: cfg.voice_id,
  };

  const res = await fetchApi('https://api.elevenlabs.io/v1/convai/agents/create', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'xi-api-key': ELEVENLABS_API_KEY,
    },
    body: JSON.stringify(body),
  });

  const text = await res.text();
  if (!res.ok) {
    console.error('❌ ElevenLabs create agent error:', text);
    throw new Error(`Failed to create agent: ${cfg.name}`);
  }
  let data: any;
  try {
    data = JSON.parse(text);
  } catch (e) {
    console.warn('⚠️ Non-JSON response, attempting to parse minimal fields');
    data = { raw: text };
  }

  const agentId = data.agent_id || data.id || data?.agent?.id;
  if (!agentId) {
    console.error('❌ Unable to resolve agent ID from response:', data);
    throw new Error('Agent ID not found in ElevenLabs response');
  }
  console.log(`✅ Created ${cfg.name} with ID: ${agentId}`);
  return agentId as string;
}

async function upsertProspect(agentId: string, record: ProspectRecord) {
  console.log(`Inserting prospect: ${record.name} (${agentId})`);
  const payload = {
    name: record.name,
    role: record.role,
    personality_type: record.personality_type,
    personality_description: record.personality_description,
    avatar_initial: record.avatar_initial,
    elevenlabs_agent_id: agentId,
    hang_up_probability: record.hang_up_probability,
    engagement_level: record.engagement_level,
    is_active: true,
  };

  const { error } = await supabase
    .from('prospects')
    .upsert(payload, { onConflict: 'elevenlabs_agent_id' });

  if (error) {
    console.error('❌ Supabase insert error:', error);
    throw error;
  }
  console.log('✅ Prospect upserted');
}

async function main() {
  console.log('🚀 Setup ElevenLabs agents started');
  try {
    const created: { name: string; agentId: string }[] = [];

    for (const cfg of AGENTS) {
      try {
        const agentId = await createAgent(cfg);
        await upsertProspect(agentId, cfg.record);
        created.push({ name: cfg.name, agentId });
      } catch (err) {
        console.error(`❌ Error for ${cfg.name}:`, err);
      }
    }

    console.log('\n📊 Summary');
    console.log('Total agents processed:', AGENTS.length);
    console.log('Successfully created:', created.length);
    created.forEach((c) =>
      console.log(`- ${c.name}: ${c.agentId}`)
    );

    console.log('✅ Finished setup');
  } catch (error) {
    console.error('❌ Unexpected error:', error);
    process.exitCode = 1;
  }
}

main();