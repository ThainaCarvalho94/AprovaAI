'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { Bookmark, Check, ChevronRight, Flag, RotateCw, X } from 'lucide-react'
import { ScreenHeader, HeaderIconButton } from '@/components/layout'
import { Card, ProgressBar, Pill } from '@/components/shared'
import {
  difficultyLabel,
  examLabel,
  sessionAccuracy,
} from '@/lib/format/questions'
import {
  useFinishPracticeSession,
  usePracticeSession,
  useRestartPracticeSession,
  useSubmitQuestionAttempt,
} from '@/modules/questions/hooks'
import { QuestionsEmpty, QuestionsSkeleton } from '@/modules/questions/components/questions-states'
import type { AnswerState, PracticeQuestion, QuestionOption } from '@/types'
import { cn } from '@/lib/utils'

function applyAnswerState(
  options: QuestionOption[],
  selectedOptionId: string,
  correctOptionId: string | null,
): QuestionOption[] {
  return options.map((option) => {
    let state: AnswerState = 'idle'
    if (correctOptionId && option.id === correctOptionId) {
      state = 'correct'
    } else if (option.id === selectedOptionId) {
      state = 'wrong'
    } else if (correctOptionId) {
      state = 'missed'
    }
    return { ...option, state }
  })
}

export function QuestionsScreen() {
  const practiceQuery = usePracticeSession({ limit: 20, unansweredOnly: true })
  const submitAttempt = useSubmitQuestionAttempt()
  const finishSession = useFinishPracticeSession()
  const restartSession = useRestartPracticeSession({ limit: 20, unansweredOnly: true })

  const [index, setIndex] = useState(0)
  const [done, setDone] = useState(false)
  const [explanation, setExplanation] = useState<string | null>(null)
  const [localOptions, setLocalOptions] = useState<QuestionOption[] | null>(null)
  const [correctCount, setCorrectCount] = useState(0)
  const [wrongCount, setWrongCount] = useState(0)
  const [answered, setAnswered] = useState(false)
  const [localError, setLocalError] = useState<string | null>(null)
  const startedAtRef = useRef<number>(Date.now())
  const finishedRef = useRef(false)

  const session = practiceQuery.data?.session
  const questions = practiceQuery.data?.questions ?? []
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
    setIndex(0)
    setDone(false)
    setExplanation(null)
    setLocalOptions(null)
    setCorrectCount(0)
    setWrongCount(0)
    setAnswered(false)
    setLocalError(null)
    finishedRef.current = false
    startedAtRef.current = Date.now()
  }, [session?.id])

  useEffect(() => {
    startedAtRef.current = Date.now()
  }, [current?.id])

  async function handleSelectOption(optionId: string) {
    if (!current || !session || answered || submitAttempt.isPending) return

    setLocalError(null)
    const elapsed = Math.max(
      0,
      Math.round((Date.now() - startedAtRef.current) / 1000),
    )

    try {
      const result = await submitAttempt.mutateAsync({
        questionId: current.id,
        selectedOptionId: optionId,
        practiceSessionId: session.id,
        timeSpentSeconds: elapsed,
      })

      setLocalOptions(
        applyAnswerState(current.options, result.selectedOptionId, result.correctOptionId),
      )
      setExplanation(result.explanation)
      setAnswered(true)

      if (result.isCorrect) {
        setCorrectCount((value) => value + 1)
      } else {
        setWrongCount((value) => value + 1)
      }
    } catch (error) {
      setLocalError(
        error instanceof Error ? error.message : 'Não foi possível registrar a resposta.',
      )
    }
  }

  async function handleNext() {
    if (!answered || !session) return

    if (index >= total - 1) {
      setDone(true)
      if (!finishedRef.current) {
        finishedRef.current = true
        try {
          await finishSession.mutateAsync(session.id)
        } catch {
          // A sessão já contém as respostas; falha ao finalizar não bloqueia o resumo.
        }
      }
      return
    }

    setIndex((value) => value + 1)
    setLocalOptions(null)
    setExplanation(null)
    setAnswered(false)
    setLocalError(null)
  }

  async function handleRestart() {
    setLocalError(null)
    try {
      await restartSession.mutateAsync()
    } catch (error) {
      setLocalError(
        error instanceof Error ? error.message : 'Não foi possível reiniciar o bloco.',
      )
    }
  }

  if (practiceQuery.isLoading) {
    return (
      <div className="flex flex-1 flex-col overflow-hidden pt-1">
        <ScreenHeader title="Questões" subtitle="Carregando banco" />
        <QuestionsSkeleton />
      </div>
    )
  }

  if (practiceQuery.isError) {
    return (
      <div className="flex flex-1 flex-col overflow-hidden pt-1">
        <ScreenHeader title="Questões" subtitle="Banco de questões" />
        <QuestionsEmpty onRetry={() => practiceQuery.refetch()} />
      </div>
    )
  }

  if (total === 0) {
    return (
      <div className="flex flex-1 flex-col overflow-hidden pt-1">
        <ScreenHeader title="Questões" subtitle="Banco de questões" />
        <QuestionsEmpty onRetry={() => practiceQuery.refetch()} />
      </div>
    )
  }

  if (done) {
    return (
      <div className="flex flex-1 flex-col overflow-hidden pt-1">
        <ScreenHeader title="Questões" subtitle="Resumo do bloco" />
        <div className="flex flex-1 flex-col items-center justify-center px-5 pb-8 text-center">
          <div className="flex size-16 items-center justify-center rounded-3xl bg-primary/10 text-primary">
            <Check className="size-8" />
          </div>
          <h2 className="mt-4 text-lg font-semibold text-foreground">Bloco concluído</h2>
          <p className="mt-2 max-w-xs text-sm text-muted-foreground">
            Você respondeu {answeredCount} questão{answeredCount === 1 ? '' : 's'} com{' '}
            {accuracy === null ? '—' : `${accuracy}%`} de aproveitamento.
          </p>
          <div className="mt-5 grid w-full max-w-xs grid-cols-2 gap-3 text-sm">
            <Card className="text-center">
              <p className="text-muted-foreground">Acertos</p>
              <p className="mt-1 text-lg font-semibold text-chart-5">{correctCount}</p>
            </Card>
            <Card className="text-center">
              <p className="text-muted-foreground">Erros</p>
              <p className="mt-1 text-lg font-semibold text-destructive">{wrongCount}</p>
            </Card>
          </div>
          <button
            type="button"
            onClick={handleRestart}
            disabled={restartSession.isPending}
            className="mt-6 flex items-center gap-2 rounded-2xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground disabled:opacity-60"
          >
            <RotateCw className="size-4" />
            Novo bloco
          </button>
          {localError ? (
            <p className="mt-3 text-sm text-destructive">{localError}</p>
          ) : null}
        </div>
      </div>
    )
  }

  if (!current) {
    return (
      <div className="flex flex-1 flex-col overflow-hidden pt-1">
        <ScreenHeader title="Questões" subtitle="Banco de questões" />
        <QuestionsEmpty onRetry={() => practiceQuery.refetch()} />
      </div>
    )
  }

  return (
    <div className="flex flex-1 flex-col overflow-hidden pt-1">
      <ScreenHeader
        title="Questões"
        subtitle={current.subjectName}
        action={<HeaderIconButton icon={Bookmark} label="Salvar questão" />}
      />

      <div className="px-5 pb-3">
        <div className="mb-1.5 flex items-center justify-between text-xs font-medium text-muted-foreground">
          <span>
            Questão {index + 1} de {total}
          </span>
          <span>
            {correctCount} acerto{correctCount === 1 ? '' : 's'} • {wrongCount} erro
            {wrongCount === 1 ? '' : 's'}
          </span>
        </div>
        <ProgressBar value={progress} />
      </div>

      <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-5 pb-6">
        <div className="flex flex-wrap items-center gap-2">
          <Pill active>
            {examLabel(current.sourceLabel, current.examBoard, current.year)}
          </Pill>
          <Pill>{difficultyLabel(current.difficulty)}</Pill>
          {current.topicName ? <Pill>{current.topicName}</Pill> : null}
        </div>

        <Card>
          <p className="text-sm leading-relaxed text-foreground">{current.stem}</p>
        </Card>

        <div className="flex flex-col gap-2.5">
          {displayOptions.map((option) => (
            <button
              key={option.id}
              type="button"
              disabled={answered || submitAttempt.isPending}
              onClick={() => handleSelectOption(option.id)}
              className={cn(
                'flex items-center gap-3 rounded-2xl border p-3.5 text-left transition-colors',
                option.state === 'correct' && 'border-chart-5/40 bg-chart-5/10',
                option.state === 'wrong' && 'border-destructive/40 bg-destructive/10',
                option.state === 'missed' && 'border-border bg-card opacity-60',
                option.state === 'idle' && 'border-border bg-card',
                !answered && 'active:scale-[0.99]',
              )}
            >
              <span
                className={cn(
                  'flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-bold',
                  option.state === 'correct' && 'bg-chart-5 text-primary-foreground',
                  option.state === 'wrong' && 'bg-destructive text-primary-foreground',
                  (option.state === 'idle' || option.state === 'missed') &&
                    'bg-muted text-foreground',
                )}
              >
                {option.state === 'correct' ? (
                  <Check className="size-4" />
                ) : option.state === 'wrong' ? (
                  <X className="size-4" />
                ) : (
                  option.letter
                )}
              </span>
              <span className="text-sm text-foreground">{option.text}</span>
            </button>
          ))}
        </div>

        {answered && explanation ? (
          <Card className="bg-accent">
            <div className="flex items-center gap-2">
              <Flag className="size-4 text-primary" />
              <p className="text-sm font-semibold text-accent-foreground">Explicação</p>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-foreground">{explanation}</p>
          </Card>
        ) : null}

        {localError ? <p className="text-sm text-destructive">{localError}</p> : null}
      </div>

      <div className="border-t border-border bg-card px-5 py-3">
        <button
          type="button"
          disabled={!answered || finishSession.isPending}
          onClick={handleNext}
          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-primary py-4 text-sm font-semibold text-primary-foreground shadow-sm disabled:opacity-50"
        >
          {index >= total - 1 ? 'Ver resultado' : 'Próxima questão'}
          <ChevronRight className="size-4" />
        </button>
      </div>
    </div>
  )
}
