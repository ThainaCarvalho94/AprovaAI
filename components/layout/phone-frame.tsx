import type { ReactNode } from 'react'

export function PhoneFrame({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-[402px]">
      <div className="relative overflow-hidden rounded-[2.75rem] border-8 border-foreground/90 bg-background shadow-2xl">
        {/* Notch */}
        <div className="pointer-events-none absolute left-1/2 top-0 z-30 h-7 w-36 -translate-x-1/2 rounded-b-2xl bg-foreground/90" />
        <div className="relative flex h-[812px] flex-col">{children}</div>
      </div>
    </div>
  )
}
