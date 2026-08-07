'use client'

import { useToggle } from '@/hooks'
import { cn } from '@/lib/utils'

export function Toggle({
  defaultOn = false,
  checked,
  onChange,
}: {
  defaultOn?: boolean
  checked?: boolean
  onChange?: (checked: boolean) => void
}) {
  const uncontrolled = useToggle(defaultOn)
  const isControlled = checked !== undefined
  const on = isControlled ? checked : uncontrolled.on

  function handleClick() {
    const next = !on
    if (!isControlled) uncontrolled.toggle()
    onChange?.(next)
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      role="switch"
      aria-checked={on}
      className={cn(
        'relative h-6 w-11 rounded-full transition-colors',
        on ? 'bg-primary' : 'bg-muted-foreground/30',
      )}
    >
      <span
        className={cn(
          'absolute top-0.5 size-5 rounded-full bg-card shadow transition-all',
          on ? 'left-[22px]' : 'left-0.5',
        )}
      />
    </button>
  )
}
