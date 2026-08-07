'use client'

import { useState } from 'react'
import { BookOpen, ChevronDown, Check } from 'lucide-react'
import { BottomSheet } from '@/components/shared'
import { useActiveContest } from '@/modules/contests/context/active-contest-provider'
import { useToast } from '@/components/shared'
import type { Navigate } from '@/types'

export function ActiveContestSelector({ onNavigate }: { onNavigate?: Navigate }) {
  const { toast } = useToast()
  const { contests, activeContest, setActiveContest, isLoading } = useActiveContest()
  const [open, setOpen] = useState(false)

  const label = activeContest
    ? activeContest.organizationAcronym ?? activeContest.name
    : 'Nenhum concurso'

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        disabled={isLoading}
        className="flex w-full items-center justify-between rounded-2xl border border-border bg-card px-4 py-3 text-left shadow-sm transition-colors hover:border-primary/30"
      >
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-2xl bg-accent text-primary">
            <BookOpen className="size-5" />
          </span>
          <div className="min-w-0">
            <p className="text-xs text-muted-foreground">Concurso Ativo</p>
            <p className="truncate text-sm font-semibold text-foreground">{label}</p>
            {activeContest ? (
              <p className="truncate text-[11px] text-muted-foreground">
                {activeContest.positionName}
              </p>
            ) : null}
          </div>
        </div>
        <ChevronDown className="size-4 shrink-0 text-muted-foreground" />
      </button>

      <BottomSheet
        open={open}
        onClose={() => setOpen(false)}
        title="Seus concursos"
        subtitle="Selecione o concurso ativo. Todo o app atualiza automaticamente."
      >
        <div className="flex flex-col gap-2">
          {contests.length === 0 ? (
            <div className="rounded-2xl bg-muted px-4 py-6 text-center">
              <p className="text-sm text-muted-foreground">Você ainda não tem concursos.</p>
              {onNavigate ? (
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false)
                    onNavigate('contest-catalog')
                  }}
                  className="mt-3 rounded-2xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground"
                >
                  Abrir catálogo
                </button>
              ) : null}
            </div>
          ) : (
            contests.map((contest) => (
              <button
                key={contest.id}
                type="button"
                onClick={async () => {
                  if (contest.isActive) {
                    setOpen(false)
                    return
                  }
                  try {
                    await setActiveContest(contest.id)
                    toast('Concurso ativo atualizado', 'success')
                    setOpen(false)
                  } catch (err) {
                    toast(err instanceof Error ? err.message : 'Falha ao trocar', 'error')
                  }
                }}
                className={
                  'flex items-center gap-3 rounded-2xl border px-3 py-3 text-left transition-colors ' +
                  (contest.isActive
                    ? 'border-primary bg-accent'
                    : 'border-border bg-card hover:border-primary/30')
                }
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-foreground">
                    {contest.organizationAcronym ?? contest.name}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    {contest.positionName}
                  </p>
                </div>
                {contest.isActive ? <Check className="size-4 text-primary" /> : null}
              </button>
            ))
          )}

          {onNavigate ? (
            <button
              type="button"
              onClick={() => {
                setOpen(false)
                onNavigate('my-contests')
              }}
              className="mt-2 w-full rounded-2xl border border-border py-3 text-sm font-semibold text-foreground"
            >
              Gerenciar concursos
            </button>
          ) : null}
        </div>
      </BottomSheet>
    </>
  )
}
