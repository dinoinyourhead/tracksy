'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

export async function startTimer(projectId: string | null, categoryId: string | null, note: string) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) throw new Error('Nicht authentifiziert.')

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
    project_id: projectId || null,
    category_id: categoryId || null,
    note: note || '',
    started_at: new Date().toISOString(),
    ended_at: null,
  })

  if (error) throw error

  revalidatePath('/entries')
  revalidatePath('/dashboard')
}

export async function stopTimer(id: string) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) throw new Error('Nicht authentifiziert.')

  const { error } = await supabase
    .from('time_entries')
    .update({ ended_at: new Date().toISOString() })
    .eq('id', id)
    .eq('user_id', user.id)

  if (error) throw error

  revalidatePath('/entries')
  revalidatePath('/dashboard')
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

  if (!startedAt || !endedAt) {
    return { error: 'Start- und Endzeit sind erforderlich.' }
  }

  const start = new Date(startedAt)
  const end = new Date(endedAt)

  if (isNaN(start.getTime()) || isNaN(end.getTime())) {
    return { error: 'Ungültiges Datumsformat.' }
  }

  if (start > end) {
    return { error: 'Die Startzeit muss vor der Endzeit liegen.' }
  }

  const { error } = await supabase.from('time_entries').insert({
    user_id: user.id,
    project_id: projectId || null,
    category_id: categoryId || null,
    started_at: start.toISOString(),
    ended_at: end.toISOString(),
    note: note || '',
  })

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/entries')
  revalidatePath('/dashboard')
  redirect('/entries')
}

export async function updateEntry(id: string, prevState: unknown, formData: FormData) {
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

  if (!startedAt || !endedAt) {
    return { error: 'Start- und Endzeit sind erforderlich.' }
  }

  const start = new Date(startedAt)
  const end = new Date(endedAt)

  if (isNaN(start.getTime()) || isNaN(end.getTime())) {
    return { error: 'Ungültiges Datumsformat.' }
  }

  if (start > end) {
    return { error: 'Die Startzeit muss vor der Endzeit liegen.' }
  }

  const { error } = await supabase
    .from('time_entries')
    .update({
      project_id: projectId || null,
      category_id: categoryId || null,
      started_at: start.toISOString(),
      ended_at: end.toISOString(),
      note: note || '',
    })
    .eq('id', id)
    .eq('user_id', user.id)

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/entries')
  revalidatePath('/dashboard')
  redirect('/entries')
}

export async function deleteEntry(id: string) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) throw new Error('Nicht authentifiziert.')

  const { error } = await supabase
    .from('time_entries')
    .delete()
    .eq('id', id)
    .eq('user_id', user.id)

  if (error) throw error

  revalidatePath('/entries')
  revalidatePath('/dashboard')
}
