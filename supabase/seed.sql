-- ============================================================
-- Seed: Junior Architect Job + 5 Real Sample Candidates
-- Based on actual CV data provided for Allure Industries
-- ============================================================

-- Job: Junior Architect (from actual vacancy PDF)
INSERT INTO jobs (id, title, requirements, nice_to_have) VALUES (
  'a1b2c3d4-0000-0000-0000-000000000001',
  'Junior Architect',
  '{
    "skills": ["AutoCAD", "SketchUp", "Revit", "Technical Drawing", "Project Management"],
    "experience_years": 2,
    "education": ["Architecture", "Interior Design", "Built Environment"]
  }',
  '["Lumion", "Enscape", "3D Modeling", "V-Ray", "Building Codes"]'
) ON CONFLICT (id) DO NOTHING;

-- ============================================================
-- Candidate 1: Bayu — Interior Architect / Architectural Drafter
-- Most experienced, diverse portfolio, direct architecture degree
-- ============================================================
INSERT INTO candidates (id, name, email, phone, location, education, experience_years, skills, experiences, certifications, raw_cv_text, extraction_confidence) VALUES (
  'c1000000-0000-0000-0000-000000000001',
  'Bayu',
  'Bayu@gmail.com',
  '+62 85158786',
  'Jakarta, Indonesia',
  '[
    {"degree": "Bachelor of Architecture", "institution": "Universitas Budi Luhur Jakarta", "year": 2023, "field": "Architecture"},
    {"degree": "S1 Arsitektur (Teknik)", "institution": "Universitas Budi Luhur Jakarta", "year": 2023, "field": "Architecture"}
  ]',
  8,
  '{
    "original": ["Lumion", "SketchUp", "AutoCAD", "Adobe Photoshop", "Adobe Illustrator", "V-Ray", "Twinmotion", "Revit Architecture"],
    "normalized": ["Architectural Visualization", "3D Design", "CAD Drafting", "Graphic Design", "Graphic Design", "Architectural Visualization", "Architectural Visualization", "BIM"]
  }',
  '[
    {"title": "Interior Designer", "company": "PT Lumino", "years": 1, "relevant": true, "description": "Interior design projects with space planning and material coordination"},
    {"title": "Architectural Drafter", "company": "PT Inkoneksi Izi Konsultan", "years": 1, "relevant": true, "description": "Site visits, architectural working drawings in CAD, collaborating with engineers and contractors"},
    {"title": "Interior Architect", "company": "Skezma Studio", "years": 5, "relevant": true, "description": "Site measurements, 3D modeling, rendering, client concept development"},
    {"title": "Quality Control", "company": "PT Adhi Persada Gedung", "years": 0.5, "relevant": true, "description": "Technical specifications, quality standards, inspection reports"},
    {"title": "Kontraktor", "company": "CV Media Sarana Cipta Buana", "years": 1.5, "relevant": true, "description": "Site surveys, coordination meetings, shop drawings, as-built drawings, project monitoring"}
  ]',
  '[]',
  'Bayu - Interior Architect and Drafter with 8 years experience. Skills: Lumion, SketchUp, AutoCAD, Photoshop, Illustrator, V-Ray, Twinmotion, Revit. Bachelor of Architecture, Universitas Budi Luhur. Worked as Interior Designer, Architectural Drafter, and site supervisor.',
  0.92
) ON CONFLICT (id) DO NOTHING;

-- ============================================================
-- Candidate 2: Permana Abadi — Freelance Architect
-- ITB Architecture graduate, strong design portfolio, creative focus
-- ============================================================
INSERT INTO candidates (id, name, email, phone, location, education, experience_years, skills, experiences, certifications, raw_cv_text, extraction_confidence) VALUES (
  'c2000000-0000-0000-0000-000000000002',
  'Permana Abadi',
  'permanaabadi@gmail.com',
  '0821272986',
  'Bandung, Indonesia',
  '[
    {"degree": "Bachelor of Architecture (B.Arch.)", "institution": "Bandung Institute of Technology (ITB)", "year": 2021, "field": "Architecture"}
  ]',
  3,
  '{
    "original": ["AutoCAD", "SketchUp", "Enscape", "Lumion", "Adobe Photoshop"],
    "normalized": ["CAD Drafting", "3D Design", "Architectural Visualization", "Architectural Visualization", "Graphic Design"]
  }',
  '[
    {"title": "Freelance Architect", "company": "Self-employed", "years": 2, "relevant": true, "description": "Designed 3-storey and 1-storey residential houses, IKN bridge lighting project using AutoCAD, SketchUp, Enscape, Lumion. Client requirement gathering and site analysis."},
    {"title": "Architectural Designer Intern", "company": "PT Bandung Inti", "years": 0.25, "relevant": true, "description": "Interior and exterior design for BTC Fashion Mall, Jatinangor Greenforest, Arjasari Resident, cost estimation through site surveys"}
  ]',
  '[]',
  'Permana Abadi - Freelance Architect based in Bandung. B.Arch from ITB (2021). 3 years experience including freelance and internship. Skills: AutoCAD, SketchUp, Enscape, Lumion, Photoshop. Designed residential and public infrastructure projects.',
  0.95
) ON CONFLICT (id) DO NOTHING;

-- ============================================================
-- Candidate 3: Mohamad — Drafter & 3D Visualization Specialist
-- 10 years experience, strong technical skills, Architecture degree in progress
-- ============================================================
INSERT INTO candidates (id, name, email, phone, location, education, experience_years, skills, experiences, certifications, raw_cv_text, extraction_confidence) VALUES (
  'c3000000-0000-0000-0000-000000000003',
  'Mohamad',
  'mohamad@gmail.com',
  '+62-822-4040-1234',
  'Jakarta Barat, Indonesia',
  '[
    {"degree": "Bachelor of Architecture (in progress)", "institution": "University of Engineering Tantri Abeng", "year": null, "field": "Architecture"},
    {"degree": "Building Drawing Techniques", "institution": "Vocational School SMKN 56 Jakarta", "year": 2013, "field": "Architecture"}
  ]',
  10,
  '{
    "original": ["AutoCAD", "SketchUp", "Enscape", "Lumion", "D5 Render"],
    "normalized": ["CAD Drafting", "3D Design", "Architectural Visualization", "Architectural Visualization", "Architectural Visualization"]
  }',
  '[
    {"title": "Drafter & 3D Visualization", "company": "PT Serpong Indah", "years": 2, "relevant": true, "description": "Detailed technical drawings and 3D models, implemented 3D virtual tours increasing property sales 25%, collaborated with design teams"},
    {"title": "Drafter & 3D Visualization", "company": "PT Grand Utama Cemerlang", "years": 2, "relevant": true, "description": "Technical drawings and blueprints for construction, site visits, 3D visualizations for client presentations"},
    {"title": "Drafter", "company": "Previous positions", "years": 6, "relevant": true, "description": "10 years total in drafting and 3D visualization since 2014"}
  ]',
  '["Drafting & Technical Drawing", "3D Visualization & Modeling", "CAD Software Proficiency"]',
  'Mohamad - Drafter and 3D Visualization Specialist with 10 years experience since 2014. Skills: AutoCAD, SketchUp, Enscape, Lumion, D5 Render. Bachelor of Architecture in progress at Tantri Abeng. Achieved 25% sales increase through 3D virtual tours.',
  0.90
) ON CONFLICT (id) DO NOTHING;

-- ============================================================
-- Candidate 4: Indri — Architect & Drafter (Master's Student)
-- Currently working as architect, pursuing Master's degree
-- ============================================================
INSERT INTO candidates (id, name, email, phone, location, education, experience_years, skills, experiences, certifications, raw_cv_text, extraction_confidence) VALUES (
  'c4000000-0000-0000-0000-000000000004',
  'Indri',
  'Indri@gmail.com',
  '+62 82111602987',
  'Jakarta, Indonesia',
  '[
    {"degree": "Master of Architecture (pursuing)", "institution": "Not specified", "year": null, "field": "Architecture"},
    {"degree": "Bachelor of Architecture", "institution": "Not specified", "year": 2021, "field": "Architecture"}
  ]',
  3,
  '{
    "original": ["AutoCAD", "SketchUp", "Architectural Design", "Technical Drawing", "3D Rendering", "Project Management"],
    "normalized": ["CAD Drafting", "3D Design", "Architectural Design", "Technical Drawing", "3D Modeling", "Project Management"]
  }',
  '[
    {"title": "Architect & Drafter", "company": "PT Global Citra Prima / Marunda Center", "years": 2, "relevant": true, "description": "Cafeteria design, MR DIY warehouse drawings, Halliburton warehouse, head office design, 3D renderings and bridge design, landscape features"},
    {"title": "Architectural Intern", "company": "PT Desain Visi", "years": 0.25, "relevant": true, "description": "Building material analysis, mixed-use mall concept, Type C hospital site analysis, corporate office concept, working drawings for residential projects"}
  ]',
  '[]',
  'Indri - Architect and Drafter currently working at PT Global Citra Prima/Marunda Center (Feb 2023-present). Pursuing Master of Architecture. ~3 years architectural experience. Strong in architectural design, technical drawing, 3D rendering, and project coordination.',
  0.88
) ON CONFLICT (id) DO NOTHING;

-- ============================================================
-- Candidate 5: Dani — Architectural Drafter / Entry-Level
-- Active drafter with freelance experience, currently studying
-- ============================================================
INSERT INTO candidates (id, name, email, phone, location, education, experience_years, skills, experiences, certifications, raw_cv_text, extraction_confidence) VALUES (
  'c5000000-0000-0000-0000-000000000005',
  'Dani',
  'Dani19@gmail.com',
  '+62855236921',
  'South Jakarta, Indonesia',
  '[
    {"degree": "Bachelor of Architectural Engineering (in progress)", "institution": "Borobudur University", "year": null, "field": "Architecture"},
    {"degree": "Building Information and Modeling Design", "institution": "State Vocational High School 3 Kuningan", "year": 2021, "field": "Architecture"}
  ]',
  3,
  '{
    "original": ["AutoCAD", "SketchUp", "Enscape 3D", "V-Ray Render"],
    "normalized": ["CAD Drafting", "3D Design", "Architectural Visualization", "Architectural Visualization"]
  }',
  '[
    {"title": "Drafter - Testing Technical", "company": "PT Struktur Indonesia", "years": 3, "relevant": true, "description": "Tender preparation, layout drawings for sensor placement, structural testing projects (LRT JABODEBEK, Soekarno Bridge, MRT Jakarta, Pandanduri Dam)"},
    {"title": "Junior Architect", "company": "Freelance", "years": 0.5, "relevant": true, "description": "Interior and exterior design drawings, project supervision, 2-storey residential, salon design, IMB planning"}
  ]',
  '["Construction Services Development Institute Certification (2020-2021)", "Structural and Architectural Cluster Competency Certification (2021)"]',
  'Dani - Architectural Drafter with 3 years experience. Born Feb 19, 2003. Skills: AutoCAD, SketchUp, Enscape 3D, V-Ray. Currently studying Architectural Engineering at Borobudur University. Previously completed Vocational HS in Building Information Modeling.',
  0.87
) ON CONFLICT (id) DO NOTHING;

-- ============================================================
-- Submissions
-- ============================================================
INSERT INTO submissions (id, candidate_id, status, processed_at) VALUES
  ('s1000000-0000-0000-0000-000000000001', 'c1000000-0000-0000-0000-000000000001', 'completed', NOW()),
  ('s2000000-0000-0000-0000-000000000002', 'c2000000-0000-0000-0000-000000000002', 'completed', NOW()),
  ('s3000000-0000-0000-0000-000000000003', 'c3000000-0000-0000-0000-000000000003', 'completed', NOW()),
  ('s4000000-0000-0000-0000-000000000004', 'c4000000-0000-0000-0000-000000000004', 'completed', NOW()),
  ('s5000000-0000-0000-0000-000000000005', 'c5000000-0000-0000-0000-000000000005', 'completed', NOW())
ON CONFLICT (id) DO NOTHING;
