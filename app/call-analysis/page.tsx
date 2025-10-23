"use client"

import { useEffect, useState, Suspense } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Icon } from "@iconify/react"
import { toast } from "sonner"

interface CallAnalysis {
  call_id: string
  prospect_name: string
  prospect_role: string
  duration_seconds: number
  outcome: string
  key_moments: string[]
  strengths: string[]
  improvements: string[]
  overall_score: number
}

function CallAnalysisContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const callId = searchParams.get("call_id")
  
  const [analysis, setAnalysis] = useState<CallAnalysis | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!callId) {
      toast.error("No call ID provided")
      router.push("/")
      return
    }

    // Simulate fetching call analysis data
    // In a real app, this would be an API call
    setTimeout(() => {
      setAnalysis({
        call_id: callId,
        prospect_name: "Richard",
        prospect_role: "CFO",
        duration_seconds: 45,
        outcome: "hung_up",
        key_moments: [
          "Strong opening with confident tone",
          "Prospect challenged your credibility",
          "Successfully pushed back when dismissed",
          "Lost momentum when asked for specifics"
        ],
        strengths: [
          "Confident opening",
          "Good recovery from initial rejection",
          "Professional tone throughout"
        ],
        improvements: [
          "Prepare specific examples and case studies",
          "Practice handling objections about credibility",
          "Work on maintaining momentum after pushback"
        ],
        overall_score: 72
      })
      setLoading(false)
    }, 1500)
  }, [callId, router])

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-green-600"
    if (score >= 60) return "text-yellow-600"
    return "text-red-600"
  }

  const getOutcomeBadge = (outcome: string) => {
    switch (outcome) {
      case "hung_up":
        return <Badge variant="destructive">Hung Up</Badge>
      case "scheduled_meeting":
        return <Badge variant="default" className="bg-green-600">Meeting Scheduled</Badge>
      case "not_interested":
        return <Badge variant="secondary">Not Interested</Badge>
      case "email_requested":
        return <Badge variant="outline">Email Requested</Badge>
      default:
        return <Badge variant="secondary">{outcome}</Badge>
    }
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-gradient-to-b from-[#0a2463] to-[#0f3a7d] flex items-center justify-center">
        <div className="text-center text-white">
          <Icon icon="eos-icons:loading" className="w-12 h-12 mx-auto mb-4" />
          <p className="text-lg">Analyzing your call...</p>
        </div>
      </main>
    )
  }

  if (!analysis) {
    return (
      <main className="min-h-screen bg-gradient-to-b from-[#0a2463] to-[#0f3a7d] flex items-center justify-center">
        <div className="text-center text-white">
          <Icon icon="mdi:alert-circle" className="w-12 h-12 mx-auto mb-4 text-red-400" />
          <p className="text-lg mb-4">Failed to load call analysis</p>
          <Button onClick={() => router.push("/")} variant="outline">
            Back to Home
          </Button>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-gradient-to-b from-[#0a2463] to-[#0f3a7d] p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Call Analysis</h1>
          <p className="text-blue-200">Review your performance and get insights for improvement</p>
        </div>

        {/* Call Summary */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Call Summary</span>
              {getOutcomeBadge(analysis.outcome)}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="text-center">
                <p className="text-sm text-gray-600">Prospect</p>
                <p className="font-semibold">{analysis.prospect_name}</p>
                <p className="text-sm text-gray-500">{analysis.prospect_role}</p>
              </div>
              <div className="text-center">
                <p className="text-sm text-gray-600">Duration</p>
                <p className="font-semibold">{formatDuration(analysis.duration_seconds)}</p>
              </div>
              <div className="text-center">
                <p className="text-sm text-gray-600">Overall Score</p>
                <p className={`text-2xl font-bold ${getScoreColor(analysis.overall_score)}`}>
                  {analysis.overall_score}%
                </p>
              </div>
              <div className="text-center">
                <p className="text-sm text-gray-600">Outcome</p>
                <p className="font-semibold capitalize">{analysis.outcome.replace('_', ' ')}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Strengths */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-green-600">
                <Icon icon="mdi:check-circle" />
                Strengths
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {analysis.strengths.map((strength, index) => (
                  <li key={index} className="flex items-start gap-2">
                    <Icon icon="mdi:check" className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
                    <span>{strength}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          {/* Areas for Improvement */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-orange-600">
                <Icon icon="mdi:lightbulb" />
                Areas for Improvement
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {analysis.improvements.map((improvement, index) => (
                  <li key={index} className="flex items-start gap-2">
                    <Icon icon="mdi:arrow-up" className="w-5 h-5 text-orange-500 mt-0.5 flex-shrink-0" />
                    <span>{improvement}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>

        {/* Key Moments */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Icon icon="mdi:timeline" />
              Key Moments
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {analysis.key_moments.map((moment, index) => (
                <div key={index} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                  <div className="w-6 h-6 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-sm font-semibold flex-shrink-0">
                    {index + 1}
                  </div>
                  <p>{moment}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button 
            onClick={() => router.push("/")} 
            variant="outline" 
            className="cursor-pointer"
          >
            <Icon icon="mdi:home" className="w-4 h-4 mr-2" />
            Back to Home
          </Button>
          <Button 
            onClick={() => router.push("/")} 
            className="cursor-pointer bg-blue-600 hover:bg-blue-700"
          >
            <Icon icon="mdi:phone" className="w-4 h-4 mr-2" />
            Practice Again
          </Button>
        </div>
      </div>
    </main>
  )
}

export default function CallAnalysisPage() {
  return (
    <Suspense fallback={
      <main className="min-h-screen bg-gradient-to-b from-[#0a2463] to-[#0f3a7d] flex items-center justify-center">
        <div className="text-center text-white">
          <Icon icon="eos-icons:loading" className="w-12 h-12 mx-auto mb-4" />
          <p className="text-lg">Loading...</p>
        </div>
      </main>
    }>
      <CallAnalysisContent />
    </Suspense>
  )
}