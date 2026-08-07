'use client'

import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { BookOpen, ChevronDown, ChevronUp, Play, Target } from 'lucide-react'
import { Card } from '@/components/shared'
import { EmptyState } from '@/modules/dashboard/components/empty-state'
import type { MissionCard } from '@/learning_engine'
import { formatMinutesLabel } from '@/lib/format/study'
import type { StudyTimerSelection } from '@/types'

function weightStars(count: number) {
  return '★'.repeat(Math.max(1, Math.min(5, count))) + '☆'.repeat(Math.max(0, 5 - count))
}

export function MissionPhase({
  loading,
  mission,
  showReasons,
  onToggleReasons,
  onStart,
  onOpenManual,
  busy,
}: {
  loading: boolean
  mission: MissionCard | null
  showReasons: boolean
  onToggleReasons: () => void
  onStart: () => void
  onOpenManual: () => void
  busy: boolean
}) {
  if (loading) {
    return (
      <Card className="p-4">
        <p className="text-sm text-muted-foreground">Calculando sua missão...</p>
      </Card>
    )
  }

  if (!mission) {
    return (
      <Card className="flex flex-col gap-4 p-4">
        <EmptyState
          icon={Target}
          title="Nenhuma missão disponível"
          description="Escolha manualmente uma matéria."
        />
        <button
          type="button"
          onClick={onOpenManual}
          className="rounded-2xl bg-primary py-3.5 text-sm font-semibold text-primary-foreground"
        >
          Escolher matéria
        </button>
      </Card>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <Card className="flex flex-col gap-3 p-4">
        <div className="flex items-center gap-2">
          <span className="flex size-9 items-center justify-center rounded-xl bg-accent text-primary">
            <Target className="size-5" />
          </span>
          <div>
            <p className="text-sm font-semibold text-foreground">Sua Missão de Hoje</p>
            <p className="text-xs text-muted-foreground">{mission.greeting}</p>
          </div>
        </div>

        <p className="text-sm text-muted-foreground">
          Você está estudando para:{' '}
          <span className="font-medium text-foreground">{mission.contestName}</span>
          {mission.positionName ? (
            <>
              <br />
              <span className="font-medium text-foreground">{mission.positionName}</span>
            </>
          ) : null}
        </p>

        <div className="rounded-2xl bg-muted/60 px-3.5 py-3">
          <p className="text-xs text-muted-foreground">Hoje recomendamos</p>
          <p className="mt-1 text-base font-semibold text-foreground">{mission.matterName}</p>
          <p className="text-sm text-foreground">Assunto · {mission.topicName}</p>
          {mission.subtopicName ? (
            <p className="text-sm text-foreground">Subassunto · {mission.subtopicName}</p>
          ) : null}
        </div>

        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="rounded-xl bg-muted/50 px-3 py-2">
            <p className="text-muted-foreground">Objetivo</p>
            <p className="mt-0.5 font-medium text-foreground">{mission.objective}</p>
          </div>
          <div className="rounded-xl bg-muted/50 px-3 py-2">
            <p className="text-muted-foreground">Tempo recomendado</p>
            <p className="mt-0.5 font-semibold text-foreground">
              {formatMinutesLabel(mission.recommendedMinutes)}
            </p>
          </div>
          <div className="rounded-xl bg-muted/50 px-3 py-2">
            <p className="text-muted-foreground">Peso da matéria</p>
            <p className="mt-0.5 font-semibold tracking-wider text-primary">
              {weightStars(mission.weightStars)}
            </p>
          </div>
          <div className="rounded-xl bg-muted/50 px-3 py-2">
            <p className="text-muted-foreground">Domínio atual</p>
            <p className="mt-0.5 font-semibold text-foreground">{mission.masteryPercent}%</p>
          </div>
        </div>

        <p className="text-xs text-muted-foreground">
          Última revisão · {mission.lastReviewLabel}
        </p>

        <button
          type="button"
          disabled={busy}
          onClick={onStart}
          className="mt-1 flex w-full items-center justify-center gap-2 rounded-2xl bg-primary py-4 text-sm font-semibold text-primary-foreground shadow-sm disabled:opacity-60"
        >
          <Play className="size-4 fill-current" />
          {busy ? 'Iniciando...' : 'Iniciar Missão'}
        </button>

        <button
          type="button"
          onClick={onToggleReasons}
          className="flex items-center justify-between rounded-2xl px-1 py-2 text-sm font-medium text-primary"
        >
          Por que esta recomendação?
          {showReasons ? <ChevronUp className="size-4" /> : <ChevronDown className="size-4" />}
        </button>

        {showReasons ? (
          <ul className="space-y-2 rounded-2xl bg-muted/50 px-3.5 py-3 text-sm text-foreground">
            {mission.reasons.map((reason) => (
              <li key={reason} className="flex gap-2">
                <span className="text-muted-foreground">•</span>
                <span>{reason}</span>
              </li>
            ))}
          </ul>
        ) : null}
      </Card>

      <button
        type="button"
        onClick={onOpenManual}
        className="text-center text-sm text-muted-foreground underline-offset-2 hover:text-foreground hover:underline"
      >
        Trocar Matéria
      </button>
    </div>
  )
}

function SelectField({
  label,
  value,
  onChange,
  disabled,
  children,
  placeholder,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  disabled?: boolean
  children: ReactNode
  placeholder: string
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-foreground">{label}</span>
      <div className="flex items-center gap-2.5 rounded-2xl border border-border bg-card px-3.5 py-3 focus-within:border-primary focus-within:ring-2 focus-within:ring-ring/25">
        <BookOpen className="size-5 shrink-0 text-muted-foreground" />
        <select
          className="w-full appearance-none bg-transparent text-sm text-foreground outline-none disabled:cursor-not-allowed disabled:opacity-60"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          disabled={disabled}
        >
          <option value="">{placeholder}</option>
          {children}
        </select>
      </div>
    </label>
  )
}

export function ManualPhase({
  matters,
  mattersLoading,
  matterId,
  topicId,
  subtopicId,
  topics,
  topicsLoading,
  subtopics,
  subtopicsLoading,
  selection,
  onMatterChange,
  onTopicChange,
  onSubtopicChange,
  onBack,
  onStart,
  busy,
}: {
  matters: Array<{
    id: string
    name: string
    progressPercent: number
    weight: number
    priority: number
    hoursStudied: number
    questionsAnswered: number
    flashcardsCount: number
    masteryPercent: number
  }>
  mattersLoading: boolean
  matterId: string
  topicId: string
  subtopicId: string
  topics: Array<{ id: string; name: string; priority: number; weight: number }>
  topicsLoading: boolean
  subtopics: Array<{ id: string; name: string }>
  subtopicsLoading: boolean
  selection: StudyTimerSelection | null
  onMatterChange: (id: string) => void
  onTopicChange: (id: string) => void
  onSubtopicChange: (id: string) => void
  onBack: () => void
  onStart: () => void
  busy: boolean
}) {
  const sortedTopics = useMemo(
    () =>
      [...topics].sort(
        (a, b) => b.priority - a.priority || b.weight - a.weight || a.name.localeCompare(b.name),
      ),
    [topics],
  )

  return (
    <div className="flex flex-col gap-4">
      <button
        type="button"
        onClick={onBack}
        className="self-start text-sm font-medium text-primary"
      >
        ← Voltar à missão
      </button>

      <Card className="flex flex-col gap-3 p-4">
        <p className="text-sm font-semibold text-foreground">Seleção manual</p>
        <p className="text-xs text-muted-foreground">
          Conteúdos do concurso ativo, ordenados por prioridade e peso.
        </p>

        {mattersLoading ? (
          <p className="text-sm text-muted-foreground">Carregando matérias...</p>
        ) : matters.length === 0 ? (
          <EmptyState
            icon={BookOpen}
            title="Nenhuma matéria no concurso"
            description="Configure as matérias do concurso ativo para estudar."
          />
        ) : (
          <>
            <SelectField
              label="Matéria"
              value={matterId}
              onChange={onMatterChange}
              placeholder="Selecione a matéria"
            >
              {matters.map((matter) => (
                <option key={matter.id} value={matter.id}>
                  {matter.name} · {matter.progressPercent}% · peso {matter.weight}
                </option>
              ))}
            </SelectField>

            {matterId ? (
              <SelectField
                label="Assunto"
                value={topicId}
                onChange={onTopicChange}
                placeholder="Selecione o assunto"
                disabled={topicsLoading}
              >
                {sortedTopics.map((topic) => (
                  <option key={topic.id} value={topic.id}>
                    {topic.name}
                  </option>
                ))}
              </SelectField>
            ) : null}

            {topicId && subtopics.length > 0 ? (
              <SelectField
                label="Subassunto"
                value={subtopicId}
                onChange={onSubtopicChange}
                placeholder="Selecione o subassunto"
                disabled={subtopicsLoading}
              >
                {subtopics.map((sub) => (
                  <option key={sub.id} value={sub.id}>
                    {sub.name}
                  </option>
                ))}
              </SelectField>
            ) : null}
          </>
        )}
      </Card>

      {selection ? (
        <Card className="flex flex-col gap-2 p-4">
          <p className="text-sm font-semibold text-foreground">Prévia da sessão</p>
          <p className="text-sm text-foreground">
            <span className="text-muted-foreground">Objetivo: </span>
            {selection.objective}
          </p>
          <p className="text-sm text-foreground">
            <span className="text-muted-foreground">Tempo sugerido: </span>
            {formatMinutesLabel(selection.plannedMinutes)}
          </p>
          <button
            type="button"
            disabled={busy}
            onClick={onStart}
            className="mt-2 flex w-full items-center justify-center gap-2 rounded-2xl bg-primary py-3.5 text-sm font-semibold text-primary-foreground disabled:opacity-60"
          >
            <Play className="size-4 fill-current" />
            Iniciar Missão
          </button>
        </Card>
      ) : null}
    </div>
  )
}
