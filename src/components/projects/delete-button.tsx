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
        try {
          await deleteProject(id)
        } catch (err) {
          const errMsg = err instanceof Error ? err.message : String(err)
          alert('Fehler beim Löschen des Projekts: ' + errMsg)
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
