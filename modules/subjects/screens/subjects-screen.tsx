'use client'

import { useEffect, useState } from 'react'
import { useActiveContest } from '@/modules/contests'
import { MindMapScreen } from '@/modules/mindmaps'
import { MattersListScreen } from '@/modules/subjects/screens/matters-list-screen'
import { SubtopicDetailScreen } from '@/modules/subjects/screens/subtopic-detail-screen'
import { TopicsListScreen } from '@/modules/subjects/screens/topics-list-screen'
import { TopicDetailScreen } from '@/modules/subjects/screens/topic-detail-screen'
import type { MindMapViewMode } from '@/types/mindmap'
import type { Navigate } from '@/types'

type View =
  | { name: 'matters' }
  | { name: 'topics'; contestSubjectId: string }
  | { name: 'detail'; contestSubjectId: string; topicId: string }
  | {
      name: 'subtopic'
      contestSubjectId: string
      topicId: string
      subtopicId: string
    }
  | {
      name: 'mindmap'
      contestSubjectId: string
      topicId: string
      mode?: MindMapViewMode
    }

export function SubjectsScreen({
  onBack,
  onNavigate,
}: {
  onBack: () => void
  onNavigate?: Navigate
}) {
  const { activeContest } = useActiveContest()
  const [view, setView] = useState<View>({ name: 'matters' })

  // Troca de concurso ativo: volta para a lista e recarrega via React Query
  useEffect(() => {
    setView({ name: 'matters' })
  }, [activeContest?.id])

  if (view.name === 'mindmap') {
    return (
      <MindMapScreen
        topicId={view.topicId}
        initialMode={view.mode ?? 'progress'}
        onBack={() =>
          setView({
            name: 'detail',
            contestSubjectId: view.contestSubjectId,
            topicId: view.topicId,
          })
        }
        onOpenSubtopic={(subtopicId) =>
          setView({
            name: 'subtopic',
            contestSubjectId: view.contestSubjectId,
            topicId: view.topicId,
            subtopicId,
          })
        }
      />
    )
  }

  if (view.name === 'subtopic') {
    return (
      <SubtopicDetailScreen
        subtopicId={view.subtopicId}
        contestSubjectId={view.contestSubjectId}
        onBack={() =>
          setView({
            name: 'detail',
            contestSubjectId: view.contestSubjectId,
            topicId: view.topicId,
          })
        }
        onNavigate={onNavigate}
      />
    )
  }

  if (view.name === 'detail') {
    return (
      <TopicDetailScreen
        topicId={view.topicId}
        onBack={() =>
          setView({ name: 'topics', contestSubjectId: view.contestSubjectId })
        }
        onOpenSubtopic={(subtopicId) =>
          setView({
            name: 'subtopic',
            contestSubjectId: view.contestSubjectId,
            topicId: view.topicId,
            subtopicId,
          })
        }
        onOpenMindMap={(mode) =>
          setView({
            name: 'mindmap',
            contestSubjectId: view.contestSubjectId,
            topicId: view.topicId,
            mode,
          })
        }
        onNavigate={onNavigate}
      />
    )
  }

  if (view.name === 'topics') {
    return (
      <TopicsListScreen
        contestSubjectId={view.contestSubjectId}
        onBack={() => setView({ name: 'matters' })}
        onOpenTopic={(topicId) =>
          setView({
            name: 'detail',
            contestSubjectId: view.contestSubjectId,
            topicId,
          })
        }
      />
    )
  }

  return (
    <MattersListScreen
      onBack={onBack}
      onNavigate={onNavigate}
      onOpenMatter={(contestSubjectId) =>
        setView({ name: 'topics', contestSubjectId })
      }
    />
  )
}
