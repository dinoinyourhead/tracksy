import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import EditProjectForm from '@/components/projects/edit-form'

interface PageProps {
  params: Promise<{
    id: string
  }>
}

export default async function EditProjectPage({ params }: PageProps) {
  const { id } = await params
  const supabase = await createClient()

  const { data: project, error } = await supabase
    .from('projects')
    .select('*')
    .eq('id', id)
    .single()

  if (error || !project) {
    notFound()
  }

  return <EditProjectForm project={project} />
}
