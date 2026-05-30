import { cn } from '@/lib/utils'

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'secondary' | 'success' | 'warning' | 'destructive' | 'outline'
}

function Badge({ className, variant = 'default', ...props }: BadgeProps) {
  return (
    <div
      className={cn(
        'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors',
        {
          'border-blue-200 bg-blue-100 text-blue-800': variant === 'default',
          'border-gray-200 bg-gray-100 text-gray-700': variant === 'secondary',
          'border-emerald-200 bg-emerald-100 text-emerald-800': variant === 'success',
          'border-amber-200 bg-amber-100 text-amber-800': variant === 'warning',
          'border-red-200 bg-red-100 text-red-800': variant === 'destructive',
          'border-gray-300 bg-transparent text-gray-700': variant === 'outline',
        },
        className
      )}
      {...props}
    />
  )
}

export { Badge }
