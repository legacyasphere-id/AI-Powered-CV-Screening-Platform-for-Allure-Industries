# AI-Powered CV Screening Platform — Allure Industries

A production-quality MVP that automatically processes CVs, extracts candidate information, evaluates candidates against job requirements, ranks applicants, and provides explainable hiring recommendations.

---

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        FRONTEND (React 18)                       │
│  ┌──────────┐  ┌──────────────┐  ┌─────────────────────────┐  │
│  │ CV Upload │  │   Dashboard  │  │   Candidate Detail View │  │
│  │ PDF/Text  │  │  Rank Table  │  │   Match Explanation     │  │
│  └────┬─────┘  └──────┬───────┘  └────────────┬────────────┘  │
│       │               │                         │               │
│  ┌────▼───────────────▼─────────────────────────▼────────────┐ │
│  │            Scoring Engine (deterministic, client-side)     │ │
│  │  Skill 40% + Experience 30% + Education 20% + Bonus 10%   │ │
│  └────────────────────────────┬───────────────────────────────┘ │
└───────────────────────────────┼─────────────────────────────────┘
                                │ HTTPS / Supabase JS SDK
┌───────────────────────────────▼─────────────────────────────────┐
│                    SUPABASE BACKEND                               │
│                                                                   │
│  ┌─────────────────────────┐  ┌─────────────────────────────┐  │
│  │  Edge Function:         │  │  Edge Function:              │  │
│  │  process-cv             │  │  match-candidates            │  │
│  │  - PDF upload handling  │  │  - Skill match scoring       │  │
│  │  - Gemini LLM extract   │  │  - Experience evaluation     │  │
│  │  - Store to DB          │  │  - Education matching        │  │
│  └──────────┬──────────────┘  └──────────────┬──────────────┘  │
│             │                                  │                 │
│  ┌──────────▼──────────────────────────────────▼─────────────┐ │
│  │                    PostgreSQL Database                      │ │
│  │  candidates | jobs | matches | submissions                  │ │
│  └─────────────────────────────────────────────────────────────┘ │
│                                                                   │
│  ┌──────────────────┐  ┌─────────────────┐                     │
│  │  Storage: cvs    │  │  Gemini 1.5     │                     │
│  │  (PDF uploads)   │  │  Flash API      │                     │
│  └──────────────────┘  └─────────────────┘                     │
└─────────────────────────────────────────────────────────────────┘
                                │
                    ┌───────────▼──────────┐
                    │  Vercel (Frontend)   │
                    │  Supabase (Backend)  │
                    └──────────────────────┘
```

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, TypeScript, Tailwind CSS, shadcn/ui pattern |
| Routing | React Router v6 |
| Charts | Recharts |
| Backend | Supabase PostgreSQL + Edge Functions (Deno) |
| AI/LLM | Gemini 1.5 Flash (free tier) |
| Storage | Supabase Storage |
| Deployment | Vercel + Supabase |

---

## AI Design Principles

The LLM (Gemini) is responsible for:
- CV information **extraction** (name, skills, education, experience)
- Skill **normalization** (AutoCAD → CAD Drafting)
- **Entity resolution** (different names for the same skill)
- Human-readable **reasoning generation**

The LLM is NOT responsible for:
- Candidate **scoring**
- **Ranking**
- Business **logic**

All scoring uses the deterministic formula:

```
Final Score = Skill Score × 0.40
            + Experience Score × 0.30
            + Education Score × 0.20
            + Bonus Score × 0.10
```

---

## Scoring Algorithm

### Skill Score (40%)
```
matched = required skills found in candidate's normalized skills
score   = (matched / total required) × 100
```

### Experience Score (30%)
```
if years >= req × 2:   score = 100
if years >= req:       score = 70 + ((years - req) / req × 30)
if years >= req × 0.5: score = (years / req) × 70
else:                  score = (years / req) × 40
```

### Education Score (20%)
```
direct match (architecture / interior design / built environment): 100
in-progress degree in matching field: 80
related field (design, engineering, construction):                  60
unrelated degree:                                                   20
no degree:                                                           0
```

### Bonus Score (10%)
```
matched = nice-to-have skills found in candidate skills
score   = (matched / total nice-to-have) × 100
```

---

## Database Schema

```sql
candidates     id, name, email, phone, location, education(JSONB),
               experience_years, skills(JSONB), experiences(JSONB),
               certifications(JSONB), raw_cv_text, extraction_confidence

jobs           id, title, requirements(JSONB), nice_to_have(JSONB)

matches        id, candidate_id, job_id, skill_score, experience_score,
               education_score, bonus_score, final_score, reasoning(JSONB)

submissions    id, candidate_id, status, cv_file_path, processed_at
```

---

## Setup Instructions

### Prerequisites
- Node.js 18+
- Supabase account
- Gemini API key (free at https://makersuite.google.com)

### 1. Clone and install

```bash
cd frontend
npm install
```

### 2. Configure Supabase

```bash
# Install Supabase CLI
npm install -g supabase

# Link your project (from repo root)
supabase link --project-ref YOUR_PROJECT_REF

# Run migrations
supabase db push

# Seed sample data
psql YOUR_POSTGRES_URL < supabase/seed.sql
```

### 3. Deploy Edge Functions

```bash
# Set Gemini API key as secret
supabase secrets set GEMINI_API_KEY=your-key-here

# Deploy functions
supabase functions deploy process-cv
supabase functions deploy match-candidates
```

### 4. Configure frontend environment

```bash
cp .env.example .env
# Edit .env:
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
VITE_DEMO_MODE=false
```

### 5. Run locally

```bash
cd frontend
npm run dev
# Open http://localhost:5173
```

### Demo Mode (no Supabase needed)

Set `VITE_DEMO_MODE=true` in `frontend/.env` to run with all 5 sample candidates pre-loaded. No Supabase account required.

---

## Deployment

### Vercel (Frontend)

```bash
cd frontend
vercel --prod
# Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in Vercel dashboard
```

### Supabase (Backend)

The backend is fully managed by Supabase Cloud. No additional server deployment needed beyond `supabase functions deploy`.

---

## Sample Candidates

Pre-loaded with 5 real CV samples evaluated for the **Junior Architect** role at Allure Industries:

| Rank | Name | Experience | Key Skills |
|------|------|-----------|-----------|
| 1 | Bayu | 8 yrs | AutoCAD, SketchUp, Revit, Lumion, V-Ray |
| 2 | Permana Abadi | 3 yrs | AutoCAD, SketchUp, Enscape, Lumion |
| 3 | Mohamad | 10 yrs | AutoCAD, SketchUp, Enscape, Lumion, D5 Render |
| 4 | Indri | 3 yrs | AutoCAD, SketchUp, Technical Drawing, Project Mgmt |
| 5 | Dani | 3 yrs | AutoCAD, SketchUp, Enscape 3D, V-Ray |

---

## Features

- **CV Upload** — PDF upload or paste plain text
- **AI Extraction** — Gemini 1.5 Flash extracts structured candidate data
- **Deterministic Scoring** — Transparent formula, no LLM bias in ranking decisions
- **Explainability** — Per-candidate: strengths, gaps, matched/missing skills, score breakdown
- **Dashboard** — Ranked table with search, filter, and score visualization
- **Radar Chart** — Visual comparison of top 3 candidates across all score dimensions
- **Export** — Download results as JSON or CSV
- **Demo Mode** — Fully functional without any Supabase configuration
- **Responsive** — Works on desktop, tablet, and mobile

---

## Project Structure

```
/
├── supabase/
│   ├── config.toml
│   ├── migrations/001_initial_schema.sql
│   ├── functions/
│   │   ├── process-cv/index.ts        ← CV extraction via Gemini
│   │   └── match-candidates/index.ts  ← Deterministic scoring
│   └── seed.sql                       ← 5 sample candidates + job
│
└── frontend/
    ├── src/
    │   ├── lib/
    │   │   ├── types.ts       ← Shared TypeScript types & helpers
    │   │   ├── scoring.ts     ← Deterministic scoring engine
    │   │   ├── sample-data.ts ← Demo candidates and job definition
    │   │   ├── supabase.ts    ← Data access layer (Supabase or demo)
    │   │   └── export.ts      ← CSV / JSON export
    │   ├── components/
    │   │   ├── ui/            ← shadcn-style primitives
    │   │   ├── Header.tsx
    │   │   ├── CandidateTable.tsx
    │   │   ├── MatchExplanation.tsx
    │   │   ├── CVUpload.tsx
    │   │   └── ScoreRing.tsx
    │   └── pages/
    │       ├── DashboardPage.tsx
    │       ├── CandidateDetailPage.tsx
    │       └── CVUploadPage.tsx
    └── package.json
```

---

## Ethical Considerations

- All scoring is **fully deterministic and auditable** — no black-box LLM ranking
- Score weights are **documented and configurable**
- Confidence scores **flag unreliable extractions**
- The LLM is constrained to **not hallucinate** missing information
- Bias mitigation: ranking is skill/experience based, not subjective
