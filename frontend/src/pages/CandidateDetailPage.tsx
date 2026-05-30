import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import {
  ArrowLeft, MapPin, Mail, Phone, Briefcase, GraduationCap,
  Award, Clock, RefreshCw, FileText
} from 'lucide-react'
import type { Candidate, Match } from '@/lib/types'
import { getScoreBadgeClass } from '@/lib/types'
import { getCandidate, getMatchForCandidate } from '@/lib/supabase'
import { MatchExplanation } from '@/components/MatchExplanation'
import { ScoreRing } from '@/components/ScoreRing'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { buttonVariants } from '@/components/ui/button'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { cn } from '@/lib/utils'

export function CandidateDetailPage() {
  const { id } = useParams<{ id: string }>()
  const [candidate, setCandidate] = useState<Candidate | null>(null)
  const [match, setMatch] = useState<Match | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!id) return
    setLoading(true)
    Promise.all([getCandidate(id), getMatchForCandidate(id)])
      .then(([c, m]) => { setCandidate(c); setMatch(m) })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [id])

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <RefreshCw className="h-8 w-8 animate-spin text-blue-500" />
      </div>
    )
  }

  if (error || !candidate) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center text-center">
        <div>
          <p className="text-red-500">{error ?? 'Candidate not found'}</p>
          <Link to="/" className={buttonVariants({ variant: 'outline' }) + ' mt-4'}>
            ← Back to Dashboard
          </Link>
        </div>
      </div>
    )
  }

  const score = match?.final_score ?? 0

  return (
    <div className="space-y-6 animate-slide-up">
      {/* Back link */}
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-900 transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Dashboard
      </Link>

      {/* Header card */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
            {/* Avatar */}
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-blue-700 text-white text-2xl font-bold shadow-md">
              {candidate.name?.[0]?.toUpperCase() ?? '?'}
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
              <h1 className="text-2xl font-bold text-gray-900">{candidate.name}</h1>
              <div className="mt-1.5 flex flex-wrap gap-3 text-sm text-gray-500">
                {candidate.location && (
                  <span className="flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5" /> {candidate.location}
                  </span>
                )}
                {candidate.email && (
                  <a href={`mailto:${candidate.email}`} className="flex items-center gap-1 hover:text-blue-600">
                    <Mail className="h-3.5 w-3.5" /> {candidate.email}
                  </a>
                )}
                {candidate.phone && (
                  <span className="flex items-center gap-1">
                    <Phone className="h-3.5 w-3.5" /> {candidate.phone}
                  </span>
                )}
                <span className="flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" /> {candidate.experience_years} years experience
                </span>
              </div>
              <div className="mt-2 flex items-center gap-2">
                <Badge variant="secondary" className="text-xs">
                  Confidence: {Math.round(candidate.extraction_confidence * 100)}%
                </Badge>
                {match && (
                  <span className={cn('text-xs font-semibold px-2 py-0.5 rounded-full border', getScoreBadgeClass(score))}>
                    {score >= 80 ? 'Excellent' : score >= 65 ? 'Good' : score >= 50 ? 'Fair' : 'Poor'} Match
                  </span>
                )}
              </div>
            </div>

            {/* Score ring */}
            {match && (
              <div className="flex flex-col items-center">
                <ScoreRing score={score} size="lg" />
                <p className="mt-1 text-xs text-gray-400">Overall Score</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Skills */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Briefcase className="h-4 w-4 text-gray-500" />
            Skills
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div>
            <p className="mb-2 text-xs font-medium text-gray-500 uppercase tracking-wide">All Skills</p>
            <div className="flex flex-wrap gap-1.5">
              {candidate.skills.original.map((s) => (
                <Badge key={s} variant="outline">{s}</Badge>
              ))}
            </div>
          </div>
          {candidate.skills.normalized.length > 0 && (
            <div>
              <p className="mb-2 text-xs font-medium text-gray-500 uppercase tracking-wide">Normalized</p>
              <div className="flex flex-wrap gap-1.5">
                {[...new Set(candidate.skills.normalized)].map((s) => (
                  <Badge key={s} variant="secondary">{s}</Badge>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Tabs */}
      <Tabs defaultValue="match">
        <TabsList>
          <TabsTrigger value="match">Match Analysis</TabsTrigger>
          <TabsTrigger value="profile">Profile</TabsTrigger>
          {candidate.raw_cv_text && <TabsTrigger value="cv">CV Text</TabsTrigger>}
        </TabsList>

        {/* Match Analysis */}
        <TabsContent value="match" className="mt-4">
          {match ? (
            <MatchExplanation match={match} />
          ) : (
            <Card>
              <CardContent className="py-10 text-center">
                <p className="text-gray-500">No match data available for this candidate.</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Profile */}
        <TabsContent value="profile" className="mt-4 space-y-4">
          {/* Education */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <GraduationCap className="h-4 w-4 text-gray-500" />
                Education
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {candidate.education.length > 0 ? (
                candidate.education.map((edu, i) => (
                  <div key={i} className="flex gap-3">
                    <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-50">
                      <GraduationCap className="h-4 w-4 text-blue-500" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{edu.degree}</p>
                      <p className="text-sm text-gray-500">{edu.institution}</p>
                      {edu.year && <p className="text-xs text-gray-400">Graduated {edu.year}</p>}
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-sm text-gray-400">No education data</p>
              )}
            </CardContent>
          </Card>

          {/* Work Experience */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Briefcase className="h-4 w-4 text-gray-500" />
                Work Experience
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {candidate.experiences.length > 0 ? (
                candidate.experiences.map((exp, i) => (
                  <div key={i} className="flex gap-3">
                    <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gray-50 border border-gray-200">
                      <Briefcase className="h-4 w-4 text-gray-500" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="font-medium text-gray-900">{exp.title}</p>
                          <p className="text-sm text-gray-500">{exp.company}</p>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Badge variant={exp.relevant ? 'success' : 'secondary'} className="text-xs">
                            {exp.years} yr{exp.years !== 1 ? 's' : ''}
                          </Badge>
                        </div>
                      </div>
                      {exp.description && (
                        <p className="mt-1.5 text-sm text-gray-600 leading-relaxed">{exp.description}</p>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-sm text-gray-400">No experience data</p>
              )}
            </CardContent>
          </Card>

          {/* Certifications */}
          {candidate.certifications.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Award className="h-4 w-4 text-gray-500" />
                  Certifications
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {candidate.certifications.map((c) => (
                    <Badge key={c} variant="secondary">{c}</Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* CV Text */}
        {candidate.raw_cv_text && (
          <TabsContent value="cv" className="mt-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-4 w-4 text-gray-500" />
                  Original CV Text
                </CardTitle>
              </CardHeader>
              <CardContent>
                <pre className="whitespace-pre-wrap font-mono text-xs text-gray-600 leading-relaxed max-h-[500px] overflow-y-auto bg-gray-50 rounded-lg p-4 border border-gray-100">
                  {candidate.raw_cv_text}
                </pre>
              </CardContent>
            </Card>
          </TabsContent>
        )}
      </Tabs>
    </div>
  )
}
