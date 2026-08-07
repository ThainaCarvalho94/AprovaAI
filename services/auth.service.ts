import { createClient } from '@/lib/supabase/client'

export type SignUpInput = {
  name: string
  email: string
  password: string
}

export type SignInInput = {
  email: string
  password: string
}

function mapAuthError(message: string): string {
  const normalized = message.toLowerCase()

  if (
    normalized.includes('failed to fetch') ||
    normalized.includes('networkerror') ||
    normalized.includes('network request failed')
  ) {
    return 'Não foi possível conectar ao Supabase. Verifique a URL, a chave e sua conexão.'
  }
  if (normalized.includes('invalid login credentials')) {
    return 'E-mail ou senha inválidos.'
  }
  if (normalized.includes('user already registered')) {
    return 'Este e-mail já está cadastrado.'
  }
  if (normalized.includes('password should be at least')) {
    return 'A senha deve ter pelo menos 6 caracteres.'
  }
  if (normalized.includes('unable to validate email')) {
    return 'Informe um e-mail válido.'
  }
  if (normalized.includes('email not confirmed')) {
    return 'Confirme seu e-mail antes de entrar.'
  }
  if (normalized.includes('invalid api key') || normalized.includes('invalid jwt')) {
    return 'Chave da API inválida. Use a chave anon (legacy) ou a publishable correta.'
  }

  return message
}

export const authService = {
  async signUp({ name, email, password }: SignUpInput) {
    const supabase = createClient()
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: {
          full_name: name.trim(),
          name: name.trim(),
        },
      },
    })

    if (error) {
      throw new Error(mapAuthError(error.message))
    }

    return data
  },

  async signIn({ email, password }: SignInInput) {
    const supabase = createClient()
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    })

    if (error) {
      throw new Error(mapAuthError(error.message))
    }

    return data
  },

  async signOut() {
    const supabase = createClient()
    const { error } = await supabase.auth.signOut()

    if (error) {
      throw new Error(mapAuthError(error.message))
    }
  },
}
