import { Signal, Wifi, BatteryFull } from 'lucide-react'
import { cn } from '@/lib/utils'

export function StatusBar({ tone = 'default' }: { tone?: 'default' | 'inverted' }) {
  const color = tone === 'inverted' ? 'text-primary-foreground' : 'text-foreground'
  return (
    <div className={cn('flex items-center justify-between px-6 pt-3 pb-1 text-xs font-semibold', color)}>
      <span>9:41</span>
      <div className="flex items-center gap-1.5">
        <Signal className="size-4" />
        <Wifi className="size-4" />
        <BatteryFull className="size-4" />
      </div>
    </div>
  )
}
