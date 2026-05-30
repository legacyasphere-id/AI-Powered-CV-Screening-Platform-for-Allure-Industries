export interface Education {
  degree: string
  institution: string
  year: number | null
  field: string
}

export interface Experience {
  title: string
  company: string
  years: number
  relevant: boolean
  description: string
}

export interface Skills {
  original: string[]
  normalized: string[]
}

export interface Candidate {
  id: string
  name: string
  email?: string | null
  phone?: string | null
  location?: string | null
  education: Education[]
  experience_years: number
  skills: Skills
  experiences: Experience[]
  certifications: string[]
  raw_cv_text?: string | null
  extraction_confidence: number
  created_at: string
}

export interface JobRequirements {
  skills: string[]
  experience_years: number
  education: string[]
}

export interface Job {
  id: string
  title: string
  requirements: JobRequirements
  nice_to_have: string[]
  created_at: string
}

export interface ScoreBreakdown {
  score: number
  weight: number
}

export interface Reasoning {
  matched_skills: string[]
  missing_skills: string[]
  bonus_skills: string[]
  strengths: string[]
  gaps: string[]
  experience_detail: string
  education_detail: string
  score_breakdown: {
    skill: ScoreBreakdown
    experience: ScoreBreakdown
    education: ScoreBreakdown
    bonus: ScoreBreakdown
  }
}

export interface Match {
  id: string
  candidate_id: string
  job_id: string
  skill_score: number
  experience_score: number
  education_score: number
  bonus_score: number
  final_score: number
  reasoning: Reasoning
  created_at: string
}

export interface RankedCandidate {
  rank: number
  candidate: Candidate
  match: Match
}

export interface Submission {
  id: string
  candidate_id: string
  status: 'pending' | 'processing' | 'completed' | 'failed'
  cv_file_path?: string | null
  processed_at?: string | null
  created_at: string
}

export type ScoreCategory = 'excellent' | 'good' | 'fair' | 'poor'

export function getScoreCategory(score: number): ScoreCategory {
  if (score >= 80) return 'excellent'
  if (score >= 65) return 'good'
  if (score >= 50) return 'fair'
  return 'poor'
}

export function getScoreColor(score: number): string {
  if (score >= 80) return 'text-emerald-600'
  if (score >= 65) return 'text-blue-600'
  if (score >= 50) return 'text-amber-600'
  return 'text-red-500'
}

export function getScoreBgColor(score: number): string {
  if (score >= 80) return 'bg-emerald-500'
  if (score >= 65) return 'bg-blue-500'
  if (score >= 50) return 'bg-amber-500'
  return 'bg-red-400'
}

export function getScoreBadgeClass(score: number): string {
  if (score >= 80) return 'bg-emerald-100 text-emerald-800 border-emerald-200'
  if (score >= 65) return 'bg-blue-100 text-blue-800 border-blue-200'
  if (score >= 50) return 'bg-amber-100 text-amber-800 border-amber-200'
  return 'bg-red-100 text-red-800 border-red-200'
}
