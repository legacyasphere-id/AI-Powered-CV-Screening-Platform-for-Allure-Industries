import { cn } from '@/lib/utils'

interface ProgressProps extends React.HTMLAttributes<HTMLDivElement> {
  value?: number
  max?: number
  color?: string
}

function Progress({ className, value = 0, max = 100, color, ...props }: ProgressProps) {
  const pct = Math.min(100, Math.max(0, (value / max) * 100))

  return (
    <div
      className={cn('relative h-2 w-full overflow-hidden rounded-full bg-gray-100', className)}
      {...props}
    >
      <div
        className={cn('h-full rounded-full transition-all duration-500', color ?? 'bg-blue-500')}
        style={{ width: `${pct}%` }}
      />
    </div>
  )
}

export { Progress }
