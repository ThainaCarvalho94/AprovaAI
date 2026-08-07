'use client'

import { useEffect } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { BookOpen, Play } from 'lucide-react'
import { ScreenHeader } from '@/components/layout'
import { Card, useToast } from '@/components/shared'
import { EmptyState } from '@/modules/dashboard/components/empty-state'
import { useAuth } from '@/modules/auth'
import { useActiveContest } from '@/modules/contests'
import { OfficialContentView } from '@/modules/subjects/components/official-content-view'
import { SubjectsSkeleton } from '@/modules/subjects/components/subjects-states'
import { useContestSubtopic, useContestTopic } from '@/modules/subjects/hooks'
import { useContent } from '@/modules/subjects/hooks/use-official-content'
import { useActiveLearningSession } from '@/learning_engine'
import { prefetchStudySession } from '@/modules/subjects/hooks/prefetch-subjects'
import { useStudyLaunch } from '@/modules/study'
import type { Navigate } from '@/types'

export function SubtopicDetailScreen({
  subtopicId,
  contestSubjectId,
  onBack,
  onNavigate,
}: {
  subtopicId: string
  contestSubjectId: string
  onBack: () => void
  onNavigate?: Navigate
}) {
  const { toast } = useToast()
  const { user } = useAuth()
  const { activeContest } = useActiveContest()
  const queryClient = useQueryClient()
  const { requestLaunch } = useStudyLaunch()
  const {
    data: subtopic,
    isLoading: loadingSubtopic,
    isError: subtopicError,
  } = useContestSubtopic(subtopicId)

  const topicQuery = useContestTopic(subtopic?.contestTopicId ?? null)
  const resolvedSubjectId = contestSubjectId || topicQuery.data?.contestSubjectId || null

  const activeSessionQuery = useActiveLearningSession({
    contestSubtopicId: subtopicId,
  })

  const officialSubtopicId = subtopic?.officialSubtopicId ?? null
  const {
    data: bundle,
    isLoading: loadingContent,
    isError: contentError,
  } = useContent(officialSubtopicId)

  // Ao abrir subassunto: pré-carrega sessão (conteúdo já via useContent).
  useEffect(() => {
    if (!user?.id || !activeContest?.id) return
    void prefetchStudySession(queryClient, user.id, activeContest.id, {
      contestSubtopicId: subtopicId,
      contestTopicId: subtopic?.contestTopicId,
    })
  }, [
    user?.id,
    activeContest?.id,
    subtopicId,
    subtopic?.contestTopicId,
    queryClient,
  ])

  function handleStartStudy() {
    if (!subtopic || !resolvedSubjectId) {
      toast('Não foi possível identificar a matéria deste subassunto.', 'error')
      return
    }
    if (!onNavigate) {
      toast('Não foi possível abrir a sessão de estudos.', 'error')
      return
    }

    if (user?.id && activeContest?.id) {
      void prefetchStudySession(queryClient, user.id, activeContest.id, {
        contestSubtopicId: subtopic.id,
        contestTopicId: subtopic.contestTopicId,
      })
    }

    requestLaunch({
      contestSubjectId: resolvedSubjectId,
      contestTopicId: subtopic.contestTopicId,
      contestSubtopicId: subtopic.id,
    })
    onNavigate('study')
  }

  if (loadingSubtopic) {
    return (
      <div className="flex flex-1 flex-col overflow-hidden pt-1">
        <ScreenHeader title="Subassunto" onBack={onBack} />
        <SubjectsSkeleton rows={3} />
      </div>
    )
  }

  if (subtopicError || !subtopic) {
    return (
      <div className="flex flex-1 flex-col overflow-hidden pt-1">
        <ScreenHeader title="Subassunto" onBack={onBack} />
        <div className="px-5 pb-6">
          <Card>
            <EmptyState
              icon={BookOpen}
              title="Subassunto não encontrado"
              description="Volte à lista e tente novamente."
            />
          </Card>
        </div>
      </div>
    )
  }

  const sessionActive = Boolean(activeSessionQuery.data)

  return (
    <div className="flex flex-1 flex-col overflow-hidden pt-1">
      <ScreenHeader
        title={subtopic.name}
        subtitle={subtopic.statusLabel}
        onBack={onBack}
      />

      <div className="flex flex-1 flex-col gap-3 overflow-y-auto px-5 pb-6">
        <button
          type="button"
          onClick={handleStartStudy}
          className="flex w-full items-start gap-3 rounded-2xl bg-primary px-4 py-3.5 text-left text-primary-foreground transition-opacity hover:opacity-95"
        >
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary-foreground/15">
            <Play className="size-5" />
          </span>
          <span className="min-w-0">
            <span className="block text-sm font-semibold">
              {sessionActive ? 'Retomar Sessão de Estudos' : 'Iniciar Sessão de Estudos'}
            </span>
            <span className="mt-0.5 block text-xs text-primary-foreground/80">
              {sessionActive
                ? 'Continuar de onde você parou no Estudo Guiado'
                : 'Cria sessão, inicia o cronômetro e abre o Estudo Guiado'}
            </span>
          </span>
        </button>

        {!officialSubtopicId ? (
          <Card className="animate-in fade-in duration-300">
            <EmptyState
              icon={BookOpen}
              title="Este conteúdo ainda não foi publicado."
              description="Este subassunto ainda não está vinculado à Base Oficial."
            />
          </Card>
        ) : (
          <OfficialContentView
            bundle={bundle}
            isLoading={loadingContent}
            isError={contentError}
          />
        )}
      </div>
    </div>
  )
}
