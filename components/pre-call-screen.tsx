"use client"

import { Button } from "@/components/ui/button"
import { Icon } from "@iconify/react"

interface PreCallScreenProps {
  onStartCall: () => void
  onBack: () => void
}

export function PreCallScreen({ onStartCall, onBack }: PreCallScreenProps) {
  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="max-w-2xl w-full space-y-8">
        {/* Header */}
        <div className="text-center">
          <h1 className="text-4xl font-bold text-white mb-4">
            Ready to Practice?
          </h1>
          <p className="text-xl text-blue-200">
            You'll be connected to a random prospect for cold calling practice
          </p>
        </div>

        {/* Main Card */}
        <div className="bg-blue-900/20 backdrop-blur border border-yellow-500/30 rounded-2xl shadow-xl p-8">
          <div className="text-center space-y-6">
            <div className="w-20 h-20 bg-yellow-500/20 rounded-full flex items-center justify-center mx-auto border-2 border-yellow-500">
              <Icon icon="solar:phone-calling-bold" className="w-10 h-10 text-yellow-500" />
            </div>
            
            <div>
              <h2 className="text-2xl font-semibold text-white mb-3">
                Cold Call Practice Session
              </h2>
              <p className="text-gray-300 leading-relaxed">
                When you start the call, you'll be connected to one of our AI prospects. 
                Each prospect has a unique personality, role, and communication style. 
                Your goal is to engage them effectively and practice your cold calling skills.
              </p>
            </div>

            {/* Tips */}
            <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-6 text-left">
              <h3 className="font-semibold text-yellow-300 mb-3 flex items-center">
                <Icon icon="solar:lightbulb-bold" className="w-5 h-5 mr-2" />
                Quick Tips
              </h3>
              <ul className="space-y-2 text-gray-300">
                <li className="flex items-start">
                  <Icon icon="solar:check-circle-bold" className="w-4 h-4 mr-2 mt-0.5 flex-shrink-0 text-yellow-500" />
                  Start with a confident introduction
                </li>
                <li className="flex items-start">
                  <Icon icon="solar:check-circle-bold" className="w-4 h-4 mr-2 mt-0.5 flex-shrink-0 text-yellow-500" />
                  Listen actively to their responses
                </li>
                <li className="flex items-start">
                  <Icon icon="solar:check-circle-bold" className="w-4 h-4 mr-2 mt-0.5 flex-shrink-0 text-yellow-500" />
                  Handle objections professionally
                </li>
                <li className="flex items-start">
                  <Icon icon="solar:check-circle-bold" className="w-4 h-4 mr-2 mt-0.5 flex-shrink-0 text-yellow-500" />
                  Focus on building rapport
                </li>
              </ul>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-4 justify-center pt-4">
              <Button
                variant="outline"
                onClick={onBack}
                className="px-8 py-3 border-yellow-500 text-yellow-500 hover:bg-yellow-500/10 bg-transparent"
              >
                <Icon icon="solar:arrow-left-bold" className="w-4 h-4 mr-2" />
                Back
              </Button>
              <Button
                onClick={onStartCall}
                className="px-8 py-3 bg-yellow-500 hover:bg-yellow-600 text-black font-semibold"
              >
                <Icon icon="solar:phone-calling-bold" className="w-4 h-4 mr-2" />
                Start Call
              </Button>
            </div>
          </div>
        </div>

        {/* Footer Note */}
        <div className="text-center text-sm text-gray-400">
          <p>Each call is recorded for your learning and improvement</p>
        </div>
      </div>
    </div>
  )
}
