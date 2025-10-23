export interface Prospect {
  id?: string;
  name: string;
  role: 'Founder' | 'CFO';
  personality_type: string;
  personality_description: string;
  avatar_initial: string;
  elevenlabs_agent_id: string;
  hang_up_probability: number;
  engagement_level: 'low' | 'medium' | 'high';
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface PracticeCall {
  id?: string;
  prospect_id: string;
  elevenlabs_conversation_id?: string;
  conversation_url?: string;
  status: 'pending' | 'active' | 'completed' | 'failed';
  started_at?: string;
  ended_at?: string;
  created_at?: string;
  updated_at?: string;
}