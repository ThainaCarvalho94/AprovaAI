'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { Check, ChevronRight, X } from 'lucide-react'
import { Card, ProgressBar } from '@/components/shared'
import {
  useFinishPracticeSession,
  usePracticeSession,
  useSubmitQuestionAttempt,
} from '@/modules/questions/hooks'
import { difficultyLabel, sessionAccuracy } from '@/lib/format/questions'
import type { AnswerState, PracticeQuestion, QuestionOption } from '@/types'
import { EmptyStepHint, StepShell } from './step-shell'
import { cn } from '@/lib/utils'

function applyAnswerState(
  options: QuestionOption[],
  selectedOptionId: string,
  correctOptionId: string | null,
): QuestionOption[] {
  return options.map((option) => {
    let state: AnswerState = 'idle'
    if (correctOptionId && option.id === correctOptionId) state = 'correct'
    else if (option.id === selectedOptionId) state = 'wrong'
    else if (correctOptionId) state = 'missed'
    return { ...option, state }
  })
}

type Props = {
  subjectId?: string | null
  topicId?: string | null
  limit?: number
  /** Contexto do concurso — alimenta contest_subtopic_progress / Learning Engine. */
  userContestId?: string | null
  contestTopicId?: string | null
  contestSubtopicId?: string | null
  onStats: (stats: { correct: number; wrong: number; answered: number }) => void
  onFinished: () => void
}

export function QuestionsStep({
  subjectId,
  topicId,
  limit = 8,
  userContestId,
  contestTopicId,
  contestSubtopicId,
  onStats,
  onFinished,
}: Props) {
  const practiceQuery = usePracticeSession({
    subjectId: subjectId ?? null,
    topicId: topicId ?? null,
    limit,
    unansweredOnly: true,
  })
  const submitAttempt = useSubmitQuestionAttempt()
  const finishSession = useFinishPracticeSession()

  const [index, setIndex] = useState(0)
  const [done, setDone] = useState(false)
  const [explanation, setExplanation] = useState<string | null>(null)
  const [localOptions, setLocalOptions] = useState<QuestionOption[] | null>(null)
  const [correctCount, setCorrectCount] = useState(0)
  const [wrongCount, setWrongCount] = useState(0)
  const [answered, setAnswered] = useState(false)
  const startedAtRef = useRef(Date.now())
  const finishedRef = useRef(false)
  const onStatsRef = useRef(onStats)
  const onFinishedRef = useRef(onFinished)
  const lastStatsRef = useRef<{ correct: number; wrong: number; answered: number } | null>(
    null,
  )

  onStatsRef.current = onStats
  onFinishedRef.current = onFinished

  const questions = practiceQuery.data?.questions ?? []
  const session = practiceQuery.data?.session
  const current: PracticeQuestion | undefined = questions[index]
  const total = questions.length
  const answeredCount = correctCount + wrongCount
  const progress = total === 0 ? 0 : Math.round((answeredCount / total) * 100)
  const accuracy = sessionAccuracy(correctCount, wrongCount)

  const displayOptions = useMemo(() => {
    if (localOptions) return localOptions
    return current?.options ?? []
  }, [current?.options, localOptions])

  useEffect(() => {
    const prev = lastStatsRef.current
    if (
      prev &&
      prev.correct === correctCount &&
      prev.wrong === wrongCount &&
      prev.answered === answeredCount
    ) {
      return
    }
    lastStatsRef.current = {
      correct: correctCount,
      wrong: wrongCount,
      answered: answeredCount,
    }
    onStatsRef.current({
      correct: correctCount,
      wrong: wrongCount,
      answered: answeredCount,
    })
  }, [correctCount, wrongCount, answeredCount])

  useEffect(() => {
    if (practiceQuery.isLoading || total > 0 || finishedRef.current) return
    finishedRef.current = true
    onFinishedRef.current()
  }, [practiceQuery.isLoading, total])

  async function handleSelect(optionId: string) {
    if (!current || !session || answered || submitAttempt.isPending) return
    const elapsed = Math.max(1, Math.round((Date.now() - startedAtRef.current) / 1000))
    try {
      const result = await submitAttempt.mutateAsync({
        questionId: current.id,
        selectedOptionId: optionId,
        practiceSessionId: session.id,
        timeSpentSeconds: elapsed,
        userContestId: userContestId ?? null,
        contestTopicId: contestTopicId ?? null,
        contestSubtopicId: contestSubtopicId ?? null,
      })
      setLocalOptions(
        applyAnswerState(current.options, optionId, result.correctOptionId),
      )
      setExplanation(result.explanation)
      setAnswered(true)
      if (result.isCorrect) setCorrectCount((v) => v + 1)
      else setWrongCount((v) => v + 1)
    } catch {
      // keep UI stable
    }
  }

  async function handleNext() {
    if (index >= total - 1) {
      if (!finishedRef.current && session) {
        finishedRef.current = true
        try {
          await finishSession.mutateAsync(session.id)
        } catch {
          // ignore
        }
      }
      setDone(true)
      onFinished()
      return
    }
    setIndex((v) => v + 1)
    setAnswered(false)
    setLocalOptions(null)
    setExplanation(null)
    startedAtRef.current = Date.now()
  }

  if (practiceQuery.isLoading) {
    return (
      <StepShell title="Questões">
        <Card className="flex min-h-[200px] items-center justify-center">
          <p className="text-sm text-muted-foreground">Preparando questões...</p>
        </Card>
      </StepShell>
    )
  }

  if (total === 0) {
    return (
      <StepShell title="Questões">
        <Card className="flex min-h-[120px] items-center justify-center">
          <p className="text-sm text-muted-foreground">Sem questões para este bloco — avançando...</p>
        </Card>
      </StepShell>
    )
  }

  if (done) {
    return (
      <StepShell title="Questões" subtitle="Prática do subassunto da missão">
        <EmptyStepHint
          message={`Finalizado · ${correctCount} acertos · ${wrongCount} erros · ${accuracy}%`}
        />
      </StepShell>
    )
  }

  return (
    <StepShell title="Questões" subtitle={`${answeredCount}/${total} · ${accuracy}% acertos`}>
      <div className="mb-3">
        <ProgressBar value={progress} />
      </div>
      <Card className="flex flex-1 flex-col gap-3">
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>
            Questão {index + 1} de {total}
          </span>
          <span>{difficultyLabel(current.difficulty)}</span>
        </div>
        <p className="text-sm leading-relaxed text-foreground">{current.stem}</p>
        <div className="flex flex-col gap-2">
          {displayOptions.map((option) => (
            <button
              key={option.id}
              type="button"
              disabled={answered || submitAttempt.isPending}
              onClick={() => void handleSelect(option.id)}
              className={cn(
                'rounded-2xl border px-3.5 py-3 text-left text-sm transition',
                option.state === 'idle' && 'border-border bg-background hover:border-primary/40',
                option.state === 'correct' && 'border-chart-5/40 bg-chart-5/10 text-foreground',
                option.state === 'wrong' && 'border-destructive/40 bg-destructive/10',
                option.state === 'missed' && 'border-border bg-muted/50 opacity-70',
              )}
            >
              <span className="mr-2 font-semibold">{option.letter}.</span>
              {option.text}
            </button>
          ))}
        </div>
        {explanation ? (
          <p className="rounded-xl bg-muted/60 px-3 py-2 text-xs leading-relaxed text-muted-foreground">
            {explanation}
          </p>
        ) : null}
        {answered ? (
          <button
            type="button"
            onClick={() => void handleNext()}
            className="mt-auto flex items-center justify-center gap-1.5 rounded-2xl bg-primary py-3 text-sm font-semibold text-primary-foreground"
          >
            {index >= total - 1 ? (
              <>
                <Check className="size-4" /> Finalizar questões
              </>
            ) : (
              <>
                Próxima <ChevronRight className="size-4" />
              </>
            )}
          </button>
        ) : null}
      </Card>
      <p className="mt-2 flex items-center gap-3 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1 text-chart-5">
          <Check className="size-3" /> {correctCount}
        </span>
        <span className="inline-flex items-center gap-1 text-destructive">
          <X className="size-3" /> {wrongCount}
        </span>
      </p>
    </StepShell>
  )
}
