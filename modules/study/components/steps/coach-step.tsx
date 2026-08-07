'use client'

import { Flame, Target, TrendingUp } from 'lucide-react'
import { Card, ProgressBar, StatCard } from '@/components/shared'
import type { SessionSummary } from '@/learning_engine'
import { formatMinutesLabel } from '@/lib/format/study'
import { StepShell } from './step-shell'

type Props = {
  summary: SessionSummary
  blocksCompleted: number
  blocksTotal: number
  questionsAnswered: number
  questionsAccuracy: number
  busy?: boolean
  onNextMission: () => void
  onHome: () => void
}

export function CoachStep({
  summary,
  blocksCompleted,
  blocksTotal,
  questionsAnswered,
  questionsAccuracy,
  busy,
  onNextMission,
  onHome,
}: Props) {
  return (
    <StepShell title="Coach" subtitle={summary.coach.headline}>
      <div className="flex flex-1 flex-col gap-3 overflow-y-auto">
        <div className="grid grid-cols-2 gap-2">
          <StatCard
            icon={TrendingUp}
            label="Tempo estudado"
            value={formatMinutesLabel(summary.studiedMinutes)}
            tint="primary"
          />
          <StatCard
            icon={Target}
            label="Blocos"
            value={`${blocksCompleted}/${blocksTotal}`}
            tint="teal"
          />
          <StatCard
            icon={Flame}
            label="Sequência"
            value={`${summary.streakDays}d`}
            tint="green"
          />
          <StatCard
            icon={TrendingUp}
            label="Preparação"
            value={`${summary.preparationIndex}%`}
            tint="blue"
          />
        </div>

        <Card className="flex flex-col gap-2">
          <p className="text-xs text-muted-foreground">Domínio atualizado</p>
          <p className="text-sm font-semibold text-foreground">
            {summary.masteryBefore}% → {summary.masteryAfter}%
            <span className="ml-2 text-chart-5">+{summary.masteryDelta}%</span>
          </p>
          <ProgressBar value={summary.masteryAfter} />
          <div className="mt-1 grid grid-cols-2 gap-2 text-xs text-muted-foreground">
            <p>
              Questões: {questionsAnswered} · {questionsAccuracy}% acertos
            </p>
            <p>Flashcards: {summary.flashcards}</p>
          </div>
        </Card>

        <Card className="flex flex-col gap-2">
          <p className="text-sm font-semibold text-foreground">Feedback do Mentor</p>
          {summary.coach.paragraphs.map((paragraph) => (
            <p key={paragraph} className="text-sm leading-relaxed text-muted-foreground">
              {paragraph}
            </p>
          ))}
        </Card>

        {summary.nextStudy ? (
          <Card className="bg-primary/5">
            <p className="text-xs font-medium uppercase tracking-wide text-primary">
              Próxima missão
            </p>
            <p className="mt-1 text-sm font-semibold text-foreground">
              {summary.coach.nextMissionLabel ?? summary.nextStudy.matterName}
            </p>
            {summary.coach.nextMissionMinutes ? (
              <p className="text-xs text-muted-foreground">
                {formatMinutesLabel(summary.coach.nextMissionMinutes)} recomendados
              </p>
            ) : null}
          </Card>
        ) : null}
      </div>

      <div className="mt-4 flex flex-col gap-2">
        <button
          type="button"
          disabled={busy || !summary.nextStudy}
          onClick={onNextMission}
          className="rounded-2xl bg-primary py-3.5 text-sm font-semibold text-primary-foreground disabled:opacity-50"
        >
          Próxima Missão
        </button>
        <button
          type="button"
          onClick={onHome}
          className="rounded-2xl bg-muted py-3 text-sm font-semibold text-foreground"
        >
          Voltar à Missão do Dia
        </button>
      </div>
    </StepShell>
  )
}
