'use client'

import { useEffect, useMemo, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { ListTree, Search } from 'lucide-react'
import { TOPIC_FILTERS, TOPIC_SORT_OPTIONS } from '@/constants'
import { ScreenHeader } from '@/components/layout'
import { Card, Pill, ProgressBar, useToast } from '@/components/shared'
import { EmptyState } from '@/modules/dashboard/components/empty-state'
import { useAuth } from '@/modules/auth'
import { PullToRefresh } from '@/modules/subjects/components/pull-to-refresh'
import {
  SubjectsSkeleton,
  TopicsEmpty,
} from '@/modules/subjects/components/subjects-states'
import { TopicCard } from '@/modules/subjects/components/topic-card'
import { useContestMatter } from '@/modules/subjects/hooks'
import { prefetchTopicKnowledge } from '@/modules/subjects/hooks/prefetch-subjects'
import {
  matchesTopicFilter,
  sortTopics,
} from '@/modules/subjects/lib/matter-utils'
import type { TopicFilter, TopicSort } from '@/types'

export function TopicsListScreen({
  contestSubjectId,
  onBack,
  onOpenTopic,
}: {
  contestSubjectId: string
  onBack: () => void
  onOpenTopic: (topicId: string) => void
}) {
  const { toast } = useToast()
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const { data, isLoading, isError, isFetching, refetch } = useContestMatter(contestSubjectId)
  const matter = data?.matter ?? null
  const topics = data?.topics ?? []

  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<TopicFilter>('Todos')
  const [sort, setSort] = useState<TopicSort>('Nome')

  // Prefetch árvores dos primeiros assuntos (navegação imediata).
  useEffect(() => {
    if (!user?.id || topics.length === 0) return
    for (const topic of topics.slice(0, 3)) {
      void prefetchTopicKnowledge(queryClient, user.id, topic.id)
    }
  }, [user?.id, topics, queryClient])

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    const base = topics.filter((topic) => {
      if (!matchesTopicFilter(topic, filter)) return false
      if (!normalized) return true
      return (
        topic.name.toLowerCase().includes(normalized) ||
        (topic.description?.toLowerCase().includes(normalized) ?? false)
      )
    })
    return sortTopics(base, sort)
  }, [topics, filter, query, sort])

  async function handleRefresh() {
    try {
      await refetch()
      toast('Assuntos atualizados', 'success')
    } catch {
      toast('Não foi possível atualizar', 'error')
    }
  }

  function handleOpenTopic(topicId: string) {
    if (user?.id) {
      void prefetchTopicKnowledge(queryClient, user.id, topicId)
    }
    onOpenTopic(topicId)
  }

  return (
    <div className="flex flex-1 flex-col overflow-hidden pt-1">
      <ScreenHeader
        title={matter?.name ?? 'Assuntos'}
        subtitle={`${topics.length} assuntos`}
        onBack={onBack}
      />

      {matter ? (
        <div className="px-5 pb-3">
          <Card>
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs font-medium text-muted-foreground">Progresso da matéria</p>
              <span className="text-sm font-semibold text-primary">{matter.progressPercent}%</span>
            </div>
            <ProgressBar value={matter.progressPercent} className="mt-2" />
          </Card>
        </div>
      ) : null}

      <div className="px-5 pb-3">
        <div className="flex items-center gap-2.5 rounded-2xl border border-border bg-card px-3.5 py-3">
          <Search className="size-5 text-muted-foreground" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Pesquisar assunto"
            className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
          />
        </div>
      </div>

      <div className="flex gap-2 overflow-x-auto px-5 pb-2">
        {TOPIC_FILTERS.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setFilter(item)}
            className="appearance-none border-0 bg-transparent p-0"
          >
            <Pill active={filter === item}>{item}</Pill>
          </button>
        ))}
      </div>

      <div className="flex gap-2 overflow-x-auto px-5 pb-3">
        {TOPIC_SORT_OPTIONS.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setSort(item)}
            className="appearance-none border-0 bg-transparent p-0"
          >
            <Pill active={sort === item}>{item}</Pill>
          </button>
        ))}
      </div>

      {isLoading ? (
        <SubjectsSkeleton />
      ) : isError || !matter ? (
        <div className="px-5 pb-6">
          <Card>
            <EmptyState
              icon={ListTree}
              title="Não foi possível carregar os assuntos"
              description="Volte e tente novamente em instantes."
            />
          </Card>
        </div>
      ) : topics.length === 0 ? (
        <div className="px-5 pb-6">
          <TopicsEmpty />
        </div>
      ) : (
        <PullToRefresh
          onRefresh={handleRefresh}
          disabled={isFetching}
          className="gap-3 px-5 pb-6"
        >
          {filtered.length === 0 ? (
            <Card>
              <EmptyState
                icon={Search}
                title="Nenhum assunto encontrado"
                description="Ajuste a busca, o filtro ou a ordenação."
              />
            </Card>
          ) : (
            filtered.map((topic) => (
              <TopicCard
                key={topic.id}
                topic={topic}
                onStudy={() => handleOpenTopic(topic.id)}
              />
            ))
          )}
        </PullToRefresh>
      )}
    </div>
  )
}
