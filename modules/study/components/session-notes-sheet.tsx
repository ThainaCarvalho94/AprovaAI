'use client'

import { BottomSheet } from '@/components/shared'
import type { GuidedStudyStepId, StudyTimerSelection } from '@/types'
import { GUIDED_STEP_DEFINITIONS } from '@/constants/study-steps'

type Props = {
  open: boolean
  onClose: () => void
  selection: StudyTimerSelection
  stepId: GuidedStudyStepId
  value: string
  onChange: (value: string) => void
}

export function SessionNotesSheet({
  open,
  onClose,
  selection,
  stepId,
  value,
  onChange,
}: Props) {
  const stepLabel = GUIDED_STEP_DEFINITIONS[stepId]?.label ?? 'Etapa'

  return (
    <BottomSheet
      open={open}
      title="Anotações"
      subtitle={`${selection.matterName} · ${selection.subtopicName ?? selection.topicName ?? ''} · ${stepLabel}`}
      onClose={onClose}
    >
      <label className="block px-1">
        <span className="sr-only">Texto da anotação</span>
        <textarea
          value={value}
          onChange={(event) => onChange(event.target.value)}
          rows={8}
          placeholder="Escreva suas anotações desta etapa. Salvamos automaticamente."
          className="w-full resize-none rounded-2xl border border-border bg-background px-3.5 py-3 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-ring/25"
          autoFocus
        />
      </label>
      <p className="mt-2 px-1 text-[11px] text-muted-foreground">
        Salvo automaticamente e vinculado ao concurso, matéria, assunto e etapa.
      </p>
    </BottomSheet>
  )
}
