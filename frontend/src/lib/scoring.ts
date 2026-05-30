/**
 * Deterministic scoring engine — mirrors the Supabase Edge Function logic.
 * LLM is NOT used here; all scoring is rule-based and transparent.
 */

import type { Candidate, Job, Match, Reasoning } from './types'

// ============================================================
// Skill Normalization
// ============================================================
const NORMALIZATION_MAP: Record<string, string> = {
  autocad: 'CAD Drafting',
  cad: 'CAD Drafting',
  sketchup: '3D Design',
  'sketch up': '3D Design',
  revit: 'BIM',
  'building information modeling': 'BIM',
  bim: 'BIM',
  enscape: 'Architectural Visualization',
  lumion: 'Architectural Visualization',
  'v-ray': 'Architectural Visualization',
  vray: 'Architectural Visualization',
  'v-ray render': 'Architectural Visualization',
  'enscape 3d': 'Architectural Visualization',
  d5: 'Architectural Visualization',
  'd5 render': 'Architectural Visualization',
  twinmotion: 'Architectural Visualization',
  '3d modeling': '3D Modeling',
  '3ds max': '3D Modeling',
  '3dsmax': '3D Modeling',
  blender: '3D Modeling',
  '3d rendering': '3D Modeling',
  'project management': 'Project Management',
  'project coordination': 'Project Management',
  'technical drawing': 'Technical Drawing',
  'construction documentation': 'Technical Drawing',
  'architectural design': 'Architectural Design',
  architecture: 'Architectural Design',
  leadership: 'Leadership',
  'team leadership': 'Leadership',
  'team lead': 'Leadership',
  visualization: 'Architectural Visualization',
  'creative visualization': 'Architectural Visualization',
  'building codes': 'Building Codes',
  'building codes and regulatory standards': 'Building Codes',
}

export function normalizeSkill(skill: string): string {
  const lower = skill.toLowerCase().trim()
  return NORMALIZATION_MAP[lower] ?? skill
}

function skillsMatch(candidateSkill: string, requiredSkill: string): boolean {
  const cNorm = normalizeSkill(candidateSkill).toLowerCase()
  const rNorm = normalizeSkill(requiredSkill).toLowerCase()
  const cOrig = candidateSkill.toLowerCase()
  const rOrig = requiredSkill.toLowerCase()

  // Exact match on normalized or original — avoid substring to prevent false positives
  // e.g. "CAD" should not match "ICAD" or "AutoCAD" for scoring purposes
  return (
    cNorm === rNorm ||
    cOrig === rOrig ||
    // Allow only if one is a genuine word-contained version of the other
    // (e.g. "Revit Architecture" contains "Revit")
    (cOrig.split(' ').some(w => w === rOrig) || rOrig.split(' ').some(w => w === cOrig))
  )
}

// ============================================================
// Score Components (all return 0–100)
// ============================================================

export function calculateSkillScore(
  candidateSkills: { original: string[]; normalized: string[] },
  requiredSkills: string[]
): { score: number; matched: string[]; missing: string[] } {
  const allCandidateSkills = [
    ...candidateSkills.original,
    ...candidateSkills.normalized,
  ]

  const matched: string[] = []
  const missing: string[] = []

  for (const req of requiredSkills) {
    const isMatched = allCandidateSkills.some((cs) => skillsMatch(cs, req))
    if (isMatched) matched.push(req)
    else missing.push(req)
  }

  const score = requiredSkills.length > 0
    ? (matched.length / requiredSkills.length) * 100
    : 0

  return { score, matched, missing }
}

export function calculateExperienceScore(
  yearsExp: number,
  requiredYears: number
): { score: number; detail: string } {
  if (requiredYears <= 0) return { score: 100, detail: 'No experience requirement' }

  let score: number
  let detail: string

  if (yearsExp >= requiredYears * 3) {
    score = 100
    detail = `${yearsExp} yrs — far exceeds ${requiredYears}-year requirement`
  } else if (yearsExp >= requiredYears * 2) {
    score = 100
    detail = `${yearsExp} yrs — significantly exceeds requirement`
  } else if (yearsExp >= requiredYears) {
    const extra = (yearsExp - requiredYears) / requiredYears
    score = 70 + extra * 30
    detail = `${yearsExp} yrs — meets or exceeds ${requiredYears}-year requirement`
  } else if (yearsExp >= requiredYears * 0.5) {
    score = (yearsExp / requiredYears) * 70
    detail = `${yearsExp} yrs — below ${requiredYears}-year minimum`
  } else {
    score = (yearsExp / requiredYears) * 40
    detail = `${yearsExp} yrs — significantly below minimum`
  }

  return { score: Math.min(100, Math.max(0, score)), detail }
}

export function calculateEducationScore(
  education: Array<{ degree: string; institution: string; year: number | null; field: string }>,
  requiredFields: string[]
): { score: number; detail: string } {
  const relatedFields = ['design', 'engineering', 'urban', 'planning', 'construction', 'technology', 'building']

  for (const edu of education) {
    const field = edu.field.toLowerCase()
    const degree = edu.degree.toLowerCase()

    for (const req of requiredFields) {
      if (field.includes(req.toLowerCase()) || degree.includes(req.toLowerCase())) {
        const inProgress = degree.includes('in progress') || degree.includes('pursuing')
        if (inProgress) {
          return {
            score: 80,
            detail: `${edu.degree} — related field, currently in progress`,
          }
        }
        return {
          score: 100,
          detail: `${edu.degree} from ${edu.institution} — matches requirements`,
        }
      }
    }
  }

  for (const edu of education) {
    const field = edu.field.toLowerCase()
    const degree = edu.degree.toLowerCase()
    if (relatedFields.some((r) => field.includes(r) || degree.includes(r))) {
      return {
        score: 60,
        detail: `${edu.degree} — related field, partial match`,
      }
    }
  }

  if (education.length > 0) {
    return { score: 20, detail: 'Degree found but field not directly relevant' }
  }

  return { score: 0, detail: 'No education information found' }
}

export function calculateBonusScore(
  candidateSkills: { original: string[]; normalized: string[] },
  niceToHave: string[]
): { score: number; matched: string[] } {
  const allCandidateSkills = [
    ...candidateSkills.original,
    ...candidateSkills.normalized,
  ]

  const matched: string[] = []
  for (const skill of niceToHave) {
    const isMatched = allCandidateSkills.some((cs) => skillsMatch(cs, skill))
    if (isMatched) matched.push(skill)
  }

  const score = niceToHave.length > 0
    ? (matched.length / niceToHave.length) * 100
    : 0

  return { score, matched }
}

// ============================================================
// Explainability
// ============================================================

function generateStrengths(
  matchedSkills: string[],
  expYears: number,
  expScore: number,
  eduScore: number,
  bonusMatched: string[],
  totalRequired: number
): string[] {
  const strengths: string[] = []

  if (matchedSkills.length >= 4) {
    strengths.push(`Matches ${matchedSkills.length}/${totalRequired} required skills: ${matchedSkills.join(', ')}`)
  } else if (matchedSkills.length > 0) {
    strengths.push(`Has required skills: ${matchedSkills.join(', ')}`)
  }

  if (expScore >= 90) {
    strengths.push(`Extensive experience — ${expYears} years in architectural roles`)
  } else if (expScore >= 70) {
    strengths.push(`Solid experience — ${expYears} years, meets requirements`)
  }

  if (eduScore >= 90) {
    strengths.push('Degree directly matches architectural field requirements')
  } else if (eduScore >= 70) {
    strengths.push('Architecture-related educational background')
  } else if (eduScore >= 50) {
    strengths.push('Related educational background in design field')
  }

  if (bonusMatched.length >= 2) {
    strengths.push(`Additional assets: ${bonusMatched.slice(0, 3).join(', ')}`)
  } else if (bonusMatched.length === 1) {
    strengths.push(`Bonus skill: ${bonusMatched[0]}`)
  }

  return strengths.slice(0, 3)
}

function generateGaps(
  missingSkills: string[],
  expYears: number,
  requiredYears: number,
  eduScore: number
): string[] {
  const gaps: string[] = []

  if (missingSkills.length > 0) {
    gaps.push(`Missing required skills: ${missingSkills.join(', ')}`)
  }

  if (expYears < requiredYears) {
    gaps.push(`Experience (${expYears} yr) is below the ${requiredYears}-year minimum`)
  }

  if (eduScore < 60) {
    gaps.push('Educational background does not directly match architectural requirements')
  }

  return gaps.slice(0, 2)
}

// ============================================================
// Full Match Computation
// ============================================================

export function computeMatch(candidate: Candidate, job: Job): Match {
  const skillResult = calculateSkillScore(candidate.skills, job.requirements.skills)
  const expResult = calculateExperienceScore(candidate.experience_years, job.requirements.experience_years)
  const eduResult = calculateEducationScore(candidate.education, job.requirements.education)
  const bonusResult = calculateBonusScore(candidate.skills, job.nice_to_have)

  const skillScore = skillResult.score
  const experienceScore = expResult.score
  const educationScore = eduResult.score
  const bonusScore = bonusResult.score

  // Weighted final score: Skill 40% + Experience 30% + Education 20% + Bonus 10%
  const finalScore =
    skillScore * 0.4 +
    experienceScore * 0.3 +
    educationScore * 0.2 +
    bonusScore * 0.1

  const strengths = generateStrengths(
    skillResult.matched,
    candidate.experience_years,
    experienceScore,
    educationScore,
    bonusResult.matched,
    job.requirements.skills.length
  )

  const gaps = generateGaps(
    skillResult.missing,
    candidate.experience_years,
    job.requirements.experience_years,
    educationScore
  )

  const reasoning: Reasoning = {
    matched_skills: skillResult.matched,
    missing_skills: skillResult.missing,
    bonus_skills: bonusResult.matched,
    strengths,
    gaps,
    experience_detail: expResult.detail,
    education_detail: eduResult.detail,
    score_breakdown: {
      skill: { score: skillScore, weight: 0.4 },
      experience: { score: experienceScore, weight: 0.3 },
      education: { score: educationScore, weight: 0.2 },
      bonus: { score: bonusScore, weight: 0.1 },
    },
  }

  return {
    id: `${candidate.id}-${job.id}`,
    candidate_id: candidate.id,
    job_id: job.id,
    skill_score: Math.round(skillScore * 100) / 100,
    experience_score: Math.round(experienceScore * 100) / 100,
    education_score: Math.round(educationScore * 100) / 100,
    bonus_score: Math.round(bonusScore * 100) / 100,
    final_score: Math.round(finalScore * 100) / 100,
    reasoning,
    created_at: new Date().toISOString(),
  }
}

export function rankCandidates(candidates: Candidate[], job: Job) {
  const matches = candidates.map((c) => ({ candidate: c, match: computeMatch(c, job) }))
  matches.sort((a, b) => b.match.final_score - a.match.final_score)
  return matches.map((m, i) => ({ ...m, rank: i + 1 }))
}
