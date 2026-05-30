import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronUp, ChevronDown, Search, MapPin, Clock, ChevronRight } from 'lucide-react'
import type { RankedCandidate } from '@/lib/types'
import { getScoreBadgeClass } from '@/lib/types'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { cn } from '@/lib/utils'

interface CandidateTableProps {
  ranked: RankedCandidate[]
}

type SortKey = 'rank' | 'name' | 'experience_years' | 'final_score'
type SortDir = 'asc' | 'desc'

const scoreProgressColor = (score: number) =>
  score >= 80 ? 'bg-emerald-500' : score >= 65 ? 'bg-blue-500' : score >= 50 ? 'bg-amber-500' : 'bg-red-400'

export function CandidateTable({ ranked }: CandidateTableProps) {
  const [search, setSearch] = useState('')
  const [sortKey, setSortKey] = useState<SortKey>('rank')
  const [sortDir, setSortDir] = useState<SortDir>('asc')
  const [minScore, setMinScore] = useState('0')

  const filtered = ranked
    .filter((r) => {
      const q = search.toLowerCase()
      const matchSearch =
        !q ||
        r.candidate.name.toLowerCase().includes(q) ||
        r.candidate.location?.toLowerCase().includes(q) ||
        r.match.reasoning.matched_skills.some((s) => s.toLowerCase().includes(q))
      const matchScore = r.match.final_score >= Number(minScore)
      return matchSearch && matchScore
    })
    .sort((a, b) => {
      let va: number | string = 0
      let vb: number | string = 0

      if (sortKey === 'rank') { va = a.rank; vb = b.rank }
      else if (sortKey === 'name') { va = a.candidate.name; vb = b.candidate.name }
      else if (sortKey === 'experience_years') { va = a.candidate.experience_years; vb = b.candidate.experience_years }
      else if (sortKey === 'final_score') { va = a.match.final_score; vb = b.match.final_score }

      if (typeof va === 'string') {
        return sortDir === 'asc' ? va.localeCompare(vb as string) : (vb as string).localeCompare(va)
      }
      return sortDir === 'asc' ? (va as number) - (vb as number) : (vb as number) - (va as number)
    })

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) setSortDir(sortDir === 'asc' ? 'desc' : 'asc')
    else { setSortKey(key); setSortDir('asc') }
  }

  const SortIcon = ({ k }: { k: SortKey }) => {
    if (sortKey !== k) return <ChevronUp className="h-3.5 w-3.5 text-gray-300" />
    return sortDir === 'asc'
      ? <ChevronUp className="h-3.5 w-3.5 text-blue-600" />
      : <ChevronDown className="h-3.5 w-3.5 text-blue-600" />
  }

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <Input
            placeholder="Search by name, location, or skill..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select
          value={minScore}
          onChange={(e) => setMinScore(e.target.value)}
          className="w-full sm:w-44"
        >
          <option value="0">All scores</option>
          <option value="80">≥ 80 (Excellent)</option>
          <option value="65">≥ 65 (Good)</option>
          <option value="50">≥ 50 (Fair)</option>
        </Select>
      </div>

      {/* Results count */}
      <p className="text-sm text-gray-500">
        Showing <span className="font-medium text-gray-900">{filtered.length}</span> of {ranked.length} candidates
      </p>

      {/* Table */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        {/* Desktop table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50/80">
                {[
                  { label: 'Rank', key: 'rank' as SortKey },
                  { label: 'Candidate', key: 'name' as SortKey },
                  { label: 'Experience', key: 'experience_years' as SortKey },
                  { label: 'Skills Match', key: null },
                  { label: 'Final Score', key: 'final_score' as SortKey },
                  { label: '', key: null },
                ].map(({ label, key }) => (
                  <th
                    key={label}
                    className={cn('px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500', key && 'cursor-pointer hover:text-gray-700')}
                    onClick={() => key && toggleSort(key)}
                  >
                    <div className="flex items-center gap-1">
                      {label}
                      {key && <SortIcon k={key} />}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map((r) => (
                <tr key={r.candidate.id} className="group hover:bg-blue-50/30 transition-colors">
                  {/* Rank */}
                  <td className="px-4 py-4">
                    <div className={cn(
                      'flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold',
                      r.rank === 1 ? 'bg-amber-100 text-amber-700' :
                      r.rank === 2 ? 'bg-gray-100 text-gray-600' :
                      r.rank === 3 ? 'bg-orange-100 text-orange-700' :
                      'bg-gray-50 text-gray-500'
                    )}>
                      #{r.rank}
                    </div>
                  </td>

                  {/* Candidate */}
                  <td className="px-4 py-4">
                    <div>
                      <div className="font-semibold text-gray-900">{r.candidate.name}</div>
                      {r.candidate.location && (
                        <div className="flex items-center gap-1 text-xs text-gray-500 mt-0.5">
                          <MapPin className="h-3 w-3" />
                          {r.candidate.location}
                        </div>
                      )}
                    </div>
                  </td>

                  {/* Experience */}
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-1.5 text-gray-700">
                      <Clock className="h-3.5 w-3.5 text-gray-400" />
                      <span className="font-medium">{r.candidate.experience_years} yr{r.candidate.experience_years !== 1 ? 's' : ''}</span>
                    </div>
                  </td>

                  {/* Skills Match */}
                  <td className="px-4 py-4">
                    <div className="space-y-1.5 max-w-xs">
                      <div className="flex flex-wrap gap-1">
                        {r.match.reasoning.matched_skills.slice(0, 3).map((s) => (
                          <Badge key={s} variant="success" className="text-xs py-0">{s}</Badge>
                        ))}
                        {r.match.reasoning.matched_skills.length > 3 && (
                          <Badge variant="secondary">+{r.match.reasoning.matched_skills.length - 3}</Badge>
                        )}
                        {r.match.reasoning.missing_skills.slice(0, 2).map((s) => (
                          <Badge key={s} variant="destructive" className="text-xs py-0 opacity-70">✗ {s}</Badge>
                        ))}
                      </div>
                    </div>
                  </td>

                  {/* Final Score */}
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex-1 min-w-[80px]">
                        <Progress
                          value={r.match.final_score}
                          color={scoreProgressColor(r.match.final_score)}
                        />
                      </div>
                      <span className={cn('font-bold text-sm min-w-[36px] text-right', getScoreBadgeClass(r.match.final_score).split(' ')[1])}>
                        {r.match.final_score.toFixed(1)}
                      </span>
                    </div>
                  </td>

                  {/* Action */}
                  <td className="px-4 py-4">
                    <Link
                      to={`/candidate/${r.candidate.id}`}
                      className="inline-flex items-center gap-1 rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-50 hover:text-gray-900 transition-colors group-hover:border-blue-200 group-hover:text-blue-700"
                    >
                      View <ChevronRight className="h-3.5 w-3.5" />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile card list */}
        <div className="md:hidden divide-y divide-gray-100">
          {filtered.map((r) => (
            <Link
              key={r.candidate.id}
              to={`/candidate/${r.candidate.id}`}
              className="flex items-center gap-4 p-4 hover:bg-gray-50 transition-colors"
            >
              <div className={cn(
                'flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold',
                r.rank === 1 ? 'bg-amber-100 text-amber-700' :
                r.rank === 2 ? 'bg-gray-100 text-gray-600' :
                r.rank === 3 ? 'bg-orange-100 text-orange-700' :
                'bg-gray-50 text-gray-500'
              )}>
                #{r.rank}
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-semibold text-gray-900">{r.candidate.name}</div>
                <div className="text-xs text-gray-500">{r.candidate.location} · {r.candidate.experience_years} yrs</div>
                <div className="mt-1.5">
                  <Progress value={r.match.final_score} color={scoreProgressColor(r.match.final_score)} />
                </div>
              </div>
              <div className="text-right shrink-0">
                <div className={cn('text-lg font-bold', r.match.final_score >= 80 ? 'text-emerald-600' : r.match.final_score >= 65 ? 'text-blue-600' : r.match.final_score >= 50 ? 'text-amber-600' : 'text-red-500')}>
                  {r.match.final_score.toFixed(0)}
                </div>
                <div className="text-xs text-gray-400">/ 100</div>
              </div>
            </Link>
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="py-16 text-center">
            <Search className="mx-auto h-8 w-8 text-gray-300 mb-3" />
            <p className="text-gray-500 font-medium">No candidates match your filters</p>
            <p className="text-sm text-gray-400 mt-1">Try adjusting your search or score filter</p>
          </div>
        )}
      </div>
    </div>
  )
}
