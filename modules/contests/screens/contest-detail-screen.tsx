'use client'

import { useMemo, useState } from 'react'
import { Briefcase, GraduationCap, Wallet } from 'lucide-react'
import { ScreenHeader } from '@/components/layout'
import { Card, Pill, useToast } from '@/components/shared'
import { EmptyState } from '@/modules/dashboard/components/empty-state'
import {
  useOfficialContestDetail,
  useStartStudying,
} from '@/modules/contests/hooks/use-contests'
import { useContestNav } from '@/modules/contests/context/contest-nav-provider'
import {
  CONTEST_STATUS_LABELS,
  EDUCATION_LEVEL_LABELS,
} from '@/constants/contests'
import type { Navigate } from '@/types'

function formatSalary(value: number | null) {
  if (value == null) return '—'
  return value.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    maximumFractionDigits: 0,
  })
}

export function ContestDetailScreen({ onNavigate }: { onNavigate: Navigate }) {
  const { toast } = useToast()
  const { selectedOfficialContestId } = useContestNav()
  const { data, isLoading, isError } = useOfficialContestDetail(selectedOfficialContestId)
  const startStudying = useStartStudying()
  const [positionId, setPositionId] = useState<string | null>(null)

  const selectedPosition = useMemo(() => {
    if (!data?.positions.length) return null
    const preferred = positionId
      ? data.positions.find((p) => p.id === positionId)
      : data.positions[0]
    return preferred ?? data.positions[0]
  }, [data, positionId])

  if (isLoading) {
    return (
      <div className="flex flex-1 flex-col gap-3 overflow-y-auto px-5 pt-4">
        <div className="h-8 w-40 animate-pulse rounded-xl bg-muted" />
        <div className="h-40 animate-pulse rounded-2xl bg-muted" />
        <div className="h-56 animate-pulse rounded-2xl bg-muted" />
      </div>
    )
  }

  if (isError || !data || !selectedPosition) {
    return (
      <div className="flex flex-1 flex-col pt-1">
        <ScreenHeader title="Concurso" onBack={() => onNavigate('contest-catalog')} />
        <div className="px-5">
          <Card>
            <EmptyState
              icon={Briefcase}
              title="Concurso não encontrado"
              description="Volte ao catálogo e escolha outro órgão."
            />
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-1 flex-col overflow-y-auto pt-1">
      <ScreenHeader
        title={data.shortName ?? data.name}
        subtitle={data.organization}
        onBack={() => onNavigate('contest-catalog')}
      />

      <div className="flex flex-col gap-4 px-5 pb-8">
        <Card>
          <div className="flex flex-wrap gap-2">
            <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">
              {CONTEST_STATUS_LABELS[data.status]}
            </span>
            {data.examBoardName ? (
              <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">
                Banca: {data.examBoardName}
              </span>
            ) : null}
            {data.lastEdictYear ? (
              <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">
                Último edital: {data.lastEdictYear}
              </span>
            ) : null}
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-muted/60 p-3">
              <p className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
                <Wallet className="size-3.5" /> Salário
              </p>
              <p className="mt-1 text-sm font-semibold text-foreground">
                {formatSalary(selectedPosition.salary ?? data.salaryMin)}
              </p>
            </div>
            <div className="rounded-2xl bg-muted/60 p-3">
              <p className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
                <GraduationCap className="size-3.5" /> Escolaridade
              </p>
              <p className="mt-1 text-sm font-semibold text-foreground">
                {EDUCATION_LEVEL_LABELS[selectedPosition.educationLevel]}
              </p>
            </div>
          </div>
        </Card>

        <div>
          <p className="mb-2 text-sm font-semibold text-foreground">Cargo</p>
          <div className="flex flex-wrap gap-2">
            {data.positions.map((position) => (
              <button
                key={position.id}
                type="button"
                onClick={() => setPositionId(position.id)}
              >
                <Pill active={selectedPosition.id === position.id}>{position.name}</Pill>
              </button>
            ))}
          </div>
        </div>

        <Card>
          <p className="text-sm font-semibold text-foreground">Matérias e pesos</p>
          <div className="mt-3 flex flex-col gap-2">
            {selectedPosition.subjects.map((subject) => (
              <div
                key={subject.id}
                className="flex items-center justify-between rounded-xl bg-muted/50 px-3 py-2.5"
              >
                <div>
                  <p className="text-sm font-medium text-foreground">{subject.name}</p>
                  <p className="text-[11px] text-muted-foreground">
                    Prioridade {subject.priority}
                    {subject.estimatedQuestions
                      ? ` • ~${subject.estimatedQuestions} questões`
                      : ''}
                  </p>
                </div>
                <span className="text-sm font-bold text-primary">
                  {subject.weight.toFixed(1)}x
                </span>
              </div>
            ))}
          </div>
        </Card>

        <button
          type="button"
          disabled={startStudying.isPending}
          onClick={async () => {
            try {
              await startStudying.mutateAsync(selectedPosition.id)
              toast('Concurso adicionado aos seus estudos', 'success')
              onNavigate('dashboard')
            } catch (err) {
              toast(err instanceof Error ? err.message : 'Não foi possível iniciar', 'error')
            }
          }}
          className="w-full rounded-2xl bg-primary py-4 text-sm font-semibold text-primary-foreground disabled:opacity-60"
        >
          {startStudying.isPending ? 'Preparando…' : 'Começar a estudar'}
        </button>
      </div>
    </div>
  )
}
