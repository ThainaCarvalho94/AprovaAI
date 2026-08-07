'use client'

import { useEffect, useState } from 'react'
import { ScreenHeader } from '@/components/layout'
import { Card, Pill, Toggle, useToast } from '@/components/shared'
import { EmptyState } from '@/modules/dashboard/components/empty-state'
import {
  useUpdateContestConfig,
  useUserContestDetail,
} from '@/modules/contests/hooks/use-contests'
import { useContestNav } from '@/modules/contests/context/contest-nav-provider'
import {
  DAYS_PER_WEEK_OPTIONS,
  QUESTION_DIFFICULTY_OPTIONS,
  STUDY_HOURS_OPTIONS,
} from '@/constants/contests'
import type {
  ContestQuestionDifficulty,
  Navigate,
  StudyHoursOption,
  UpdateContestSubjectInput,
} from '@/types'
import { Settings } from 'lucide-react'

export function ContestConfigScreen({ onNavigate }: { onNavigate: Navigate }) {
  const { toast } = useToast()
  const { selectedUserContestId } = useContestNav()
  const { data, isLoading, isError } = useUserContestDetail(selectedUserContestId)
  const updateConfig = useUpdateContestConfig(selectedUserContestId)

  const [dailyHours, setDailyHours] = useState<StudyHoursOption>('2h')
  const [daysPerWeek, setDaysPerWeek] = useState(5)
  const [dailyGoalMinutes, setDailyGoalMinutes] = useState(120)
  const [difficulty, setDifficulty] = useState<ContestQuestionDifficulty>('medium')
  const [subjects, setSubjects] = useState<
    Array<{ id: string; name: string; priority: number; isEnabled: boolean }>
  >([])

  useEffect(() => {
    if (!data) return
    setDailyHours(data.dailyHours)
    setDaysPerWeek(data.daysPerWeek)
    setDailyGoalMinutes(data.dailyGoalMinutes)
    setDifficulty(data.questionDifficulty)
    setSubjects(
      (data.subjects ?? []).map((s) => ({
        id: s.id,
        name: s.name,
        priority: s.priority,
        isEnabled: s.isEnabled,
      })),
    )
  }, [data])

  if (isLoading) {
    return (
      <div className="flex flex-1 flex-col gap-3 px-5 pt-4">
        <div className="h-8 w-48 animate-pulse rounded-xl bg-muted" />
        <div className="h-64 animate-pulse rounded-2xl bg-muted" />
      </div>
    )
  }

  if (isError || !data) {
    return (
      <div className="flex flex-1 flex-col pt-1">
        <ScreenHeader title="Configuração" onBack={() => onNavigate('my-contests')} />
        <div className="px-5">
          <Card>
            <EmptyState
              icon={Settings}
              title="Concurso não encontrado"
              description="Volte para Meus Concursos."
            />
          </Card>
        </div>
      </div>
    )
  }

  const weeklyHours = ((dailyGoalMinutes / 60) * daysPerWeek).toFixed(1)

  return (
    <div className="flex flex-1 flex-col overflow-y-auto pt-1">
      <ScreenHeader
        title="Configuração do Concurso"
        subtitle={`${data.positionName} • ${data.name}`}
        onBack={() => onNavigate('my-contests')}
      />

      <div className="flex flex-col gap-4 px-5 pb-8">
        <Card>
          <p className="text-sm font-semibold text-foreground">Horas por dia</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {STUDY_HOURS_OPTIONS.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => {
                  setDailyHours(option.value)
                  const map: Record<StudyHoursOption, number> = {
                    '30min': 30,
                    '1h': 60,
                    '2h': 120,
                    '3h': 180,
                    '4h': 240,
                    '4h_plus': 300,
                  }
                  setDailyGoalMinutes(map[option.value])
                }}
              >
                <Pill active={dailyHours === option.value}>{option.label}</Pill>
              </button>
            ))}
          </div>
        </Card>

        <Card>
          <p className="text-sm font-semibold text-foreground">Dias por semana</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {DAYS_PER_WEEK_OPTIONS.map((day) => (
              <button key={day} type="button" onClick={() => setDaysPerWeek(day)}>
                <Pill active={daysPerWeek === day}>{day}</Pill>
              </button>
            ))}
          </div>
          <p className="mt-3 text-xs text-muted-foreground">
            Horas semanais estimadas: <strong>{weeklyHours}h</strong>
          </p>
        </Card>

        <Card>
          <p className="text-sm font-semibold text-foreground">Meta diária (minutos)</p>
          <input
            type="number"
            min={15}
            max={600}
            value={dailyGoalMinutes}
            onChange={(e) => setDailyGoalMinutes(Number(e.target.value) || 15)}
            className="mt-3 w-full rounded-2xl border border-border bg-background px-4 py-3 text-sm outline-none"
          />
        </Card>

        <Card>
          <p className="text-sm font-semibold text-foreground">Dificuldade das questões</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {QUESTION_DIFFICULTY_OPTIONS.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => setDifficulty(option.value)}
              >
                <Pill active={difficulty === option.value}>{option.label}</Pill>
              </button>
            ))}
          </div>
        </Card>

        <Card>
          <p className="text-sm font-semibold text-foreground">Matérias</p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Ative/desative e ajuste prioridades. O catálogo oficial não é alterado.
          </p>
          <div className="mt-3 flex flex-col gap-3">
            {subjects.map((subject) => (
              <div
                key={subject.id}
                className="rounded-2xl border border-border px-3 py-3"
              >
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-medium text-foreground">{subject.name}</p>
                  <Toggle
                    checked={subject.isEnabled}
                    onChange={(checked) =>
                      setSubjects((prev) =>
                        prev.map((s) =>
                          s.id === subject.id ? { ...s, isEnabled: checked } : s,
                        ),
                      )
                    }
                  />
                </div>
                <div className="mt-2 flex items-center gap-2">
                  <span className="text-xs text-muted-foreground">Prioridade</span>
                  <input
                    type="range"
                    min={1}
                    max={5}
                    value={subject.priority}
                    onChange={(e) =>
                      setSubjects((prev) =>
                        prev.map((s) =>
                          s.id === subject.id
                            ? { ...s, priority: Number(e.target.value) }
                            : s,
                        ),
                      )
                    }
                    className="flex-1 accent-primary"
                  />
                  <span className="w-4 text-xs font-semibold text-foreground">
                    {subject.priority}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <button
          type="button"
          disabled={updateConfig.isPending}
          onClick={async () => {
            try {
              const subjectUpdates: UpdateContestSubjectInput[] = subjects.map((s) => ({
                id: s.id,
                priority: s.priority,
                isEnabled: s.isEnabled,
              }))
              await updateConfig.mutateAsync({
                config: {
                  dailyHours,
                  daysPerWeek,
                  dailyGoalMinutes,
                  questionDifficulty: difficulty,
                  weeklyHours: Number(weeklyHours),
                },
                subjects: subjectUpdates,
              })
              toast('Configurações salvas', 'success')
              onNavigate('my-contests')
            } catch (err) {
              toast(err instanceof Error ? err.message : 'Falha ao salvar', 'error')
            }
          }}
          className="w-full rounded-2xl bg-primary py-4 text-sm font-semibold text-primary-foreground disabled:opacity-60"
        >
          {updateConfig.isPending ? 'Salvando…' : 'Salvar configurações'}
        </button>
      </div>
    </div>
  )
}
