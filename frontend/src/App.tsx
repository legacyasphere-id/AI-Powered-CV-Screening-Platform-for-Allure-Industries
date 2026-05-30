import { Routes, Route } from 'react-router-dom'
import { Header } from '@/components/Header'
import { DashboardPage } from '@/pages/DashboardPage'
import { CandidateDetailPage } from '@/pages/CandidateDetailPage'
import { CVUploadPage } from '@/pages/CVUploadPage'

export default function App() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <Routes>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/candidate/:id" element={<CandidateDetailPage />} />
          <Route path="/upload" element={<CVUploadPage />} />
        </Routes>
      </main>
    </div>
  )
}
