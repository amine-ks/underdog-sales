import { NextRequest, NextResponse } from "next/server"
import { getSupabaseServiceRoleClient } from "@/lib/supabase"

export async function POST(req: NextRequest) {
  const secret = process.env.ELEVENLABS_WEBHOOK_SECRET
  if (!secret) {
    return NextResponse.json({ error: "Missing ELEVENLABS_WEBHOOK_SECRET" }, { status: 500 })
  }

  const provided = req.headers.get("x-elevenlabs-webhook-secret") || req.nextUrl.searchParams.get("secret")
  if (provided !== secret) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const payload = await req.json()
    const supabase = getSupabaseServiceRoleClient()

    // Optional: derive call_id if present
    const callId = payload?.call_id || null
    const eventType = payload?.event_type || payload?.type || "unknown"

    const { error } = await supabase.from("webhook_logs").insert({
      call_id: callId,
      event_type: eventType,
      payload,
      processed: false,
    })

    if (error) {
      console.error("Supabase insert error:", error)
      return NextResponse.json({ error: "Failed to log webhook" }, { status: 500 })
    }

    return NextResponse.json({ ok: true })
  } catch (e: any) {
    console.error("Webhook handler error:", e)
    return NextResponse.json({ error: "Invalid JSON or server error" }, { status: 400 })
  }
}