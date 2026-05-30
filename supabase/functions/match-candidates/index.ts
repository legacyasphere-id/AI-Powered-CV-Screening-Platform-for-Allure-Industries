import { serve } from "https://deno.land/std@0.177.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// ============================================================
// Skill Normalization Map
// ============================================================
const NORMALIZATION_MAP: Record<string, string> = {
  "autocad": "CAD Drafting",
  "cad": "CAD Drafting",
  "sketchup": "3D Design",
  "sketch up": "3D Design",
  "revit": "BIM",
  "building information modeling": "BIM",
  "bim": "BIM",
  "enscape": "Architectural Visualization",
  "lumion": "Architectural Visualization",
  "v-ray": "Architectural Visualization",
  "vray": "Architectural Visualization",
  "3d modeling": "3D Modeling",
  "3ds max": "3D Modeling",
  "3dsmax": "3D Modeling",
  "blender": "3D Modeling",
  "project management": "Project Management",
  "project coordination": "Project Management",
  "technical drawing": "Technical Drawing",
  "construction documentation": "Technical Drawing",
  "architectural design": "Architectural Design",
  "architecture": "Architectural Design",
  "leadership": "Leadership",
  "team leadership": "Leadership",
  "team lead": "Leadership",
};

function normalizeSkill(skill: string): string {
  const lower = skill.toLowerCase().trim();
  return NORMALIZATION_MAP[lower] ?? skill;
}

// ============================================================
// Deterministic Scoring Functions
// ============================================================

function calculateSkillScore(
  candidateSkills: { original: string[]; normalized: string[] },
  requiredSkills: string[]
): { score: number; matched: string[]; missing: string[] } {
  const allCandidateSkills = [
    ...candidateSkills.original.map(normalizeSkill),
    ...candidateSkills.normalized,
  ].map((s) => s.toLowerCase());

  const matched: string[] = [];
  const missing: string[] = [];

  for (const req of requiredSkills) {
    const reqNorm = normalizeSkill(req).toLowerCase();
    const reqOrig = req.toLowerCase();
    const isMatched = allCandidateSkills.some(
      (cs) => cs === reqNorm || cs === reqOrig || cs.includes(reqOrig) || reqOrig.includes(cs)
    );
    if (isMatched) matched.push(req);
    else missing.push(req);
  }

  const score = requiredSkills.length > 0
    ? (matched.length / requiredSkills.length) * 100
    : 0;

  return { score, matched, missing };
}

function calculateExperienceScore(
  yearsExp: number,
  requiredYears: number
): { score: number; detail: string } {
  if (requiredYears <= 0) return { score: 100, detail: "No experience requirement" };

  let score: number;
  let detail: string;

  if (yearsExp >= requiredYears * 2) {
    score = 100;
    detail = `${yearsExp} years — significantly exceeds requirement`;
  } else if (yearsExp >= requiredYears) {
    const extra = (yearsExp - requiredYears) / requiredYears;
    score = 70 + extra * 30;
    detail = `${yearsExp} years — meets or exceeds ${requiredYears}-year requirement`;
  } else if (yearsExp >= requiredYears * 0.5) {
    score = (yearsExp / requiredYears) * 70;
    detail = `${yearsExp} years — below ${requiredYears}-year requirement`;
  } else {
    score = (yearsExp / requiredYears) * 40;
    detail = `${yearsExp} years — significantly below ${requiredYears}-year requirement`;
  }

  return { score: Math.min(100, Math.max(0, score)), detail };
}

function calculateEducationScore(
  education: Array<{ degree: string; institution: string; year: number | null; field: string }>,
  requiredFields: string[]
): { score: number; detail: string } {
  const relatedFields = ["design", "engineering", "urban", "planning", "construction", "technology"];

  for (const edu of education) {
    const field = edu.field.toLowerCase();
    const degree = edu.degree.toLowerCase();

    for (const req of requiredFields) {
      if (field.includes(req.toLowerCase()) || degree.includes(req.toLowerCase())) {
        return { score: 100, detail: `${edu.degree} in ${edu.field} — directly matches requirements` };
      }
    }
  }

  for (const edu of education) {
    const field = edu.field.toLowerCase();
    const degree = edu.degree.toLowerCase();
    if (relatedFields.some((r) => field.includes(r) || degree.includes(r))) {
      return {
        score: 60,
        detail: `${edu.degree} in ${edu.field} — related field, partial match`,
      };
    }
  }

  if (education.length > 0) {
    return { score: 20, detail: "Degree found but field does not match requirements" };
  }

  return { score: 0, detail: "No education information found" };
}

function calculateBonusScore(
  candidateSkills: { original: string[]; normalized: string[] },
  niceToHave: string[]
): { score: number; matched: string[] } {
  const allCandidateSkills = [
    ...candidateSkills.original.map(normalizeSkill),
    ...candidateSkills.normalized,
  ].map((s) => s.toLowerCase());

  const matched: string[] = [];

  for (const skill of niceToHave) {
    const skillNorm = normalizeSkill(skill).toLowerCase();
    const skillOrig = skill.toLowerCase();
    const isMatched = allCandidateSkills.some(
      (cs) => cs === skillNorm || cs === skillOrig || cs.includes(skillOrig) || skillOrig.includes(cs)
    );
    if (isMatched) matched.push(skill);
  }

  const score = niceToHave.length > 0
    ? (matched.length / niceToHave.length) * 100
    : 0;

  return { score, matched };
}

function generateStrengths(
  matchedSkills: string[],
  experienceYears: number,
  experienceScore: number,
  educationScore: number,
  bonusMatched: string[]
): string[] {
  const strengths: string[] = [];

  if (matchedSkills.length >= 4) {
    strengths.push(`Matches ${matchedSkills.length} required skills: ${matchedSkills.join(", ")}`);
  } else if (matchedSkills.length > 0) {
    strengths.push(`Has ${matchedSkills.length} required skills: ${matchedSkills.join(", ")}`);
  }

  if (experienceScore >= 80) {
    strengths.push(`Strong experience — ${experienceYears} years in relevant roles`);
  } else if (experienceScore >= 50) {
    strengths.push(`${experienceYears} years of architectural experience`);
  }

  if (educationScore >= 80) {
    strengths.push("Degree directly matches the architectural field");
  } else if (educationScore >= 50) {
    strengths.push("Related educational background");
  }

  if (bonusMatched.length > 0) {
    strengths.push(`Bonus skills: ${bonusMatched.slice(0, 3).join(", ")}`);
  }

  return strengths.slice(0, 3);
}

function generateGaps(
  missingSkills: string[],
  experienceYears: number,
  requiredYears: number,
  educationScore: number
): string[] {
  const gaps: string[] = [];

  if (missingSkills.length > 0) {
    gaps.push(`Missing required skills: ${missingSkills.join(", ")}`);
  }

  if (experienceYears < requiredYears) {
    gaps.push(`Experience (${experienceYears} yr) below ${requiredYears}-year minimum`);
  }

  if (educationScore < 60) {
    gaps.push("Educational background does not directly match architectural requirements");
  }

  return gaps.slice(0, 2);
}

// ============================================================
// Main Handler
// ============================================================
serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    const { jobId, candidateId } = await req.json();

    // Load the job
    const { data: job, error: jobError } = await supabase
      .from("jobs")
      .select("*")
      .eq("id", jobId)
      .single();

    if (jobError || !job) {
      return new Response(
        JSON.stringify({ error: `Job not found: ${jobId}` }),
        { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Load candidates (one or all)
    const candidateQuery = supabase.from("candidates").select("*");
    if (candidateId) candidateQuery.eq("id", candidateId);
    const { data: candidates, error: candidatesError } = await candidateQuery;
    if (candidatesError) throw new Error(candidatesError.message);

    const requirements = job.requirements as {
      skills: string[];
      experience_years: number;
      education: string[];
    };
    const niceToHave = (job.nice_to_have as string[]) ?? [];

    const results = [];

    for (const candidate of candidates ?? []) {
      const skillResult = calculateSkillScore(candidate.skills, requirements.skills);
      const expResult = calculateExperienceScore(candidate.experience_years, requirements.experience_years);
      const eduResult = calculateEducationScore(candidate.education, requirements.education);
      const bonusResult = calculateBonusScore(candidate.skills, niceToHave);

      const skillScore = skillResult.score;
      const experienceScore = expResult.score;
      const educationScore = eduResult.score;
      const bonusScore = bonusResult.score;

      // Weighted final score
      const finalScore =
        skillScore * 0.4 +
        experienceScore * 0.3 +
        educationScore * 0.2 +
        bonusScore * 0.1;

      const strengths = generateStrengths(
        skillResult.matched,
        candidate.experience_years,
        experienceScore,
        educationScore,
        bonusResult.matched
      );

      const gaps = generateGaps(
        skillResult.missing,
        candidate.experience_years,
        requirements.experience_years,
        educationScore
      );

      const reasoning = {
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
      };

      const { data: match, error: matchError } = await supabase
        .from("matches")
        .upsert({
          candidate_id: candidate.id,
          job_id: job.id,
          skill_score: Math.round(skillScore * 100) / 100,
          experience_score: Math.round(experienceScore * 100) / 100,
          education_score: Math.round(educationScore * 100) / 100,
          bonus_score: Math.round(bonusScore * 100) / 100,
          final_score: Math.round(finalScore * 100) / 100,
          reasoning,
        })
        .select()
        .single();

      if (matchError) console.error(`Match upsert error for ${candidate.id}:`, matchError.message);
      else results.push(match);
    }

    // Return ranked results
    results.sort((a, b) => b.final_score - a.final_score);

    return new Response(
      JSON.stringify({ success: true, matches: results }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    console.error("match-candidates error:", message);
    return new Response(
      JSON.stringify({ error: message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
