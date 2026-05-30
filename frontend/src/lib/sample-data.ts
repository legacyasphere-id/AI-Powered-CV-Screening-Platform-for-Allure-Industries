import type { Candidate, Job } from './types'

export const JUNIOR_ARCHITECT_JOB: Job = {
  id: 'a1b2c3d4-0000-0000-0000-000000000001',
  title: 'Junior Architect',
  requirements: {
    skills: ['AutoCAD', 'SketchUp', 'Revit', 'Technical Drawing', 'Project Management'],
    experience_years: 2,
    education: ['Architecture', 'Interior Design', 'Built Environment'],
  },
  nice_to_have: ['Lumion', 'Enscape', '3D Modeling', 'V-Ray', 'Building Codes'],
  created_at: new Date().toISOString(),
}

export const SAMPLE_CANDIDATES: Candidate[] = [
  {
    id: 'c1000000-0000-0000-0000-000000000001',
    name: 'Bayu',
    email: 'Bayu@gmail.com',
    phone: '+62 85158786',
    location: 'Jakarta, Indonesia',
    education: [
      {
        degree: 'Bachelor of Architecture',
        institution: 'Universitas Budi Luhur Jakarta',
        year: 2023,
        field: 'Architecture',
      },
    ],
    experience_years: 8,
    skills: {
      original: ['Lumion', 'SketchUp', 'AutoCAD', 'Adobe Photoshop', 'Adobe Illustrator', 'V-Ray', 'Twinmotion', 'Revit Architecture', 'Technical Drawing', 'Project Management'],
      normalized: ['Architectural Visualization', '3D Design', 'CAD Drafting', 'Graphic Design', 'Graphic Design', 'Architectural Visualization', 'Architectural Visualization', 'BIM', 'Technical Drawing', 'Project Management'],
    },
    experiences: [
      { title: 'Interior Designer', company: 'PT Lumino', years: 1, relevant: true, description: 'Interior design projects with space planning and material coordination' },
      { title: 'Architectural Drafter', company: 'PT Inkoneksi Izi Konsultan', years: 1, relevant: true, description: 'Architectural working drawings using CAD, site visits, engineer collaboration' },
      { title: 'Interior Architect', company: 'Skezma Studio', years: 5, relevant: true, description: 'Site measurements, concept development, 3D modeling and rendering' },
      { title: 'Quality Control', company: 'PT Adhi Persada Gedung', years: 0.5, relevant: true, description: 'Technical specifications, quality standards, inspection reporting' },
      { title: 'Kontraktor', company: 'CV Media Sarana Cipta Buana', years: 1.5, relevant: true, description: 'Site surveys, shop drawings, as-built drawings, project monitoring' },
    ],
    certifications: [],
    raw_cv_text: 'Bayu - Interior Architect with 8 years experience. Skills: Lumion, SketchUp, AutoCAD, Revit, V-Ray, Twinmotion.',
    extraction_confidence: 0.92,
    created_at: new Date().toISOString(),
  },

  {
    id: 'c2000000-0000-0000-0000-000000000002',
    name: 'Permana Abadi',
    email: 'permanaabadi@gmail.com',
    phone: '0821272986',
    location: 'Bandung, Indonesia',
    education: [
      {
        degree: 'Bachelor of Architecture (B.Arch.)',
        institution: 'Bandung Institute of Technology (ITB)',
        year: 2021,
        field: 'Architecture',
      },
    ],
    experience_years: 3,
    skills: {
      original: ['AutoCAD', 'SketchUp', 'Enscape', 'Lumion', 'Adobe Photoshop', 'Technical Drawing', 'Project Management'],
      normalized: ['CAD Drafting', '3D Design', 'Architectural Visualization', 'Architectural Visualization', 'Graphic Design', 'Technical Drawing', 'Project Management'],
    },
    experiences: [
      { title: 'Freelance Architect', company: 'Self-employed', years: 2, relevant: true, description: 'Designed residential houses and IKN bridge lighting. Client requirement gathering and site analysis.' },
      { title: 'Architectural Designer Intern', company: 'PT Bandung Inti', years: 0.25, relevant: true, description: 'BTC Fashion Mall renovation, Jatinangor Greenforest, cost estimation via site surveys' },
    ],
    certifications: [],
    raw_cv_text: 'Permana Abadi - Freelance Architect. B.Arch ITB 2021. Skills: AutoCAD, SketchUp, Enscape, Lumion, Photoshop.',
    extraction_confidence: 0.95,
    created_at: new Date().toISOString(),
  },

  {
    id: 'c3000000-0000-0000-0000-000000000003',
    name: 'Mohamad',
    email: 'mohamad@gmail.com',
    phone: '+62-822-4040-1234',
    location: 'Jakarta Barat, Indonesia',
    education: [
      {
        degree: 'Bachelor of Architecture (in progress)',
        institution: 'University of Engineering Tantri Abeng',
        year: null,
        field: 'Architecture',
      },
      {
        degree: 'Building Drawing Techniques',
        institution: 'Vocational School SMKN 56 Jakarta',
        year: 2013,
        field: 'Architecture',
      },
    ],
    experience_years: 10,
    skills: {
      original: ['AutoCAD', 'SketchUp', 'Enscape', 'Lumion', 'D5 Render', 'Technical Drawing'],
      normalized: ['CAD Drafting', '3D Design', 'Architectural Visualization', 'Architectural Visualization', 'Architectural Visualization', 'Technical Drawing'],
    },
    experiences: [
      { title: 'Drafter & 3D Visualization', company: 'PT Serpong Indah', years: 2, relevant: true, description: '3D virtual tours, technical drawings, increased property sales by 25%' },
      { title: 'Drafter & 3D Visualization', company: 'PT Grand Utama Cemerlang', years: 2, relevant: true, description: 'Technical drawings, blueprints, site visits, client presentation visualizations' },
      { title: 'Drafter', company: 'Various companies', years: 6, relevant: true, description: '10 years total in drafting and 3D visualization since 2014' },
    ],
    certifications: ['Drafting & Technical Drawing', '3D Visualization & Modeling'],
    raw_cv_text: 'Mohamad - Drafter & 3D Visualization Specialist with 10 years experience. Skills: AutoCAD, SketchUp, Enscape, Lumion, D5 Render.',
    extraction_confidence: 0.90,
    created_at: new Date().toISOString(),
  },

  {
    id: 'c4000000-0000-0000-0000-000000000004',
    name: 'Indri',
    email: 'Indri@gmail.com',
    phone: '+62 82111602987',
    location: 'Jakarta, Indonesia',
    education: [
      {
        degree: "Master's of Architecture (pursuing)",
        institution: 'Not specified',
        year: null,
        field: 'Architecture',
      },
      {
        degree: 'Bachelor of Architecture',
        institution: 'Not specified',
        year: 2021,
        field: 'Architecture',
      },
    ],
    experience_years: 3,
    skills: {
      original: ['AutoCAD', 'SketchUp', 'Architectural Design', 'Technical Drawing', '3D Rendering', 'Project Management'],
      normalized: ['CAD Drafting', '3D Design', 'Architectural Design', 'Technical Drawing', '3D Modeling', 'Project Management'],
    },
    experiences: [
      { title: 'Architect & Drafter', company: 'PT Global Citra Prima / Marunda Center', years: 2, relevant: true, description: 'Cafeteria design, warehouse drawings, 3D renderings, bridge design, landscape features' },
      { title: 'Architectural Intern', company: 'PT Desain Visi', years: 0.25, relevant: true, description: 'Building concept for mall, hospital site analysis, corporate office design, working drawings' },
    ],
    certifications: [],
    raw_cv_text: 'Indri - Architect and Drafter. Pursuing Master of Architecture. 3 years experience. Skills: AutoCAD, SketchUp, Technical Drawing, 3D Rendering, Project Management.',
    extraction_confidence: 0.88,
    created_at: new Date().toISOString(),
  },

  {
    id: 'c5000000-0000-0000-0000-000000000005',
    name: 'Dani',
    email: 'Dani19@gmail.com',
    phone: '+62855236921',
    location: 'South Jakarta, Indonesia',
    education: [
      {
        degree: 'Bachelor of Architectural Engineering (in progress)',
        institution: 'Borobudur University',
        year: null,
        field: 'Architecture',
      },
      {
        degree: 'Building Information and Modeling Design',
        institution: 'State Vocational High School 3 Kuningan',
        year: 2021,
        field: 'Architecture',
      },
    ],
    experience_years: 3,
    skills: {
      original: ['AutoCAD', 'SketchUp', 'Enscape 3D', 'V-Ray Render', 'Technical Drawing'],
      normalized: ['CAD Drafting', '3D Design', 'Architectural Visualization', 'Architectural Visualization', 'Technical Drawing'],
    },
    experiences: [
      { title: 'Drafter - Testing Technical', company: 'PT Struktur Indonesia', years: 3, relevant: true, description: 'Tender preparation, layout drawings, structural testing projects (LRT, MRT, dams, bridges)' },
      { title: 'Junior Architect', company: 'Freelance', years: 0.5, relevant: true, description: 'Residential design, interior/exterior drawings, IMB planning, project supervision' },
    ],
    certifications: ['Construction Services Development Institute Certification (2020-2021)', 'Structural and Architectural Cluster Competency Certification (2021)'],
    raw_cv_text: 'Dani - Architectural Drafter born Feb 2003. Skills: AutoCAD, SketchUp, Enscape 3D, V-Ray. Currently studying at Borobudur University.',
    extraction_confidence: 0.87,
    created_at: new Date().toISOString(),
  },
]
