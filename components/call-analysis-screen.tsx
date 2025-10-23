"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Icon } from "@iconify/react"
import { Prospect } from "@/lib/types/database"

interface CallAnalysisScreenProps {
  callId: string
  prospect: Prospect
  onBackToHome: () => void
  onPracticeAgain: () => void
  // Metadata provided from ActiveCallScreen via page
  actualCallDuration?: number
  outcomeOverride?: string
  endMeta?: { endedBy: 'prospect' | 'user'; announced: boolean }
}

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

export default function CallAnalysisScreen({ 
  callId, 
  prospect, 
  onBackToHome, 
  onPracticeAgain,
  actualCallDuration,
  outcomeOverride,
  endMeta
}: CallAnalysisScreenProps) {
  const [analysis, setAnalysis] = useState<CallAnalysis | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Simulate fetching call analysis data
    // In a real app, this would be an API call to analyze the call
    setTimeout(() => {
      const duration = typeof actualCallDuration === 'number' ? actualCallDuration : (Math.floor(Math.random() * 120) + 30)

      // Generate dynamic analysis based on prospect personality
      const getAnalysisForProspect = (prospect: Prospect) => {
        const baseAnalysis = {
          call_id: callId,
          prospect_name: prospect.name,
          prospect_role: prospect.role,
          duration_seconds: duration,
          outcome: outcomeOverride ?? "hung_up", // Default adjusted later per personality
        }

        // Helper to append improvement if user ended the call
        const appendUserEndedImprovements = (improvements: string[]) => {
          if (endMeta?.endedBy === 'user') {
            return [
              ...improvements,
              "Try to wrap with a clear next step before ending",
              "Consider confirming interest level before hanging up"
            ]
          }
          return improvements
        }

        switch (prospect.personality_type) {
          case "rude_challenger": {
            const announcedEarlyHangup = endMeta?.endedBy === 'prospect' && !endMeta.announced && duration < 10
            const strengths = [
              "Confident response to initial rejection",
              "Didn't get flustered by rudeness",
              "Maintained professional tone"
            ]
            let improvements = [
              "Prepare a stronger hook for challenging prospects",
              "Practice handling aggressive pushback",
              "Have specific examples ready for credibility"
            ]
            let key_moments = [
              "Prospect answered with cold 'Richard.'",
              "Immediately dismissed with 'I don't take sales calls'",
              "You pushed back confidently when challenged",
              "Prospect gave you 30 seconds to prove yourself"
            ]
            let outcome = baseAnalysis.outcome
            if (announcedEarlyHangup) {
              key_moments = [
                "Prospect answered and dismissed immediately",
                "No acknowledgement of the close",
                "Call ended within seconds"
              ]
              improvements = [
                "Lead with a pattern interrupt to break dismissal",
                "Use a sharper credibility hook in first sentence",
                "Ask for 10 seconds to earn the right to continue"
              ]
              outcome = outcomeOverride ?? 'not_interested'
            }
            return {
              ...baseAnalysis,
              outcome,
              key_moments,
              strengths,
              improvements: appendUserEndedImprovements(improvements),
              overall_score: announcedEarlyHangup ? 50 : 75
            }
          }
          case "rude_immediate": {
            const veryShort = duration < 10
            let key_moments = [
              "Prospect answered with dismissive 'What?'",
              "Immediately said 'Not interested' before you could finish",
              "Call ended within 15 seconds",
              "No opportunity to build rapport"
            ]
            let strengths = [
              "Quick and clear introduction",
              "Professional despite rudeness"
            ]
            let improvements = [
              "Need a more compelling opening hook",
              "Practice pattern interrupts for dismissive prospects",
              "Work on getting past the gatekeeper mentality"
            ]
            let outcome = baseAnalysis.outcome
            if (veryShort && endMeta?.endedBy === 'prospect' && !endMeta.announced) {
              key_moments = [
                "Prospect dismissed immediately",
                "No clear permission to continue",
                "Call ended in under 10 seconds"
              ]
              strengths = ["Concise delivery despite abrupt end"]
              improvements = [
                "Open with a high-impact pattern interrupt",
                "Hook with specific, outcome-driven value",
                "Ask for permission to continue in one sentence"
              ]
              outcome = outcomeOverride ?? 'not_interested'
            }
            return {
              ...baseAnalysis,
              outcome,
              key_moments,
              strengths,
              improvements: appendUserEndedImprovements(improvements),
              overall_score: veryShort ? 40 : 45
            }
          }
          case "hot_lead": {
            // If we have outcome override, respect it; else assume positive outcome
            const outcome = outcomeOverride ?? 'email_requested'
            return {
              ...baseAnalysis,
              outcome,
              key_moments: [
                "Prospect showed immediate interest",
                "Asked detailed questions about pricing",
                "Requested implementation timeline",
                "Asked for follow-up materials"
              ],
              strengths: [
                "Excellent rapport building",
                "Answered questions confidently",
                "Secured next steps"
              ],
              improvements: appendUserEndedImprovements([
                "Could have asked more qualifying questions",
                "Opportunity to create more urgency",
                "Consider asking for a meeting instead of just email"
              ]),
              overall_score: 92
            }
          }
          default: {
            const short = duration < 15
            let key_moments = [
              "Professional opening and introduction",
              "Prospect listened to initial pitch",
              "Some engagement but limited interest",
              "Polite but firm rejection"
            ]
            let strengths = [
              "Clear and professional communication",
              "Good listening skills",
              "Respectful of prospect's time"
            ]
            let improvements = [
              "Work on creating more compelling value propositions",
              "Practice handling objections",
              "Focus on asking better qualifying questions"
            ]
            let outcome = outcomeOverride ?? baseAnalysis.outcome
            if (short && endMeta?.endedBy === 'prospect' && !endMeta.announced) {
              key_moments = [
                "Prospect ended quickly",
                "Value not clearly established",
                "No commitment secured"
              ]
              strengths = ["Concise introduction"]
              improvements = [
                "State value in the first sentence",
                "Ask for permission to continue",
                "Use a credibility proof early"
              ]
              outcome = 'not_interested'
            }
            return {
              ...baseAnalysis,
              outcome,
              key_moments,
              strengths,
              improvements: appendUserEndedImprovements(improvements),
              overall_score: short ? 58 : 65
            }
          }
        }
      }

      setAnalysis(getAnalysisForProspect(prospect))
      setLoading(false)
    }, 1500)
  }, [callId, prospect, actualCallDuration, outcomeOverride, endMeta])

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
      <div className="min-h-screen bg-gradient-to-b from-[#0a2463] to-[#0f3a7d] flex items-center justify-center">
        <div className="text-center text-white">
          <Icon icon="eos-icons:loading" className="w-12 h-12 mx-auto mb-4" />
          <p className="text-lg">Analyzing your call...</p>
        </div>
      </div>
    )
  }

  if (!analysis) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-[#0a2463] to-[#0f3a7d] flex items-center justify-center">
        <div className="text-center text-white">
          <Icon icon="mdi:alert-circle" className="w-12 h-12 mx-auto mb-4 text-red-400" />
          <p className="text-lg mb-4">Failed to load call analysis</p>
          <Button onClick={onBackToHome} variant="outline">
            Back to Home
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#0a2463] to-[#0f3a7d] p-4">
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
            onClick={onBackToHome} 
            variant="outline" 
            className="cursor-pointer"
          >
            <Icon icon="mdi:home" className="w-4 h-4 mr-2" />
            Back to Home
          </Button>
          <Button 
            onClick={onPracticeAgain} 
            className="cursor-pointer bg-blue-600 hover:bg-blue-700"
          >
            <Icon icon="mdi:phone" className="w-4 h-4 mr-2" />
            Practice Again
          </Button>
        </div>
      </div>
    </div>
  )
}