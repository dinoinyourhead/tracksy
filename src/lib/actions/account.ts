'use server'

import { createClient, createAdminClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

export async function deleteAccount(confirmation: string) {
  if (confirmation !== 'DELETE') {
    return { error: 'Zur Bestätigung muss "DELETE" eingegeben werden.' }
  }

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Nicht authentifiziert.' }
  }

  // Instantiate admin client with service role key
  const adminSupabase = await createAdminClient()

  // Deletes user from auth.users (cascades delete across projects, categories, and entries)
  const { error } = await adminSupabase.auth.admin.deleteUser(user.id)

  if (error) {
    return { error: 'Fehler beim Löschen des Kontos: ' + error.message }
  }

  // Clear user auth session
  await supabase.auth.signOut()

  redirect('/login')
}
