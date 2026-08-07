'use client'

import {
  Bell,
  Clock,
  ListChecks,
  CalendarClock,
  Flame,
  ChevronRight,
  BookOpen,
  Layers,
  Target,
  TrendingUp,
} from 'lucide-react'
import { DASHBOARD_SHORTCUTS } from '@/constants'
import { Card, ProgressBar, StatCard, SectionHeader } from '@/components/shared'
import { formatHoursNumber } from '@/lib/format/dashboard'
import { formatMinutesLabel } from '@/lib/format/study'
import { useMentorSlice, useReviewContext } from '@/learning_engine'
import { EmptyState } from '@/modules/dashboard/components/empty-state'
import { DashboardSkeleton } from '@/modules/dashboard/components/dashboard-skeleton'
import { ActiveContestSelector } from '@/modules/contests'
import type { Navigate } from '@/types'
import { cn } from '@/lib/utils'

const preparationBarClass: Record<string, string> = {
  destructive: 'bg-destructive',
  'chart-4': 'bg-chart-4',
  primary: 'bg-primary',
  'chart-5': 'bg-chart-5',
}

const preparationTextClass: Record<string, string> = {
  destructive: 'text-destructive',
  'chart-4': 'text-chart-4',
  primary: 'text-primary',
  'chart-5': 'text-chart-5',
}

export function DashboardScreen({ onNavigate }: { onNavigate: Navigate }) {
  const { data: mentor, isLoading, isError } = useMentorSlice()
  const { data: review } = useReviewContext()
  const slice = mentor?.dashboard

  if (isLoading) {
    return <DashboardSkeleton />
  }

  if (isError || !slice) {
    return (
      <div className="flex-1 overflow-y-auto pb-6">
        <div className="px-5 pt-6">
          <Card>
            <EmptyState
              icon={BookOpen}
              title="Não foi possível carregar o dashboard"
              description="Verifique sua conexão e tente novamente em instantes."
            />
          </Card>
        </div>
      </div>
    )
  }

  const {
    profile: user,
    dailyGoal: goal,
    quickStats: stats,
    continueStudying: studying,
    mission,
    preparationIndex: preparation,
  } = slice
  /** LE-09 — revisões exclusivamente do Review Context. */
  const reviews = review?.nextReviews ?? []

  return (
    <div className="flex-1 overflow-y-auto pb-6">
      {/* Greeting */}
      <header className="flex items-center justify-between px-5 pb-4 pt-1">
        <div className="flex items-center gap-3">
          {user.avatarUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={user.avatarUrl}
              alt={user.name}
              className="size-11 rounded-full object-cover"
            />
          ) : (
            <span className="flex size-11 items-center justify-center rounded-full bg-accent text-sm font-bold text-primary">
              {user.initials}
            </span>
          )}
          <div>
            <p className="text-sm text-muted-foreground">{user.greeting}</p>
            <p className="text-base font-bold text-foreground">{user.name}</p>
          </div>
        </div>
        <button
          aria-label="Notificações"
          className="relative flex size-10 items-center justify-center rounded-full bg-muted text-foreground"
        >
          <Bell className="size-5" />
          <span className="absolute right-2.5 top-2.5 size-2 rounded-full bg-destructive" />
        </button>
      </header>

      <div className="flex flex-col gap-5 px-5">
        <ActiveContestSelector onNavigate={onNavigate} />

        {/* Daily goal */}
        <Card className="bg-primary text-primary-foreground">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Flame className="size-5" />
              <span className="text-sm font-semibold">Meta diária</span>
            </div>
            <span className="rounded-full bg-primary-foreground/20 px-2.5 py-0.5 text-xs font-medium">
              Sequência de {goal.streakDays}{' '}
              {goal.streakDays === 1 ? 'dia' : 'dias'}
            </span>
          </div>
          <div className="mt-4 flex items-end justify-between">
            <p className="text-3xl font-bold">
              {formatHoursNumber(goal.currentHours)}
              <span className="text-lg font-medium text-primary-foreground/80">
                /{formatHoursNumber(goal.targetHours)}h
              </span>
            </p>
            <p className="text-sm text-primary-foreground/80">{goal.percent}% concluído</p>
          </div>
          <ProgressBar
            value={goal.percent}
            className="bg-primary-foreground"
            trackClassName="mt-3 bg-primary-foreground/25"
          />
        </Card>

        {/* Missão do Dia — Mentor Inteligente */}
        <Card>
          <div className="mb-3 flex items-center gap-2">
            <span className="flex size-9 items-center justify-center rounded-xl bg-accent text-primary">
              <Target className="size-5" />
            </span>
            <div>
              <p className="text-sm font-semibold text-foreground">Missão do Dia</p>
              <p className="text-xs text-muted-foreground">
                Definida automaticamente pelo mentor
              </p>
            </div>
          </div>

          {!mission ? (
            <EmptyState
              icon={Target}
              title="Nenhuma missão disponível"
              description="Selecione um concurso ativo para o mentor montar sua missão de hoje."
              className="py-3"
            />
          ) : (
            <div className="flex flex-col gap-3">
              <div>
                <p className="text-sm font-medium text-foreground">{mission.matterName}</p>
                <p className="text-xs text-muted-foreground">
                  {mission.topicName}
                  {mission.subtopicName ? ` · ${mission.subtopicName}` : ''}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="rounded-xl bg-muted/60 px-3 py-2">
                  <p className="text-muted-foreground">Tempo</p>
                  <p className="font-semibold text-foreground">
                    {formatMinutesLabel(mission.estimatedTotalMinutes)}
                  </p>
                </div>
                <div className="rounded-xl bg-muted/60 px-3 py-2">
                  <p className="text-muted-foreground">Questões</p>
                  <p className="font-semibold text-foreground">{mission.questionsCount}</p>
                </div>
                <div className="rounded-xl bg-muted/60 px-3 py-2">
                  <p className="text-muted-foreground">Flashcards</p>
                  <p className="font-semibold text-foreground">{mission.flashcardsCount}</p>
                </div>
                <div className="rounded-xl bg-muted/60 px-3 py-2">
                  <p className="text-muted-foreground">Revisão</p>
                  <p className="font-semibold text-foreground">
                    {mission.includeReview ? 'Pendente' : 'Em dia'}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onNavigate('study')}
                className="mt-1 flex items-center justify-center gap-1 rounded-2xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground"
              >
                Iniciar Agora
                <ChevronRight className="size-4" />
              </button>
            </div>
          )}
        </Card>

        {/* Índice de Preparação */}
        <Card>
          <div className="mb-3 flex items-center gap-2">
            <span className="flex size-9 items-center justify-center rounded-xl bg-chart-2/15 text-chart-2">
              <TrendingUp className="size-5" />
            </span>
            <div>
              <p className="text-sm font-semibold text-foreground">Índice de Preparação</p>
              <p className="text-xs text-muted-foreground">
                Nível atual — não é chance de aprovação
              </p>
            </div>
          </div>

          {!preparation ? (
            <EmptyState
              icon={TrendingUp}
              title="Índice indisponível"
              description="Com um concurso ativo o mentor calcula sua preparação automaticamente."
              className="py-3"
            />
          ) : (
            <div className="flex flex-col gap-3">
              <div className="flex items-end justify-between">
                <p
                  className={cn(
                    'text-3xl font-bold',
                    preparationTextClass[preparation.colorToken] ?? 'text-foreground',
                  )}
                >
                  {preparation.index}%
                </p>
                <p className="text-xs font-medium text-muted-foreground">
                  {preparation.bandLabel}
                </p>
              </div>
              <ProgressBar
                value={preparation.index}
                className={preparationBarClass[preparation.colorToken] ?? 'bg-primary'}
              />
              <p className="text-sm text-foreground">{preparation.headline}</p>
              <p className="text-xs text-muted-foreground">{preparation.summary}</p>
              {preparation.recommendation ? (
                <p className="text-xs font-medium text-primary">
                  {preparation.recommendation}
                </p>
              ) : null}
            </div>
          )}
        </Card>

        {/* Sequência + Próxima revisão (Mentor) */}
        <div className="grid grid-cols-2 gap-3">
          <Card className="p-4">
            <div className="mb-2 flex items-center gap-2">
              <Flame className="size-4 text-primary" />
              <p className="text-xs font-semibold text-foreground">Sequência Atual</p>
            </div>
            <p className="text-2xl font-bold text-foreground">{goal.streakDays}</p>
            <p className="text-xs text-muted-foreground">
              {goal.streakDays === 1 ? 'dia seguido' : 'dias seguidos'}
            </p>
          </Card>
          <Card className="p-4">
            <div className="mb-2 flex items-center gap-2">
              <CalendarClock className="size-4 text-chart-4" />
              <p className="text-xs font-semibold text-foreground">Próxima Revisão</p>
            </div>
            {reviews.length === 0 ? (
              <p className="text-sm text-muted-foreground">Nenhuma agendada</p>
            ) : (
              <>
                <p className="truncate text-sm font-semibold text-foreground">
                  {reviews[0].subject}
                </p>
                <p className="text-xs text-muted-foreground">{reviews[0].when}</p>
              </>
            )}
          </Card>
        </div>

        {/* Quick stats */}
        <div className="grid grid-cols-2 gap-3">
          <StatCard
            icon={Clock}
            label="Horas estudadas"
            value={stats.hoursStudied}
            hint={stats.hoursHint}
            tint="primary"
          />
          <StatCard
            icon={ListChecks}
            label="Questões respondidas"
            value={stats.questionsAnswered}
            hint={stats.questionsHint}
            tint="teal"
          />
        </div>

        {/* Next reviews — Learning Engine */}
        <Card>
          {reviews.length === 0 ? (
            <EmptyState
              icon={Layers}
              title="Nenhuma revisão priorizada"
              description="O mentor agenda revisões com base no seu domínio e no edital."
              className="py-4"
            >
              <button
                type="button"
                onClick={() => onNavigate('study')}
                className="mt-1 rounded-2xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground"
              >
                Ver Missão do Dia
              </button>
            </EmptyState>
          ) : reviews.length === 1 ? (
            <div className="flex items-center gap-3">
              <span className="flex size-11 items-center justify-center rounded-2xl bg-chart-4/15 text-chart-4">
                <CalendarClock className="size-5" />
              </span>
              <div className="flex-1">
                <p className="text-sm font-semibold text-foreground">Próxima revisão</p>
                <p className="text-xs text-muted-foreground">
                  {reviews[0].subject} • {reviews[0].when}
                </p>
              </div>
              <button
                onClick={() => onNavigate('study')}
                className="flex size-8 items-center justify-center rounded-full bg-muted text-foreground"
                aria-label="Ir para revisão"
              >
                <ChevronRight className="size-4" />
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              <p className="text-sm font-semibold text-foreground">Próximas revisões</p>
              {reviews.map((review) => (
                <div key={review.id} className="flex items-center gap-3">
                  <span className="flex size-11 items-center justify-center rounded-2xl bg-chart-4/15 text-chart-4">
                    <CalendarClock className="size-5" />
                  </span>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-foreground">{review.subject}</p>
                    <p className="text-xs text-muted-foreground">{review.when}</p>
                  </div>
                  <button
                    onClick={() => onNavigate('study')}
                    className="flex size-8 items-center justify-center rounded-full bg-muted text-foreground"
                    aria-label="Ir para revisão"
                  >
                    <ChevronRight className="size-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Continue studying — Learning Engine */}
        <Card>
          <SectionHeader title="Continuar estudando" action="Ver tudo" />
          {studying.length === 0 ? (
            <EmptyState
              icon={BookOpen}
              title="Nenhuma prioridade ainda"
              description="Ative um concurso para o mentor indicar o próximo estudo."
              className="py-4"
            >
              <button
                type="button"
                onClick={() => onNavigate('my-contests')}
                className="mt-1 rounded-2xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground"
              >
                Meus Concursos
              </button>
            </EmptyState>
          ) : (
            <div className="flex flex-col gap-4">
              {studying.map((s) => (
                <button
                  key={`${s.name}-${s.lastTopic ?? 'none'}`}
                  type="button"
                  onClick={() => onNavigate('study')}
                  className="text-left"
                >
                  <div className="mb-1.5 flex items-center justify-between text-sm">
                    <div className="min-w-0">
                      <span className="font-medium text-foreground">{s.name}</span>
                      {s.lastTopic ? (
                        <p className="truncate text-xs text-muted-foreground">{s.lastTopic}</p>
                      ) : null}
                    </div>
                    <span className="shrink-0 text-muted-foreground">{s.value}%</span>
                  </div>
                  <ProgressBar value={s.value} />
                </button>
              ))}
            </div>
          )}
        </Card>

        {/* Shortcuts */}
        <div>
          <SectionHeader title="Atalhos rápidos" />
          <div className="grid grid-cols-4 gap-3">
            {DASHBOARD_SHORTCUTS.map((s) => {
              const Icon = s.icon
              return (
                <button
                  key={s.key}
                  onClick={() => onNavigate(s.key)}
                  className="flex flex-col items-center gap-2"
                >
                  <span className="flex size-14 items-center justify-center rounded-2xl border border-border bg-card text-primary shadow-sm">
                    <Icon className="size-6" />
                  </span>
                  <span className="text-center text-[11px] font-medium text-muted-foreground">
                    {s.label}
                  </span>
                </button>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
