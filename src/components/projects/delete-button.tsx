'use client'

import { deleteProject } from '@/lib/actions/projects'
import { Trash2 } from 'lucide-react'
import { useTransition } from 'react'

export default function DeleteProjectButton({ id }: { id: string }) {
  const [isPending, startTransition] = useTransition()

  const handleDelete = () => {
    if (
      confirm(
        'Möchtest du dieses Projekt wirklich löschen? Zugeordnete Zeiteinträge bleiben bestehen, verlieren aber die Projektzuordnung.'
      )
    ) {
      startTransition(async () => {
        const res = await deleteProject(id)
        if (res?.error) {
          alert('Fehler beim Löschen des Projekts: ' + res.error)
        }
      })
    }
  }

  return (
    <button
      onClick={handleDelete}
      disabled={isPending}
      className="p-2 text-zinc-500 hover:text-destructive transition-colors disabled:opacity-50"
      title="Projekt löschen"
    >
      <Trash2 className="w-4.5 h-4.5" />
    </button>
  )
}
