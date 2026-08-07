'use client'

import { useMemo, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { BookOpen, Search } from 'lucide-react'
import {
  MATTER_FILTERS,
  MATTER_SORT_OPTIONS,
} from '@/constants'
import { ScreenHeader } from '@/components/layout'
import { Card, Pill, useToast } from '@/components/shared'
import { EmptyState } from '@/modules/dashboard/components/empty-state'
import { useAuth } from '@/modules/auth'
import { useActiveContest } from '@/modules/contests'
import { MatterCard } from '@/modules/subjects/components/matter-card'
import { PullToRefresh } from '@/modules/subjects/components/pull-to-refresh'
import {
  SubjectsEmpty,
  SubjectsSkeleton,
} from '@/modules/subjects/components/subjects-states'
import {
  useContestMatters,
  useRefreshContestMatters,
} from '@/modules/subjects/hooks'
import { prefetchMatterTopics } from '@/modules/subjects/hooks/prefetch-subjects'
import {
  matchesMatterFilter,
  sortMatters,
} from '@/modules/subjects/lib/matter-utils'
import type { MatterFilter, MatterSort, Navigate } from '@/types'

export function MattersListScreen({
  onBack,
  onOpenMatter,
  onNavigate,
}: {
  onBack: () => void
  onOpenMatter: (contestSubjectId: string) => void
  onNavigate?: Navigate
}) {
  const { toast } = useToast()
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const { activeContest, hasContests, isLoading: contestsLoading } = useActiveContest()
  const { data: matters = [], isLoading, isError, isFetching, refetch } = useContestMatters()
  const refresh = useRefreshContestMatters()

  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<MatterFilter>('Todas')
  const [sort, setSort] = useState<MatterSort>('Prioridade')

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    const base = matters.filter((matter) => {
      if (!matchesMatterFilter(matter, filter)) return false
      if (!normalized) return true
      return matter.name.toLowerCase().includes(normalized)
    })
    return sortMatters(base, sort)
  }, [matters, filter, query, sort])

  async function handleRefresh() {
    try {
      await refetch()
      toast('Matérias atualizadas', 'success')
    } catch {
      toast('Não foi possível atualizar', 'error')
    }
  }

  function handleOpenMatter(contestSubjectId: string) {
    const matter = matters.find((item) => item.id === contestSubjectId)
    if (user?.id) {
      void prefetchMatterTopics(queryClient, user.id, contestSubjectId, {
        topics: matter?.topics,
      })
    }
    onOpenMatter(contestSubjectId)
  }

  const loading = contestsLoading || (Boolean(activeContest) && isLoading)

  return (
    <div className="flex flex-1 flex-col overflow-hidden pt-1">
      <ScreenHeader
        title="Matérias"
        subtitle={
          activeContest
            ? `${matters.length} no concurso · ${activeContest.name}`
            : 'Concurso ativo'
        }
        onBack={onBack}
      />

      {!activeContest ? (
        <div className="px-5 pb-6">
          <SubjectsEmpty
            title={hasContests ? 'Nenhum concurso ativo' : 'Comece por um concurso'}
            description={
              hasContests
                ? 'Ative um concurso para ver apenas as matérias daquele edital.'
                : 'Adicione um concurso para montar a lista de matérias do edital.'
            }
            actionLabel={hasContests ? 'Meus concursos' : 'Explorar concursos'}
            onAction={() => onNavigate?.(hasContests ? 'my-contests' : 'contest-catalog')}
          />
        </div>
      ) : (
        <>
          <div className="px-5 pb-3">
            <div className="flex items-center gap-2.5 rounded-2xl border border-border bg-card px-3.5 py-3">
              <Search className="size-5 text-muted-foreground" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Buscar matéria"
                className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
              />
            </div>
          </div>

          <div className="flex gap-2 overflow-x-auto px-5 pb-2">
            {MATTER_FILTERS.map((item) => (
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
            {MATTER_SORT_OPTIONS.map((item) => (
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

          {loading ? (
            <SubjectsSkeleton />
          ) : isError ? (
            <div className="px-5 pb-6">
              <Card>
                <EmptyState
                  icon={BookOpen}
                  title="Não foi possível carregar as matérias"
                  description="Verifique sua conexão e puxe para atualizar."
                />
              </Card>
            </div>
          ) : matters.length === 0 ? (
            <div className="px-5 pb-6">
              <SubjectsEmpty
                title="Sem matérias neste concurso"
                description="Configure as matérias do edital nas configurações do concurso."
                actionLabel="Configurar concurso"
                onAction={() => onNavigate?.('contest-config')}
              />
            </div>
          ) : (
            <PullToRefresh
              onRefresh={handleRefresh}
              disabled={isFetching || refresh.isPending}
              className="gap-3 px-5 pb-6"
            >
              {filtered.length === 0 ? (
                <Card>
                  <EmptyState
                    icon={Search}
                    title="Nenhuma matéria encontrada"
                    description="Ajuste a busca, o filtro ou a ordenação."
                  />
                </Card>
              ) : (
                filtered.map((matter) => (
                  <MatterCard
                    key={matter.id}
                    matter={matter}
                    onContinue={() => handleOpenMatter(matter.id)}
                  />
                ))
              )}
            </PullToRefresh>
          )}
        </>
      )}
    </div>
  )
}
