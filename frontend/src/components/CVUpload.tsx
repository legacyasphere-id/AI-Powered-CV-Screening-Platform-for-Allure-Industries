import { useState, useRef } from 'react'
import { Upload, FileText, AlertCircle, CheckCircle2, Loader2, X } from 'lucide-react'
import { Button, buttonVariants } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { Card, CardContent } from '@/components/ui/card'
import { submitCV } from '@/lib/supabase'
import type { Candidate } from '@/lib/types'
import { cn } from '@/lib/utils'

interface CVUploadProps {
  onSuccess?: (candidate: Candidate) => void
}

export function CVUpload({ onSuccess }: CVUploadProps) {
  const [text, setText] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<Candidate | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFile = (f: File) => {
    if (f.size > 10 * 1024 * 1024) {
      setError('File too large. Maximum size is 10MB.')
      return
    }
    if (!f.type.includes('pdf') && !f.name.endsWith('.pdf')) {
      setError('Only PDF files are supported.')
      return
    }
    setFile(f)
    setError(null)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    const f = e.dataTransfer.files[0]
    if (f) handleFile(f)
  }

  const handleSubmit = async (cvText: string, cvFile?: File) => {
    if (!cvText.trim() && !cvFile) {
      setError('Please provide CV text or upload a PDF.')
      return
    }
    if (cvText.trim() && cvText.trim().length < 50) {
      setError('CV text is too short. Please provide a complete CV.')
      return
    }

    setLoading(true)
    setError(null)

    try {
      const candidate = await submitCV(cvText, cvFile)
      setSuccess(candidate)
      onSuccess?.(candidate)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    return (
      <Card className="animate-fade-in">
        <CardContent className="flex flex-col items-center py-12 text-center">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100">
            <CheckCircle2 className="h-7 w-7 text-emerald-600" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900">CV Submitted Successfully</h3>
          <p className="mt-1 text-sm text-gray-500">
            <span className="font-medium text-gray-700">{success.name}</span>'s CV has been processed
          </p>
          <div className="mt-4 flex gap-3">
            <Button variant="outline" onClick={() => { setSuccess(null); setText(''); setFile(null) }}>
              Submit Another
            </Button>
            <a href="/" className={buttonVariants()}>View Dashboard</a>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      {error && (
        <div className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
          <button onClick={() => setError(null)} className="ml-auto shrink-0 text-red-400 hover:text-red-600">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <Tabs defaultValue="upload" className="w-full">
        <TabsList>
          <TabsTrigger value="upload">
            <Upload className="mr-2 h-3.5 w-3.5" />
            Upload PDF
          </TabsTrigger>
          <TabsTrigger value="paste">
            <FileText className="mr-2 h-3.5 w-3.5" />
            Paste Text
          </TabsTrigger>
        </TabsList>

        {/* Upload tab */}
        <TabsContent value="upload" className="mt-4">
          <div
            className={cn(
              'relative flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-10 text-center transition-colors cursor-pointer',
              isDragging
                ? 'border-blue-400 bg-blue-50'
                : file
                ? 'border-emerald-400 bg-emerald-50'
                : 'border-gray-300 bg-gray-50 hover:border-gray-400 hover:bg-gray-100/50'
            )}
            onDragOver={(e) => { e.preventDefault(); setIsDragging(true) }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0]
                if (f) handleFile(f)
              }}
            />

            {file ? (
              <>
                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-100">
                  <FileText className="h-6 w-6 text-emerald-600" />
                </div>
                <p className="font-semibold text-gray-900">{file.name}</p>
                <p className="mt-0.5 text-sm text-gray-500">{(file.size / 1024).toFixed(0)} KB</p>
                <button
                  className="mt-3 text-sm text-red-500 hover:text-red-700"
                  onClick={(e) => { e.stopPropagation(); setFile(null) }}
                >
                  Remove file
                </button>
              </>
            ) : (
              <>
                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-gray-100">
                  <Upload className="h-6 w-6 text-gray-400" />
                </div>
                <p className="font-semibold text-gray-700">Drop your CV here</p>
                <p className="mt-1 text-sm text-gray-500">or click to browse files</p>
                <p className="mt-2 text-xs text-gray-400">PDF only · Max 10MB</p>
              </>
            )}
          </div>

          {file && (
            <Button
              className="mt-4 w-full"
              disabled={loading}
              onClick={() => handleSubmit('', file)}
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Processing CV...
                </>
              ) : (
                <>
                  <Upload className="mr-2 h-4 w-4" />
                  Process CV
                </>
              )}
            </Button>
          )}
        </TabsContent>

        {/* Paste tab */}
        <TabsContent value="paste" className="mt-4 space-y-4">
          <Textarea
            placeholder="Paste the full CV text here..."
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="min-h-[300px] font-mono text-xs leading-relaxed"
          />
          <div className="flex items-center justify-between">
            <p className="text-xs text-gray-400">{text.length} characters</p>
            <Button
              disabled={loading || text.trim().length < 50}
              onClick={() => handleSubmit(text)}
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Processing...
                </>
              ) : (
                'Process CV'
              )}
            </Button>
          </div>
        </TabsContent>
      </Tabs>

      <div className="rounded-lg border border-blue-100 bg-blue-50 p-4 text-sm text-blue-700">
        <p className="font-medium">How it works</p>
        <ol className="mt-1.5 space-y-1 text-blue-600 list-decimal list-inside">
          <li>Upload a PDF or paste the CV text</li>
          <li>Gemini AI extracts structured candidate information</li>
          <li>The deterministic scoring engine evaluates the match</li>
          <li>Results appear in the dashboard ranked by fit score</li>
        </ol>
      </div>
    </div>
  )
}
