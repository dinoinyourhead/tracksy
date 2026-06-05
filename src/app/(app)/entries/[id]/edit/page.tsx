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

  // Fetch time entry
  const { data: entry, error } = await supabase
    .from('time_entries')
    .select('*')
    .eq('id', id)
    .single()

  if (error || !entry) {
    notFound()
  }

  // Fetch active projects
  const { data: projects } = await supabase
    .from('projects')
    .select('id, name, color, icon')
    .eq('is_archived', false)
    .order('name', { ascending: true })

  // Fetch categories
  const { data: categories } = await supabase
    .from('categories')
    .select('id, name, color, icon')
    .order('name', { ascending: true })

  return (
    <EditEntryForm
      entry={entry}
      projects={projects || []}
      categories={categories || []}
    />
  )
}
