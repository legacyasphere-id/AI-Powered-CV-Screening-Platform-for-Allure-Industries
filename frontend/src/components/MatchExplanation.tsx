import { CheckCircle2, TrendingUp, AlertCircle, Star, Target } from 'lucide-react'
import type { Match } from '@/lib/types'
import { getScoreColor } from '@/lib/types'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { cn } from '@/lib/utils'

interface MatchExplanationProps {
  match: Match
}

const SCORE_META = [
  { key: 'skill', label: 'Skill Match', color: 'bg-violet-500', bg: 'bg-violet-50', text: 'text-violet-700', icon: Target },
  { key: 'experience', label: 'Experience', color: 'bg-blue-500', bg: 'bg-blue-50', text: 'text-blue-700', icon: TrendingUp },
  { key: 'education', label: 'Education', color: 'bg-emerald-500', bg: 'bg-emerald-50', text: 'text-emerald-700', icon: Star },
  { key: 'bonus', label: 'Bonus Skills', color: 'bg-amber-500', bg: 'bg-amber-50', text: 'text-amber-700', icon: CheckCircle2 },
] as const

export function MatchExplanation({ match }: MatchExplanationProps) {
  const { reasoning } = match

  return (
    <div className="space-y-4">
      {/* Score Breakdown */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="h-4 w-4 text-gray-500" />
            Score Breakdown
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {SCORE_META.map(({ key, label, color, bg, text, icon: Icon }) => {
            const breakdown = reasoning.score_breakdown[key]
            const score = breakdown.score
            const weight = breakdown.weight
            const contribution = score * weight

            return (
              <div key={key} className="space-y-1.5">
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <div className={cn('flex h-6 w-6 items-center justify-center rounded-md', bg)}>
                      <Icon className={cn('h-3.5 w-3.5', text)} />
                    </div>
                    <span className="font-medium text-gray-700">{label}</span>
                    <span className="text-xs text-gray-400">×{weight * 100}%</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={cn('text-xs font-medium', text)}>
                      +{contribution.toFixed(1)} pts
                    </span>
                    <span className="font-semibold text-gray-900 w-10 text-right">
                      {score.toFixed(0)}/100
                    </span>
                  </div>
                </div>
                <Progress value={score} color={color} className="h-2" />
              </div>
            )
          })}

          <div className="mt-4 flex items-center justify-between rounded-lg bg-gray-50 px-4 py-3 border border-gray-200">
            <span className="text-sm font-semibold text-gray-700">Final Score</span>
            <span className={cn('text-xl font-bold', getScoreColor(match.final_score))}>
              {match.final_score.toFixed(1)} / 100
            </span>
          </div>

          <p className="text-xs text-gray-400 text-center">
            Skill (40%) + Experience (30%) + Education (20%) + Bonus (10%)
          </p>
        </CardContent>
      </Card>

      {/* Strengths */}
      {reasoning.strengths.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
              Top Strengths
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {reasoning.strengths.map((s, i) => (
                <li key={i} className="flex items-start gap-3 text-sm">
                  <div className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 text-xs font-bold">
                    {i + 1}
                  </div>
                  <span className="text-gray-700">{s}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {/* Gaps */}
      {reasoning.gaps.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 text-amber-500" />
              Areas to Consider
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {reasoning.gaps.map((g, i) => (
                <li key={i} className="flex items-start gap-3 text-sm">
                  <div className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-amber-100 text-amber-600 text-xs font-bold">
                    {i + 1}
                  </div>
                  <span className="text-gray-700">{g}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {/* Skills grid */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="h-4 w-4 text-gray-500" />
            Skill Analysis
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Matched skills */}
          {reasoning.matched_skills.length > 0 && (
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-emerald-600">
                ✓ Required Skills Matched
              </p>
              <div className="flex flex-wrap gap-1.5">
                {reasoning.matched_skills.map((s) => (
                  <Badge key={s} variant="success">{s}</Badge>
                ))}
              </div>
            </div>
          )}

          {/* Missing skills */}
          {reasoning.missing_skills.length > 0 && (
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-red-500">
                ✗ Required Skills Missing
              </p>
              <div className="flex flex-wrap gap-1.5">
                {reasoning.missing_skills.map((s) => (
                  <Badge key={s} variant="destructive">{s}</Badge>
                ))}
              </div>
            </div>
          )}

          {/* Bonus skills */}
          {reasoning.bonus_skills.length > 0 && (
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-amber-600">
                ★ Bonus Skills
              </p>
              <div className="flex flex-wrap gap-1.5">
                {reasoning.bonus_skills.map((s) => (
                  <Badge key={s} variant="warning">{s}</Badge>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Experience & Education detail */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-blue-500" />
              Experience
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-gray-600">{reasoning.experience_detail}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm flex items-center gap-2">
              <Star className="h-4 w-4 text-emerald-500" />
              Education
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-gray-600">{reasoning.education_detail}</p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
