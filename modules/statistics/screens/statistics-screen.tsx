'use client'

import { useState } from 'react'
import { TrendingUp, Target, Clock, Award } from 'lucide-react'
import { ScreenHeader } from '@/components/layout'
import { Card, ProgressBar, StatCard, Pill } from '@/components/shared'
import {
  useAccuracyBySubject,
  useStatisticsSummary,
  useWeekHours,
} from '@/modules/statistics/hooks'
import type { StatisticsPeriod } from '@/types'

const PERIODS: { id: StatisticsPeriod; label: string }[] = [
  { id: 'week', label: 'Semana' },
  { id: 'month', label: 'Mês' },
  { id: 'year', label: 'Ano' },
]

export function StatisticsScreen({ onBack }: { onBack: () => void }) {
  const [period, setPeriod] = useState<StatisticsPeriod>('week')
  const summaryQuery = useStatisticsSummary(period)
  const weekQuery = useWeekHours()
  const accuracyQuery = useAccuracyBySubject(period)

  const summary = summaryQuery.data
  const week = weekQuery.data ?? []
  const accuracy = accuracyQuery.data ?? []
  const isLoading =
    summaryQuery.isLoading || weekQuery.isLoading || accuracyQuery.isLoading

  return (
    <div className="flex flex-1 flex-col overflow-y-auto pt-1">
      <ScreenHeader title="Estatísticas" subtitle="Seu desempenho geral" onBack={onBack} />

      <div className="flex flex-col gap-5 px-5 pb-6">
        <div className="flex gap-2 overflow-x-auto">
          {PERIODS.map((item) => (
            <button key={item.id} type="button" onClick={() => setPeriod(item.id)}>
              <Pill active={period === item.id}>{item.label}</Pill>
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <StatCard
            icon={Clock}
            label="Tempo total"
            value={isLoading ? '…' : (summary?.totalTime ?? '0h')}
            tint="primary"
          />
          <StatCard
            icon={Target}
            label="Taxa de acerto"
            value={isLoading ? '…' : (summary?.accuracyRate ?? '—')}
            tint="teal"
          />
          <StatCard
            icon={TrendingUp}
            label="Questões"
            value={isLoading ? '…' : (summary?.questions ?? '0')}
            tint="blue"
          />
          <StatCard
            icon={Award}
            label="Sequência"
            value={isLoading ? '…' : (summary?.streak ?? '0 dias')}
            tint="green"
          />
        </div>

        <Card>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-foreground">Horas por dia</h2>
            <span className="text-sm text-muted-foreground">
              {summary?.dailyGoalLabel ?? 'Meta diária'}
            </span>
          </div>
          <div className="flex h-44 items-end justify-between gap-2">
            {week.length === 0
              ? Array.from({ length: 7 }).map((_, i) => (
                  <div key={i} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
                    <div className="w-full rounded-t-lg bg-muted" style={{ height: '8%' }} />
                    <span className="text-xs font-medium text-muted-foreground">—</span>
                  </div>
                ))
              : week.map((d, i) => (
                  <div
                    key={`${d.day}-${i}`}
                    className="flex h-full flex-1 flex-col items-center justify-end gap-2"
                    title={d.hoursLabel}
                  >
                    <div
                      className={
                        i === week.length - 1
                          ? 'w-full rounded-t-lg bg-primary'
                          : 'w-full rounded-t-lg bg-accent'
                      }
                      style={{ height: `${Math.max(d.value, d.value > 0 ? 8 : 4)}%` }}
                    />
                    <span className="text-xs font-medium text-muted-foreground">{d.day}</span>
                  </div>
                ))}
          </div>
        </Card>

        <Card>
          <h2 className="mb-4 text-base font-semibold text-foreground">Acerto por matéria</h2>
          {accuracy.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Responda questões para ver o aproveitamento por matéria neste período.
            </p>
          ) : (
            <div className="flex flex-col gap-4">
              {accuracy.map((a) => (
                <div key={a.name}>
                  <div className="mb-1.5 flex items-center justify-between text-sm">
                    <span className="font-medium text-foreground">{a.name}</span>
                    <span className="text-muted-foreground">
                      {a.value}% · {a.correct}/{a.answered}
                    </span>
                  </div>
                  <ProgressBar value={a.value} />
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  )
}
