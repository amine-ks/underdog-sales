"use client"

import { useState } from "react"
import { toast } from "sonner"
import LandingPage from "@/components/landing-page"
import { PreCallScreen } from "@/components/pre-call-screen"
import DialingScreen from "@/components/dialing-screen"
import ActiveCallScreen from "@/components/active-call-screen"
import CallAnalysisScreen from "@/components/call-analysis-screen"
import { Prospect } from "@/lib/types/database"

type Screen = "landing" | "pre-call" | "dialing" | "active-call" | "call-analysis"

export default function Home() {
  const [currentScreen, setCurrentScreen] = useState<Screen>("landing")
  const [selectedMode, setSelectedMode] = useState<"chat" | "practice" | null>(null)
  const [currentProspect, setCurrentProspect] = useState<Prospect | null>(null)
  const [callData, setCallData] = useState<any>(null)
  // Store call end metadata for analysis
  const [actualCallDuration, setActualCallDuration] = useState<number | null>(null)
  const [outcomeOverride, setOutcomeOverride] = useState<string | null>(null)
  const [endMeta, setEndMeta] = useState<{ endedBy: 'prospect' | 'user'; announced: boolean } | null>(null)

  const handleStartPractice = () => {
    setSelectedMode("practice")
    setCurrentScreen("pre-call")
  }

  const handleStartChat = () => {
    setSelectedMode("chat")
    // Chat functionality can be added later
  }

  const handleStartCall = async () => {
    setCurrentScreen("dialing")
    
    // Show loading toast
    toast.loading("Connecting to a random prospect...", { id: "start-call" })
    
    try {
      // The API will randomly select a prospect for us
      const response = await fetch("/api/calls/start", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        // No body needed - API will select random prospect
      })

      if (!response.ok) {
        throw new Error("Failed to start call")
      }

      const data = await response.json()
      
      setCallData({
        call_id: data.call_id,
        conversation_url: data.conversation_url,
      })
      setCurrentProspect(data.prospect)
      
      toast.success("Connected to prospect!", { id: "start-call" })
      
      // Simulate dialing delay then move to active call
      setTimeout(() => {
        setCurrentScreen("active-call")
      }, 3000)
      
    } catch (error) {
      console.error("Error starting call:", error)
      toast.error("Failed to start call. Please try again.", { id: "start-call" })
      setCurrentScreen("pre-call")
      setCurrentProspect(null)
    }
  }

  // Accept call duration and end metadata from ActiveCallScreen
  const handleEndCall = async (
    callDuration?: number,
    meta?: { endedBy: 'prospect' | 'user'; announced: boolean }
  ) => {
    if (callData?.call_id) {
      toast.loading("Ending call...", { id: "end-call" })
      
      // Persist meta for analysis screen
      if (typeof callDuration === 'number') setActualCallDuration(callDuration)
      if (meta) setEndMeta(meta)
      
      // Derive outcome override using meta and duration to reduce static insights
      if (typeof callDuration === 'number' && meta) {
        if (meta.endedBy === 'prospect') {
          // Short, unannounced disconnect treated as not interested
          if (!meta.announced && callDuration < 10) {
            setOutcomeOverride('not_interested')
          } else {
            setOutcomeOverride('hung_up')
          }
        } else {
          // User ended the call
          setOutcomeOverride('hung_up')
        }
      } else {
        setOutcomeOverride(null)
      }
      
      try {
        const response = await fetch("/api/calls/end", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            call_id: callData.call_id,
            conversation_url: callData.conversation_url,
          }),
        })

        if (!response.ok) {
          throw new Error("Failed to end call")
        }

        toast.success("Call ended successfully", { id: "end-call" })
        setCurrentScreen("call-analysis")
      } catch (error) {
        console.error("Error ending call:", error)
        toast.error("Error ending call", { id: "end-call" })
        // Reset state on error
        setCurrentScreen("landing")
        setSelectedMode(null)
        setCurrentProspect(null)
        setCallData(null)
        setActualCallDuration(null)
        setOutcomeOverride(null)
        setEndMeta(null)
      }
    }
  }

  const handleBackToLanding = () => {
    setCurrentScreen("landing")
    setSelectedMode(null)
    setCurrentProspect(null)
    setCallData(null)
    setActualCallDuration(null)
    setOutcomeOverride(null)
    setEndMeta(null)
  }

  return (
    <main className="min-h-screen bg-gradient-to-b from-[#0a2463] to-[#0f3a7d]">
      {currentScreen === "landing" && (
        <LandingPage onStartPractice={handleStartPractice} onStartChat={handleStartChat} />
      )}
      {currentScreen === "pre-call" && (
        <PreCallScreen onStartCall={handleStartCall} onBack={() => setCurrentScreen("landing")} />
      )}
      {currentScreen === "dialing" && <DialingScreen />}
      {currentScreen === "active-call" && currentProspect && callData && (
        <ActiveCallScreen 
          onEndCall={handleEndCall} 
          prospect={currentProspect} 
          conversationUrl={callData.conversation_url}
        />
      )}
      {currentScreen === "call-analysis" && callData && currentProspect && (
          <CallAnalysisScreen 
            callId={callData.call_id}
            prospect={currentProspect}
            onBackToHome={handleBackToLanding}
            onPracticeAgain={() => {
              setCurrentScreen("pre-call")
              setCallData(null)
            }}
            // Pass analysis metadata to reduce static insights
            actualCallDuration={actualCallDuration ?? undefined}
            outcomeOverride={outcomeOverride ?? undefined}
            endMeta={endMeta ?? undefined}
          />
        )}
    </main>
  )
}
