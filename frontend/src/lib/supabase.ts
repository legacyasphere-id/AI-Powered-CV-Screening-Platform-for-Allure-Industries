import { createClient } from '@supabase/supabase-js'
import type { Candidate, Job, Match, RankedCandidate, Submission } from './types'
import { JUNIOR_ARCHITECT_JOB, SAMPLE_CANDIDATES } from './sample-data'
import { rankCandidates } from './scoring'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL ?? ''
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY ?? ''
const isDemoMode = import.meta.env.VITE_DEMO_MODE === 'true' || !supabaseUrl

export const supabase = isDemoMode
  ? null
  : createClient(supabaseUrl, supabaseAnonKey)

export { isDemoMode }

// ============================================================
// Data access — transparently switches between Supabase and demo
// ============================================================

export async function getJob(jobId?: string): Promise<Job | null> {
  if (isDemoMode) return JUNIOR_ARCHITECT_JOB

  const { data, error } = jobId
    ? await supabase!.from('jobs').select('*').eq('id', jobId).single()
    : await supabase!.from('jobs').select('*').limit(1).single()

  if (error) throw new Error(error.message)
  return data as unknown as Job
}

export async function getCandidates(): Promise<Candidate[]> {
  if (isDemoMode) return SAMPLE_CANDIDATES

  const { data, error } = await supabase!.from('candidates').select('*').order('created_at', { ascending: false })
  if (error) throw new Error(error.message)
  return data as Candidate[]
}

export async function getCandidate(id: string): Promise<Candidate | null> {
  if (isDemoMode) return SAMPLE_CANDIDATES.find((c) => c.id === id) ?? null

  const { data, error } = await supabase!.from('candidates').select('*').eq('id', id).single()
  if (error) throw new Error(error.message)
  return data as Candidate
}

export async function getRankedCandidates(jobId?: string): Promise<RankedCandidate[]> {
  if (isDemoMode) {
    return rankCandidates(SAMPLE_CANDIDATES, JUNIOR_ARCHITECT_JOB)
  }

  const job = await getJob(jobId)
  if (!job) throw new Error('Job not found')

  const { data: matches, error } = await supabase!
    .from('matches')
    .select('*, candidates(*)')
    .eq('job_id', job.id)
    .order('final_score', { ascending: false })

  if (error) throw new Error(error.message)

  return ((matches ?? []) as unknown as Array<Match & { candidates: Candidate }>).map((m, i) => ({
    rank: i + 1,
    candidate: m.candidates,
    match: m,
  }))
}

export async function getMatchForCandidate(candidateId: string, jobId?: string): Promise<Match | null> {
  if (isDemoMode) {
    const job = JUNIOR_ARCHITECT_JOB
    const candidate = SAMPLE_CANDIDATES.find((c) => c.id === candidateId)
    if (!candidate) return null
    const ranked = rankCandidates([candidate], job)
    return ranked[0]?.match ?? null
  }

  const job = await getJob(jobId)
  if (!job) return null

  const { data, error } = await supabase!
    .from('matches')
    .select('*')
    .eq('candidate_id', candidateId)
    .eq('job_id', job.id)
    .single()

  // PGRST116 = no rows returned (expected when match doesn't exist yet)
  if (error && error.code !== 'PGRST116') throw new Error(`Match fetch failed: ${error.message}`)
  if (error) return null
  return data as Match
}

export async function submitCV(cvText: string, file?: File): Promise<Candidate> {
  if (isDemoMode) {
    // Simulate extraction by creating a basic candidate from the text
    await new Promise((r) => setTimeout(r, 1500))

    const demoCandidate: Candidate = {
      id: `demo-${Date.now()}`,
      name: extractNameFromText(cvText),
      email: null,
      phone: null,
      location: null,
      education: [],
      experience_years: 0,
      skills: { original: [], normalized: [] },
      experiences: [],
      certifications: [],
      raw_cv_text: cvText,
      extraction_confidence: 0.5,
      created_at: new Date().toISOString(),
    }

    return demoCandidate
  }

  const formData = new FormData()
  if (file) {
    formData.append('file', file)
  } else {
    formData.append('text', cvText)
  }

  const { data: { session } } = await supabase!.auth.getSession()
  const headers: Record<string, string> = {
    Authorization: `Bearer ${session?.access_token ?? supabaseAnonKey}`,
  }

  const response = await fetch(`${supabaseUrl}/functions/v1/process-cv`, {
    method: 'POST',
    headers,
    body: formData,
  })

  if (!response.ok) {
    const err = await response.json()
    throw new Error(err.error ?? 'CV processing failed')
  }

  const result = await response.json()
  return result.candidate as Candidate
}

export async function getSubmissions(): Promise<Submission[]> {
  if (isDemoMode) {
    return SAMPLE_CANDIDATES.map((c) => ({
      id: `s-${c.id}`,
      candidate_id: c.id,
      status: 'completed' as const,
      processed_at: new Date().toISOString(),
      created_at: new Date().toISOString(),
    }))
  }

  const { data, error } = await supabase!.from('submissions').select('*').order('created_at', { ascending: false })
  if (error) throw new Error(error.message)
  return data as Submission[]
}

function extractNameFromText(text: string): string {
  const lines = text.split('\n').map((l) => l.trim()).filter(Boolean)
  return lines[0] ?? 'Unknown Candidate'
}
