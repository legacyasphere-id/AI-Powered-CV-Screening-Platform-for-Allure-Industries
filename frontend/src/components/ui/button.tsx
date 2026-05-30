import { forwardRef } from 'react'
import { cn } from '@/lib/utils'

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'default' | 'outline' | 'ghost' | 'destructive' | 'secondary'
  size?: 'default' | 'sm' | 'lg' | 'icon'
}

export function buttonVariants(opts?: { variant?: ButtonProps['variant']; size?: ButtonProps['size'] }): string {
  const v = opts?.variant ?? 'default'
  const s = opts?.size ?? 'default'
  return cn(
    'inline-flex items-center justify-center rounded-lg font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50',
    {
      'bg-blue-600 text-white hover:bg-blue-700 shadow-sm': v === 'default',
      'border border-gray-300 bg-white text-gray-700 hover:bg-gray-50': v === 'outline',
      'text-gray-700 hover:bg-gray-100': v === 'ghost',
      'bg-red-600 text-white hover:bg-red-700': v === 'destructive',
      'bg-gray-100 text-gray-900 hover:bg-gray-200': v === 'secondary',
    },
    {
      'h-10 px-4 py-2 text-sm': s === 'default',
      'h-8 px-3 text-xs': s === 'sm',
      'h-12 px-6 text-base': s === 'lg',
      'h-10 w-10 p-0': s === 'icon',
    }
  )
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'default', size = 'default', ...props }, ref) => {
    return (
      <button
        className={cn(buttonVariants({ variant, size }), className)}
        ref={ref}
        {...props}
      />
    )
  }
)
Button.displayName = 'Button'

export { Button }
