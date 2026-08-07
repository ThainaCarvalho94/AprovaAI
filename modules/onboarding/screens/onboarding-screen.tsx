'use client'

import { useMemo, useState } from 'react'
import { Camera, Check, User } from 'lucide-react'
import { useQueryClient } from '@tanstack/react-query'
import { Field, Pill } from '@/components/shared'
import { useAuth } from '@/modules/auth'
import { contestsService } from '@/services/contests.service'
import { contestsKeys } from '@/lib/react-query/contest-keys'
import {
  DAYS_PER_WEEK_OPTIONS,
  EXPERIENCE_LEVEL_OPTIONS,
  STUDY_HOURS_OPTIONS,
} from '@/constants/contests'
import type { ExperienceLevel, StudyHoursOption } from '@/types'

export function OnboardingScreen({ onComplete }: { onComplete: () => void }) {
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const [step, setStep] = useState(1)
  const [name, setName] = useState(
    (typeof user?.user_metadata?.full_name === 'string' && user.user_metadata.full_name) ||
      (typeof user?.user_metadata?.name === 'string' && user.user_metadata.name) ||
      '',
  )
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null)
  const [dailyHours, setDailyHours] = useState<StudyHoursOption>('2h')
  const [daysPerWeek, setDaysPerWeek] = useState(5)
  const [experience, setExperience] = useState<ExperienceLevel>('iniciante')
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const progress = useMemo(() => (step / 4) * 100, [step])
  const hoursLabel = STUDY_HOURS_OPTIONS.find((o) => o.value === dailyHours)?.label ?? dailyHours
  const experienceLabel =
    EXPERIENCE_LEVEL_OPTIONS.find((o) => o.value === experience)?.label ?? experience

  async function handleFinish() {
    setError(null)
    setIsSubmitting(true)
    try {
      await contestsService.completeOnboarding({
        fullName: name.trim(),
        avatarUrl,
        dailyHours,
        daysPerWeek,
        experienceLevel: experience,
      })
      if (user?.id) {
        await queryClient.invalidateQueries({
          queryKey: contestsKeys.preferences(user.id),
        })
      }
      onComplete()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível salvar o onboarding.')
    } finally {
      setIsSubmitting(false)
    }
  }

  function handleAvatarPick() {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = 'image/*'
    input.onchange = () => {
      const file = input.files?.[0]
      if (!file) return
      const reader = new FileReader()
      reader.onload = () => {
        if (typeof reader.result === 'string') setAvatarUrl(reader.result)
      }
      reader.readAsDataURL(file)
    }
    input.click()
  }

  return (
    <div className="flex flex-1 flex-col overflow-y-auto px-6 pb-8 pt-4">
      <div className="mb-6">
        <div className="h-1.5 overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full bg-primary transition-all"
            style={{ width: `${progress}%` }}
          />
        </div>
        <p className="mt-2 text-xs font-medium text-muted-foreground">Etapa {step} de 4</p>
      </div>

      {step === 1 && (
        <div className="flex flex-1 flex-col">
          <h1 className="text-2xl font-bold text-foreground">Sobre você</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Como podemos te chamar? A foto é opcional.
          </p>

          <button
            type="button"
            onClick={handleAvatarPick}
            className="mx-auto mt-8 flex size-24 flex-col items-center justify-center overflow-hidden rounded-full bg-accent text-primary"
          >
            {avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={avatarUrl} alt="Foto" className="size-full object-cover" />
            ) : (
              <>
                <Camera className="size-6" />
                <span className="mt-1 text-[10px] font-medium">Foto</span>
              </>
            )}
          </button>

          <div className="mt-6">
            <Field
              label="Nome"
              name="name"
              placeholder="Seu nome"
              icon={User}
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="flex flex-1 flex-col">
          <h1 className="text-2xl font-bold text-foreground">Sua rotina</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Quantas horas por dia você pode estudar?
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            {STUDY_HOURS_OPTIONS.map((option) => (
              <button key={option.value} type="button" onClick={() => setDailyHours(option.value)}>
                <Pill active={dailyHours === option.value}>{option.label}</Pill>
              </button>
            ))}
          </div>

          <p className="mt-8 text-sm text-muted-foreground">Quantos dias por semana?</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {DAYS_PER_WEEK_OPTIONS.map((day) => (
              <button key={day} type="button" onClick={() => setDaysPerWeek(day)}>
                <Pill active={daysPerWeek === day}>
                  {day === 7 ? '7 dias' : String(day)}
                </Pill>
              </button>
            ))}
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="flex flex-1 flex-col">
          <h1 className="text-2xl font-bold text-foreground">Experiência</h1>
          <p className="mt-1 text-sm text-muted-foreground">Qual seu nível de experiência?</p>
          <div className="mt-5 flex flex-col gap-2">
            {EXPERIENCE_LEVEL_OPTIONS.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => setExperience(option.value)}
                className={
                  'flex items-center justify-between rounded-2xl border px-4 py-3.5 text-left text-sm font-medium transition-colors ' +
                  (experience === option.value
                    ? 'border-primary bg-accent text-primary'
                    : 'border-border bg-card text-foreground')
                }
              >
                {option.label}
                {experience === option.value ? <Check className="size-4" /> : null}
              </button>
            ))}
          </div>
        </div>
      )}

      {step === 4 && (
        <div className="flex flex-1 flex-col">
          <h1 className="text-2xl font-bold text-foreground">Tudo certo!</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Confira seu resumo. Você poderá alterar isso no Perfil.
          </p>

          <div className="mt-6 overflow-hidden rounded-2xl border border-border bg-card">
            {[
              { label: 'Nome', value: name.trim() || '—' },
              { label: 'Horas por dia', value: hoursLabel },
              { label: 'Dias por semana', value: `${daysPerWeek} dias` },
              { label: 'Experiência', value: experienceLabel },
            ].map((row, index) => (
              <div
                key={row.label}
                className={
                  'flex items-center justify-between px-4 py-3.5 text-sm ' +
                  (index > 0 ? 'border-t border-border' : '')
                }
              >
                <span className="text-muted-foreground">{row.label}</span>
                <span className="font-medium text-foreground">{row.value}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {error ? (
        <p className="mt-4 rounded-xl bg-destructive/10 px-3 py-2 text-sm text-destructive" role="alert">
          {error}
        </p>
      ) : null}

      <div className="mt-auto flex gap-2 pt-8">
        {step > 1 ? (
          <button
            type="button"
            onClick={() => setStep((s) => s - 1)}
            disabled={isSubmitting}
            className="flex-1 rounded-2xl border border-border bg-card py-3.5 text-sm font-semibold text-foreground disabled:opacity-60"
          >
            Voltar
          </button>
        ) : null}

        {step < 4 ? (
          <button
            type="button"
            onClick={() => {
              if (step === 1 && !name.trim()) {
                setError('Informe seu nome para continuar.')
                return
              }
              setError(null)
              setStep((s) => s + 1)
            }}
            className="flex-1 rounded-2xl bg-primary py-3.5 text-sm font-semibold text-primary-foreground"
          >
            Continuar
          </button>
        ) : (
          <button
            type="button"
            onClick={() => void handleFinish()}
            disabled={isSubmitting}
            className="flex-1 rounded-2xl bg-primary py-3.5 text-sm font-semibold text-primary-foreground disabled:opacity-60"
          >
            {isSubmitting ? 'Salvando…' : 'Entrar no aplicativo'}
          </button>
        )}
      </div>
    </div>
  )
}
