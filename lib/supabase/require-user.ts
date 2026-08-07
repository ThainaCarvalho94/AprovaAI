import { createClient } from '@/lib/supabase/client'

/** Resolve o user id autenticado quando não for passado explicitamente. */
export async function requireUserId(userId?: string): Promise<string> {
  if (userId) return userId
  const supabase = createClient()
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()
  if (error) throw error
  if (!user) throw new Error('Usuário não autenticado.')
  return user.id
}
