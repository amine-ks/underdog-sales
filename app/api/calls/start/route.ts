import { NextRequest, NextResponse } from 'next/server'
import { getSupabaseServiceRoleClient } from '@/lib/supabase'

export async function POST(request: NextRequest) {
  try {
    const supabase = getSupabaseServiceRoleClient()
    const body = await request.json().catch(() => ({}))
    const { prospect_id } = body || {}

    // Select a prospect: prefer provided prospect_id; else pick a random active one
    let selectedProspect: any = null

    if (prospect_id) {
      const { data: prospect, error: prospectError } = await supabase
        .from('prospects')
        .select('*')
        .eq('id', prospect_id)
        .eq('is_active', true)
        .single()

      if (prospectError || !prospect) {
        return NextResponse.json({ error: 'Prospect not found or inactive' }, { status: 404 })
      }
      selectedProspect = prospect
    } else {
      const { data: prospects, error: prospectsError } = await supabase
        .from('prospects')
        .select('*')
        .eq('is_active', true)

      if (prospectsError) {
        console.error('Error fetching prospects:', prospectsError)
        return NextResponse.json(
          { error: 'Failed to fetch prospects' },
          { status: 500 }
        )
      }

      if (!prospects || prospects.length === 0) {
        return NextResponse.json(
          { error: 'No active prospects available' },
          { status: 404 }
        )
      }

      const randomIndex = Math.floor(Math.random() * prospects.length)
      selectedProspect = prospects[randomIndex]
    }

    // Create practice call record
    const { data: callRecord, error: callError } = await supabase
      .from('practice_calls')
      .insert({
        prospect_id: selectedProspect.id,
        status: 'pending',
        started_at: new Date().toISOString(),
      })
      .select()
      .single()

    if (callError) {
      console.error('Error creating call record:', callError)
      return NextResponse.json(
        { error: 'Failed to create call record' },
        { status: 500 }
      )
    }

    // Get ElevenLabs signed URL for conversation
    const conversationResponse = await fetch(`https://api.elevenlabs.io/v1/convai/conversation/get-signed-url?agent_id=${selectedProspect.elevenlabs_agent_id}`, {
      method: 'GET',
      headers: {
        'xi-api-key': process.env.ELEVENLABS_API_KEY!,
      },
    })

    if (!conversationResponse.ok) {
      const errorText = await conversationResponse.text()
      console.error('ElevenLabs API error:', errorText)
      await supabase
        .from('practice_calls')
        .update({ status: 'failed' })
        .eq('id', callRecord.id)

      return NextResponse.json(
        { error: 'Failed to start conversation with ElevenLabs' },
        { status: 500 }
      )
    }

    const conversationData = await conversationResponse.json()

    // Update call record to active status
    const { error: updateError } = await supabase
      .from('practice_calls')
      .update({ status: 'active' })
      .eq('id', callRecord.id)

    if (updateError) {
      console.error('Error updating call record:', updateError)
      // Not fatal; continue returning signed URL
    }

    return NextResponse.json({
      success: true,
      call_id: callRecord.id,
      prospect: selectedProspect,
      conversation_url: conversationData.signed_url,
    })

  } catch (error) {
    console.error('Unexpected error in start call API:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}