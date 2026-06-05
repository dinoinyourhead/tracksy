import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import EditEntryForm from '@/components/entries/edit-form'

interface PageProps {
  params: Promise<{
    id: string
  }>
}

export default async function EditEntryPage({ params }: PageProps) {
  const { id } = await params
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    notFound()
  }

  // Fetch time entry with explicit user_id filter (defense-in-depth alongside RLS)
  const { data: entry, error } = await supabase
    .from('time_entries')
    .select('*')
    .eq('id', id)
    .eq('user_id', user.id)
    .single()

  if (error || !entry) {
    notFound()
  }

  // Fetch active projects
  const { data: projects } = await supabase
    .from('projects')
    .select('id, name, color, icon')
    .eq('user_id', user.id)
    .eq('is_archived', false)
    .order('name', { ascending: true })

  // Fetch categories
  const { data: categories } = await supabase
    .from('categories')
    .select('id, name, color, icon')
    .eq('user_id', user.id)
    .order('name', { ascending: true })

  return (
    <EditEntryForm
      entry={entry}
      projects={projects || []}
      categories={categories || []}
    />
  )
}
