"use client"

import { Icon } from "@iconify/react"
import { Button } from "@/components/ui/button"

interface LandingPageProps {
  onStartPractice: () => void
  onStartChat: () => void
}

export default function LandingPage({ onStartPractice, onStartChat }: LandingPageProps) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-12">
      {/* Header */}
      <div className="text-center mb-12">
        <h1 className="text-5xl md:text-6xl font-bold text-white mb-4 text-balance">Master Cold Calling</h1>
        <p className="text-xl text-yellow-300 text-balance">Losing sleep over prospecting? Practice makes perfect.</p>
      </div>

      {/* Main Cards */}
      <div className="grid md:grid-cols-2 gap-6 max-w-2xl mb-12">
        {/* Chat Card */}
        <div className="border border-yellow-500/30 rounded-lg p-8 bg-blue-900/20 backdrop-blur hover:border-yellow-500/60 transition-colors">
          <div className="flex justify-center mb-6">
            <div className="w-16 h-16 rounded-full border-2 border-yellow-500 flex items-center justify-center">
              <Icon icon="solar:chat-round-bold" className="w-8 h-8 text-yellow-500" />
            </div>
          </div>
          <h2 className="text-2xl font-bold text-white text-center mb-3">Chat with Giulio</h2>
          <p className="text-gray-300 text-center mb-6">Get personalized coaching and advice from Giulio directly</p>
          <Button
            onClick={onStartChat}
            variant="outline"
            className="w-full border-yellow-500 text-yellow-500 hover:bg-yellow-500/10 bg-transparent"
          >
            Start Chat
          </Button>
        </div>

        {/* Practice Card */}
        <div className="border border-yellow-500 rounded-lg p-8 bg-blue-900/40 backdrop-blur">
          <div className="flex justify-center mb-6">
            <div className="w-16 h-16 rounded-full border-2 border-yellow-500 flex items-center justify-center">
              <Icon icon="solar:phone-calling-bold" className="w-8 h-8 text-yellow-500" />
            </div>
          </div>
          <h2 className="text-2xl font-bold text-white text-center mb-3">Practice Cold Calling</h2>
          <p className="text-gray-300 text-center mb-6">Train with AI prospects that mirror real-world scenarios</p>
          <Button
            onClick={onStartPractice}
            className="w-full bg-yellow-500 text-blue-900 hover:bg-yellow-400 font-semibold"
          >
            Start Practicing
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-8 max-w-2xl mb-12 text-center">
        <div>
          <p className="text-4xl font-bold text-yellow-500">20+</p>
          <p className="text-gray-400 text-sm mt-2">Companies Consulted</p>
        </div>
        <div>
          <p className="text-4xl font-bold text-yellow-500">500+</p>
          <p className="text-gray-400 text-sm mt-2">Calls Practiced</p>
        </div>
        <div>
          <p className="text-4xl font-bold text-yellow-500">10</p>
          <p className="text-gray-400 text-sm mt-2">Unique Personalities</p>
        </div>
      </div>

      {/* Why Practice Here */}
      <div className="max-w-2xl bg-white rounded-lg p-8">
        <h3 className="text-2xl font-bold text-blue-900 text-center mb-8">Why Practice Here?</h3>
        <div className="grid md:grid-cols-2 gap-6">
          <div className="flex gap-4">
            <div className="flex-shrink-0">
              <div className="flex items-center justify-center h-8 w-8 rounded-full bg-yellow-500 text-blue-900">✓</div>
            </div>
            <div>
              <h4 className="font-semibold text-blue-900 mb-1">Unpredictable Scenarios</h4>
              <p className="text-gray-600 text-sm">You never know who will pick up—just like real cold calling</p>
            </div>
          </div>
          <div className="flex gap-4">
            <div className="flex-shrink-0">
              <div className="flex items-center justify-center h-8 w-8 rounded-full bg-yellow-500 text-blue-900">✓</div>
            </div>
            <div>
              <h4 className="font-semibold text-blue-900 mb-1">Realistic Personalities</h4>
              <p className="text-gray-600 text-sm">From rude hang-ups to hot prospects—experience them all</p>
            </div>
          </div>
          <div className="flex gap-4">
            <div className="flex-shrink-0">
              <div className="flex items-center justify-center h-8 w-8 rounded-full bg-yellow-500 text-blue-900">✓</div>
            </div>
            <div>
              <h4 className="font-semibold text-blue-900 mb-1">Detailed Feedback</h4>
              <p className="text-gray-600 text-sm">Get actionable insights after every call to improve faster</p>
            </div>
          </div>
          <div className="flex gap-4">
            <div className="flex-shrink-0">
              <div className="flex items-center justify-center h-8 w-8 rounded-full bg-yellow-500 text-blue-900">✓</div>
            </div>
            <div>
              <h4 className="font-semibold text-blue-900 mb-1">Safe Environment</h4>
              <p className="text-gray-600 text-sm">Learn from mistakes without risking real opportunities</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
