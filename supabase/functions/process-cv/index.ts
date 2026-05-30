import { serve } from "https://deno.land/std@0.177.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// ============================================================
// LLM Extraction via Gemini API
// ============================================================
async function extractCVWithLLM(cvText: string): Promise<ExtractedCandidate> {
  const apiKey = Deno.env.get("GEMINI_API_KEY");
  if (!apiKey) throw new Error("GEMINI_API_KEY not configured");

  const prompt = `You are a CV parser. Extract structured information from the following CV text.
Return ONLY a valid JSON object with this exact schema. Do NOT hallucinate information not present in the CV.
If a field is missing, use null or an empty array.

Schema:
{
  "name": "string",
  "email": "string | null",
  "phone": "string | null",
  "location": "string | null",
  "education": [{"degree": "string", "institution": "string", "year": "number | null", "field": "string"}],
  "experience_years": "number",
  "skills": {"original": ["string"], "normalized": ["string"]},
  "experiences": [{"title": "string", "company": "string", "years": "number", "relevant": "boolean", "description": "string"}],
  "certifications": ["string"],
  "confidence": "number between 0 and 1"
}

Skill normalization rules:
- AutoCAD, CAD → "CAD Drafting"
- SketchUp, Sketch Up → "3D Design"
- Revit, BIM → "BIM"
- Enscape, Lumion, V-Ray → "Architectural Visualization"
- 3D Modeling, 3ds Max, Blender → "3D Modeling"
- Project Management, Project Coordination → "Project Management"
- Technical Drawing, Construction Documentation → "Technical Drawing"
- Architectural Design, Architecture → "Architectural Design"
- Leadership, Team Lead → "Leadership"

CV Text:
---
${cvText}
---

Return only the JSON object, no markdown, no explanation.`;

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.1, maxOutputTokens: 2048 },
      }),
    }
  );

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`Gemini API error ${response.status}: ${err}`);
  }

  const data = await response.json();
  const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text ?? "";

  const jsonMatch = rawText.match(/\{[\s\S]*\}/);
  if (!jsonMatch) throw new Error("Could not parse LLM response as JSON");

  return JSON.parse(jsonMatch[0]) as ExtractedCandidate;
}

interface ExtractedCandidate {
  name: string;
  email: string | null;
  phone: string | null;
  location: string | null;
  education: Array<{ degree: string; institution: string; year: number | null; field: string }>;
  experience_years: number;
  skills: { original: string[]; normalized: string[] };
  experiences: Array<{ title: string; company: string; years: number; relevant: boolean; description: string }>;
  certifications: string[];
  confidence: number;
}

// ============================================================
// Main handler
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

    const contentType = req.headers.get("content-type") ?? "";
    let cvText = "";
    let cvFilePath: string | null = null;

    if (contentType.includes("multipart/form-data")) {
      const formData = await req.formData();
      const file = formData.get("file") as File | null;
      const textInput = formData.get("text") as string | null;

      if (file) {
        if (file.size > 10 * 1024 * 1024) {
          return new Response(
            JSON.stringify({ error: "File too large. Max 10MB." }),
            { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }

        const fileName = `${crypto.randomUUID()}-${file.name}`;
        const { data: uploadData, error: uploadError } = await supabase.storage
          .from("cvs")
          .upload(fileName, file);

        if (uploadError) throw new Error(`Storage upload failed: ${uploadError.message}`);
        cvFilePath = uploadData.path;

        // Extract text from PDF (basic - for production use a PDF parser)
        cvText = await file.text().catch(() => "");
        if (!cvText.trim()) {
          cvText = `[PDF file uploaded: ${file.name}. Text extraction requires a PDF parser service.]`;
        }
      } else if (textInput) {
        cvText = textInput;
      }
    } else {
      const body = await req.json();
      cvText = body.text ?? "";
    }

    if (!cvText.trim()) {
      return new Response(
        JSON.stringify({ error: "No CV text provided. Please upload a PDF or paste CV text." }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (cvText.length < 50) {
      return new Response(
        JSON.stringify({ error: "CV text is too short. Please provide a complete CV." }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Extract candidate info via LLM
    const extracted = await extractCVWithLLM(cvText);

    // Insert candidate into database
    const { data: candidate, error: candidateError } = await supabase
      .from("candidates")
      .insert({
        name: extracted.name,
        email: extracted.email,
        phone: extracted.phone,
        location: extracted.location,
        education: extracted.education,
        experience_years: extracted.experience_years,
        skills: extracted.skills,
        experiences: extracted.experiences,
        certifications: extracted.certifications,
        raw_cv_text: cvText,
        extraction_confidence: extracted.confidence,
      })
      .select()
      .single();

    if (candidateError) throw new Error(`Database insert failed: ${candidateError.message}`);

    // Create submission record
    await supabase.from("submissions").insert({
      candidate_id: candidate.id,
      status: "completed",
      cv_file_path: cvFilePath,
      processed_at: new Date().toISOString(),
    });

    return new Response(
      JSON.stringify({ success: true, candidate }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    console.error("process-cv error:", message);
    return new Response(
      JSON.stringify({ error: message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
