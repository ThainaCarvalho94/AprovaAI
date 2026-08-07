'use client'

import { ListChecks } from 'lucide-react'
import { Card } from '@/components/shared'
import type { OfficialLearningObjective } from '@/types/official-content'
import { EmptyStepHint, StepShell } from './step-shell'

export function ObjectivesStep({ objectives }: { objectives: OfficialLearningObjective[] }) {
  if (objectives.length === 0) {
    return (
      <StepShell title="Objetivos">
        <EmptyStepHint message="Nenhum objetivo publicado para este subassunto." />
      </StepShell>
    )
  }

  return (
    <StepShell
      title="Objetivos"
      subtitle="Ao final desta missão, você deverá dominar estes pontos."
    >
      <Card className="flex-1">
        <ul className="space-y-3">
          {objectives.map((objective) => (
            <li key={objective.id} className="flex items-start gap-3">
              <ListChecks className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
              <div>
                <p className="text-sm font-medium text-foreground">{objective.title}</p>
                {objective.description ? (
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    {objective.description}
                  </p>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      </Card>
    </StepShell>
  )
}
