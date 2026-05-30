import { useNavigate } from 'react-router-dom'
import { Upload, Cpu, BarChart3, Brain } from 'lucide-react'
import { CVUpload } from '@/components/CVUpload'
import type { Candidate } from '@/lib/types'

const steps = [
  { icon: Upload, label: 'Upload', desc: 'PDF or paste text' },
  { icon: Brain, label: 'Extract', desc: 'Gemini AI parses CV' },
  { icon: Cpu, label: 'Score', desc: 'Deterministic engine' },
  { icon: BarChart3, label: 'Rank', desc: 'Appears in dashboard' },
]

export function CVUploadPage() {
  const navigate = useNavigate()

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const handleSuccess = (_candidate: Candidate) => {
    setTimeout(() => navigate('/'), 1800)
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6 animate-slide-up">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Submit a CV</h1>
        <p className="mt-1 text-sm text-gray-500">
          Upload a PDF or paste CV text — our AI will extract and evaluate the candidate automatically.
        </p>
      </div>

      {/* Pipeline steps */}
      <div className="grid grid-cols-4 gap-3">
        {steps.map(({ icon: Icon, label, desc }, i) => (
          <div key={label} className="relative">
            {i < steps.length - 1 && (
              <div className="absolute left-1/2 top-5 h-0.5 w-full bg-gray-200 -z-10" />
            )}
            <div className="flex flex-col items-center text-center gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-50 border-2 border-blue-100 z-10">
                <Icon className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="text-xs font-semibold text-gray-700">{label}</p>
                <p className="text-xs text-gray-400 hidden sm:block">{desc}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <CVUpload onSuccess={handleSuccess} />
    </div>
  )
}
