import type { RankedCandidate } from './types'

export function exportToJSON(ranked: RankedCandidate[], jobTitle: string): void {
  const data = {
    job: jobTitle,
    exported_at: new Date().toISOString(),
    total_candidates: ranked.length,
    candidates: ranked.map((r) => ({
      rank: r.rank,
      name: r.candidate.name,
      email: r.candidate.email,
      location: r.candidate.location,
      experience_years: r.candidate.experience_years,
      final_score: r.match.final_score,
      skill_score: r.match.skill_score,
      experience_score: r.match.experience_score,
      education_score: r.match.education_score,
      bonus_score: r.match.bonus_score,
      matched_skills: r.match.reasoning.matched_skills,
      missing_skills: r.match.reasoning.missing_skills,
      strengths: r.match.reasoning.strengths,
      gaps: r.match.reasoning.gaps,
    })),
  }

  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  downloadBlob(blob, `cv-screening-${jobTitle.replace(/\s+/g, '-').toLowerCase()}.json`)
}

export function exportToCSV(ranked: RankedCandidate[], jobTitle: string): void {
  const headers = [
    'Rank',
    'Name',
    'Email',
    'Location',
    'Experience (Years)',
    'Final Score',
    'Skill Score',
    'Experience Score',
    'Education Score',
    'Bonus Score',
    'Matched Skills',
    'Missing Skills',
    'Top Strength',
    'Top Gap',
  ]

  const rows = ranked.map((r) => [
    r.rank,
    r.candidate.name,
    r.candidate.email ?? '',
    r.candidate.location ?? '',
    r.candidate.experience_years,
    r.match.final_score.toFixed(1),
    r.match.skill_score.toFixed(1),
    r.match.experience_score.toFixed(1),
    r.match.education_score.toFixed(1),
    r.match.bonus_score.toFixed(1),
    r.match.reasoning.matched_skills.join('; '),
    r.match.reasoning.missing_skills.join('; '),
    r.match.reasoning.strengths[0] ?? '',
    r.match.reasoning.gaps[0] ?? '',
  ])

  const csvContent = [headers, ...rows]
    .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
    .join('\n')

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  downloadBlob(blob, `cv-screening-${jobTitle.replace(/\s+/g, '-').toLowerCase()}.csv`)
}

function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}
