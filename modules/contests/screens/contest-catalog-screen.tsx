'use client'

import { useMemo, useState } from 'react'
import { Search, Filter } from 'lucide-react'
import { ScreenHeader } from '@/components/layout'
import { Card, Pill } from '@/components/shared'
import { EmptyState } from '@/modules/dashboard/components/empty-state'
import { useOfficialCatalog } from '@/modules/contests/hooks/use-contests'
import { useContestNav } from '@/modules/contests/context/contest-nav-provider'
import {
  BRAZIL_STATES,
  CONTEST_CATEGORIES,
  CONTEST_STATUS_LABELS,
  EDUCATION_LEVEL_LABELS,
} from '@/constants/contests'
import type {
  CatalogFilters,
  ContestCategory,
  ContestStatus,
  EducationLevel,
  Navigate,
} from '@/types'

export function ContestCatalogScreen({ onNavigate }: { onNavigate: Navigate }) {
  const { setSelectedOfficialContestId } = useContestNav()
  const [search, setSearch] = useState('')
  const [showFilters, setShowFilters] = useState(false)
  const [category, setCategory] = useState<ContestCategory | 'all'>('tribunais')
  const [stateCode, setStateCode] = useState<string | 'all'>('all')
  const [educationLevel, setEducationLevel] = useState<EducationLevel | 'all'>('all')
  const [status, setStatus] = useState<ContestStatus | 'all'>('all')
  const [organization, setOrganization] = useState<string | 'all'>('all')
  const [boardName, setBoardName] = useState<string | 'all'>('all')

  const filters: CatalogFilters = useMemo(
    () => ({
      search,
      category,
      area: category === 'tribunais' ? 'Tribunais' : 'all',
      stateCode,
      educationLevel,
      status,
    }),
    [search, category, stateCode, educationLevel, status],
  )

  const { data, isLoading, isError } = useOfficialCatalog(filters)
  const contests = useMemo(() => {
    return (data ?? []).filter((contest) => {
      if (organization !== 'all') {
        const org = contest.organizationAcronym || contest.organization
        if (org !== organization) return false
      }
      if (boardName !== 'all' && contest.examBoardName !== boardName) return false
      return true
    })
  }, [data, organization, boardName])

  const organizations = useMemo(() => {
    const set = new Set((data ?? []).map((c) => c.organizationAcronym || c.organization))
    return Array.from(set).sort()
  }, [data])

  const boards = useMemo(() => {
    const set = new Set(
      (data ?? []).map((c) => c.examBoardName).filter((v): v is string => Boolean(v)),
    )
    return Array.from(set).sort()
  }, [data])

  return (
    <div className="flex flex-1 flex-col overflow-hidden pt-1">
      <ScreenHeader
        title="Catálogo Oficial"
        subtitle="Escolha um concurso para estudar"
        onBack={() => onNavigate('my-contests')}
        action={
          <button
            type="button"
            aria-label="Filtros"
            onClick={() => setShowFilters((v) => !v)}
            className="flex size-9 items-center justify-center rounded-full bg-muted text-foreground"
          >
            <Filter className="size-5" />
          </button>
        }
      />

      <div className="px-5 pb-3">
        <label className="flex items-center gap-2 rounded-2xl border border-border bg-card px-3 py-2.5">
          <Search className="size-4 text-muted-foreground" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Pesquisar órgão, sigla ou nome"
            className="w-full bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
          />
        </label>
      </div>

      <div className="flex gap-2 overflow-x-auto px-5 pb-3">
        {CONTEST_CATEGORIES.map((item) => (
          <button key={item.key} type="button" onClick={() => setCategory(item.key)}>
            <Pill active={category === item.key}>{item.label}</Pill>
          </button>
        ))}
      </div>

      {showFilters ? (
        <div className="mx-5 mb-3 max-h-56 space-y-3 overflow-y-auto rounded-2xl border border-border bg-card p-3">
          <div>
            <p className="mb-2 text-xs font-medium text-muted-foreground">Estado</p>
            <div className="flex flex-wrap gap-1.5">
              <button type="button" onClick={() => setStateCode('all')}>
                <Pill active={stateCode === 'all'}>Todos</Pill>
              </button>
              {BRAZIL_STATES.map((state) => (
                <button key={state.code} type="button" onClick={() => setStateCode(state.code)}>
                  <Pill active={stateCode === state.code}>{state.code}</Pill>
                </button>
              ))}
            </div>
          </div>
          <div>
            <p className="mb-2 text-xs font-medium text-muted-foreground">Órgão</p>
            <div className="flex flex-wrap gap-1.5">
              <button type="button" onClick={() => setOrganization('all')}>
                <Pill active={organization === 'all'}>Todos</Pill>
              </button>
              {organizations.slice(0, 24).map((org) => (
                <button key={org} type="button" onClick={() => setOrganization(org)}>
                  <Pill active={organization === org}>{org}</Pill>
                </button>
              ))}
            </div>
          </div>
          <div>
            <p className="mb-2 text-xs font-medium text-muted-foreground">Banca</p>
            <div className="flex flex-wrap gap-1.5">
              <button type="button" onClick={() => setBoardName('all')}>
                <Pill active={boardName === 'all'}>Todas</Pill>
              </button>
              {boards.map((board) => (
                <button key={board} type="button" onClick={() => setBoardName(board)}>
                  <Pill active={boardName === board}>{board}</Pill>
                </button>
              ))}
            </div>
          </div>
          <div>
            <p className="mb-2 text-xs font-medium text-muted-foreground">Escolaridade</p>
            <div className="flex flex-wrap gap-1.5">
              <button type="button" onClick={() => setEducationLevel('all')}>
                <Pill active={educationLevel === 'all'}>Todas</Pill>
              </button>
              {(Object.keys(EDUCATION_LEVEL_LABELS) as EducationLevel[]).map((key) => (
                <button key={key} type="button" onClick={() => setEducationLevel(key)}>
                  <Pill active={educationLevel === key}>{EDUCATION_LEVEL_LABELS[key]}</Pill>
                </button>
              ))}
            </div>
          </div>
          <div>
            <p className="mb-2 text-xs font-medium text-muted-foreground">Situação</p>
            <div className="flex flex-wrap gap-1.5">
              <button type="button" onClick={() => setStatus('all')}>
                <Pill active={status === 'all'}>Todas</Pill>
              </button>
              {(Object.keys(CONTEST_STATUS_LABELS) as ContestStatus[]).map((key) => (
                <button key={key} type="button" onClick={() => setStatus(key)}>
                  <Pill active={status === key}>{CONTEST_STATUS_LABELS[key]}</Pill>
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : null}

      <div className="flex-1 overflow-y-auto px-5 pb-6">
        {isLoading ? (
          <div className="flex flex-col gap-3">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-24 animate-pulse rounded-2xl bg-muted" />
            ))}
          </div>
        ) : isError ? (
          <Card>
            <EmptyState
              icon={Search}
              title="Erro no catálogo"
              description="Tente novamente em instantes."
            />
          </Card>
        ) : contests.length === 0 ? (
          <Card>
            <EmptyState
              icon={Search}
              title="Nenhum concurso encontrado"
              description="Ajuste a pesquisa ou os filtros."
            />
          </Card>
        ) : (
          <div className="flex flex-col gap-3">
            {contests.map((contest) => (
              <button
                key={contest.id}
                type="button"
                onClick={() => {
                  setSelectedOfficialContestId(contest.id)
                  onNavigate('contest-detail')
                }}
                className="text-left"
              >
                <Card className="transition-colors hover:border-primary/40">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-foreground">
                        {contest.shortName ?? contest.name}
                      </p>
                      <p className="mt-0.5 truncate text-xs text-muted-foreground">
                        {contest.organization}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                      {CONTEST_STATUS_LABELS[contest.status]}
                    </span>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2 text-[11px] text-muted-foreground">
                    {contest.examBoardName ? <span>Banca: {contest.examBoardName}</span> : null}
                    {contest.stateCode ? <span>• {contest.stateCode}</span> : null}
                    {contest.positionsCount != null ? (
                      <span>• {contest.positionsCount} cargos</span>
                    ) : null}
                  </div>
                </Card>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
