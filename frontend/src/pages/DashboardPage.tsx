import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Download, Users, Trophy, TrendingUp, Briefcase, RefreshCw, FileDown } from 'lucide-react'
import type { RankedCandidate, Job } from '@/lib/types'
import { getRankedCandidates, getJob } from '@/lib/supabase'
import { exportToCSV, exportToJSON } from '@/lib/export'
import { CandidateTable } from '@/components/CandidateTable'
import { ScoreRing } from '@/components/ScoreRing'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button, buttonVariants } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { RadarChart, PolarGrid, PolarAngleAxis, Radar, ResponsiveContainer, Tooltip } from 'recharts'

export function DashboardPage() {
  const [ranked, setRanked] = useState<RankedCandidate[]>([])
  const [job, setJob] = useState<Job | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const loadData = async () => {
    setLoading(true)
    setError(null)
    try {
      const [r, j] = await Promise.all([getRankedCandidates(), getJob()])
      setRanked(r)
      setJob(j)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load data')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadData() }, [])

  const avgScore = ranked.length
    ? ranked.reduce((acc, r) => acc + r.match.final_score, 0) / ranked.length
    : 0

  const top = ranked[0]
  const excellent = ranked.filter((r) => r.match.final_score >= 80).length

  // Radar chart data for top 3 candidates
  const radarData = ['Skill', 'Experience', 'Education', 'Bonus'].map((label, i) => {
    const keys: Array<'skill_score' | 'experience_score' | 'education_score' | 'bonus_score'> = [
      'skill_score', 'experience_score', 'education_score', 'bonus_score'
    ]
    const entry: Record<string, string | number> = { label }
    ranked.slice(0, 3).forEach((r) => {
      entry[r.candidate.name] = Math.round(r.match[keys[i]])
    })
    return entry
  })

  const radarColors = ['#3b82f6', '#10b981', '#f59e0b']

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <RefreshCw className="h-8 w-8 animate-spin text-blue-500" />
          <p className="text-sm text-gray-500">Loading candidates...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <p className="text-red-500 font-medium">{error}</p>
          <Button onClick={loadData} className="mt-4" variant="outline">
            <RefreshCw className="mr-2 h-4 w-4" /> Retry
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-slide-up">
      {/* Page header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Candidate Dashboard</h1>
          {job && (
            <div className="mt-1 flex items-center gap-2">
              <Briefcase className="h-4 w-4 text-gray-400" />
              <span className="text-gray-500 text-sm">{job.title}</span>
              <Badge variant="outline" className="text-xs">
                {job.requirements.experience_years}+ yrs exp required
              </Badge>
            </div>
          )}
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => ranked.length && exportToCSV(ranked, job?.title ?? 'candidates')}>
            <FileDown className="mr-1.5 h-3.5 w-3.5" /> CSV
          </Button>
          <Button variant="outline" size="sm" onClick={() => ranked.length && exportToJSON(ranked, job?.title ?? 'candidates')}>
            <Download className="mr-1.5 h-3.5 w-3.5" /> JSON
          </Button>
          <Link to="/upload" className={buttonVariants({ size: 'sm' })}>+ Submit CV</Link>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card>
          <CardContent className="flex items-center gap-3 pt-5">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50">
              <Users className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{ranked.length}</p>
              <p className="text-xs text-gray-500">Total Candidates</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-3 pt-5">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50">
              <Trophy className="h-5 w-5 text-emerald-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{excellent}</p>
              <p className="text-xs text-gray-500">Excellent Match ≥80</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-3 pt-5">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-50">
              <TrendingUp className="h-5 w-5 text-purple-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{avgScore.toFixed(1)}</p>
              <p className="text-xs text-gray-500">Avg Score</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-3 pt-5">
            <ScoreRing score={top?.match.final_score ?? 0} size="sm" showLabel={false} />
            <div>
              <p className="text-sm font-semibold text-gray-900 truncate max-w-[100px]">{top?.candidate.name ?? '—'}</p>
              <p className="text-xs text-gray-500">Top Candidate</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Top 3 + Radar */}
      {ranked.length >= 2 && (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
          {/* Top 3 */}
          <Card className="lg:col-span-3">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Trophy className="h-4 w-4 text-amber-500" />
                Top Candidates
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {ranked.slice(0, 3).map((r, i) => (
                <Link
                  key={r.candidate.id}
                  to={`/candidate/${r.candidate.id}`}
                  className="flex items-center gap-4 rounded-lg p-3 hover:bg-gray-50 transition-colors group"
                >
                  <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold
                    ${i === 0 ? 'bg-amber-100 text-amber-700' : i === 1 ? 'bg-gray-100 text-gray-600' : 'bg-orange-100 text-orange-700'}`}>
                    #{r.rank}
                  </div>
                  <ScoreRing score={r.match.final_score} size="sm" />
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-gray-900 group-hover:text-blue-700">{r.candidate.name}</p>
                    <p className="text-xs text-gray-500">{r.candidate.location} · {r.candidate.experience_years} yrs</p>
                    <div className="mt-1 flex flex-wrap gap-1">
                      {r.match.reasoning.matched_skills.slice(0, 3).map((s) => (
                        <span key={s} className="inline-flex rounded-full bg-emerald-100 px-2 py-0.5 text-xs text-emerald-700">{s}</span>
                      ))}
                    </div>
                  </div>
                </Link>
              ))}
            </CardContent>
          </Card>

          {/* Radar chart */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="text-sm">Score Comparison (Top 3)</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={200}>
                <RadarChart data={radarData}>
                  <PolarGrid stroke="#e5e7eb" />
                  <PolarAngleAxis dataKey="label" tick={{ fontSize: 11, fill: '#6b7280' }} />
                  <Tooltip
                    contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e5e7eb' }}
                  />
                  {ranked.slice(0, 3).map((r, i) => (
                    <Radar
                      key={r.candidate.id}
                      name={r.candidate.name}
                      dataKey={r.candidate.name}
                      stroke={radarColors[i]}
                      fill={radarColors[i]}
                      fillOpacity={0.08}
                      strokeWidth={2}
                    />
                  ))}
                </RadarChart>
              </ResponsiveContainer>
              <div className="mt-2 flex flex-wrap gap-3 justify-center">
                {ranked.slice(0, 3).map((r, i) => (
                  <div key={r.candidate.id} className="flex items-center gap-1.5">
                    <div className="h-2.5 w-2.5 rounded-full" style={{ background: radarColors[i] }} />
                    <span className="text-xs text-gray-600">{r.candidate.name}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Job Requirements */}
      {job && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Briefcase className="h-4 w-4 text-gray-500" />
              {job.title} — Requirements
            </CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-gray-400 mb-2">Required Skills</p>
              <div className="flex flex-wrap gap-1.5">
                {job.requirements.skills.map((s) => (
                  <Badge key={s} variant="default">{s}</Badge>
                ))}
              </div>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-gray-400 mb-2">Nice to Have</p>
              <div className="flex flex-wrap gap-1.5">
                {job.nice_to_have.map((s) => (
                  <Badge key={s} variant="warning">{s}</Badge>
                ))}
              </div>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-gray-400 mb-2">Min Experience</p>
              <p className="text-xl font-bold text-gray-900">{job.requirements.experience_years} years</p>
              <p className="text-xs text-gray-400 mt-0.5">in design and build</p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Full table */}
      <div>
        <h2 className="text-lg font-semibold text-gray-900 mb-3">All Candidates</h2>
        <CandidateTable ranked={ranked} />
      </div>
    </div>
  )
}
