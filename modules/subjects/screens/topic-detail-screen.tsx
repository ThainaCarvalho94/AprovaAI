'use client'

import { useEffect, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import {
  BookOpen,
  Brain,
  Check,
  ChevronRight,
  CircleHelp,
  FileText,
  Layers,
  Play,
  Route,
  Sparkles,
} from 'lucide-react'
import { DIFFICULTY_LABELS, PRIORITY_LABELS } from '@/constants'
import { ScreenHeader } from '@/components/layout'
import { Card, ProgressBar, useToast } from '@/components/shared'
import { EmptyState } from '@/modules/dashboard/components/empty-state'
import { useAuth } from '@/modules/auth'
import { useActiveContest } from '@/modules/contests'
import { SubjectsSkeleton } from '@/modules/subjects/components/subjects-states'
import { useContestTopicTree } from '@/modules/subjects/hooks'
import { useActiveLearningSession } from '@/learning_engine'
import {
  prefetchStudySession,
  prefetchSubtopicContent,
} from '@/modules/subjects/hooks/prefetch-subjects'
import { formatHours, formatLastReview } from '@/modules/subjects/lib/matter-utils'
import { useStudyLaunch } from '@/modules/study'
import type { Navigate } from '@/types'

type ActionProps = {
  icon: typeof Play
  label: string
  description: string
  onClick: () => void
  primary?: boolean
  disabled?: boolean
}

function ActionButton({
  icon: Icon,
  label,
  description,
  onClick,
  primary,
  disabled,
}: ActionProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={
        primary
          ? 'flex w-full items-start gap-3 rounded-2xl bg-primary px-4 py-3.5 text-left text-primary-foreground transition-opacity hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-50'
          : 'flex w-full items-start gap-3 rounded-2xl border border-border bg-card px-4 py-3.5 text-left transition-colors hover:bg-muted/50 disabled:cursor-not-allowed disabled:opacity-50'
      }
    >
      <span
        className={
          primary
            ? 'flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary-foreground/15'
            : 'flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent text-primary'
        }
      >
        <Icon className="size-5" />
      </span>
      <span className="min-w-0">
        <span className={`block text-sm font-semibold ${primary ? '' : 'text-foreground'}`}>
          {label}
        </span>
        <span
          className={`mt-0.5 block text-xs ${primary ? 'text-primary-foreground/80' : 'text-muted-foreground'}`}
        >
          {description}
        </span>
      </span>
    </button>
  )
}

export function TopicDetailScreen({
  topicId,
  onBack,
  onOpenSubtopic,
  onOpenMindMap,
  onNavigate,
}: {
  topicId: string
  onBack: () => void
  onOpenSubtopic?: (subtopicId: string) => void
  onOpenMindMap?: (mode?: import('@/types/mindmap').MindMapViewMode) => void
  onNavigate?: Navigate
}) {
  const { toast } = useToast()
  const { user } = useAuth()
  const { activeContest } = useActiveContest()
  const queryClient = useQueryClient()
  const { requestLaunch } = useStudyLaunch()
  const { data: topicTree, isLoading, isError } = useContestTopicTree(topicId)
  const topic = topicTree
  const [selectedSubtopicId, setSelectedSubtopicId] = useState<string | null>(null)

  const activeSessionQuery = useActiveLearningSession({
    contestSubtopicId: selectedSubtopicId,
    contestTopicId: topicId,
  })

  // Prefetch conteúdo oficial dos primeiros subassuntos + sessão ao selecionar.
  useEffect(() => {
    if (!topic?.subtopics?.length) return
    for (const sub of topic.subtopics.slice(0, 3)) {
      if (sub.officialSubtopicId) {
        void prefetchSubtopicContent(queryClient, sub.officialSubtopicId)
      }
    }
  }, [topic?.subtopics, queryClient])

  useEffect(() => {
    if (!user?.id || !activeContest?.id || !selectedSubtopicId) return
    void prefetchStudySession(queryClient, user.id, activeContest.id, {
      contestSubtopicId: selectedSubtopicId,
      contestTopicId: topicId,
    })
  }, [user?.id, activeContest?.id, selectedSubtopicId, topicId, queryClient])

  function soon(label: string) {
    toast(`${label} em breve`, 'default')
  }

  function handleStartStudy() {
    if (!topic) return
    if (!selectedSubtopicId) {
      toast('Selecione um subassunto para iniciar a sessão.', 'default')
      return
    }
    if (!onNavigate) {
      toast('Não foi possível abrir a sessão de estudos.', 'error')
      return
    }

    if (user?.id && activeContest?.id) {
      void prefetchStudySession(queryClient, user.id, activeContest.id, {
        contestSubtopicId: selectedSubtopicId,
        contestTopicId: topic.id,
      })
    }

    requestLaunch({
      contestSubjectId: topic.contestSubjectId,
      contestTopicId: topic.id,
      contestSubtopicId: selectedSubtopicId,
    })
    onNavigate('study')
  }

  function handleOpenSubtopic(subtopicId: string) {
    const sub = topic?.subtopics?.find((s) => s.id === subtopicId)
    if (sub?.officialSubtopicId) {
      void prefetchSubtopicContent(queryClient, sub.officialSubtopicId)
    }
    onOpenSubtopic?.(subtopicId)
  }

  if (isLoading) {
    return (
      <div className="flex flex-1 flex-col overflow-hidden pt-1">
        <ScreenHeader title="Assunto" onBack={onBack} />
        <SubjectsSkeleton rows={3} />
      </div>
    )
  }

  if (isError || !topic) {
    return (
      <div className="flex flex-1 flex-col overflow-hidden pt-1">
        <ScreenHeader title="Assunto" onBack={onBack} />
        <div className="px-5 pb-6">
          <Card>
            <EmptyState
              icon={BookOpen}
              title="Assunto não encontrado"
              description="Volte à lista e tente novamente."
            />
          </Card>
        </div>
      </div>
    )
  }

  const hasSubtopics = Boolean(topic.subtopics && topic.subtopics.length > 0)
  const sessionActive = Boolean(activeSessionQuery.data)
  const startDescription = !hasSubtopics
    ? 'Publique subassuntos para iniciar uma sessão'
    : !selectedSubtopicId
      ? 'Selecione um subassunto abaixo'
      : sessionActive
        ? 'Retomar de onde você parou'
        : 'Cria sessão, inicia o cronômetro e abre o Estudo Guiado'

  return (
    <div className="flex flex-1 flex-col overflow-hidden pt-1">
      <ScreenHeader title={topic.name} subtitle={topic.statusLabel} onBack={onBack} />

      <div className="flex flex-1 flex-col gap-3 overflow-y-auto px-5 pb-6">
        <Card className="animate-in fade-in duration-300">
          {topic.description?.trim() ? (
            <p className="mb-4 text-sm leading-relaxed text-muted-foreground">
              {topic.description.trim()}
            </p>
          ) : null}

          <div className="flex items-center justify-between gap-3">
            <p className="text-xs font-medium text-muted-foreground">Progresso</p>
            <span className="text-sm font-semibold text-primary">{topic.completionPercent}%</span>
          </div>
          <ProgressBar value={topic.completionPercent} className="mt-2 transition-[width] duration-500" />

          <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
            <div className="rounded-xl bg-muted/70 px-3 py-2.5">
              <p className="text-muted-foreground">Horas</p>
              <p className="mt-0.5 font-semibold text-foreground">
                {formatHours(topic.hoursStudied)}
              </p>
            </div>
            <div className="rounded-xl bg-muted/70 px-3 py-2.5">
              <p className="text-muted-foreground">Questões</p>
              <p className="mt-0.5 font-semibold text-foreground">{topic.questionsAnswered}</p>
            </div>
            <div className="rounded-xl bg-muted/70 px-3 py-2.5">
              <p className="text-muted-foreground">Flashcards</p>
              <p className="mt-0.5 font-semibold text-foreground">{topic.flashcardsCount}</p>
            </div>
            <div className="rounded-xl bg-muted/70 px-3 py-2.5">
              <p className="text-muted-foreground">Última revisão</p>
              <p className="mt-0.5 font-semibold text-foreground">
                {formatLastReview(topic.lastReview)}
              </p>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            <span className="rounded-full bg-accent px-2.5 py-1 text-[11px] font-medium text-primary">
              Prioridade {PRIORITY_LABELS[topic.priority] ?? topic.priority}
            </span>
            <span className="rounded-full bg-muted px-2.5 py-1 text-[11px] font-medium text-muted-foreground">
              {DIFFICULTY_LABELS[topic.difficulty]}
            </span>
            <span className="rounded-full bg-muted px-2.5 py-1 text-[11px] font-medium text-muted-foreground">
              Peso {topic.weight}
            </span>
          </div>
        </Card>

        <Card className="animate-in fade-in duration-300">
          <h3 className="mb-1 text-sm font-semibold text-foreground">Conteúdo Oficial</h3>
          <p className="mb-3 text-xs text-muted-foreground">
            Toque para selecionar o subassunto da sessão
          </p>
          {hasSubtopics ? (
            <ul className="flex flex-col gap-2">
              {topic.subtopics.map((subtopic) => {
                const selected = selectedSubtopicId === subtopic.id
                return (
                  <li key={subtopic.id}>
                    <div
                      className={`flex w-full items-center gap-2 rounded-xl border px-2 py-1.5 transition-colors ${
                        selected
                          ? 'border-primary bg-accent/60'
                          : 'border-border bg-card'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setSelectedSubtopicId(subtopic.id)}
                        className="flex min-w-0 flex-1 items-center gap-3 rounded-lg px-2 py-2 text-left transition-colors hover:bg-muted/40"
                      >
                        <span
                          className={`flex size-5 shrink-0 items-center justify-center rounded-full border ${
                            selected
                              ? 'border-primary bg-primary text-primary-foreground'
                              : 'border-border text-transparent'
                          }`}
                          aria-hidden
                        >
                          <Check className="size-3" />
                        </span>
                        <span className="min-w-0">
                          <span className="block text-sm font-medium text-foreground">
                            {subtopic.name}
                          </span>
                          <span className="mt-0.5 block text-[11px] text-muted-foreground">
                            {subtopic.statusLabel}
                            {subtopic.estimatedMinutes
                              ? ` · ${subtopic.estimatedMinutes} min`
                              : ''}
                          </span>
                        </span>
                      </button>
                      <button
                        type="button"
                        aria-label={`Abrir ${subtopic.name}`}
                        onClick={() => handleOpenSubtopic(subtopic.id)}
                        className="flex size-9 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted/50 hover:text-foreground"
                      >
                        <ChevronRight className="size-4" />
                      </button>
                    </div>
                  </li>
                )
              })}
            </ul>
          ) : (
            <EmptyState
              icon={BookOpen}
              title="Este conteúdo ainda não foi publicado."
              description="Os subassuntos oficiais deste tema serão liberados em breve."
              className="py-4"
            />
          )}
        </Card>

        <div className="flex flex-col gap-2.5 animate-in fade-in slide-in-from-bottom-2 duration-300">
          <ActionButton
            primary
            icon={Play}
            label={sessionActive ? 'Retomar Sessão de Estudos' : 'Iniciar Sessão de Estudos'}
            description={startDescription}
            disabled={!hasSubtopics || !selectedSubtopicId}
            onClick={handleStartStudy}
          />
          <ActionButton
            icon={Brain}
            label="Estudar pelo Mapa Mental"
            description="Navegue pelos subassuntos no mapa interativo"
            onClick={() => onOpenMindMap?.('progress')}
          />
          <ActionButton
            icon={Brain}
            label="Revisar por Mapa Mental"
            description="Pendentes, revisão vencida e menor domínio"
            onClick={() => onOpenMindMap?.('review')}
          />
          <ActionButton
            icon={Route}
            label="Percurso Inteligente"
            description="Sequência recomendada pelo Learning Engine"
            onClick={() => onOpenMindMap?.('path')}
          />
          <ActionButton
            icon={CircleHelp}
            label="Resolver Questões"
            description="Prática por assunto em breve"
            onClick={() => soon('Questões')}
          />
          <ActionButton
            icon={Layers}
            label="Flashcards"
            description="Revisão espaçada em breve"
            onClick={() => soon('Flashcards')}
          />
          <ActionButton
            icon={FileText}
            label="Resumos"
            description="Materiais de apoio em breve"
            onClick={() => soon('Resumos')}
          />
          <ActionButton
            icon={Sparkles}
            label="Explicar com IA"
            description="Placeholder — integração futura"
            onClick={() => soon('IA')}
          />
        </div>

        <p className="flex items-center justify-center gap-1.5 pt-1 text-center text-[11px] text-muted-foreground">
          <Brain className="size-3.5" />
          Módulos avançados serão liberados nas próximas versões
        </p>
      </div>
    </div>
  )
}
