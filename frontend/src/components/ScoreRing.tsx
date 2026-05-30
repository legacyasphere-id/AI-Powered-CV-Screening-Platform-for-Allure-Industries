import { getScoreColor } from '@/lib/types'
import { cn } from '@/lib/utils'

interface ScoreRingProps {
  score: number
  size?: 'sm' | 'md' | 'lg'
  showLabel?: boolean
  className?: string
}

const sizes = {
  sm: { ring: 48, stroke: 4, font: 'text-xs font-bold', label: 'text-[9px]' },
  md: { ring: 72, stroke: 6, font: 'text-sm font-bold', label: 'text-[10px]' },
  lg: { ring: 96, stroke: 7, font: 'text-xl font-bold', label: 'text-xs' },
}

export function ScoreRing({ score, size = 'md', showLabel = true, className }: ScoreRingProps) {
  const { ring, stroke, font, label } = sizes[size]
  const radius = (ring - stroke * 2) / 2
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (Math.min(score, 100) / 100) * circumference

  const trackColor = '#e5e7eb'
  const scoreColor =
    score >= 80 ? '#10b981' :
    score >= 65 ? '#3b82f6' :
    score >= 50 ? '#f59e0b' :
    '#ef4444'

  return (
    <div className={cn('relative inline-flex items-center justify-center', className)}>
      <svg width={ring} height={ring} className="-rotate-90">
        <circle
          cx={ring / 2}
          cy={ring / 2}
          r={radius}
          fill="none"
          stroke={trackColor}
          strokeWidth={stroke}
        />
        <circle
          cx={ring / 2}
          cy={ring / 2}
          r={radius}
          fill="none"
          stroke={scoreColor}
          strokeWidth={stroke}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 0.6s ease' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className={cn(font, getScoreColor(score))}>
          {Math.round(score)}
        </span>
        {showLabel && (
          <span className={cn(label, 'text-gray-400 leading-tight')}>/ 100</span>
        )}
      </div>
    </div>
  )
}
