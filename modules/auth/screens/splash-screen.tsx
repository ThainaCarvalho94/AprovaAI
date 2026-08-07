'use client'

import { GraduationCap, ArrowRight } from 'lucide-react'
import { APP_NAME, APP_VERSION_SHORT, APP_TAGLINE } from '@/constants'

export function SplashScreen({ onStart }: { onStart: () => void }) {
  return (
    <div className="relative flex min-h-0 flex-1 flex-col bg-primary text-primary-foreground">
      <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-6 px-8 text-center">
        <span className="flex size-24 items-center justify-center rounded-[2rem] bg-primary-foreground text-primary shadow-lg">
          <GraduationCap className="size-12" />
        </span>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{APP_NAME}</h1>
          <p className="mt-2 text-pretty text-sm text-primary-foreground/80">
            Organize seus estudos, pratique questões e conte com a inteligência
            artificial para conquistar sua aprovação.
          </p>
        </div>
      </div>

      <div className="relative z-20 shrink-0 px-8 pb-12">
        <button
          type="button"
          onClick={onStart}
          className="relative z-20 flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-primary-foreground py-4 text-sm font-semibold text-primary shadow-sm"
        >
          Começar agora
          <ArrowRight className="size-4" aria-hidden />
        </button>
        <p className="mt-4 text-center text-xs text-primary-foreground/70">
          Versão {APP_VERSION_SHORT} • {APP_TAGLINE}
        </p>
      </div>

      <div
        aria-hidden
        className="pointer-events-none absolute -right-10 top-24 z-0 size-40 rounded-full bg-primary-foreground/10"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -left-8 bottom-40 z-0 size-24 rounded-full bg-primary-foreground/10"
      />
    </div>
  )
}
