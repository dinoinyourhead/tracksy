'use server'

import { createClient } from '@/lib/supabase/server'
import { categorySchema } from '../validators/category'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

export async function createCategory(prevState: unknown, formData: FormData) {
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

  const result = categorySchema.safeParse({ name, color, icon })
  if (!result.success) {
    return { error: result.error.issues[0].message }
  }

  const { error } = await supabase.from('categories').insert({
    user_id: user.id,
    name: result.data.name,
    color: result.data.color,
    icon: result.data.icon,
  })

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/categories')
  redirect('/categories')
}

export async function updateCategory(id: string, prevState: unknown, formData: FormData) {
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

  const result = categorySchema.safeParse({ name, color, icon })
  if (!result.success) {
    return { error: result.error.issues[0].message }
  }

  const { error } = await supabase
    .from('categories')
    .update({
      name: result.data.name,
      color: result.data.color,
      icon: result.data.icon,
    })
    .eq('id', id)
    .eq('user_id', user.id)

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/categories')
  redirect('/categories')
}

export async function deleteCategory(id: string) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Nicht authentifiziert.' }
  }

  const { error } = await supabase
    .from('categories')
    .delete()
    .eq('id', id)
    .eq('user_id', user.id)

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/categories')
  revalidatePath('/dashboard')
  revalidatePath('/entries')
  return { success: true }
}
