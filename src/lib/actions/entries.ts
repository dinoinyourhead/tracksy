'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { startTimerSchema, manualEntrySchema, uuidSchema } from '../validators/entry'

// Whitelist of allowed redirect paths to prevent open redirect attacks (CRIT-02)
const ALLOWED_REDIRECTS = ['/entries', '/dashboard']

function safeRedirect(path: string | null) {
  if (path && ALLOWED_REDIRECTS.includes(path)) {
    redirect(path)
  }
}

export async function startTimer(projectId: string | null, categoryId: string | null, note: string) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return { error: 'Nicht authentifiziert.' }

  // Validate inputs with Zod (HIGH-01)
  const result = startTimerSchema.safeParse({ projectId, categoryId, note })
  if (!result.success) {
    return { error: result.error.issues[0].message }
  }

  // Stop any existing running timer first
  const { data: runningTimers } = await supabase
    .from('time_entries')
    .select('id')
    .eq('user_id', user.id)
    .is('ended_at', null)

  if (runningTimers && runningTimers.length > 0) {
    const nowStr = new Date().toISOString()
    for (const timer of runningTimers) {
      await supabase
        .from('time_entries')
        .update({ ended_at: nowStr })
        .eq('id', timer.id)
    }
  }

  // Insert new running timer
  const { error } = await supabase.from('time_entries').insert({
    user_id: user.id,
    project_id: result.data.projectId,
    category_id: result.data.categoryId,
    note: result.data.note,
    started_at: new Date().toISOString(),
    ended_at: null,
  })

  if (error) return { error: error.message }

  revalidatePath('/entries')
  revalidatePath('/dashboard')
  return { success: true }
}

export async function stopTimer(id: string) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return { error: 'Nicht authentifiziert.' }

  // Validate ID (HIGH-01)
  const idResult = uuidSchema.safeParse(id)
  if (!idResult.success) {
    return { error: 'Ungültige Timer-ID.' }
  }

  const { error } = await supabase
    .from('time_entries')
    .update({ ended_at: new Date().toISOString() })
    .eq('id', idResult.data)
    .eq('user_id', user.id)

  if (error) return { error: error.message }

  revalidatePath('/entries')
  revalidatePath('/dashboard')
  return { success: true }
}

export async function createManualEntry(prevState: unknown, formData: FormData) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return { error: 'Nicht authentifiziert.' }

  const projectId = formData.get('projectId') as string
  const categoryId = formData.get('categoryId') as string
  const startedAt = formData.get('startedAt') as string
  const endedAt = formData.get('endedAt') as string
  const note = formData.get('note') as string
  const redirectPath = formData.get('redirectPath') as string

  // Validate inputs with Zod (HIGH-01)
  const result = manualEntrySchema.safeParse({
    projectId,
    categoryId,
    startedAt,
    endedAt,
    note,
  })

  if (!result.success) {
    return { error: result.error.issues[0].message }
  }

  const start = new Date(result.data.startedAt)
  const end = new Date(result.data.endedAt)

  if (isNaN(start.getTime()) || isNaN(end.getTime())) {
    return { error: 'Ungültiges Datumsformat.' }
  }

  if (start > end) {
    return { error: 'Die Startzeit muss vor der Endzeit liegen.' }
  }

  const { error } = await supabase.from('time_entries').insert({
    user_id: user.id,
    project_id: result.data.projectId,
    category_id: result.data.categoryId,
    started_at: start.toISOString(),
    ended_at: end.toISOString(),
    note: result.data.note,
  })

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/entries')
  revalidatePath('/dashboard')

  // Use safe redirect with whitelist (CRIT-02)
  safeRedirect(redirectPath)

  return { success: true }
}

export async function updateEntry(id: string, prevState: unknown, formData: FormData) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return { error: 'Nicht authentifiziert.' }

  // Validate ID (HIGH-01)
  const idResult = uuidSchema.safeParse(id)
  if (!idResult.success) {
    return { error: 'Ungültige Eintrags-ID.' }
  }

  const projectId = formData.get('projectId') as string
  const categoryId = formData.get('categoryId') as string
  const startedAt = formData.get('startedAt') as string
  const endedAt = formData.get('endedAt') as string
  const note = formData.get('note') as string
  const redirectPath = formData.get('redirectPath') as string

  // Validate inputs with Zod (HIGH-01)
  const result = manualEntrySchema.safeParse({
    projectId,
    categoryId,
    startedAt,
    endedAt,
    note,
  })

  if (!result.success) {
    return { error: result.error.issues[0].message }
  }

  const start = new Date(result.data.startedAt)
  const end = new Date(result.data.endedAt)

  if (isNaN(start.getTime()) || isNaN(end.getTime())) {
    return { error: 'Ungültiges Datumsformat.' }
  }

  if (start > end) {
    return { error: 'Die Startzeit muss vor der Endzeit liegen.' }
  }

  const { error } = await supabase
    .from('time_entries')
    .update({
      project_id: result.data.projectId,
      category_id: result.data.categoryId,
      started_at: start.toISOString(),
      ended_at: end.toISOString(),
      note: result.data.note,
    })
    .eq('id', idResult.data)
    .eq('user_id', user.id)

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/entries')
  revalidatePath('/dashboard')

  // Use safe redirect with whitelist (CRIT-02)
  safeRedirect(redirectPath)

  return { success: true }
}

export async function deleteEntry(id: string) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return { error: 'Nicht authentifiziert.' }

  // Validate ID (HIGH-01)
  const idResult = uuidSchema.safeParse(id)
  if (!idResult.success) {
    return { error: 'Ungültige Eintrags-ID.' }
  }

  const { error } = await supabase
    .from('time_entries')
    .delete()
    .eq('id', idResult.data)
    .eq('user_id', user.id)

  if (error) return { error: error.message }

  revalidatePath('/entries')
  revalidatePath('/dashboard')
  return { success: true }
}
