'use client'

import { FormEvent, useState } from 'react'
import { User, Mail, Lock, Eye, EyeOff } from 'lucide-react'
import { Logo, Field } from '@/components/shared'
import { useAuth } from '@/modules/auth/context/auth-provider'

export function SignupScreen({
  onSignup,
  onLogin,
}: {
  onSignup: () => void
  onLogin: () => void
}) {
  const { signUp } = useAuth()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [acceptedTerms, setAcceptedTerms] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [info, setInfo] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setInfo(null)

    if (!acceptedTerms) {
      setError('Aceite os Termos de Uso e a Política de Privacidade para continuar.')
      return
    }

    setIsSubmitting(true)

    try {
      const data = await signUp({ name, email, password })

      // When email confirmation is enabled, there may be no session yet.
      if (!data.session) {
        setInfo('Conta criada! Verifique seu e-mail para confirmar o cadastro e então entre.')
        return
      }

      onSignup()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível criar a conta.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="flex flex-1 flex-col overflow-y-auto px-6 pb-8 pt-6">
      <Logo size="md" />

      <div className="mt-8">
        <h1 className="text-2xl font-bold text-foreground">Criar conta</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Comece hoje sua jornada rumo à aprovação.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
        <Field
          label="Nome completo"
          name="name"
          placeholder="Seu nome"
          icon={User}
          value={name}
          onChange={(event) => setName(event.target.value)}
          autoComplete="name"
          required
          disabled={isSubmitting}
        />
        <Field
          label="E-mail"
          name="email"
          type="email"
          placeholder="voce@email.com"
          icon={Mail}
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          autoComplete="email"
          required
          disabled={isSubmitting}
        />
        <Field
          label="Senha"
          name="password"
          type={showPassword ? 'text' : 'password'}
          placeholder="Crie uma senha"
          icon={Lock}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          autoComplete="new-password"
          required
          minLength={6}
          disabled={isSubmitting}
          trailing={
            <button
              type="button"
              onClick={() => setShowPassword((current) => !current)}
              className="text-muted-foreground"
              aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
            >
              {showPassword ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
            </button>
          }
        />

        <label className="flex items-start gap-2.5 text-sm text-muted-foreground">
          <input
            type="checkbox"
            checked={acceptedTerms}
            onChange={(event) => setAcceptedTerms(event.target.checked)}
            className="mt-0.5 size-4 rounded border-border accent-primary"
            disabled={isSubmitting}
          />
          <span>
            Aceito os{' '}
            <span className="font-medium text-primary">Termos de Uso</span> e a{' '}
            <span className="font-medium text-primary">Política de Privacidade</span>.
          </span>
        </label>

        {error ? (
          <p className="rounded-xl bg-destructive/10 px-3 py-2 text-sm text-destructive" role="alert">
            {error}
          </p>
        ) : null}

        {info ? (
          <p className="rounded-xl bg-accent px-3 py-2 text-sm text-accent-foreground" role="status">
            {info}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-1 w-full rounded-2xl bg-primary py-4 text-sm font-semibold text-primary-foreground shadow-sm disabled:opacity-60"
        >
          {isSubmitting ? 'Criando conta…' : 'Criar minha conta'}
        </button>
      </form>

      <p className="mt-auto pt-8 text-center text-sm text-muted-foreground">
        Já tem uma conta?{' '}
        <button type="button" onClick={onLogin} className="font-semibold text-primary">
          Entrar
        </button>
      </p>
    </div>
  )
}
