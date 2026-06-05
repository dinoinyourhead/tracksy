'use server'

import { createClient } from '@/lib/supabase/server'
import { projectSchema } from '../validators/project'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

export async function createProject(prevState: unknown, formData: FormData) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Nicht authentifiziert.' }
  }

  const name = formData.get('name') as string
  const color = formData.get('color') as string
  const icon = formData.get('icon') as string

  const result = projectSchema.safeParse({ name, color, icon })
  if (!result.success) {
    return { error: result.error.issues[0].message }
  }

  const { error } = await supabase.from('projects').insert({
    user_id: user.id,
    name: result.data.name,
    color: result.data.color,
    icon: result.data.icon,
    is_archived: false,
  })

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/projects')
  redirect('/projects')
}

export async function updateProject(id: string, prevState: unknown, formData: FormData) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Nicht authentifiziert.' }
  }

  const name = formData.get('name') as string
  const color = formData.get('color') as string
  const icon = formData.get('icon') as string
  const is_archived = formData.get('is_archived') === 'true'

  const result = projectSchema.safeParse({ name, color, icon, is_archived })
  if (!result.success) {
    return { error: result.error.issues[0].message }
  }

  const { error } = await supabase
    .from('projects')
    .update({
      name: result.data.name,
      color: result.data.color,
      icon: result.data.icon,
      is_archived: result.data.is_archived,
    })
    .eq('id', id)
    .eq('user_id', user.id)

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/projects')
  redirect('/projects')
}

export async function deleteProject(id: string) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Nicht authentifiziert.' }
  }

  const { error } = await supabase
    .from('projects')
    .delete()
    .eq('id', id)
    .eq('user_id', user.id)

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/projects')
  revalidatePath('/dashboard')
  revalidatePath('/entries')
  return { success: true }
}
