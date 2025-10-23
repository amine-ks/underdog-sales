"use client"

import { useState, useEffect, useRef } from "react"
import { Icon } from "@iconify/react"
import { Button } from "@/components/ui/button"
import { Prospect } from "@/lib/types/database"
import { Conversation } from "@elevenlabs/client"

interface ActiveCallScreenProps {
  onEndCall: (callDuration: number, meta: { endedBy: 'prospect' | 'user'; announced: boolean }) => void
  prospect: Prospect
  conversationUrl: string
}

export default function ActiveCallScreen({ onEndCall, prospect, conversationUrl }: ActiveCallScreenProps) {
  const [isMuted, setIsMuted] = useState(false)
  const [callTime, setCallTime] = useState(0)
  const [isConnected, setIsConnected] = useState(false)
  const [connectionStatus, setConnectionStatus] = useState<string>("Connecting...")
  const conversationRef = useRef<any>(null)
  const lastUtterancesRef = useRef<string[]>([])
  const reconnectAttemptsRef = useRef<number>(0)
  const hadErrorRef = useRef<boolean>(false)
  const lastConnectAtRef = useRef<number>(0)

  const hangupPhrases = [
    "i'm hanging up",
    "i am hanging up",
    "i'm ending this call",
    "i am ending this call",
    "i should probably go",
    "i need to hang up",
    "goodbye",
    "i gotta run",
    "i have to go",
    "i'm done with this call",
    "we're all set",
    "thanks for the call",
  ]

  const isHangupAnnouncement = (text: string) => {
    const lower = (text || '').toLowerCase()
    return hangupPhrases.some(p => lower.includes(p))
  }

  // Simulate call timer
  useEffect(() => {
    const interval = setInterval(() => {
      setCallTime((prev) => prev + 1)
    }, 1000)
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    let isComponentMounted = true

    const initializeConversation = async () => {
      if (conversationRef.current) return
      try {
        setConnectionStatus("Requesting microphone access...")
        await navigator.mediaDevices.getUserMedia({ audio: true })
        if (!isComponentMounted) return

        setConnectionStatus("Connecting to conversation...")
        const conversation = await Conversation.startSession({
          signedUrl: conversationUrl,
          connectionType: 'websocket',
          onConnect: () => {
            if (!isComponentMounted) return
            lastConnectAtRef.current = Date.now()
            setIsConnected(true)
            setConnectionStatus("Connected - You can speak now!")
            hadErrorRef.current = false
          },
          onDisconnect: async () => {
            if (!isComponentMounted) return
            setIsConnected(false)

            const announced = lastUtterancesRef.current.some(isHangupAnnouncement)
            setConnectionStatus(announced ? "Call ended by prospect" : "Call ended")
            setTimeout(() => {
              if (isComponentMounted) {
                onEndCall(callTime, { endedBy: 'prospect', announced })
              }
            }, 2000)
          },
          onMessage: (message: any) => {
            if (!isComponentMounted) return
            try {
              const text = (message?.text || message?.content || '').toString()
              if (text) {
                const arr = lastUtterancesRef.current
                arr.push(text)
                if (arr.length > 5) arr.shift()
                lastUtterancesRef.current = arr
              }
            } catch {}
          },
          onError: () => {
            if (!isComponentMounted) return
            hadErrorRef.current = true
            setConnectionStatus("Connection error")
          },
          onStatusChange: () => {},
          onModeChange: (mode) => {
            if (!isComponentMounted) return
            if (mode.mode === 'speaking') {
              setConnectionStatus("Prospect is speaking...")
            } else if (mode.mode === 'listening') {
              setConnectionStatus("Listening - You can speak now!")
            }
          }
        })

        if (isComponentMounted) {
          conversationRef.current = conversation
        } else {
          try {
            await conversation.endSession()
          } catch {}
        }

      } catch {
        if (!isComponentMounted) return
        setConnectionStatus("Failed to connect - Check microphone permissions")
      }
    }

    if (!conversationRef.current && conversationUrl) {
      initializeConversation()
    }

    return () => {
      isComponentMounted = false
      if (conversationRef.current) {
        const conversation = conversationRef.current
        conversationRef.current = null
        Promise.resolve().then(async () => {
          try {
            await conversation.endSession()
          } catch {}
        })
      }
    }
  }, [])

  const handleMuteToggle = () => {
    setIsMuted(!isMuted)
  }

  const handleEndCall = async () => {
    try {
      if (conversationRef.current) {
        setIsConnected(false)
        setConnectionStatus("Ending call...")
        const conversation = conversationRef.current
        conversationRef.current = null
        await conversation.endSession()
        try {
          const mediaStreams = await navigator.mediaDevices.getUserMedia({ audio: true })
          mediaStreams.getTracks().forEach(track => track.stop())
        } catch {}
        setConnectionStatus("Call ended")
      }
    } catch {
      conversationRef.current = null
      setIsConnected(false)
      setConnectionStatus("Call ended (with errors)")
    } finally {
      setTimeout(() => {
        onEndCall(callTime, { endedBy: 'user', announced: false })
      }, 500)
    }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center text-center p-4">
      {/* Header Bar */}
      <div className="w-full max-w-3xl flex items-center justify-between mb-6">
        <Button onClick={handleEndCall} variant="destructive" className="cursor-pointer">
          <Icon icon="mdi:phone-hangup" className="w-5 h-5 mr-2" />
          Hang Up
        </Button>
        <div className={`px-4 py-2 rounded-full text-sm ${
          isConnected ? 'bg-green-600 text-white' : 'bg-yellow-600 text-white'
        }`}>
          {isConnected ? 'Connected' : 'Connecting...'}
        </div>
        <Button
          onClick={handleMuteToggle}
          variant={isMuted ? "secondary" : "outline"}
          className="cursor-pointer"
        >
          <Icon icon={isMuted ? "mdi:microphone-off" : "mdi:microphone"} className="w-5 h-5 mr-2" />
          {isMuted ? "Unmute" : "Mute"}
        </Button>
      </div>

      {/* Prospect Avatar and Name */}
      <div className="w-40 h-40 rounded-full bg-yellow-500/20 border-2 border-yellow-500 flex items-center justify-center mb-6">
        <span className="text-6xl text-yellow-300 font-bold">{prospect.avatar_initial}</span>
      </div>
      <h1 className="text-4xl font-bold text-white mb-2">{prospect.name}</h1>
      <p className="text-xl text-gray-400 mb-8">{prospect.role}</p>
      <p className={`text-lg mb-12 ${
        isConnected 
          ? 'text-green-300' 
          : connectionStatus.includes('ended by prospect') 
            ? 'text-red-400' 
            : 'text-yellow-300'
      }`}>
        {connectionStatus}
      </p>

      {/* Microphone Controls */}
      <div className="flex gap-6">
        <button
          onClick={() => setIsMuted(false)}
          className={`px-6 py-3 rounded-full border-2 ${isMuted ? 'border-gray-500 text-gray-500' : 'border-green-500 text-green-500'} hover:opacity-80`}
        >
          <Icon icon="mdi:microphone" className="w-5 h-5 mr-2 inline-block" />
          Enable Mic
        </button>
        <button
          onClick={() => setIsMuted(true)}
          className={`px-6 py-3 rounded-full border-2 ${isMuted ? 'border-red-500 text-red-500' : 'border-gray-500 text-gray-500'} hover:opacity-80`}
        >
          <Icon icon="mdi:microphone-off" className="w-5 h-5 mr-2 inline-block" />
          Disable Mic
        </button>
      </div>
    </div>
  )
}
