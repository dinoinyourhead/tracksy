import { createClient } from '@/lib/supabase/server'
import ManualForm from '@/components/entries/manual-form'

export default async function NewEntryPage() {
  const supabase = await createClient()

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

  return <ManualForm projects={projects || []} categories={categories || []} />
}
