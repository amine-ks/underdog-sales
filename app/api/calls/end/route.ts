import { NextRequest, NextResponse } from 'next/server'
import { getSupabaseServiceRoleClient } from '@/lib/supabase'

export async function POST(request: NextRequest) {
  try {
    const { call_id, conversation_url } = await request.json()

    if (!call_id) {
      return NextResponse.json(
        { error: 'call_id is required' },
        { status: 400 }
      )
    }

    const supabase = getSupabaseServiceRoleClient()

    // Note: For WebSocket conversations, the connection is typically closed by the client
    // No specific API endpoint is needed to end the conversation on the server side
    if (conversation_url) {
      console.log('Conversation ended for URL:', conversation_url)
    }

    // Update call record to completed
    const { error: updateError } = await supabase
      .from('practice_calls')
      .update({
        status: 'completed',
        ended_at: new Date().toISOString(),
      })
      .eq('id', call_id)

    if (updateError) {
      console.error('Error updating call record:', updateError)
      return NextResponse.json(
        { error: 'Failed to update call record' },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      message: 'Call ended successfully',
    })

  } catch (error) {
    console.error('Unexpected error in end call API:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}