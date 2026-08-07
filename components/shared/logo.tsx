import { GraduationCap } from 'lucide-react'
import { cn } from '@/lib/utils'
import { APP_NAME } from '@/constants'

export function Logo({
  size = 'md',
  withText = true,
  inverted = false,
}: {
  size?: 'sm' | 'md' | 'lg'
  withText?: boolean
  inverted?: boolean
}) {
  const box = {
    sm: 'size-9 rounded-xl',
    md: 'size-12 rounded-2xl',
    lg: 'size-20 rounded-3xl',
  }[size]
  const icon = { sm: 'size-5', md: 'size-6', lg: 'size-10' }[size]
  const text = { sm: 'text-base', md: 'text-lg', lg: 'text-2xl' }[size]

  const [brand, accent] = APP_NAME.split(' ')

  return (
    <div className="flex items-center gap-3">
      <span
        className={cn(
          'flex items-center justify-center shadow-sm',
          box,
          inverted ? 'bg-primary-foreground text-primary' : 'bg-primary text-primary-foreground',
        )}
      >
        <GraduationCap className={icon} />
      </span>
      {withText ? (
        <span className={cn('font-bold tracking-tight', text, inverted ? 'text-primary-foreground' : 'text-foreground')}>
          {brand} <span className="text-primary">{accent}</span>
        </span>
      ) : null}
    </div>
  )
}
