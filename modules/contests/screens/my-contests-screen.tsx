'use client'

import { useState } from 'react'
import {
  Plus,
  Pencil,
  Trash2,
  Copy,
  CheckCircle2,
  Calendar,
  Building2,
} from 'lucide-react'
import { ScreenHeader } from '@/components/layout'
import { Card, ConfirmDialog, useToast } from '@/components/shared'
import { EmptyState } from '@/modules/dashboard/components/empty-state'
import { useUserContests } from '@/modules/contests/hooks/use-contests'
import { useContestNav } from '@/modules/contests/context/contest-nav-provider'
import type { Navigate, UserContest } from '@/types'

function ContestCard({
  contest,
  onEdit,
  onDelete,
  onDuplicate,
  onSetActive,
  busy,
}: {
  contest: UserContest
  onEdit: () => void
  onDelete: () => void
  onDuplicate: () => void
  onSetActive: () => void
  busy?: boolean
}) {
  return (
    <Card className="flex flex-col gap-3">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="truncate text-sm font-semibold text-foreground">
              {contest.name}
            </h3>
            {contest.isActive ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-semibold text-primary">
                <CheckCircle2 className="size-3" />
                Ativo
              </span>
            ) : null}
          </div>
          <p className="mt-0.5 text-xs text-muted-foreground">{contest.positionName}</p>
        </div>
        <span className="shrink-0 rounded-full bg-muted px-2.5 py-0.5 text-[10px] font-medium capitalize text-muted-foreground">
          {contest.status}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <Building2 className="size-3.5" />
          {contest.organizationAcronym ?? contest.organization}
        </span>
        <span>Banca: {contest.examBoardName ?? '—'}</span>
        <span className="inline-flex items-center gap-1.5">
          <Calendar className="size-3.5" />
          {contest.examDate
            ? new Date(contest.examDate + 'T00:00:00').toLocaleDateString('pt-BR')
            : 'Data a definir'}
        </span>
        <span>
          {contest.daysRemaining == null
            ? '—'
            : contest.daysRemaining < 0
              ? 'Prova realizada'
              : `${contest.daysRemaining} dias restantes`}
        </span>
      </div>

      <div className="flex flex-wrap gap-2 border-t border-border pt-3">
        {!contest.isActive ? (
          <button
            type="button"
            disabled={busy}
            onClick={onSetActive}
            className="rounded-xl bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground disabled:opacity-60"
          >
            Definir como ativo
          </button>
        ) : null}
        <button
          type="button"
          disabled={busy}
          onClick={onEdit}
          className="inline-flex items-center gap-1 rounded-xl bg-muted px-3 py-1.5 text-xs font-medium text-foreground"
        >
          <Pencil className="size-3.5" />
          Editar
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={onDuplicate}
          className="inline-flex items-center gap-1 rounded-xl bg-muted px-3 py-1.5 text-xs font-medium text-foreground"
        >
          <Copy className="size-3.5" />
          Duplicar
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={onDelete}
          className="inline-flex items-center gap-1 rounded-xl bg-destructive/10 px-3 py-1.5 text-xs font-medium text-destructive"
        >
          <Trash2 className="size-3.5" />
          Excluir
        </button>
      </div>
    </Card>
  )
}

export function MyContestsScreen({ onNavigate }: { onNavigate: Navigate }) {
  const { toast } = useToast()
  const { setSelectedUserContestId } = useContestNav()
  const { contests, isLoading, isError, setActive, duplicate, remove } = useUserContests()
  const [pendingDelete, setPendingDelete] = useState<string | null>(null)
  const busy = setActive.isPending || duplicate.isPending || remove.isPending

  return (
    <div className="flex flex-1 flex-col overflow-y-auto pt-1">
      <ScreenHeader
        title="Meus Concursos"
        subtitle="Gerencie os concursos que você estuda"
        onBack={() => onNavigate('dashboard')}
        action={
          <button
            type="button"
            onClick={() => onNavigate('contest-catalog')}
            className="inline-flex items-center gap-1 rounded-full bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground"
          >
            <Plus className="size-4" />
            Novo
          </button>
        }
      />

      <div className="flex flex-col gap-3 px-5 pb-6">
        <button
          type="button"
          onClick={() => onNavigate('contest-catalog')}
          className="flex w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-primary/40 bg-accent/50 py-3.5 text-sm font-semibold text-primary"
        >
          <Plus className="size-4" />
          Novo Concurso
        </button>

        {isLoading ? (
          <div className="flex flex-col gap-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-36 animate-pulse rounded-2xl bg-muted" />
            ))}
          </div>
        ) : isError ? (
          <Card>
            <EmptyState
              icon={Building2}
              title="Erro ao carregar"
              description="Não foi possível listar seus concursos."
            />
          </Card>
        ) : contests.length === 0 ? (
          <Card>
            <EmptyState
              icon={Building2}
              title="Nenhum concurso ainda"
              description="Explore o Catálogo Oficial e comece a estudar."
            >
              <button
                type="button"
                onClick={() => onNavigate('contest-catalog')}
                className="mt-2 rounded-2xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground"
              >
                Abrir catálogo
              </button>
            </EmptyState>
          </Card>
        ) : (
          contests.map((contest) => (
            <ContestCard
              key={contest.id}
              contest={contest}
              busy={busy}
              onEdit={() => {
                setSelectedUserContestId(contest.id)
                onNavigate('contest-config')
              }}
              onDuplicate={async () => {
                try {
                  await duplicate.mutateAsync(contest.id)
                  toast('Concurso duplicado', 'success')
                } catch (err) {
                  toast(err instanceof Error ? err.message : 'Falha ao duplicar', 'error')
                }
              }}
              onSetActive={async () => {
                try {
                  await setActive.mutateAsync(contest.id)
                  toast('Concurso ativo atualizado', 'success')
                } catch (err) {
                  toast(err instanceof Error ? err.message : 'Falha ao ativar', 'error')
                }
              }}
              onDelete={() => setPendingDelete(contest.id)}
            />
          ))
        )}
      </div>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Excluir concurso?"
        description="Estatísticas, metas e matérias deste concurso serão removidas. O catálogo oficial não é afetado."
        confirmLabel="Excluir"
        destructive
        isLoading={remove.isPending}
        onCancel={() => setPendingDelete(null)}
        onConfirm={async () => {
          if (!pendingDelete) return
          try {
            await remove.mutateAsync(pendingDelete)
            toast('Concurso excluído', 'success')
            setPendingDelete(null)
          } catch (err) {
            toast(err instanceof Error ? err.message : 'Falha ao excluir', 'error')
          }
        }}
      />
    </div>
  )
}
