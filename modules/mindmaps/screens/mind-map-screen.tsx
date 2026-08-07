'use client'

import { useMemo, useState } from 'react'
import { Brain, BookOpen } from 'lucide-react'
import { ScreenHeader } from '@/components/layout'
import { Card } from '@/components/shared'
import { EmptyState } from '@/modules/dashboard/components/empty-state'
import { SubjectsSkeleton } from '@/modules/subjects/components/subjects-states'
import { MindMapViewer } from '@/modules/mindmaps/components/mind-map-viewer'
import { MindMapModeBar } from '@/modules/mindmaps/components/mind-map-mode-bar'
import { MindMapCoachPanel } from '@/modules/mindmaps/components/mind-map-coach-panel'
import { useTopicMindMapSession } from '@/modules/mindmaps/hooks/use-mind-map'
import { mindMapNavigator } from '@/modules/mindmaps/lib/mindmap-navigator'
import type { MindMapViewMode } from '@/types/mindmap'
import {
  NODE_STATUS_DOT,
  NODE_STATUS_LABEL,
} from '@/modules/mindmaps/lib/node-status'

type Props = {
  topicId: string
  initialMode?: MindMapViewMode
  onBack: () => void
  onOpenSubtopic: (contestSubtopicId: string) => void
}

export function MindMapScreen({
  topicId,
  initialMode = 'progress',
  onBack,
  onOpenSubtopic,
}: Props) {
  const [mode, setMode] = useState<MindMapViewMode>(initialMode)
  const session = useTopicMindMapSession(topicId, mode)

  const title = session.topicTree?.name ?? 'Mapa Mental'
  const legend = useMemo(
    () =>
      (
        [
          'not_started',
          'in_progress',
          'completed',
          'review_pending',
        ] as const
      ).map((s) => (
        <span key={s} className="inline-flex items-center gap-1 text-[10px] text-muted-foreground">
          {NODE_STATUS_DOT[s]} {NODE_STATUS_LABEL[s]}
        </span>
      )),
    [],
  )

  if (session.isLoading) {
    return (
      <div className="flex flex-1 flex-col overflow-hidden pt-1">
        <ScreenHeader title="Mapa Mental" onBack={onBack} />
        <SubjectsSkeleton rows={3} />
      </div>
    )
  }

  if (session.isError || !session.topicTree) {
    return (
      <div className="flex flex-1 flex-col overflow-hidden pt-1">
        <ScreenHeader title="Mapa Mental" onBack={onBack} />
        <div className="px-5 pb-6">
          <Card>
            <EmptyState
              icon={BookOpen}
              title="Não foi possível carregar o mapa"
              description="Volte ao assunto e tente novamente."
            />
          </Card>
        </div>
      </div>
    )
  }

  function handleNodeClick(nodeId: string) {
    if (!session.topicTree || !session.resolved) return
    const sub = mindMapNavigator.resolveNode(
      nodeId,
      session.topicTree,
      session.resolved.map.nodeLinks,
    )
    if (sub) onOpenSubtopic(sub.id)
  }

  return (
    <div className="flex flex-1 flex-col overflow-hidden pt-1">
      <ScreenHeader
        title={title}
        subtitle="Estudar pelo Mapa Mental"
        onBack={onBack}
      />

      <div className="flex flex-1 flex-col overflow-hidden px-3 pb-4 sm:px-5">
        <div className="mb-2 flex items-center gap-1.5 text-[11px] text-muted-foreground">
          <Brain className="size-3.5 text-primary" />
          Mesma Base Oficial · clique em um nó para abrir o subassunto
        </div>

        <Card className="flex min-h-0 flex-1 flex-col overflow-hidden p-0">
          <MindMapModeBar mode={mode} onChange={setMode} />

          {mode === 'coach' ? (
            <div className="flex-1 overflow-y-auto">
              <MindMapCoachPanel matters={session.coachMatters} />
            </div>
          ) : session.resolved ? (
            <MindMapViewer
              map={session.resolved.map}
              overlays={session.resolved.overlays}
              pathLabels={
                mode === 'path' ? session.resolved.pathLabels : undefined
              }
              showConcursoStars={mode === 'concurso'}
              onNodeClick={handleNodeClick}
              className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-none border-0"
            />
          ) : (
            <EmptyState
              icon={Brain}
              title="Mapa indisponível"
              description="Nenhum subassunto oficial neste assunto."
              className="py-8"
            />
          )}
        </Card>

        <div className="mt-2 flex flex-wrap gap-3 px-1">{legend}</div>
      </div>
    </div>
  )
}
