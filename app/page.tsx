'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import {
  BarChart3,
  Users,
  Clock,
  Send,
  CheckCircle,
  AlertCircle,
  TrendingUp,
  RefreshCw,
  MessageSquare,
  Filter
} from 'lucide-react'

// Agent IDs
const COORDINATOR_AGENT = '68fe173171c6b27d6c8ebcd5'
const SLACK_AGENT = '68fe173b058210757bf6441b'
const RESPONSE_AGENT = '68fe1754058210757bf6441c'

type DashboardMetrics = {
  total_mqls: number
  total_activities: number
  response_rate: number
  last_updated: string
}

type TeamMember = {
  name: string
  mqls: number
  activities: number
  last_updated: string
  status: string
}

type CoordinatorResponse = {
  status: string
  dashboard_metrics: DashboardMetrics
  team_members: TeamMember[]
  pending_members: string[]
  aggregation_timestamp: string
}

type DeliveryReport = {
  member: string
  channel: string
  timestamp: string
  success: boolean
}

type SlackResponse = {
  status: string
  messages_sent: number
  messages_failed: number
  delivery_report: DeliveryReport[]
  pending_responses: string[]
  outreach_timestamp: string
}

type StructuredResponse = {
  member: string
  mqls: number
  activities: number
  summary: string
  timestamp: string
}

type FlaggedResponse = {
  member: string
  issue: string
  raw_response: string
}

type CollectionResponse = {
  status: string
  responses_processed: number
  responses_valid: number
  responses_flagged: number
  structured_responses: StructuredResponse[]
  flagged_responses: FlaggedResponse[]
  processing_timestamp: string
}

export default function MarketingDashboard() {
  const [coordinatorData, setCoordinatorData] = useState<CoordinatorResponse | null>(null)
  const [slackData, setSlackData] = useState<SlackResponse | null>(null)
  const [collectionData, setCollectionData] = useState<CollectionResponse | null>(null)
  const [loading, setLoading] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState('dashboard')

  // Fetch coordinator data
  async function fetchCoordinatorData() {
    setLoading('coordinator')
    try {
      const res = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: 'Get current marketing dashboard metrics and team member data',
          agent_id: COORDINATOR_AGENT
        })
      })
      const data = await res.json()
      if (data.success && data.response) {
        setCoordinatorData(data.response)
      }
    } catch (err) {
      console.error('Coordinator fetch error:', err)
    } finally {
      setLoading(null)
    }
  }

  // Send Slack outreach
  async function sendSlackOutreach() {
    setLoading('slack')
    try {
      const res = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: 'Send activity update prompts to all team members via Slack',
          agent_id: SLACK_AGENT
        })
      })
      const data = await res.json()
      if (data.success && data.response) {
        setSlackData(data.response)
      }
    } catch (err) {
      console.error('Slack outreach error:', err)
    } finally {
      setLoading(null)
    }
  }

  // Process responses
  async function processResponses() {
    setLoading('collection')
    try {
      const res = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: 'Parse and validate recent Slack responses from team members',
          agent_id: RESPONSE_AGENT
        })
      })
      const data = await res.json()
      if (data.success && data.response) {
        setCollectionData(data.response)
      }
    } catch (err) {
      console.error('Response collection error:', err)
    } finally {
      setLoading(null)
    }
  }

  // Auto-refresh coordinator data
  useEffect(() => {
    fetchCoordinatorData()
    const interval = setInterval(fetchCoordinatorData, 60000)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="px-8 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Marketing Dashboard</h1>
              <p className="text-sm text-gray-600 mt-1">Team activity and MQL tracking</p>
            </div>
            <Button
              onClick={fetchCoordinatorData}
              disabled={loading === 'coordinator'}
              variant="outline"
              className="gap-2"
            >
              <RefreshCw className={`h-4 w-4 ${loading === 'coordinator' ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar */}
        <aside className="w-64 bg-white border-r border-gray-200 min-h-[calc(100vh-73px)]">
          <nav className="p-4 space-y-2">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                activeTab === 'dashboard'
                  ? 'bg-blue-50 text-blue-700'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              <BarChart3 className="h-5 w-5" />
              Dashboard
            </button>
            <button
              onClick={() => setActiveTab('outreach')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                activeTab === 'outreach'
                  ? 'bg-blue-50 text-blue-700'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              <Send className="h-5 w-5" />
              Slack Outreach
            </button>
            <button
              onClick={() => setActiveTab('responses')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                activeTab === 'responses'
                  ? 'bg-blue-50 text-blue-700'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              <MessageSquare className="h-5 w-5" />
              Response Collection
            </button>
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-8">
          {activeTab === 'dashboard' && (
            <div className="space-y-8">
              {/* Metrics Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm font-medium text-gray-600">Total MQLs</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between">
                      <div className="text-3xl font-bold text-gray-900">
                        {coordinatorData?.dashboard_metrics?.total_mqls ?? 0}
                      </div>
                      <div className="p-3 bg-blue-50 rounded-lg">
                        <TrendingUp className="h-6 w-6 text-blue-600" />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm font-medium text-gray-600">Total Activities</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between">
                      <div className="text-3xl font-bold text-gray-900">
                        {coordinatorData?.dashboard_metrics?.total_activities ?? 0}
                      </div>
                      <div className="p-3 bg-green-50 rounded-lg">
                        <CheckCircle className="h-6 w-6 text-green-600" />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm font-medium text-gray-600">Pending Updates</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between">
                      <div className="text-3xl font-bold text-gray-900">
                        {coordinatorData?.pending_members?.length ?? 0}
                      </div>
                      <div className="p-3 bg-orange-50 rounded-lg">
                        <Clock className="h-6 w-6 text-orange-600" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Team Members */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-gray-900">Team Members</CardTitle>
                  <CardDescription>Activity and MQL performance by team member</CardDescription>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-[400px]">
                    <div className="space-y-4">
                      {coordinatorData?.team_members?.map((member, idx) => (
                        <div key={idx} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                          <div className="flex items-center gap-4">
                            <div className="p-2 bg-gray-100 rounded-full">
                              <Users className="h-5 w-5 text-gray-600" />
                            </div>
                            <div>
                              <div className="font-medium text-gray-900">{member.name}</div>
                              <div className="text-sm text-gray-500">{member.last_updated}</div>
                            </div>
                          </div>
                          <div className="flex items-center gap-6">
                            <div className="text-right">
                              <div className="text-sm text-gray-600">MQLs</div>
                              <div className="text-lg font-semibold text-gray-900">{member.mqls}</div>
                            </div>
                            <div className="text-right">
                              <div className="text-sm text-gray-600">Activities</div>
                              <div className="text-lg font-semibold text-gray-900">{member.activities}</div>
                            </div>
                            <Badge variant={member.status === 'updated' ? 'default' : 'secondary'}>
                              {member.status}
                            </Badge>
                          </div>
                        </div>
                      ))}
                      {(!coordinatorData?.team_members || coordinatorData.team_members.length === 0) && (
                        <div className="text-center py-8 text-gray-500">No team data available</div>
                      )}
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>

              {/* Pending Members */}
              {coordinatorData?.pending_members && coordinatorData.pending_members.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-gray-900">Pending Updates</CardTitle>
                    <CardDescription>Team members awaiting response</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-wrap gap-2">
                      {coordinatorData.pending_members.map((member, idx) => (
                        <Badge key={idx} variant="outline" className="gap-2">
                          <Clock className="h-3 w-3" />
                          {member}
                        </Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          )}

          {activeTab === 'outreach' && (
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-gray-900">Slack Outreach</CardTitle>
                  <CardDescription>Send activity prompts to team members</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Button
                    onClick={sendSlackOutreach}
                    disabled={loading === 'slack'}
                    className="gap-2"
                  >
                    <Send className="h-4 w-4" />
                    {loading === 'slack' ? 'Sending...' : 'Send Outreach Messages'}
                  </Button>

                  {slackData && (
                    <div className="mt-6 space-y-4">
                      <Separator />
                      <div className="grid grid-cols-3 gap-4">
                        <div className="p-4 bg-green-50 rounded-lg">
                          <div className="text-sm text-gray-600">Messages Sent</div>
                          <div className="text-2xl font-bold text-green-700">{slackData.messages_sent}</div>
                        </div>
                        <div className="p-4 bg-red-50 rounded-lg">
                          <div className="text-sm text-gray-600">Messages Failed</div>
                          <div className="text-2xl font-bold text-red-700">{slackData.messages_failed}</div>
                        </div>
                        <div className="p-4 bg-orange-50 rounded-lg">
                          <div className="text-sm text-gray-600">Pending Responses</div>
                          <div className="text-2xl font-bold text-orange-700">{slackData.pending_responses?.length ?? 0}</div>
                        </div>
                      </div>

                      <Card>
                        <CardHeader>
                          <CardTitle className="text-base text-gray-900">Delivery Report</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <ScrollArea className="h-[300px]">
                            <div className="space-y-2">
                              {slackData.delivery_report?.map((report, idx) => (
                                <div key={idx} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
                                  <div className="flex items-center gap-3">
                                    {report.success ? (
                                      <CheckCircle className="h-4 w-4 text-green-600" />
                                    ) : (
                                      <AlertCircle className="h-4 w-4 text-red-600" />
                                    )}
                                    <span className="font-medium text-gray-900">{report.member}</span>
                                  </div>
                                  <div className="text-right">
                                    <div className="text-sm text-gray-600">{report.channel}</div>
                                    <div className="text-xs text-gray-500">{report.timestamp}</div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </ScrollArea>
                        </CardContent>
                      </Card>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          )}

          {activeTab === 'responses' && (
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-gray-900">Response Collection</CardTitle>
                  <CardDescription>Parse and validate team member responses</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Button
                    onClick={processResponses}
                    disabled={loading === 'collection'}
                    className="gap-2"
                  >
                    <Filter className="h-4 w-4" />
                    {loading === 'collection' ? 'Processing...' : 'Process Responses'}
                  </Button>

                  {collectionData && (
                    <div className="mt-6 space-y-4">
                      <Separator />
                      <div className="grid grid-cols-3 gap-4">
                        <div className="p-4 bg-blue-50 rounded-lg">
                          <div className="text-sm text-gray-600">Responses Processed</div>
                          <div className="text-2xl font-bold text-blue-700">{collectionData.responses_processed}</div>
                        </div>
                        <div className="p-4 bg-green-50 rounded-lg">
                          <div className="text-sm text-gray-600">Valid Responses</div>
                          <div className="text-2xl font-bold text-green-700">{collectionData.responses_valid}</div>
                        </div>
                        <div className="p-4 bg-red-50 rounded-lg">
                          <div className="text-sm text-gray-600">Flagged Responses</div>
                          <div className="text-2xl font-bold text-red-700">{collectionData.responses_flagged}</div>
                        </div>
                      </div>

                      {/* Structured Responses */}
                      <Card>
                        <CardHeader>
                          <CardTitle className="text-base text-gray-900">Structured Responses</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <ScrollArea className="h-[300px]">
                            <div className="space-y-3">
                              {collectionData.structured_responses?.map((response, idx) => (
                                <div key={idx} className="p-4 border border-gray-200 rounded-lg">
                                  <div className="flex items-start justify-between mb-2">
                                    <div className="font-medium text-gray-900">{response.member}</div>
                                    <div className="text-xs text-gray-500">{response.timestamp}</div>
                                  </div>
                                  <div className="grid grid-cols-2 gap-4 mb-2">
                                    <div>
                                      <span className="text-sm text-gray-600">MQLs: </span>
                                      <span className="font-semibold text-gray-900">{response.mqls}</span>
                                    </div>
                                    <div>
                                      <span className="text-sm text-gray-600">Activities: </span>
                                      <span className="font-semibold text-gray-900">{response.activities}</span>
                                    </div>
                                  </div>
                                  <p className="text-sm text-gray-700">{response.summary}</p>
                                </div>
                              ))}
                            </div>
                          </ScrollArea>
                        </CardContent>
                      </Card>

                      {/* Flagged Responses */}
                      {collectionData.flagged_responses && collectionData.flagged_responses.length > 0 && (
                        <Card>
                          <CardHeader>
                            <CardTitle className="text-base text-gray-900 flex items-center gap-2">
                              <AlertCircle className="h-5 w-5 text-red-600" />
                              Flagged Responses
                            </CardTitle>
                          </CardHeader>
                          <CardContent>
                            <div className="space-y-3">
                              {collectionData.flagged_responses.map((flagged, idx) => (
                                <div key={idx} className="p-4 border border-red-200 bg-red-50 rounded-lg">
                                  <div className="font-medium text-gray-900 mb-1">{flagged.member}</div>
                                  <div className="text-sm text-red-700 mb-2">{flagged.issue}</div>
                                  <div className="text-xs text-gray-600 bg-white p-2 rounded">
                                    {flagged.raw_response}
                                  </div>
                                </div>
                              ))}
                            </div>
                          </CardContent>
                        </Card>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}
