'use client'

import { useRef, useState, type ReactNode } from 'react'
import { Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'

type Props = {
  children: ReactNode
  onRefresh: () => Promise<unknown>
  className?: string
  disabled?: boolean
}

export function PullToRefresh({ children, onRefresh, className, disabled }: Props) {
  const startY = useRef(0)
  const [pull, setPull] = useState(0)
  const [refreshing, setRefreshing] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)

  async function runRefresh() {
    if (refreshing || disabled) return
    setRefreshing(true)
    setPull(56)
    try {
      await onRefresh()
    } finally {
      setRefreshing(false)
      setPull(0)
    }
  }

  return (
    <div
      ref={scrollRef}
      className={cn('relative flex flex-1 flex-col overflow-y-auto', className)}
      onTouchStart={(event) => {
        if (disabled || refreshing) return
        const top = scrollRef.current?.scrollTop ?? 0
        if (top <= 0) startY.current = event.touches[0]?.clientY ?? 0
        else startY.current = 0
      }}
      onTouchMove={(event) => {
        if (disabled || refreshing || !startY.current) return
        const top = scrollRef.current?.scrollTop ?? 0
        if (top > 0) return
        const currentY = event.touches[0]?.clientY ?? 0
        const delta = Math.max(0, currentY - startY.current)
        if (delta > 8) setPull(Math.min(72, delta * 0.45))
      }}
      onTouchEnd={() => {
        if (pull >= 52) void runRefresh()
        else setPull(0)
        startY.current = 0
      }}
    >
      <div
        className="flex items-center justify-center overflow-hidden text-muted-foreground transition-[height] duration-200"
        style={{ height: refreshing || pull > 0 ? Math.max(pull, refreshing ? 40 : 0) : 0 }}
      >
        <Loader2
          className={cn('size-5', (refreshing || pull > 40) && 'animate-spin text-primary')}
        />
      </div>
      {children}
    </div>
  )
}
